# Jewellery Shopify Theme: Prompt + Next Steps

Is file me 3 cheezein hain:

| Part | Kya hai | Kab use karna hai |
|---|---|---|
| **Part A** | Master prompt (AI ko ek baar do, ye context hai) | Abhi |
| **Part B** | Phase-wise prompts (ek ek karke do) | Abhi, code banwate time |
| **Part C** | Shopify ke next steps (account, store, upload, launch) | Baad me, jab code ready ho jaye |

---

## Kaise use karna hai (Abhi)

1. Ek empty folder banao, jaise `jewellery-theme/`
2. Usse **Claude Code** ya **Cursor** me kholo (ye tools files khud banate hain, copy-paste nahi karna padta)
3. **Part A** ka poora prompt paste karo. Is baar sirf bolo: *"Ye project context hai. Abhi code mat likho, bas confirm karo ki samajh aaya aur Phase 1 ka plan batao."*
4. Phir **Part B** ke phases ek-ek karke do (Phase 1, check, Phase 2, check ...). Ek saath poora mat banwao, quality gir jaati hai.
5. Har phase ke baad Part B ke end me diya **Review checklist** chalao.

> Chat wale Claude se bhi ho sakta hai, lekin tab har file tumhe khud banani padegi. Claude Code / Cursor best hai.

---

# PART A: Master Prompt (copy karo)

