# SØLID® — Quickeee Engineering Assignment

A responsive, frontend-only streetwear shopping experience built for the Quickeee Software Development Intern assignment. It covers the five screens from product discovery through mocked payment confirmation.

| | |
|---|---|
| **Live demo** | [ADD LIVE URL] |
| **Repository** | [ADD GITHUB URL] |
| **Screen recording (1–2 min)** | [ADD VIDEO URL] |

## Screenshots

The following screenshots showcase all five screens of the SØLID® shopping experience.

| Screen | Preview |
|---|---|
| 01 — Product listing | ![Product listing](public/images/1.png) |
| 02 — Bag | ![Shopping bag](public/images/2.png) |
| 03 — Coupons | ![Coupons](public/images/5.png) |
| 04 — Checkout & payment | ![Checkout](public/images/3.png) |
| 05 — Payment success | ![Payment success](public/images/4.png) |

## Stack

- React 18 + TypeScript
- Vite
- Plain CSS (custom responsive design system; no UI template)
- Unsplash image CDN for editorial product and campaign photography
- Lucide React icons
- Browser LocalStorage for bag, coupon and wishlist persistence

## Run locally

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

Create a production build:

```bash
npm run build
npm run preview
```

## Project structure

```
src/
├── App.tsx                    # Shared state, pricing, header/footer, coupon rules, shared types
├── components/
│   ├── ShopScreen.tsx         # 01 Product listing
│   ├── BagScreen.tsx          # 02 Bag
│   ├── CouponsScreen.tsx      # 03 Coupons (includes CouponTile)
│   ├── CheckoutScreen.tsx     # 04 Checkout & payment (form state is local to this screen)
│   └── SuccessScreen.tsx      # 05 Payment success
└── data/
    └── products.ts            # Product catalogue, price formatting, discount helper
```

`App.tsx` owns everything that more than one screen needs (bag, coupon, wishlist, derived totals). Screen-specific state, such as sort order, payment inputs and the coupon code field, lives inside the screen that uses it.

## What is implemented

### 01 — Product listing
- 12 products across Sneakers, Clothing and Accessories.
- Product cards show image, brand, name, Indian price, struck-through MRP and discount percentage.
- Category filter, search, featured / price ascending / price descending / biggest discount sorting.
- Variant selection before adding to bag.
- Wishlist toggle, live bag count, quick-add hover interaction.
- Initial skeleton loading state and no-results state.

### 02 — Bag
- Item image, name, selected variant, price, quantity controls and remove action.
- Variant can be changed in the bag; switching to a size already in the bag merges the lines.
- Undo after removal.
- MRP, product discount, coupon discount, delivery and amount payable breakdown.
- ₹49 delivery when the order is under ₹1,000 after coupon; free delivery at ₹1,000 or more.
- Free-delivery progress message, coupon link, empty-bag state and savings highlight.

### 03 — Coupons
- Five coupon codes with title, description, minimum order and expiry date.
- **Expiry is enforced:** expired coupons are hidden from the offer lists and rejected when typed in manually. A coupon saved from an earlier session is dropped if it has since expired. A coupon is valid through the end of its expiry day.
- Available and unavailable offers are separated using the current eligible subtotal.
- Flat and percentage coupons, including capped percentage offers.
- Manual code entry, validation and helpful error messages (invalid code, expired, minimum not met).
- One coupon at a time; applying a coupon returns to the bag with updated totals.

### 04 — Checkout & payment
- Editable mock delivery address.
- Order summary and final amount.
- **UPI:** choose a mock app (G Pay, PhonePe, Paytm) or enter a UPI ID manually. ID format is validated.
- **Card:** grouped number, expiry, CVV, name and basic network detection. Expiry must be a valid MM/YY that is not in the past.
- **Net banking:** quick bank list. **COD:** available only below ₹5,000.
- Pay button displays the exact amount and stays disabled until the selected method is valid.
- Processing state blocks repeated taps.
- Mock failure path: enter `fail@upi` as the UPI ID and press Pay. The user stays on checkout and can retry.
- No payment gateway is connected. Card fields are held only in component memory and are never persisted or sent anywhere. Use fictional values only.

