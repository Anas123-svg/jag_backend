# Direct unsigned Cloudinary uploads

Set only these Cloudinary variables in the **frontend** `.env.local` (or frontend hosting build environment):

```dotenv
VITE_PUBLIC_CLOUDINARY_UPLOAD_PRESET=
VITE_PUBLIC_CLOUDINARY_CLOUD_NAME=
```

Fill in your actual unsigned preset and cloud name. Next.js explicitly exposes these two variables in `next.config.mjs`; restart development or rebuild production after changes. No Cloudinary environment variables, API key, API secret or signing endpoint are needed on the backend. Keep the unrelated MongoDB, SMTP and API settings.

In Cloudinary Console > Settings > Upload > Upload presets, create a dedicated **unsigned** preset. Configure allowed formats JPEG, PNG, WebP, GIF and AVIF, unique generated public IDs, disallow client-supplied public IDs, appropriate size/usage limits (12 MiB maximum in the app), and optionally a JAG asset folder. The client sends only `file` and `upload_preset` to the image upload endpoint; Cloudinary assigns IDs. Category-specific signed public ID prefixes are no longer enforced. The client validates the returned HTTPS image URL against the configured cloud and sends URL strings to the authenticated JAG API. The backend rejects embedded image data and validates project image URL format; without cloud credentials it does not verify ownership or enforce a specific cloud name. Existing Cloudinary URLs stay valid. Existing non-Cloudinary project URLs remain readable but must be replaced or removed before saving them again. Existing base64 photos are upgraded on save. No bulk migration or automatic orphan cleanup is performed.

**Security:** unsigned presets are public and anyone who knows the preset and cloud name can upload outside JAG, bypassing its authentication and browser limits. Configure provider-side restrictions and monitor usage. Standard delivery URLs are public; do not use them for confidential hospital images, patient data or sensitive signatures without an approved private authenticated delivery architecture. Use non-sensitive test images first. Disable the preset if abused.

Offline drafts remain local until saved online; automatic background record sync remains disabled. Test project photos, AHU/TMV images and FCU signatures, reload records and print reports in your real deployment. Live Cloudinary and browser builds have not been verified by the unit tests.
