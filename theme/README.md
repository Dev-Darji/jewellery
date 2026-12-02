# Atelier: Shopify theme for a jewellery store

Atelier is a custom Shopify Online Store 2.0 theme for a fine jewellery brand. It is written in Liquid, CSS and vanilla JavaScript. It has no build step and no npm dependencies: every file in this folder is uploaded to Shopify as it is.

The look is mostly white with charcoal text, and a champagne gold (`#B8975A`) used only as an accent. Headings use Cormorant Garamond and body text uses Jost. Product images are portrait (4:5).

---

## 1. Folder structure

```
theme/
├── assets/      CSS and JavaScript (one CSS file per section, loaded only where used)
├── config/      settings_schema.json (Theme settings panel) and settings_data.json (saved values)
├── layout/      theme.liquid (every page) and password.liquid (coming-soon page)
├── locales/     en.default.json (storefront text) and en.default.schema.json (Theme Editor labels)
├── sections/    building blocks you add, remove and reorder in the Theme Editor
├── snippets/    reusable pieces (icons, product card, price, WhatsApp link, JSON-LD)
└── templates/   JSON templates per page type, plus customers/ and gift_card.liquid
```

### Key assets

| File | Purpose |
| --- | --- |
| `base.css` | Design tokens (colours, type scale, spacing), reset, buttons, forms, drawers, product card |
| `theme.js` | Drawer helper (focus trap, Escape to close, scroll lock), sticky header, accordions, quantity steppers |
| `cart.js` | AJAX cart: add, change quantity, remove and note, with re-rendering of the drawer and cart page |
| `product.js` | Gallery, lightbox, variant picker (uses the Section Rendering API) |
| `facets.js` | Collection filters and sorting without full page reloads |
| `predictive-search.js` | Search-as-you-type in the header |
| `slider.js` | Testimonials slider (arrows, keyboard, swipe) |
| `contact-form.js` | Client-side validation for the contact form (Indian mobile number format) |
| `customer.js` | Address book: country/state selects, edit and delete |

---

## 2. Theme settings (Online Store > Themes > Customize > Theme settings)

| Group | Settings |
| --- | --- |
| **Brand** | Brand name, tagline, logo, logo width, favicon |
| **Colours** | Background, soft background, text, muted text, lines, accent, accent hover |
| **Typography** | Heading size scale and body size scale (the fonts themselves are fixed, see section 4) |
| **Store contact** | Phone, email, address, opening hours (used in the footer and on the contact page) |
| **WhatsApp** | Enable, number (with country code, for example `919876543210`), floating button, default message |
| **Social media** | Instagram, Facebook, YouTube, Pinterest URLs. Empty fields are hidden |
| **Cart** | Drawer or page, order note, free-shipping progress bar and its threshold in rupees |
| **Product cards** | Show the second product image on hover |

### Changing brand details
1. Go to **Customize > Theme settings > Brand** and set the brand name, tagline and logo.
2. Under **Store contact**, add the phone number, email, address and opening hours. They appear in the footer, on the contact page and in the search-engine data (JSON-LD).
3. Under **WhatsApp**, enter the number with the country code and no `+` or spaces. Every "Enquire on WhatsApp" button uses it.

### Changing colours
Use **Theme settings > Colours**. Keep the background white or near-white and use the accent only for small details. Every colour in the theme comes from these settings through CSS variables, so there is nothing to change in code.

---

## 3. Sections

### Home page (`templates/index.json`)
| Section | What it does |
| --- | --- |
| Hero | Full-width image or muted video with heading, text and two buttons. The second button can open WhatsApp. When it is the first section on the page, its heading becomes the page's h1 and its image loads first. |
| Category tiles | Portrait tiles linking to collections, such as rings, necklaces and earrings |
| Featured collection | A grid of products from one collection |
| Brand promises | Icon blocks: BIS hallmark, handcrafted, lifetime exchange, insured delivery |
| Craftsmanship story | Image, text and up to 3 highlights (for example "22K & 18K") |
| Testimonials | Customer quotes in an accessible slider |
| FAQ | Questions and answers, published to Google as FAQ structured data |
| Newsletter | Email sign-up (a Shopify customer with the "newsletter" tag) |

### Header and footer (section groups)
- **Announcement bar**: a short message with an optional link, which visitors can dismiss.
- **Header**: logo, main menu with mega menu, search, account and bag. The "Transparent over the hero" option makes the header sit over the home-page hero image and turn white on scroll.
- **Footer**: newsletter band, brand and contact details, two menus, social links, policies and payment icons. "Hide newsletter on the home page" is on by default, so the home page doesn't show two sign-up forms.

