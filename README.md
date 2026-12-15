# Wardrobe Dashboard v1.0

A responsive personal wardrobe PWA. Includes a visual clothing catalog, outfit builder, date planner, wardrobe analytics, wishlist, JSON backup/import, and optional Supabase cloud sync.

## Run locally
Open `index.html` in a browser. Local mode stores data in that browser's localStorage. For PWA install/offline support, deploy the folder to a static HTTPS host (GitHub Pages works).

## Enable cloud sync
1. Create a Supabase project.
2. In Supabase SQL Editor, run `schema.sql`.
3. In Authentication > Providers, enable Email. For quick testing, you may disable email confirmation in Authentication settings; re-enable it for production.
4. In Settings in the app, paste Project URL and anon/public key.
5. Sign in or create an account. Use the same account on your other devices.

The anon key is intended for browser use. Never put a service-role key in this app. Row Level Security policies in schema.sql restrict database rows to their owner.

## Deploy on GitHub Pages
1. Create a GitHub repository.
2. Upload all files in this folder to the repository root.
3. In repository Settings > Pages, deploy from the main branch / root.
4. Open the published HTTPS URL on your PC and Android Chrome. On Android, use Chrome menu > Install app / Add to Home screen.

## Notes / current limitations
- v1 stores locally first and syncs individual changes when connected. If you use multiple devices concurrently, avoid editing the same record at the same time.
- Photos uploaded to the public `wardrobe-photos` bucket use public URLs. Do not upload private or sensitive images.
- Outfit item selections are saved as IDs; deleting a clothing item may leave an outfit with a missing reference.
- Analytics currently uses purchase price and manually entered wear counts. There is no automatic wear tracking yet.
- Wishlist and planner sync are supported.
