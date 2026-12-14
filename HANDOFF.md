# Handoff: build prototype H into the app

**The reference is H.** Live: https://yasinziyai.github.io/market-rebrand-prototypes/h-tidy.html
Source: `h-tidy.html` plus `src/`. Ignore A–G; they are earlier rounds.

The job is to re-skin the market (`app/market/**` and the components it uses) for the new logo: blue `#2F6DB3` and lime `#9EC65B`.

**Only the look changes.** Keep every rule, flow, validation, API call, string and analytics event the app already has. The prototype's strings and rules were copied from the app. If the prototype and the app disagree on behaviour, the app wins. Section 7 lists the few places where that happens on purpose.

---

## 1. How to read the prototype

- **H is built in layers.** The page body is `class="vC vD vG vH plp"`, so an element's final style is the sum of several sources:
  - the base rules in `src/app.css`
  - the `.vC`, `.vD`, `.vG` and `.vH` blocks in `src/app.css`, in that order
  - `src/f-cats.css` (category row)
  - `src/plp.css` (category, search and "see all" pages)
  - `src/cart-h.css` (cart, checkout, and the shared sheets, buttons, fields and toast)
  - `src/orders-h.css`
  - `src/profile-h.css`
  - `src/more-h.css` (product details, address, login, states)
- **For exact values, open the live page in a desktop browser** with the device toolbar set to 390 wide and read the computed styles. That is faster and safer than adding up the CSS by hand.
- **Markup is in JS template strings:**
  - home and PLP: `src/app.js` (`homeG`, `headerB`, `catsF`, `pcard`, `mini`, `deal`, `specialBlock`, `gridBlock`, `rowBlock`, `catPage`, `secPage`, `searchPage`)
  - cart and checkout: `src/cart-h.js`
  - orders and returns: `src/orders-h.js`
  - profile: `src/profile-h.js`
  - product details, address, login and the global states: `src/more-h.js`
- **Each file starts with a comment** naming the app files its rules came from.
- **Query parameters** reach states that are hard to click into; see the README. The most useful:

  | Parameter | Opens |
  |---|---|
  | `?tab=cart`, `?tab=checkout`, `?tab=orders`, `?tab=profile` | That screen |
  | `?view=cat:12` | A category page |
  | `?guest` | Signed-out state |
  | `?auth` | Login page |
  | `?noaddr` | No address set |
  | `?noname` | Asks for a name before checkout |
  | `?loading` | Skeletons |
  | `?error` | Failed-query card |
  | `?offline` | Offline banner |
  | `?update`, `?update=force`, `?ota` | Update modals |
  | `?pdp=<id>` | Product details |
  | `?tab=profile&returns` | «مرجوعی‌های من» |

## 2. Tokens

### Colour
Replace the orange palette in `constants/marketColors.ts`. Keep the export name and add keys rather than renaming the existing ones, so call sites keep compiling. Then hunt the hard-coded oranges: about 38 files under `app/` and `components/` contain `#FF6A29`, and there are also `#FF5D29`, `#FE7B42`, `#FFF8F5`, `#FFF4F0` and `#FF5C14`.

