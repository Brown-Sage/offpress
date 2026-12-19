# Offpress — Sneakers

[Shop the collection](https://brown-sage.github.io/offpress/)

A responsive sneaker shop for the Quickeee engineering assignment. Browse twelve pairs by sport, brand or colour, pick a UK size and compare offers before checkout. This is a demo catalogue, not a retailer. Prices, stock and product descriptions are illustrative. All payments are simulated.

## Run locally

Use Node.js 24 and npm. No environment variables, backend or API keys are needed.

```sh
git clone https://github.com/Brown-Sage/offpress.git
cd offpress
npm ci --include=dev
npm run dev
```

`npm test` covers price calculations, coupon eligibility, shipping thresholds and merging sizes. `npm run build` type-checks and generates `dist/`. `npm run preview` serves that build. GitHub Actions tests and deploys the site to Pages.

## Try the checkout

Add a pair of Nike Air Max 1 at ₹5,499. Apply LACE15 to save ₹825. The resulting ₹4,674 is below the ₹5,000 cash-on-delivery cutoff. The mobile order breakdown expands above the payment button.

Use fictional data only. `fail@upi` simulates a decline. Retry with a UPI app or use the test card `4111 1111 1111 1111`, a future MM/YY, `123` and a fictional name.

## Design and trade-offs

The campaign pairs cutout sneaker photography with oversized, slanted type and a lime accent. Choose a UK size on a desktop product card for quick add, or open the size picker on any device. The bag uses receipt-style totals, coupons have perforated edges and the payment screen keeps the layout quiet and the total visible. Motion respects reduced-motion preferences. Anton, Space Grotesk and DM Sans are self-hosted through Fontsource. Icons are from Lucide.

React handles interactions, TypeScript defines the shared shopping data, and Vite builds a static site. Twelve products fit comfortably in memory. Local WebP files avoid third-party image requests and keep the same shoe visible from catalogue to receipt.

Each bag line represents one shoe and size. Choosing a matching size merges quantities. Delivery costs ₹49 through ₹999 and is free above that, calculated before coupons. Offers are ranked by actual savings after caps and whole-rupee rounding. They expire at the end of the listed date in India.

The bag, wishlist, coupon and payment method name survive refreshes. The last receipt lives in session storage. Card credentials and address edits are temporary and never transmitted. A production shop would need live size inventory, server-side price checks and hosted payment fields. With more time I’d add fit guidance and additional angles for each shoe.

## Photography

Local crops of photographs from [Unsplash](https://unsplash.com/license). Source links, in catalogue order:

[Air Max](https://images.unsplash.com/photo-1600185365483-26d7a4cc7519) · [Smash](https://images.unsplash.com/photo-1608231387042-66d1773070a5) · [Old Skool](https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77) · [530](https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2) · [Jordan](https://images.unsplash.com/photo-1542219550-37153d387c27) · [SuperRep](https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa) · [Air Force](https://images.unsplash.com/photo-1549298916-b41d501d3772) · [Converse](https://images.unsplash.com/photo-1607522370275-f14206abe5d3) · [Free RN](https://images.unsplash.com/photo-1542291026-7eec264c27ff) · [Kyrie](https://images.unsplash.com/photo-1605348532760-6753d2c43329) · [RS-X](https://images.unsplash.com/photo-1608667508764-33cf0726b13a) · [Metcon](https://images.unsplash.com/photo-1605408499391-6368c628ef42)
