# FreshMillers storefront

Buildless HTML, CSS and JavaScript ecommerce concept. Run `npm run dev`, then open http://localhost:4173. Run `npm test` for catalog, cart, pricing and filtering checks. Deployment consists of the `dist` directory.

The app bundles the official brand logo and 180 genuine product images with imported descriptions and 488 pack variants. Source provenance is retained locally in `catalog-source.json`; no runtime asset requests or navigation go to the old website. `prepare_catalog.py` is an optional Python standard-library import utility, not required to run the app. The catalog is a snapshot from 1 December 2026, not a live inventory connection.

Motion follows the supplied reference's sticky navigation, staggered grids, inline quantity transitions, and soft banner composition using CSS and IntersectionObserver. Reduced-motion preferences are respected. No third-party animation dependency is needed.

The responsive stylesheet uses six product columns above 1024px (featured, catalog and Favorites), three columns from 640px through 1024px, and two columns below 640px. Featured content contains six products. Image heights, card controls, section spacing, banners, navigation and dialogs use the same denser scale.

Ember Modern is declared as a locally installed font, with Aptos/Segoe UI/Arial fallbacks. No Ember font file or license was supplied. A licensed webfont can later be added to assets and the `@font-face` rule updated.

## Demo features

The mobile/tablet navigation drawer has a compact eight-route icon list, current-page lime highlight, logo header and pinned Account/Sign In and Saved Favorites shortcuts. It contains no secondary category grid. At common portrait phone sizes down to 320×568 the menu fits without scrolling; a constrained scroll area remains available for shorter landscape screens and enlarged text. Escape, focus trapping and native route transitions are preserved.

`responsive.css` is the final shared responsive layer: phones below 640px use two product/category columns with 10px gaps; tablets through 1024px use three product columns and two-column information cards; larger screens use six product columns. Phone/tablet navigation uses the menu drawer. The sticky phone/tablet header has no separate search row; catalog search remains in the shop view. Phone bag/Favorites/account/quick-view/checkout overlays fill the viewport and include safe-area padding. Inner pages stack appropriately; the Story illustration stays uncropped. Horizontal page overflow is prevented and form controls use readable, zoom-safe sizing.

The shopping bag uses a fixed-height flex drawer with a non-shrinking header/footer and a `min-height: 0; flex: 1; overflow-y: auto` product area. Compact image rows and an expandable promo/price breakdown leave most of the drawer for items. The footer keeps the total and checkout action visible; expanded details are height-constrained on short screens. Quantity and promo updates preserve the list scroll position. Cart styles are scoped to `.cart-drawer`, leaving Favorites and other drawers separate.

New Launches (`#/product-category/new-launches`) is a dedicated native collection of the eight reference products and their original two pack variants/prices. It shares live card rendering and cart/favorites/quick-view behavior with the main catalog, with independent collection search, price/name sorting, empty-state reset. Header, footer, mobile drawer and category directory link to this view. All product data and images stay local.

The Story route includes the three requested editorial sections with adapted brand-history copy in `story-content.js`. Its official farm-to-store illustration is served locally and shown uncropped as a static showcase after the photo gallery, immediately before the footer navigation. It has no hover effect, action label or enlargement dialog. The six-photo gallery remains available.

Wall of Fame (`#/wall-of-fame-2`) imports the reference page's nine reviews, five video thumbnails and YouTube IDs, and ten Instagram post references/captions. Reviews support search and Load more. Videos and social posts open within a keyboard-accessible native modal; closing removes the embedded player. Review content is a static snapshot. YouTube/Instagram availability and sign-in restrictions remain provider-controlled. The page uses the existing Ember Modern/local sans-serif stack, compact emerald/lime styling and scroll reveals. Extraction evidence is retained in the parent audit directory.

Four native hash routes provide the category directory (`#/our-categories`, 18 categories), brand story (`#/the-story`, six approved official photographs with a keyboard-accessible lightbox), order lookup (`#/track-order`, order ID plus billing email), and store/contact view (`#/contact-us`, seven listed stores, phone links, store search and embedded Google Maps). Header, footer and mobile drawer navigation stay inside the application. Sections use scroll reveals with reduced-motion support.

Tracking reads orders saved in this browser and clearly distinguishes demo confirmation from payment or shipment. Contact drafts and inquiry receipts are saved locally; the form does not send messages. Store phone links are the real-contact option. Reference content and addresses are a snapshot, not a live integration.

Cart, exact variant pricing, quantity controls, FRESH10 promo (10%, capped at ₹150), delivery calculation, favorites, product quick view, all category filters, live search, sorting, catalog pagination, sign-up/login, editable profiles, order history and a three-step checkout with confirmation. Data persists under `freshmillers:v1:*` in localStorage. Passwords use PBKDF2-SHA256 with a per-account salt and 100,000 iterations. Dialogs support keyboard focus trapping, Escape and background scroll lock.

Product-card additions morph the grey plus into a lime quantity stepper and fly a cloned thumbnail along a curved path into the header bag icon. Each landing updates the red count badge and pulses the bag. Cart data and steppers update immediately; concurrent flights settle independently. Reduced-motion preferences skip the flight and pulse, and resize/visibility changes clean up active thumbnails without losing cart updates.

As explicitly requested, accounts and checkout are browser-local demonstrations. They do not provide production authentication, email verification, password recovery, multi-device sync, payment collection, stock reservation or shipment. Use fictional details and a password unique to the demo. Shipping and promotion rules are illustrative, not existing brand policies. No orders are sent to the old website. No payment fields are collected.

Before real trading, connect a trusted identity service, server-side prices/inventory/orders, a payment provider, transactional email, fulfillment and approved policies. Never trust client-side prices or order records for real payment processing.

The HTML/CSS/JS files in `dist/` are the complete deployable application. The parent `audit` directory contains the pre-build route inventory and is not deployed.
