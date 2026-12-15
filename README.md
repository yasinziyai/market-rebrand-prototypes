# Madar Market rebrand — prototypes

**Building it into the app? Start with [HANDOFF.md](HANDOFF.md). Prototype H is the reference.**

Prototypes of the market's four main tabs (home, cart, orders, profile) in the new logo colours: blue `#2F6DB3` and lime `#9EC65B`. The catalogue is a snapshot of the live market API: slider, categories, and 15 packages.

**For viewing or sharing, use the files in `dist/`.** Each one is a single self-contained `.html` file with fonts, styles, scripts and the Hami card image inlined. Product images still load from the market's storage. After editing the sources, rebuild with `python3 tools/bundle.py`.

Open `index.html` to see all prototypes side by side and clickable. On GitHub Pages it works as is.

| File | Direction |
| --- | --- |
| `dist/H-tidy.html` | **H (latest).** G on one 16px gutter and one section rhythm; titles line up with the first card. The leaf before titles is replaced by one mark for every section: the logo's blue body with its lime screen, as a small rounded square, optically aligned with the title. Card rows have fixed heights so they line up. H also has the PLP screens (tap a category, the search bar, or a section's "see all") the cart and checkout, orders (details, tracking, cancel, reorder, returns, feedback) and the profile (edit info, transaction history, wallet withdrawals, notifications, addresses), with the same rules, steps and strings as the app. Tracking is the one addition: the app has no order timeline yet. |
| `toasts.html` | **Toast, three directions over H.** 1 Thread: the ink pill sized to its text with a short type-coloured thread. 2 White slip: white card, plain glyph, close button, a hairline that runs down the 3 seconds. 3 Dock: comes up from the tab bar and sits on it; at the bottom edge where the tab bar is hidden. Strings and timing are the app's. `?still` keeps them on screen. |
| `dist/G-sections.html` | **G.** D's sections as they are (yellow deal with timer, panel-colour bands for specials, white 3×2 grid, Hami card banner), round category bubbles with a lime ring, a high-contrast blue add button. The quick chips under the search are removed. |
| `dist/F-current-categories.html` | **F.** E with the app's current category row: 60px squircles with a soft halo from the panel colour, copied from `MarketCategorySquircle`. |
| `dist/E-quiet.html` | **E — Quiet.** B's header and neutral surfaces with hairlines. The logo colours only appear as thin accents: links, counter numbers, progress lines and the active tab. Backend colours (package bg, category colour) are used as soft tones. Sections alternate between a tinted band, an intro tile, a row, a grid and a 3-row list. |
| `dist/D-merge.html` | **D.** C with B's header and a floating logo-blue tab bar. |
| `dist/A-sky.html`, `dist/B-fresh.html`, `dist/C-deals.html` | The first three directions: A Sky, B Fresh and C Deals. |

Query params:
- `?view=cat:10`, `?view=search:پنیر` or `?view=sec:پایه و اساس` opens a PLP in H directly.
- `?tab=home|cart|orders|profile` opens a given tab.
- `?empty` starts with an empty cart.
- In H: `?tab=checkout` opens the checkout, `?guest` starts signed out, `?warn` shows the payment-method warning, `?tab=profile&returns` opens «مرجوعی‌های من». On the OTP step, `000000` shows the wrong-code error; discount codes starting with `madar` or `yalda` apply.
- `?still` turns off the slider autoplay.
- Also in H: tap any product for its details sheet, tap the address under the logo for the address picker. `?auth` opens the login page (code `00000` is wrong), `?noaddr` starts with no address, `?noname` asks for a name before checkout, `?loading` shows the skeletons, `?error` the failed-query card, `?offline` the network banner, `?update`, `?update=force` or `?ota` the update modals, `?pdp=<id>` opens a product.

## E — Quiet

![E](preview-e.png)

## D — Merge

![D](preview-d.png)

## A / B / C

![A B C](preview.png)

## Sources

- `*.html` are the page shells. Each variant is the `<body>` class.
- `src/app.js` holds the shared screens.
- `src/app.css` holds the base styles and A–D.
- `src/e-quiet.css` holds the styles for E.
- `src/f-cats.css` holds the category row for F.
- `src/plp.css` holds the PLP screens in H: category, search and section lists.
- `src/cart-h.js` and `src/cart-h.css` hold H's cart and checkout. The rules follow `app/market/(tabs)/cart/index.tsx` and `checkout.tsx`.
- `src/profile-h.js` and `src/profile-h.css` hold H's profile. The rules follow `app/market/(tabs)/profile`.
- `src/more-h.js` and `src/more-h.css` hold H's product details, address picker, login page and the global states. The rules follow `components/product/PdpModal.tsx`, `components/SelectAddressModal.tsx`, `components/MarketAddressModal.tsx`, `app/market/auth` and `components/market`.
- `src/orders-h.js` and `src/orders-h.css` hold H's orders, returns and feedback. The rules follow `components/orders`, `components/returns` and `app/market/(tabs)/orders`.
- `src/data.js` is the catalogue snapshot. Regenerate it with `python3 -I tools/gen.py home.json cats.json > src/data.js`.
- `assets/` holds the fonts and the Hami card image, copied from the app.

Cart, orders and profile need a signed-in user, so they reuse real products with mock order data.