```
You are a senior Shopify theme developer and luxury-brand UI designer. Build a complete, production-quality custom Shopify theme for a premium jewellery store. Use Online Store 2.0 architecture (JSON templates, sections with schema, blocks, theme settings), Liquid, modern CSS and minimal vanilla JS. No jQuery, no frameworks, no build step required.

Start from Shopify's Dawn theme structure (you may keep its folder layout and proven patterns for cart, predictive search, variant picker, and filtering), but restyle everything so it does NOT look like Dawn or any default Shopify theme.

## 1. Project facts (placeholders, all editable from theme settings)
- Brand name: [BRAND NAME]
- Tagline: [TAGLINE]
- WhatsApp number (country code, no +): [91XXXXXXXXXX]
- Store email / phone / address: [..]
- Instagram / Facebook URLs: [..]
- Currency: INR (use Shopify money filters, never hardcode symbols)
- Market: India. Language: English (en-IN). Keep all UI strings in locales/en.default.json.

## 2. Scope
- Theme code only. I will create the store, products, collections and menus later in Shopify admin.
- Every section must work with EMPTY content (no products yet) without errors, and show tasteful placeholders (use Shopify's placeholder_svg_tag) so I can preview the design right away.
- Everything a store owner would want to change must be editable in the Theme Editor (text, images, links, colours, section order).

## 3. Design system (most important)
Goal: it must feel like a proper premium jewellery house (think Tanishq, Tiffany, Mejuri), not a template.

- Colour balance: about 80% white and soft off-white, 12% charcoal text, 8% muted champagne gold accent.
  - --color-bg: #FFFFFF
  - --color-bg-soft: #FAF8F5
  - --color-text: #1C1C1C
  - --color-text-muted: #6B6B6B
  - --color-line: #EAE4DA
  - --color-accent: #B8975A (hover #9C7A3F)
  Define as CSS variables, expose bg, text and accent as colour pickers in settings_schema.json and output them in layout/theme.liquid.
- Typography: Cormorant Garamond for headings (light/regular weight, generous size), Jost for body and UI. Load via Shopify's font system or Google Fonts with preconnect and font-display: swap. Define a clear type scale with fluid sizes (clamp). Body line-height 1.7, line length under 75 characters.
- Layout: 1200px container, large whitespace (section vertical padding 80 to 112px desktop, 56 to 72px mobile), generous gaps. Thin 1px borders, almost no shadows.
- Shapes: square or very slightly rounded corners (2px). One consistent radius everywhere.
- Buttons: primary = charcoal background, white text, gold on hover. Secondary = 1px outline. Letter-spaced, small, confident. Large touch area.
- Product images: portrait 4:5, calm hover (second image fade-in), no flashy zoom effects.
- Motion: restrained. One tasteful hero entrance, hover transitions on interactive elements, drawer and accordion animations that respond to clicks. No fade-up on every section. Respect prefers-reduced-motion.
- Imagery guidance: lots of macro product photography, soft natural light, plain light backgrounds. Make sure empty image placeholders look elegant (soft #F3EFE8 blocks).
- Make ONE memorable moment: the hero. Everything else stays quiet and disciplined.
- Copywriting: write real, specific placeholder copy for a jewellery brand (materials, craftsmanship, purity, occasions like weddings and festivals). Plain, warm, no filler. CTAs say exactly what happens ("Shop rings", "Enquire on WhatsApp").
- Fully responsive, mobile first. Must look perfect at 360px, 768px and 1280px+.

## 4. Pages and sections

### Header and footer (as section groups: header-group.json, footer-group.json)
- Announcement bar (optional text + link, dismissible)
- Header: text or image logo, main menu (from Shopify navigation, with dropdown/mega menu for collections), search (predictive), account, cart with count bubble, WhatsApp icon. Sticky. Transparent over hero on home page, turns white with thin bottom border on scroll. Mobile: drawer menu.
- Footer: logo + short brand text, 2 menus, contact info, social icons, newsletter form, payment icons, copyright, small "BIS Hallmarked" note.

### Home page (templates/index.json) with these customizable sections
1. Hero: full-width image or video, heading, subtext, 2 buttons, overlay opacity setting, text position setting.
2. Category tiles: blocks linking to collections (Rings, Necklaces, Earrings, Bracelets, Bangles), each with an image.
3. Featured collection: product grid from a chosen collection, with "View all" link.
4. Brand promises (Why choose us): 4 blocks with icon, title, text (BIS Hallmark, Handcrafted designs, Lifetime exchange, Insured delivery). Use clean thin-line SVG icons in a snippet.
5. Craftsmanship / About: image + rich text + 3 stat blocks.
6. Testimonials: blocks (quote, name, city), simple slider with arrows, keyboard accessible.
7. FAQ: accordion blocks (5 to 6 jewellery questions) with FAQPage JSON-LD.
8. Newsletter: Shopify customer form, success and error states.

### Other templates
- Collection: banner with title and description, filters (Storefront filtering), sorting, product count, pagination. Collection description text shown for SEO.
- Product: image gallery with zoom/lightbox and thumbnails, variant picker (size, metal, purity), price with compare-at, quantity, Add to cart, "Enquire on WhatsApp" button, accordions (Details, Care, Shipping and returns), "Complementary / related products".
- Cart page + cart drawer (AJAX), free-shipping progress optional via setting.
- Search results page, 404 page with links to collections.
- Contact page (page.contact.json) with native Shopify contact form.
- Generic page, blog and article templates (clean, readable), list-collections page.
- Customer account templates can stay minimal and styled to match.

## 5. Email (no external service)
- Contact form uses Shopify's native `{% form 'contact' %}` with fields: name, phone, email, message. Submissions arrive at the store's customer email.
- Handle form.posted_successfully? and form.errors with clear, calm messages (say what went wrong and how to fix it).
- Client-side validation: required fields, valid email, 10-digit Indian mobile number. Disable the button and show "Sending..." while submitting. Include aria-live for messages.
- Newsletter uses `{% form 'customer' %}` with the newsletter tag.

## 6. WhatsApp integration
- snippets/whatsapp-float.liquid: floating button bottom-right on all pages, number and on/off from theme settings, does not overlap the cart drawer or mobile bottom UI.
- Product page "Enquire on WhatsApp" builds a prefilled, URL-encoded message in Liquid:
  "Hi [BRAND], I'm interested in {{ product.title }} ({{ selected variant price | money }}). Link: {{ shop.url }}{{ product.url }}"
  and opens https://wa.me/NUMBER?text=...
- Same helper snippet for hero, contact page and footer buttons (snippets/whatsapp-link.liquid taking a message param).

## 7. SEO (use everything Shopify allows)
- snippets/meta-tags.liquid: page_title, page_description, canonical_url, Open Graph, Twitter cards, with sensible fallbacks.
- One h1 per template, logical heading hierarchy, semantic HTML landmarks (header, nav, main, footer, section, article).
- Descriptive image alt text everywhere (fallback to product title + collection).
- JSON-LD snippets:
  - Product (name, image, description, sku, brand, material, offers: price, INR, availability, url)
  - Organization + WebSite (with SearchAction) on home
  - BreadcrumbList on collection and product pages
  - JewelryStore / LocalBusiness on the contact page (address, phone, email, openingHours placeholder, sameAs)
  - FAQPage from the FAQ section
- Clean lang attribute from request.locale.iso_code, hreflang if multiple locales.
- Do not duplicate what Shopify already outputs (sitemap.xml, robots.txt, canonical). Do not add noindex unless needed.

## 8. Performance
- Images: image_url with widths + srcset + sizes, loading="lazy", hero image eager with fetchpriority="high", always set width and height (no layout shift).
- JS: all scripts deferred, small vanilla modules, no unused libraries. CSS split into base.css and per-section CSS loaded only where used (use {% stylesheet %} in sections or conditional asset_url).
- Targets: Lighthouse 90+ on Performance, Accessibility, Best Practices, SEO. LCP under 2.5s, CLS under 0.1.

## 9. Accessibility
- Keyboard accessible menus, drawers, accordions, slider, modals (focus trap, Escape to close, restore focus).
- Visible focus-visible styles, aria-labels on icon-only buttons, aria-expanded on toggles, colour contrast AA, skip-to-content link.

## 10. Code quality
- Follow Shopify theme conventions: schema with sensible defaults and presets for every section so they appear in "Add section".
- Snippets for repeated parts (product-card, price, icon, whatsapp-link, meta-tags, json-ld-*, pagination, section-heading).
- Keep Liquid readable, add short comments only where logic is non-obvious.
- No hardcoded text in sections: use locales or schema settings.
- The theme must pass `shopify theme check` with no errors.

## 11. How we will work
- I will ask for ONE phase at a time. After each phase, list the files you created or changed and anything I need to test.
- If something is missing, use a sensible placeholder and continue. Do not ask me questions unless something blocks the work.
- Never leave TODO placeholders or half-written files.
```