| Role | H value | Replaces |
|---|---|---|
| Primary (buttons, links, active tab, counters' number and plus) | `#2F6DB3` (b600) | `primary #FF6A29` |
| Primary pressed / dark text on blue tints | `#255A9B` (b700) | `primaryPressed` |
| Primary tint surface (chips, "add address", info strips) | `#EEF5FD` (b50); border tint `#DCEAFB` (b100); selected outline `#8EC0F2` (b300) | `primarySurface`, `primarySurfaceAlt` |
| Lime accent (active-tab thread, positive states, return badge) | `#9EC65B` (l500); soft `#E6F3D2` (l100); text on lime `#3E6315` (l800) | none |
| Page background | `#F3F6FA` | `background #F7F7F7` |
| Card / sheet | `#FFFFFF` | `surface` |
| Image well behind product photos | `#F4F6F9` | none |
| Hairline / divider / input fill | `#E9EEF4` | `border*` |
| Text strong | `#14213A` (ink) | `text`, `textStrong` |
| Text body | `#47546D` (ink2) | `textSecondary` |
| Text muted | `#828DA2` | `textMuted` |
| Text faint / struck price / disabled icon | `#B9C2D0` | `disabled` |
| Discount badge, cart count, unread | `#EE4636` on white; soft `#FFEDEA` | none |
| Destructive (delete, logout, errors) | `#D63A2B` text / `#E5483A` fill / `#FFEDEA` soft | `danger #E51F1F` |
| Warm status (pending, "choose address", feedback ask) | `#FFF1DB` bg / `#B26A00` text; sun `#FFC83A`, `#FFF8E1`, `#7A4E00` | none |

Full scales are in `src/app.css` `:root`.

### Type
- **Body font:** IRANYekanXFaNum (already in `assets/fonts`).
  - Weights used: 400 / 500 / 600 / 700 / 800 / 900.
  - Prices are 800–900; labels are 700–800.
- **Display font:** Morabba Black (`assets/fonts/Morabba-Black.ttf`, already in the repo). It needs loading in the market font map if it isn't already.
  - **Only** for: home section titles, PLP hero titles, the cart/receipt heading, empty-state titles, the user's name on profile, «سلام!» on login, the deal heading and the special-panel titles.
  - Never for body text, buttons or lists.
  - Morabba sits high: in a row with an icon, nudge the text down about 3px (`.vH .sec-h h3 .mor { top: 3px }`).
- **Sizes:**
  - page title 17/800
  - section title 17 Morabba
  - card name 12.5/600, two lines, fixed height
  - price 15/900 with a 10/500 «تومان»
  - secondary 11–12

### Shape and space
- **Layout:**
  - Side gutter is 16 everywhere.
  - Home sections sit 28 apart.
  - A section title lines up with the edge of its first card. Horizontal lists use `scroll-padding-inline: 16`, i.e. a `contentContainerStyle` paddingHorizontal of 16.
- **Radii:**
  - product card 20, image well 15
  - list cards 20–22
  - sheets 28 on the top corners
  - centred modals 26
  - buttons 15 (big) / 13 (small)
  - inputs 16
  - chips 12
- **Shadows** are soft, low and blue-grey, never black. In RN use `shadowColor: "#142D5A"` with a small opacity and a large radius, plus a low `elevation` on Android.
  - Cards: `0 10px 26px -22px rgba(20,45,90,.5)`.
  - Product cards: `0 10px 26px -16px rgba(20,45,90,.38)`.
- **Headers:** white, with the bottom corners rounded to 24–28 and a soft shadow. The page background shows below.

## 3. Rules the user set (do not break)

These came from rejected rounds; each one was a clear "no".

- **No AI look:**
  - no decorative gradients or blobs
  - no watermarks
  - no fake bank card or gold chip (rejected twice, on the wallet and on the withdrawal page)
  - no pastel icon tiles or icons in coloured boxes next to list rows
  - no avatar initials
  - no emoji chips
- **Prefer:** quiet white on grey; real product photos; colour only where it means something (status, price, primary action); receipt cues (dashed rules, the torn edge on the cart receipt and the store footer).
- **Section titles:** one mark for every section, a 14px rounded square (lime fill, 3.5px blue inner ring), vertically aligned with the title. Rejected alternatives: the leaf, a coloured bar, a different icon per section, the logo.
- **The quick chips under the home search are removed.**
- **Categories on home:** the app's current squircle row (`MarketCategorySquircle`) with even spacing. Each column is 68 wide with 6 gaps, labels are 11.5 on two lines max, and the squircle colour is the category colour mixed toward white with a soft centre halo (`halo()` in `app.js`).
- **Product card counter:**
  - Collapsed, it is a white rounded square (34, radius 12, soft shadow) with a blue plus, at the bottom-left of the image.
  - Open, it is a white pill of the same height and radius: blue plus, blue number, grey minus/trash.
  - It must stay high-contrast on the image well.
- **Tab bar:** E's floating white bar.
  - Inset 16 from the sides and bottom, height 64, radius 22, hairline ring and soft shadow.
  - The active tab is blue with a short lime thread (18×3) on top.
  - The cart count badge is red.
  - It is hidden on checkout, as today.
- **Wallet on profile:** one white block. It reads «کیف پول» with «موجودی : X تومان» on the right, then a dashed rule and a blue «برداشت از کیف پول ›» row, shown only when withdrawals are visible.
- **Withdrawal page:** no card preview, just the form.

## 4. Screen map (prototype → app)

| Prototype | App |
|---|---|
| Home (`homeG`): header (logo, wordmark, address line, bell), search, category row, deal rail, current-order strip, slider, packages | `app/market/(tabs)/(home)/index.tsx`, `components/header/Market.tsx`, `components/search/SearchInput.tsx`, `components/homeSectionsComponent/*` (Categories, DiscountProducts, CurrentOrderCard, Slider, ProductPackage, Promotion, StoreMessage, Footer), `components/product/*Card*` |
| Product cards (`pcard`, `mini`, `.vG` counter) | `components/product/ProductCard.tsx`, `GridProduct.tsx`, `ProductCardDiscount.tsx`, `PackageProductCard.tsx`, `PackageStyleCounter.tsx` |
| Special panels (`specialBlock`, panel colour kept) | `Promotion.tsx`, `components/specials/*` |
| PLP: category page, search, section "see all", sort sheet | `(home)/categories.tsx`, `(home)/search.tsx`, `(home)/sectionList.tsx`, `components/market/MarketSortDropdown.tsx`, `MarketCategorySquircle.tsx` |
| Product details sheet | `components/product/PdpModal.tsx`, `RationCoupon.tsx` |
| Cart | `app/market/(tabs)/cart/index.tsx`, `components/product/CartProduct.tsx`, `components/cart/*` (DontForgetProducts, ClearCartConfirmModal, DeliveryTimeChoiceModal, CartAuthBottomSheet) |
| Checkout | `cart/checkout.tsx`, `components/cart/CheckoutPaymentContent.tsx`, `RecipientBottomSheet.tsx`, `OrderSubmissionLoadingModal.tsx`, `SuccessPayModal.tsx`, `components/DeliverySlotModal.tsx`, `components/market/NameRequiredModal.tsx` |
| Orders list, details, cancel, reorder, feedback | `orders/index.tsx`, `components/orders/*`, `components/status/*`, `components/feedback/*` |
| Return form and my returns | `orders/return/[orderId].tsx`, `profile/return-requests/index.tsx`, `components/returns/*` |
| Profile home, edit info, transactions, withdrawals, notifications | `profile/index.tsx`, `submituser.tsx`, `financial-history.tsx`, `withdrawals/index.tsx`, `notifications.tsx`, `components/financialHistory/*`, `components/withdrawals/*`, `components/LogoutModal.tsx`, `components/DeleteAddressModal.tsx` |
| Address picker and add-address (map, then details) | `components/SelectAddressModal.tsx`, `components/MarketAddressModal.tsx`, `components/CenteredDeleteAddressModal.tsx`, `components/map/*` |
| Login page | `app/market/auth/index.tsx`, `components/auth/LoginCom.tsx`, `OtpCom.tsx` |
| Failed query, offline banner, skeletons | `components/market/QueryErrorState.tsx`, `MarketNetworkBanner.tsx`, `components/skeletons/*` |
| Update modals | `components/ForceUpdateModal.tsx`, `EasUpdateModal.tsx` |
| Shared confirm modal and toast | `components/CenteredConfirmModal.tsx`, `components/ui/Toast.tsx` |

## 5. Shared pieces to build first

Build these once and reuse them. In the prototype they live in `cart-h.css` and are used by every later screen.

- **Buttons:**
  - Primary: blue, height 48, radius 15, 13.5/800 white.
  - Ghost: white with a 1.5 hairline ring.
  - Danger: `#E5483A`.
  - Dark: ink.
  - Disabled: 45% opacity.
  - Paired buttons sit 3:2 (primary : cancel).
- **Field:** fill `#F3F6FA`, no border, radius 16, height 52; focus ring is 1.5 `#8EC0F2`; error ring is 1.5 `#E5483A` with the message under it. Floating labels on profile edit (`.pfl`).
- **OTP boxes:** 46×54, radius 15, grey fill. The focused box has a blue ring; on error the box goes red-tinted.
- **Bottom sheet:** white, radius 28 on top, with a small grab bar only where the app has one. The title row has a 32px grey square close button on the left.
  - Scrim: `rgba(16,24,40,.42)`.
- **Centred modal:** radius 26, title row and message.
- **Loading overlay:** white rounded box with a blue spinner and a label.
- **Toast:** ink pill at the top, white 12.5/700 text, centred.
- **Status badges:** warm (pending), lime (done/ok), red (cancelled/rejected), blue (in progress), grey (closed).
- **Page header:** white, bottom corners 24, a 44 grey square back button, title 17/800.

## 6. Order of work

1. Tokens: `marketColors.ts`, the Morabba font, a shadow helper. Then the shared pieces in section 5.
2. Tab bar and the market header.
3. Product cards and the counter, home, then the PLP pages and the product details sheet.
4. Cart, checkout and their sheets.
5. Orders, returns and feedback.
6. Profile and its pages, the address picker and add-address, and login.
7. Skeletons (recolour `MarketSkeletonBlock` to `#E5EAF1` with a white shimmer), the error card, the offline banner and the update modals.

After each step run `bun run typecheck` and look at the screen next to H.

Follow `AGENTS.md`:
- Skeletons use `components/skeletons` building blocks.
- Content reveals with `MarketSkeletonReveal`: opacity and a 10px rise over 260ms, no springs.
- Animate only opacity and transform; no staggered list animations.
- Keep FlatList performance props.

## 7. Where H differs from the app on purpose (confirm before building)

These were added to the prototype on request or as ideas. Ask before building any that needs new data.

- **Order tracking timeline** (the strip on current-order cards and the stepped timeline in order details). The user asked for it. It can be driven from the existing order status; no new API should be needed.
- **Home extras not in the app today:**
  - the «پیشنهاد امروز» deal rail with a countdown to midnight
  - the «دوباره بخر» row
  - the club banner (Hami card)
  - the 3-column grid package with «مشاهده هر N کالا»

  If there is no data source, skip them or map them onto existing sections (for example, the deal rail onto `DiscountProducts`).
- **PDP brand:** the prototype guesses the brand from the name. The app has `product.brand`; use that.
- **Kilogram counters on home cards** add 1 in the prototype. Use the app's step rules, as the cart and PDP in H do.
- **StoreToast and BirthdayModal** were not designed; the app never shows them.
