# SØLID visual redesign — editorial sport

## What changed
- Kept the approved acid-lime green as a deliberate accent, not a page-wide fill.
- Shifted the base palette to warm mineral paper, soft stone and deep forest ink.
- Reworked the storefront hero into an editorial split composition with oversized type and a full-bleed sneaker photograph.
- Reworked product cards around large Unsplash photographs, restrained brand/category labels, cleaner pricing and rounded quick-add actions.
- Made bag, coupon and checkout surfaces quieter and more tactile so purchase decisions remain clear.
- Made order confirmation a high-contrast forest-green moment with a lime success signal.
- Added responsive refinements for mobile and tablet layouts.

## Photography
The 12 catalogue image URLs are defined in `src/data/products.ts`. The campaign image URL is defined in `src/App.tsx`. They use `images.unsplash.com` and require an internet connection. Google Fonts also load remotely.

## Review checklist
- [ ] Confirm all Unsplash photographs load on the target network.
- [ ] Test at 360px, 768px, 1024px and 1440px widths.
- [ ] Test empty bag, remove/undo, variant changes and quantity updates.
- [ ] Test all five coupons with eligible and ineligible subtotals.
- [ ] Test UPI validation, `fail@upi`, card formatting, bank selection and COD threshold.
- [ ] Confirm all totals and free-delivery threshold (> ₹999).
- [ ] Run `npm run build` before deployment.
