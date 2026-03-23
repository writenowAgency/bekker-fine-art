# Cloudflare R2 Setup Instructions

To use Cloudflare R2 for persistent image storage, you need to set up a bucket and configure the following environment variables.

## 1. Cloudflare R2 Bucket Details

Your bucket has been pre-configured in the code with the following details provided:
- **Account ID:** `0f1cd411ceee2e9302b63a87ae4f36be`
- **Bucket Name:** `bekkerfinearts`
- **S3 API Endpoint:** `https://0f1cd411ceee2e9302b63a87ae4f36be.r2.cloudflarestorage.com/bekkerfinearts`

## 2. Get API Credentials

1. Log in to your Cloudflare Dashboard.
2. Go to **R2** in the sidebar.
3. Click **Manage R2 API Tokens** on the right side.
4. Click **Create API token**.
5. Give it a name (e.g., `NextJS Upload Token`).
6. Select **Edit** permissions.
7. Under **Bucket Scoping**, select your bucket (`bekkerfinearts`).
8. Click **Create API Token**.
9. Copy the **Access Key ID** and **Secret Access Key**.

## 3. Enable Public Access (CRITICAL for Rendering)

By default, R2 buckets are private. To render images in the browser:
1. Go to your bucket (`bekkerfinearts`) in the Cloudflare dashboard.
2. Go to the **Settings** tab.
3. Look for **Public Access**.
4. You can either:
   - Connect a **Custom Domain** (e.g., `images.bekkerfineart.co.za`).
   - Enable the **R2.dev subdomain** (Note: this is for testing and has rate limits).
5. Copy the Public URL (e.g., `https://pub-xxxx.r2.dev`).

## 4. Configure Environment Variables

Add these to your `.env.local` (for development) and your deployment platform (e.g., Railway):

```env
CLOUDFLARE_R2_ACCOUNT_ID=0f1cd411ceee2e9302b63a87ae4f36be
CLOUDFLARE_R2_BUCKET_NAME=bekkerfinearts
CLOUDFLARE_R2_ACCESS_KEY_ID=your_access_key_id_here
CLOUDFLARE_R2_SECRET_ACCESS_KEY=your_secret_access_key_here
CLOUDFLARE_R2_PUBLIC_URL=https://your-public-url.r2.dev
```

## How it works

The application is configured to:
1. ✅ **Try Cloudflare R2 first** (if configured) - This provides the most reliable persistent storage.
2. ✅ **Fallback to Cloudinary** (if R2 fails or is not configured).
3. ✅ **Fallback to base64** (if neither cloud storage is configured) - *Note: This is not recommended for production as it can cause performance and data loss issues.*

This ensures that images are stored persistently in Cloudflare R2, preventing them from disappearing when the application restarts or redeploys.
