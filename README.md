# Offpress

[Open the shop](https://brown-sage.github.io/offpress/) · [Watch the walkthrough](https://raw.githubusercontent.com/Brown-Sage/offpress/main/media/walkthrough.mp4) · [Screenshots](media/)

A responsive print shop for the Quickeee engineering assignment. All twelve posters, the flower mascot and the wordmark are local artwork. No backend, analytics or payment gateway.

**Demo only. Use fictional details.** Choose a UPI app for a successful payment, or enter `fail@upi` to see the retry flow. For a test card, use `4111 1111 1111 1111`, a future MM/YY, `123` and a fictional name. No money moves.

## Run locally

Use Node.js 24 and npm. No environment variables are required.

```sh
git clone https://github.com/Brown-Sage/offpress.git
cd offpress
npm ci --include=dev
npm run dev
```

- `npm test` runs the pricing and variant tests with Node's test runner.
- `npm run build` type-checks and generates `dist/`. `npm run preview` serves that build.
- GitHub Actions tests, builds and deploys to Pages. Hash routes work on refresh without server rewrites.

## Design decisions

The catalogue should feel like walking past a print shop. A bright sign and a running flower catch the eye, then consistent paper sizes and quiet backgrounds let the prints compete on their own merits. The checkout drops the illustration, keeps the amount visible and gives errors space beside the relevant field. Space Grotesk and DM Sans are self-hosted through Fontsource; icons are from Lucide.

React handles the interactive controls, TypeScript defines the data shared between screens and Vite produces a static site. With twelve items, filtering in memory is simpler than fetching or paginating. SVG keeps the artwork sharp without separate mobile downloads.

**One price calculation.** A bag line is identified by print and size. Changing a size to an existing combination merges quantities. Delivery is ₹49 through ₹999 and free above that, based on sale prices before coupons. This means a better coupon never costs the shopper free shipping. Coupons are ranked by actual savings after caps, rounded to whole rupees, and expire at the end of the listed day in India. Cash on delivery requires a final total below ₹5,000.

**Try it:** add Good Type at 12 × 15 in and Jardin Bleu at 8 × 10 in. The subtotal is ₹1,698. STUDIO15 saves ₹255, leaving ₹1,443 on the bag, pay button and receipt.

**Checkout on a phone.** Expand the order summary directly above the payment button to check the breakdown without leaving the form. The bag supports moving a print to the wishlist, and coupon codes can be copied even before they unlock.

**Trade-offs.** The bag, coupon, wishlist and preferred payment method live in local storage. Only the method name is remembered, never payment credentials. The last receipt stays in session storage. Address edits and payment fields are temporary. Confirmation clears purchased items immediately so reloading or going back cannot pay for the same bag again. A real store would need server-side price checks, stock reservations and a hosted payment form. With more time I’d test the flow with screen-reader users, add a room-scale print preview and automate the browser journey in CI.

## Screens

| Screen | Desktop | Mobile |
| --- | --- | --- |
| Catalogue | [1440 px](media/1440-shop.png) | [360 px](media/360-shop.png) |
| Bag | [1440 px](media/1440-bag.png) | [360 px](media/360-bag.png) |
| Coupons | [1440 px](media/1440-coupons.png) | [360 px](media/360-coupons.png) |
| Checkout | [1440 px](media/1440-checkout.png) | [360 px](media/360-checkout.png) |
| Confirmation | [1440 px](media/1440-success.png) | [360 px](media/360-success.png) |
