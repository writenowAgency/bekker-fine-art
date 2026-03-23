import { NextRequest, NextResponse } from 'next/server';
import { uploadImage } from '../../../lib/cloudinary';
import { uploadToR2 } from '../../../lib/r2';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: 'Invalid file type' }, { status: 400 });
    }

    // Validate file size (10MB max)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return NextResponse.json({ error: 'File too large. Max size: 10MB.' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // 1. Try Cloudflare R2 first (prioritize persistent storage)
    if (process.env.CLOUDFLARE_R2_ACCESS_KEY_ID && process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY) {
      try {
        const r2Url = await uploadToR2(buffer, file.name, file.type);
        console.log('Successfully uploaded to Cloudflare R2:', r2Url);
        return NextResponse.json({ 
          success: true, 
          url: r2Url,
          filename: file.name,
          storage: 'r2'
        });
      } catch (r2Error) {
        console.error('R2 upload failed:', r2Error);
        // If R2 was intended but failed, we continue to fallbacks but log the error
      }
    } else {
      console.warn('R2 credentials not found, checking fallbacks...');
    }

    // 2. Fallback to Cloudinary
    if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
      try {
        const cloudinaryUrl = await uploadImage(buffer, file.name);
        return NextResponse.json({ 
          success: true, 
          url: cloudinaryUrl,
          filename: file.name,
          storage: 'cloudinary'
        });
      } catch (cloudinaryError) {
        console.error('Cloudinary upload failed:', cloudinaryError);
      }
    }

    // 3. Fallback to base64 for demo/development if nothing else is configured
    console.warn('No cloud storage configured, falling back to base64');
    const base64 = `data:${file.type};base64,${buffer.toString('base64')}`;
    
    return NextResponse.json({ 
      success: true, 
      url: base64,
      filename: file.name,
      storage: 'local-base64'
    });

  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Upload failed. Please try again.' }, 
      { status: 500 }
    );
  }
}