---

# PART B: Phase-wise Prompts (ek ek karke do)

Har phase ke baad `shopify theme dev` ka preview dekhna (Part C ke Step 6 me setup hai) ya kam se kam file structure check karna.

### Phase 1: Foundation

```
Phase 1: Foundation.
Create the theme skeleton and core system:
- layout/theme.liquid, layout/password.liquid
- config/settings_schema.json (brand info, colours, typography, WhatsApp number + toggle, social links, cart settings) and settings_data.json
- locales/en.default.json and schema locale
- assets/base.css with CSS variables, reset, typography scale, container, buttons, form fields, utility classes, focus styles
- assets/theme.js (small vanilla helpers: scroll state for header, drawer/modal helper with focus trap)
- snippets: icon (thin-line SVG set), whatsapp-link, whatsapp-float, meta-tags, section-heading, product-card (basic), price
- sections: announcement-bar, header, footer (as header-group.json and footer-group.json)
- templates/index.json that for now only renders a hero placeholder
Make the header transparent-over-hero on home and solid on scroll, with mobile drawer.
At the end, list the files created and how I should test this phase.
```

### Phase 2: Home page sections

```
Phase 2: Home page.
Build these sections with full schema, blocks, presets and elegant empty states:
hero, category-tiles, featured-collection, brand-promises, craftsmanship (about + stats), testimonials (accessible slider), faq (accordion + FAQPage JSON-LD), newsletter.
Wire them into templates/index.json in a sensible order with realistic placeholder copy for a premium jewellery brand.
Hero is the one memorable moment of the site: make it refined, with a single tasteful entrance animation. Keep other sections quiet.
List the files and what to check in the Theme Editor.
```

### Phase 3: Collection and Product pages

