FRANK'S A LOT — Home page redesign (static HTML)
=================================================

HOW TO VIEW
  The scroll film loads image frames, so open it through a local web server (not by double-clicking):
    npx http-server .      or      python3 -m http.server 8080
  then visit http://localhost:8080
  Upload the whole folder as-is to any web host and it works.

LANGUAGES
  English is the default. The EN / ع pill in the header switches to Arabic (full RTL layout).
  Arabic text lives in assets/js/i18n.js; English lives in index.html (elements with data-i18n="key").
  The visitor's choice is remembered in the browser.

STRUCTURE
  index.html
  assets/css/style.css
  assets/js/app.js        – animations (GSAP + ScrollTrigger + Lenis, bundled in assets/vendor)
  assets/js/i18n.js       – Arabic dictionary
  assets/img/             – logo, category photos (from franksalotbah.com), journey icons
  assets/video/hero.mp4   – hero loop (hero-m.mp4 used on phones)
  assets/seq/d, seq/m     – 247 WebP frames for the "Birria Tacos Supreme" making-of film (desktop / mobile)

SECTIONS
  Preloader · Header (glass pill, dropdown, language toggle, mobile circle menu) · Hero (video, embers, split headline,
  25% sticker, rotating scroll stamp) · Statement (words light up on scroll) · The Making (5-chapter scroll film with heat meter
  and clickable rail) · Signature Favorites (pinned 3D horizontal gallery) · Our Journey (drawing path + chili) · Google rating ·
  How to Order · Delivery CTA · Contact · Footer

NOTES
  The scroll film and hero video were generated with AI from your Birria Tacos photo — swap in real kitchen footage any time
  (keep the frame names f_0001.webp … and update data-seq-d / data-seq-m on <body>).
  Page links are placeholders (href="#") — point them to your pages when you build them.


MENU PAGES (added)
  products.html           – menu list: category chips, search, sort, 3D-tilt cards, add-to-cart with fly animation, cart drawer
  product.html?p=<slug>   – product detail: tilt/parallax image, qty, special requests, WhatsApp order, pairings, related dishes
  assets/js/products.js   – 145 dishes + 23 categories pulled from franksalotbah.com's public product feed (prices BHD, 25% off applied)
  assets/img/menu/        – product photos (WebP)
  assets/js/shop.js, assets/css/shop.css
  Cart is stored in the browser (localStorage); checkout sends the order to WhatsApp +973 3945 2142.
  To refresh prices/dishes, re-fetch /wp-json/wc/store/v1/products and regenerate products.js.