### 05 — Payment success
- Order ID, amount, payment method, date/time, item summary and estimated delivery window.
- Print / save as PDF receipt using the browser print dialog.
- Continue shopping clears bag and coupon and returns to listing.

## State and pricing notes

- Product catalogue is in `src/data/products.ts`.
- Coupon rules (including `expiresOn` dates) are declared in `src/App.tsx` near the top of the file.
- Bag, applied coupon and wishlist are persisted in LocalStorage.
- Price calculations are derived from current bag contents; totals are not separately stored, reducing the chance of stale totals.
- All prices are integers in INR and formatted with the `en-IN` locale.
- There is no backend and no real payment processing, as required by the brief.

## Design direction

SØLID is a fictional independent street-culture label. The visual system uses cool grey neutrals, near-black ink and an electric-lime accent. Typography pairs Space Grotesk and DM Sans with an italic editorial serif and DM Mono for small labels. The listing uses large photographic tiles with restrained metadata; the bag, offers and checkout use quieter surfaces so the numbers and form fields stay easy to read; the success screen switches to a high-contrast panel for a clear sense of completion.

The layout is designed for a 360px phone through desktop widths. Desktop uses a wide catalogue and side summaries; mobile collapses navigation, product grid, checkout and success layouts into a single-column flow. Visible focus states are provided on interactive controls, and form fields have programmatically associated labels.

## Thought process

**Key decisions**
- **Derived totals, not stored totals.** Subtotal, discount, delivery and payable amount are all computed from the bag and the applied coupon on every render. This removes a whole class of stale-total bugs when quantities, sizes or coupons change.
- **Coupon logic in one place.** Eligibility, discount value, caps and expiry are evaluated in one spot, so the offers list, the manual code field and the bag summary can never disagree.
- **Local state where possible.** Only state shared across screens lives in `App.tsx`. Payment form state stays inside the checkout screen, which keeps each screen file readable on its own.
- **Realistic failure paths.** Coupon errors explain what to do next (for example how much more to add), and the mock `fail@upi` flow lets a reviewer see the retry experience without a real gateway.

**Trade-offs**
- Screen switching uses component state rather than a router. That is simpler for a five-screen assignment, but the browser back button and deep links do not map to screens.
- Product photography is hosted on the Unsplash CDN to keep the repository light. The catalogue therefore needs an internet connection.
- Coupon expiry dates are hardcoded and checked against the visitor's device clock. A real system would validate server-side.

**With more time**
- Add React Router so each screen has its own URL and the back button works.
- Add unit tests for the pricing and coupon rules, and a Playwright test for the full purchase flow.
- Bundle optimised local product images and add `srcset` for faster loads.
- Add a proper address book, order history and a real payment sandbox integration.

## Submission checklist

- [x] Five-screen shopping flow
- [x] 12+ products and product variants
- [x] Sorting, filtering, search and wishlist
- [x] Bag persistence and live totals
- [x] Five coupons with eligibility and expiry rules
- [x] Mock UPI (app or ID) / card / net banking / COD payment
- [x] Mock payment failure and retry path
- [x] Responsive layouts and footer credit
- [x] Setup instructions and design notes
- [ ] Public GitHub repository with commits made as you build
- [ ] Deployed web build, live URL added at the top of this README
- [ ] 1–2 minute screen recording (listing → bag → coupon → checkout → success)
- [ ] Screenshots of all five screens (desktop and mobile)
- [ ] Reply to the recruiter with repository, live link, video and screenshots within 5 days

## Deployment

### Vercel
1. Push this project to a public GitHub repository.
2. Import the repository in Vercel.
3. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
4. Deploy and add the resulting URL to this README.

### Netlify
1. Push this project to GitHub and import it in Netlify.
2. Build command: `npm run build`. Publish directory: `dist`.
3. Deploy and add the resulting URL to this README.

No environment variables are required.

## Photography credits

Product and campaign photography is loaded from the Unsplash image CDN (`images.unsplash.com`) using photo IDs referenced in `src/data/products.ts` and `src/App.tsx`. An internet connection is required for these remote photographs and Google Fonts. If an image is unavailable, replace its URL with another appropriately licensed Unsplash image.