```
Phase 3: Collection and Product.
- templates/collection.json + sections/main-collection (banner, description, filters, sort, product count, pagination) and templates/list-collections.json
- templates/product.json + sections/main-product: gallery with thumbnails and lightbox zoom, variant picker (buttons for size/metal/purity, dropdown fallback), price + compare-at, quantity, Add to cart (AJAX with feedback), Enquire on WhatsApp button (prefilled message with product title, selected variant price and URL), accordions (Details, Care, Shipping and returns), related products section
- Product JSON-LD and BreadcrumbList JSON-LD snippets
- Improve product-card (second image on hover, badges for Sale / Sold out)
Everything must work with zero products too (no Liquid errors).
```

### Phase 4: Cart, Search, Contact and utility pages

```
Phase 4: Cart, search, contact and utility pages.
- Cart drawer (AJAX, quantity change, remove, subtotal, note) and templates/cart.json + main-cart
- Predictive search in the header + templates/search.json + main-search
- templates/page.contact.json + main-contact-form using native {% form 'contact' %} (name, phone, email, message), validation, success and error states, plus contact details, map embed setting, WhatsApp button and JewelryStore JSON-LD
- templates/404.json, templates/page.json, blog and article templates, minimal customer templates styled to match
Follow the email rules in section 5 of the master prompt.
```

### Phase 5: SEO, performance and accessibility pass

```
Phase 5: Polish pass.
Audit the whole theme against sections 7, 8 and 9 of the master prompt and fix everything that falls short:
- one h1 per page, heading order, landmarks, alt text fallbacks
- meta tags, Open Graph, Twitter, canonical, JSON-LD validity
- image srcset/sizes/width/height, lazy loading, hero priority
- JS deferred, no unused CSS/JS, per-section CSS where possible
- focus traps, aria attributes, keyboard navigation, contrast, reduced motion
Then run through every template and confirm no Liquid errors with empty store data. Give me a short report of what you changed.
```

### Phase 6: Docs and handoff

```
Phase 6: Handoff.
- Run `shopify theme check` if available, and fix all errors and warnings you can.
- Write README.md inside the theme: folder structure, theme settings explained, how to change brand details, colours and fonts, how each section works, and how a non-developer edits content in the Theme Editor.
- Add a list of the metafields or settings I need to set up in Shopify admin (if any), with exact names.
- List known limitations and optional improvements.
```

### Review checklist (har phase ke baad)

- [ ] Koi Liquid error to nahi (store empty hone par bhi)?
- [ ] Mobile (360px) pe layout toota to nahi?
- [ ] White 80% balance sahi hai, gold sirf accent me?
- [ ] Buttons, links, menu keyboard (Tab) se chal rahe hain?
- [ ] WhatsApp link sahi number aur message ke saath khul raha?
- [ ] Naye files ka naam aur folder Shopify structure ke hisaab se hai?

### Jab error aaye (Bug-fix prompt)

```
I got this error / issue:
[PASTE FULL ERROR OR DESCRIBE WHAT LOOKS WRONG, add screenshot if possible]

Context: file/page where it happens: [..]
Find the root cause, fix it, and tell me which files you changed. Do not rewrite unrelated code.
```

---

# PART C: Shopify Next Steps (Baad me karna hai)

Ye sab code ready hone ke baad. AI ye steps tumhare account me khud nahi kar sakta, tumhe karne honge.

## Step 1: Accounts

- [ ] **Shopify Partner account** banao: partners.shopify.com (free)
- [ ] Partner dashboard me **Stores > Add store > Create development store** (free, testing ke liye)
- [ ] Store ka naam, region India, aur "Build a store to test and build" select karo

## Step 2: Laptop setup

- [ ] **Node.js** (LTS), **Git** install karo
- [ ] Shopify CLI install:
  ```bash
  npm install -g @shopify/cli@latest
  ```
- [ ] Login (browser khulega):
  ```bash
  shopify auth login --store your-store.myshopify.com
  ```

## Step 3: Theme local preview

Theme folder ke andar:

```bash
shopify theme dev --store your-store.myshopify.com
```

