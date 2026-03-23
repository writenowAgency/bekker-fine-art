import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

const R2_ACCOUNT_ID = process.env.CLOUDFLARE_R2_ACCOUNT_ID || '0f1cd411ceee2e9302b63a87ae4f36be';
const R2_ACCESS_KEY_ID = process.env.CLOUDFLARE_R2_ACCESS_KEY_ID;
const R2_SECRET_ACCESS_KEY = process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY;
const R2_BUCKET_NAME = process.env.CLOUDFLARE_R2_BUCKET_NAME || 'bekkerfinearts';
const R2_PUBLIC_URL = process.env.CLOUDFLARE_R2_PUBLIC_URL; // e.g., https://pub-xxxx.r2.dev or https://images.yourdomain.com

const r2 = new S3Client({
  region: 'auto',
  endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: R2_ACCESS_KEY_ID || '',
    secretAccessKey: R2_SECRET_ACCESS_KEY || '',
  },
});

export const uploadToR2 = async (buffer: Buffer, filename: string, contentType: string): Promise<string> => {
  if (!R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY) {
    throw new Error('R2 API keys are missing. Please set CLOUDFLARE_R2_ACCESS_KEY_ID and CLOUDFLARE_R2_SECRET_ACCESS_KEY.');
  }

  const timestamp = Date.now();
  const cleanFilename = filename.replace(/\s+/g, '-').toLowerCase();
  const fileKey = `artworks/${timestamp}-${cleanFilename}`;

  console.log(`Uploading ${filename} to R2 bucket ${R2_BUCKET_NAME}...`);

  try {
    const command = new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: fileKey,
      Body: buffer,
      ContentType: contentType,
    });

    await r2.send(command);
    console.log('R2 upload successful');

    // Return the public URL if configured
    if (R2_PUBLIC_URL) {
      const publicUrl = R2_PUBLIC_URL.endsWith('/') ? R2_PUBLIC_URL : `${R2_PUBLIC_URL}/`;
      return `${publicUrl}${fileKey}`;
    }

    // Default to the S3-style URL (Note: this may require Public Access to be enabled on the bucket)
    // For R2, the public URL is usually different, but this is the S3 API path.
    return `https://${R2_BUCKET_NAME}.${R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${fileKey}`;
  } catch (error) {
    console.error('Error in uploadToR2:', error);
    throw error;
  }
};

export default r2;
