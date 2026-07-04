# Free Deployment Plan

Recommended free stack:

- Vercel Hobby: hosts the Next.js app.
- Supabase Free: stores users, sessions, prompts, favorites, and uploaded images.

## 1. Create Supabase

1. Create a free Supabase project.
2. Open SQL Editor and run `supabase/schema.sql`.
3. Open Storage and create a public bucket named `prompt-images`.
4. Copy these values from Project Settings > API:
   - Project URL -> `SUPABASE_URL`
   - service_role key -> `SUPABASE_SERVICE_ROLE_KEY`

Keep the service role key secret. Put it only in local `.env.local` and Vercel environment variables.

## 2. Migrate The App

The current app still uses local JSON and local uploads:

- `data/app.json`
- `public/uploads`

Before Vercel deployment, migrate the data layer to Supabase tables and upload files to Supabase Storage.

## 3. Deploy To Vercel

1. Push the repository to GitHub.
2. Import the GitHub repository in Vercel.
3. Add environment variables:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `SUPABASE_STORAGE_BUCKET=prompt-images`
4. Deploy.

## Notes

Vercel local filesystem writes are not persistent. Do not deploy the current JSON/file-upload version to Vercel as-is for production data.