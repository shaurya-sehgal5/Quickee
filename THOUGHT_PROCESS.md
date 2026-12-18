# Design thought process — SØLID

## Concept

I chose to build a fictional premium streetwear label rather than a generic multi-category marketplace. A focused brand makes it possible to give the catalogue a clear visual identity and makes the five screens feel like one product instead of five disconnected assignment pages.

## Visual direction

The direction is editorial and slightly brutalist: warm ivory surfaces, near-black typography, electric-lime accents, oversized headlines, thin dividers and product imagery treated like a small fashion campaign. Space Grotesk gives the brand voice; DM Sans keeps product and form text readable; DM Mono is reserved for labels, prices and metadata.

## Key decisions

- **One derived pricing model:** subtotal, product markdown, coupon savings, delivery and payable amount are computed from bag contents and the active coupon. This avoids maintaining multiple totals that can drift out of sync.
- **Local persistence:** bag, wishlist and active coupon survive refreshes through LocalStorage. Checkout form values are not persisted.
- **No real payment data:** all payment paths are simulated. Card data stays in component memory only; UPI failure is deliberately testable with `fail@upi`.
- **Visible eligibility:** coupon minimums are shown and locked offers explain how much more is needed. COD is disabled at ₹5,000 and above.
- **Responsive by design:** the desktop bag and checkout use a side summary; mobile collapses to a single column with clear primary actions.
- **Local product art:** product cards use included SVG artwork so the catalogue remains reliable without depending on external image hosts.

## Trade-offs and next improvements

The assignment explicitly requires no backend, so authentication, inventory, shipping, order storage and payment settlement are mocked. With more time I would add component-level tests for coupon and pricing rules, a more complete card-network/BIN detector, keyboard-tested modal variant selection, stronger receipt export, and real image assets with multiple product angles. I would also run a formal accessibility audit and test on physical iOS and Android devices.


## Visual refinement pass

The first visual pass felt too much like a generic high-contrast shopping template. The updated direction keeps the approved acid-lime accent but grounds it in warm mineral neutrals and deep forest ink. An editorial serif italic is reserved for emphasis while the sans-serif system carries navigation and product information. Product photography is now sourced from Unsplash URLs, with larger image fields, restrained metadata and consistent image treatment. The transactional screens intentionally become calmer and more legible than the discovery screen.