### Other templates
| Template | Section(s) |
| --- | --- |
| Collection | `main-collection`: banner, filters, sorting, product count, pagination, SEO description |
| All collections | `main-list-collections` |
| Product | `main-product` (gallery, variants, price, quantity, Add to bag, Enquire on WhatsApp, collapsible tabs) and `related-products` |
| Cart | `main-cart`, plus the `cart-drawer` on every other page |
| Search | `main-search` and `predictive-search` (header) |
| Contact (`page.contact`) | `main-contact-form`: native Shopify contact form, store details, map, LocalBusiness data |
| Page / Blog / Article | `main-page`, `main-blog`, `main-article` |
| 404 | `main-404`: search box and suggested collections |
| Customers | login, register, account, order, addresses, activate, reset password |
| Password | `main-password`: coming-soon page with newsletter and owner login |
| Gift card | `gift_card.liquid`: balance, code, QR code, print |

---

## 4. Editing content without code (Theme Editor)

1. In Shopify admin, open **Online Store > Themes** and click **Customize**.
2. Use the page selector at the top to switch between Home page, Products, Collections and so on.
3. Click a section in the left sidebar to edit its text and images. Drag the handle to reorder sections. Use **Add section** to add more.
4. Inside a section, **Add block** adds another tile, question, testimonial or promise.
5. Click **Save**. Nothing is visible to customers until you save, and to publish this theme you click **Publish** on the Themes page.

**Tips**
- Upload images at least 1600 px wide. Use portrait (4:5) images for products and category tiles.
- Fill in the **Alt text** for every product image (Products > image > Add alt text). It helps SEO and screen-reader users.
- Use **Content > Menus** to build the main menu (the `main-menu` handle) and the footer menus.

### Fonts
The fonts are Cormorant Garamond (headings) and Jost (body), loaded from Google Fonts in `snippets/head-styles.liquid`. To change them, edit the Google Fonts link in that snippet and the `--font-heading` and `--font-body` variables at the top of `assets/base.css`.

---

## 5. Set up in Shopify admin

### Product metafields
Create these in **Settings > Custom data > Products > Add definition**. Use the namespace and key exactly as shown. Every one is optional: rows without a value are hidden.

| Name | Namespace and key | Type | Example |
| --- | --- | --- | --- |
| Metal | `custom.metal` | Single line text | 18K Yellow Gold |
| Purity | `custom.purity` | Single line text | 750 (18K) / BIS Hallmarked |
| Gross weight | `custom.gross_weight` | Decimal | 6.42 |
| Net weight | `custom.net_weight` | Decimal | 5.80 |
| Stone details | `custom.stone_details` | Single line text | 0.50 ct round diamond, VS-GH |
| Certification | `custom.certification` | Single line text | IGI certified |

Weights are shown with a "g" suffix. **Metal** is also sent to Google as the product material. When it is empty, the theme uses a "Metal" or "Material" variant option instead.

### Product variants
For the variant picker to show buttons, name the options clearly, such as **Metal**, **Size** or **Purity**. A long list such as ring sizes 5 to 25 is easier to use as a dropdown: set **Product information > Variant picker > Dropdown**.

### Other admin setup
- **Search & Discovery app**: set up collection filters (metal, price, availability). Complementary products are set here too.
- **Menus**: `main-menu` for the header, plus two footer menus chosen in the footer section.
- **Pages**: create a "Contact" page and assign it the `page.contact` template.
- **Customer accounts**: the customer templates support classic accounts. If you use new customer accounts, Shopify hosts those pages itself.

---

## 6. Development workflow

```bash
npm install -g @shopify/cli
shopify theme dev --store your-store.myshopify.com --path theme   # local preview with hot reload
shopify theme check --path theme                                  # lint
shopify theme push --unpublished --path theme                     # upload as a new draft theme
```

---

## 7. Known limitations

- **One h1 on the home page** comes from the hero. If the hero is removed or moved down, the home page has no h1. Keep a hero (or another heading-led section) first.
- **Fonts load from Google Fonts.** Theme check reports this as a `RemoteAsset` warning. Self-hosting the font files in `assets/` would remove a third-party request.
- **Single language (English).** All text is in `locales/`, so adding Hindi or Gujarati means adding `hi.json` and similar files.
- **Prices are not calculated from the gold rate.** Pricing comes from Shopify. Live gold-rate pricing needs an app.
- **The map on the contact page** is a Google Maps embed. It loads only when a map location is set, and lazily.
- **Classic customer accounts only** (see section 5).

## 8. Optional improvements

- Self-hosted, subset fonts for a faster first paint.
- Product "Try at home" or "Book a video call" block linking to a booking app.
- Ring-size guide modal on the product page.
- Wishlist (needs an app or a customer metafield).
- Live gold-rate ticker in the announcement bar (needs an app or API).
- Additional languages (Hindi, Gujarati).
- Quick-view modal on product cards.