Terminal me ek local URL milega (`http://127.0.0.1:9292`). Code badalte hi browser me live reload hoga. Shopify ka bhi ek preview link milta hai jo mobile pe khol sakte ho.

## Step 4: Theme check (code quality)

```bash
shopify theme check
```

Errors AI ko paste karke fix karwao (Bug-fix prompt use karo).

## Step 5: Store content upload (admin me)

- [ ] **Products**: title, description (unique likhna, copy-paste nahi), photos, price, SKU, weight, variants (size / metal / purity)
- [ ] **Collections**: Rings, Necklaces, Earrings, Bracelets, Bangles (har ek ka description likho, SEO me kaam aata hai)
- [ ] **Navigation**: Online Store > Navigation me Main menu aur Footer menu banao
- [ ] **Pages**: About, Contact (template: `page.contact`), FAQ ya policy pages
- [ ] **Policies**: Settings > Policies me Refund, Privacy, Terms, Shipping likho (Shopify ka generator use kar sakte ho)
- [ ] **Brand assets**: logo, favicon, social sharing image (1200x630)

## Step 6: Theme Editor me design set karo

- [ ] Online Store > Themes > Customize
- [ ] Theme settings me WhatsApp number, social links, colours check karo
- [ ] Hero image, category tiles, testimonials, FAQ text bharo
- [ ] Mobile preview me har section dekho

## Step 7: Store settings

- [ ] **Settings > General**: store name, address, currency INR, timezone, store email (contact form ka email isi pe aayega)
- [ ] **Settings > Shipping and delivery**: zones, rates, free shipping threshold
- [ ] **Settings > Taxes and duties**: GST settings (accountant se confirm karo)
- [ ] **Settings > Payments**: Razorpay / Shopify Payments / COD activate karo (KYC ke documents ready rakho)
- [ ] **Settings > Notifications**: order confirmation email templates me brand naam aur logo dekho

## Step 8: Testing

- [ ] Test order (Bogus Gateway ya test mode) karke poora flow dekho: product > cart > checkout
- [ ] Contact form submit karke check karo email aaya ya nahi
- [ ] WhatsApp buttons mobile phone pe test karo
- [ ] Alag browsers aur real mobile par test
- [ ] Lighthouse chalao (Chrome DevTools > Lighthouse)

## Step 9: Live karna

- [ ] Shopify ka paid plan lo (Basic se start)
- [ ] Theme publish: Customize wale page pe "Publish", ya
  ```bash
  shopify theme push --store your-store.myshopify.com
  ```
- [ ] **Domain connect**: Settings > Domains
- [ ] Store ka password page hatao (Online Store > Preferences)

## Step 10: Launch ke baad SEO

- [ ] **Google Search Console** me domain verify karo, sitemap submit karo: `https://yourdomain.com/sitemap.xml`
- [ ] **Google Business Profile** banao (local jewellery shop ke liye sabse important)
- [ ] **Bing Webmaster Tools** me bhi add karo
- [ ] Google ka **Rich Results Test** chalao product page pe (Product schema check)
- [ ] Shopify ke **Google & YouTube** channel app se products Google Merchant Center me bhejo
- [ ] Instagram / Facebook shop connect karo (optional)
- [ ] Har product aur collection ke SEO title + meta description bharo (Edit website SEO)

## Jewellery store ke liye extra points

- **Gold price fluctuate hota hai**: client se pehle decide kar lo ki price fixed rakhna hai ya weight-based update karna hai. Weight-based ke liye manual update ya alag app lagegi.
- **Hallmark / certificate**: product description ya metafield me BIS hallmark, purity (22K / 18K) clearly dikhao.
- **High-value orders**: COD band rakhna aur insured shipping rakhna better rehta hai.
- **Return / exchange policy** clearly likho. Jewellery me ye trust ka bada factor hai.

---

*Tip: Agar kisi phase ka output pasand na aaye, to AI ko bolo: "Is section ko redesign karo, ye generic lag raha hai. Premium jewellery brand jaisa, zyada whitespace aur refined typography ke saath."*
