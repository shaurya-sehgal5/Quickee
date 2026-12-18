# SØLID asset notes

The refreshed storefront uses editorial product and campaign photographs from the Unsplash CDN (`images.unsplash.com`). The 12 product image URLs are defined in `src/data/products.ts`; the hero and confirmation campaign image is defined in `src/App.tsx`. These are remote assets and require an internet connection. Replace URLs with other Unsplash photo IDs if a specific image changes or becomes unavailable.

The `public/images/*.svg` files are retained as local fallback/reference illustrations. `solid-campaign.png` and `design-direction.png` are retained as original project art-direction references; the live storefront now prioritizes Unsplash photography.
