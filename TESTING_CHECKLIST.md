# Manual QA checklist

Run `npm install` and `npm run dev`, then test at a desktop width and a 360px-wide mobile viewport.

## Catalogue
- [ ] Confirm 12 products render after the skeleton state.
- [ ] Search for `Flux` and confirm the catalogue filters.
- [ ] Switch each category filter.
- [ ] Check all four sort modes.
- [ ] Add two variants of one product and confirm the bag count updates.
- [ ] Toggle wishlist on a product.

## Bag and coupons
- [ ] Refresh and confirm bag contents persist.
- [ ] Increase/decrease quantity; remove an item; use Undo.
- [ ] Change a product variant.
- [ ] Check ₹49 delivery below ₹999 and free delivery at/above ₹999 after coupon.
- [ ] Apply `SOLID200` to an eligible order; remove it; confirm totals recalculate.
- [ ] Try an invalid coupon and a coupon below its minimum.
- [ ] Confirm unavailable offers explain the remaining amount.

## Checkout
- [ ] Edit the saved delivery address.
- [ ] UPI: invalid format disables Pay; valid `name@bank` enables it.
- [ ] UPI: `fail@upi` displays failure and allows retry.
- [ ] Card: use fictional values only; verify 16-digit number, MM/YY and CVV validation.
- [ ] Net banking: select a bank and confirm Pay enables.
- [ ] COD: confirm it is unavailable at ₹5,000 or above.
- [ ] Double-click Pay and confirm only one order is created.

## Success and responsive
- [ ] Confirm order ID, amount, payment method, timestamp, item list and delivery estimate.
- [ ] Print / save receipt from browser print dialog.
- [ ] Continue shopping; confirm bag and coupon clear.
- [ ] Verify no horizontal overflow at 360px, 390px, tablet and desktop widths.
- [ ] Keyboard-tab through controls and confirm visible focus indicators.
