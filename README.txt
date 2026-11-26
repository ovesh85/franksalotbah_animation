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
  All links point to the live franksalotbah.com pages, so the rest of the site keeps working.
