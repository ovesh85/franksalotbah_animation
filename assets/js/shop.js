/* =========================================================
   Frank's A Lot — shop.js  (menu list + product detail)
   Shared shell (header, footer, cart drawer), i18n, and both page controllers.
   ========================================================= */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const isTouch = matchMedia('(hover: none)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PRODUCTS = window.FAL_PRODUCTS || [], CATS = window.FAL_CATS || [];
  const BYSLUG = Object.fromEntries(PRODUCTS.map(p => [p.slug, p]));
  const BYID = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
  const CATMAP = Object.fromEntries(CATS.map(c => [c.slug, c]));
  const WA = '97339452142';
  const SITE = 'https://franksalotbah.com';
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- dictionaries ---------- */
  const EN = {
    nav_home:'Home', nav_about:'About', nav_menu:'Menu', nav_menu_cat:'Delivery Menu by Category', nav_menu_full:'Full Delivery Menu', nav_menu_dine:'Dine-In Menu',
    nav_gallery:'Gallery', nav_zones:'Delivery Zones', nav_faq:'FAQ', nav_contact:'Contact', order_now:'Order Now',
    ft_tag1:'Bold flavors. Good vibes.', ft_tag2:'Made to crave.', ft_links:'Quick Links', ft_full:'Full Menu', ft_more:'More', ft_about:'About Us', ft_reviews:'Reviews',
    ft_hours:'Open Hours', ft_daily:'Daily', ft_time:'11 AM – 2 AM', ft_addr:'Mannai Plaza, Juffair, Manama', copy:'© 2026 Frank\'s A Lot. All rights reserved.',
    privacy:'Privacy Policy', refund:'Refund Policy', terms:'Terms', totop:'Back to top ↑',
    // shop
    s_eyebrow:'The Full Menu', s_l1:'The Menu', s_l2:'Every craving, covered.', s_side:'<b>145 dishes</b>, made fresh to order. Tap any dish to customise it and add it to your cart.',
    s_deal:'25% off — already applied', s_search:'Search tacos, burgers, wings…', s_sort:'Sort', so_feat:'Featured', so_low:'Price: low to high', so_high:'Price: high to low', so_az:'Name: A–Z',
    all:'All', dishes:'dishes', dish:'dish', best:'Best Seller', off:'25% off', add:'Add to cart', added:'Added to cart', view_cart:'View cart',
    none_t:'Nothing found', none_p:'Try a different word or pick another category.',
    cart:'Your Cart', cart_empty:'Your cart is empty', cart_empty_p:'Add a few favourites and they will show up here.', remove:'Remove', subtotal:'Total (incl. VAT)', save:'You save',
    send_wa:'Order on WhatsApp', browse:'Keep browsing', cart_note:'We confirm your order, address and delivery fee on WhatsApp.',
    crumb_menu:'Menu', pd_save:'You save', pd_vat:'Prices in Bahraini Dinar, VAT included.', pd_notes:'Special requests', pd_notes_ph:'No onions, extra sauce, allergies… tell the kitchen.',
    pd_qty:'Quantity', pd_total:'Total', pd_add:'Add to cart', pd_wa:'Order on WhatsApp', pd_site:'View on franksalotbah.com',
    pk1_t:'30–60 min', pk1_p:'Hot delivery island-wide', pk2_t:'Made to order', pk2_p:'Cooked fresh, never reheated', pk3_t:'4.1 on Google', pk3_p:'Loved by 300+ guests',
    ac1_t:'Delivery & hours', ac1_p:'We deliver across Bahrain, daily 11 AM – 2 AM. Delivery fees start from BHD 0.60 depending on your zone.', zones:'Check delivery zones',
    ac2_t:'Allergies & dietary needs', ac2_p:'Tell us about any allergy when you order, in the notes box or by calling +973 1781 1970 — the kitchen will advise.',
    ac3_t:'Customising', ac3_p:'Use the special-requests box to remove or add ingredients. Extras are confirmed on WhatsApp before we cook.',
    pair:'Pairs well with', pair_s:'Add a side or a cold drink', more_in:'More from', see_all:'See all', nf_t:'Dish not found', nf_p:'That dish is not on the menu (anymore).', nf_b:'Back to the menu',
    off_w:'OFF', wa_hi:'Hi Frank\'s A Lot! I would like to order:', wa_total:'Total', wa_note:'Note'
  };
  const AR = Object.assign({}, window.FAL_AR || {}, {
    s_eyebrow:'القائمة الكاملة', s_l1:'القائمة', s_l2:'كل ما تشتهيه.', s_side:'<b>145 صنفاً</b> طازجاً حسب الطلب. اضغط على أي طبق لتخصيصه وإضافته إلى سلتك.',
    s_deal:'خصم 25% — مُطبّق تلقائياً', s_search:'ابحث عن تاكو، برجر، أجنحة…', s_sort:'ترتيب', so_feat:'المميّز', so_low:'السعر: الأقل أولاً', so_high:'السعر: الأعلى أولاً', so_az:'الاسم: أ–ي',
    all:'الكل', dishes:'صنف', dish:'صنف', best:'الأكثر مبيعاً', off:'خصم 25%', add:'أضف للسلة', added:'تمت الإضافة للسلة', view_cart:'عرض السلة',
    none_t:'لا توجد نتائج', none_p:'جرّب كلمة أخرى أو اختر قسماً مختلفاً.',
    cart:'سلتك', cart_empty:'سلتك فارغة', cart_empty_p:'أضف بعض أطباقك المفضلة لتظهر هنا.', remove:'إزالة', subtotal:'المجموع (شامل الضريبة)', save:'وفّرت',
    send_wa:'اطلب عبر واتساب', browse:'تابع التصفح', cart_note:'نؤكد طلبك وعنوانك ورسوم التوصيل عبر واتساب.',
    crumb_menu:'القائمة', pd_save:'وفّرت', pd_vat:'الأسعار بالدينار البحريني وتشمل الضريبة.', pd_notes:'طلبات خاصة', pd_notes_ph:'بدون بصل، صلصة إضافية، حساسية… أخبر المطبخ.',
    pd_qty:'الكمية', pd_total:'المجموع', pd_add:'أضف للسلة', pd_wa:'اطلب عبر واتساب', pd_site:'عرض في franksalotbah.com',
    pk1_t:'30–60 دقيقة', pk1_p:'توصيل ساخن لكل البحرين', pk2_t:'يُحضَّر حسب الطلب', pk2_p:'طازج دائماً، لا يُعاد تسخينه', pk3_t:'4.1 على Google', pk3_p:'يحبه أكثر من 300 ضيف',
    ac1_t:'التوصيل والمواعيد', ac1_p:'نوصّل لجميع مناطق البحرين يومياً من 11 صباحاً حتى 2 صباحاً. تبدأ رسوم التوصيل من 0.60 د.ب حسب منطقتك.', zones:'تحقق من مناطق التوصيل',
    ac2_t:'الحساسية والاحتياجات الغذائية', ac2_p:'أخبرنا عن أي حساسية عند الطلب في خانة الملاحظات أو عبر الاتصال +973 1781 1970 وسيرشدك المطبخ.',
    ac3_t:'التخصيص', ac3_p:'استخدم خانة الطلبات الخاصة لإزالة المكونات أو إضافتها. نؤكد الإضافات عبر واتساب قبل الطهي.',
    pair:'يُقدَّم جيداً مع', pair_s:'أضف طبقاً جانبياً أو مشروباً بارداً', more_in:'المزيد من', see_all:'عرض الكل', nf_t:'الطبق غير موجود', nf_p:'هذا الطبق غير متوفر في القائمة.', nf_b:'العودة للقائمة',
    off_w:'خصم', wa_hi:'مرحباً فرانكس أ لوت! أرغب بطلب:', wa_total:'المجموع', wa_note:'ملاحظة'
  });
  const CAT_AR = { 'appetizers':'المقبلات','bahraini-combo-offer-box':'بوكس العروض البحرينية','best-sellers':'الأكثر مبيعاً','franks-burrito-bowls':'بولات البوريتو','corn-dogs':'كورن دوغ','fajitas':'فاهيتا','franks-burritos':'بوريتو فرانكس','franks-tacos':'تاكو فرانكس','hoagie-sandwiches':'ساندويتشات هوغي','homemade-burgers':'برجر منزلي','hot-dogs':'هوت دوغ','lemonades':'ليمونادات','m41':'M41','mocktails':'موكتيلات','salads':'سلطات','seafood':'مأكولات بحرية','sides-and-salsas':'أطباق جانبية وصلصات','signature-nachos':'ناتشوز مميزة','soft-drinks':'مشروبات غازية','soups':'شوربات','steaks':'ستيك','tex-mex-platters':'أطباق تكس مكس','vegetarian-tex-mex':'تكس مكس نباتي' };

  let lang = 'en';
  try { lang = localStorage.getItem('fal-lang') || 'en'; } catch (e) {}
  const t = k => (lang === 'ar' && AR[k]) || EN[k] || k;
  const catName = s => (lang === 'ar' && CAT_AR[s]) || (CATMAP[s] ? CATMAP[s].name : s);
  const i = k => `<span data-i18n="${k}">${EN[k]}</span>`;
  const money = n => n.toFixed(3);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const primaryCat = p => p.cats.find(c => c !== 'best-sellers' && c !== 'm41') || p.cats[0];
  const isBest = p => p.cats.includes('best-sellers');
  const hasOff = p => p.was > p.now + .0005;

  /* ---------- cart state ---------- */
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem('fal-cart') || '[]').filter(x => BYID[x.id]); } catch (e) {}
  const saveCart = () => { try { localStorage.setItem('fal-cart', JSON.stringify(cart)); } catch (e) {} };
  const cartCount = () => cart.reduce((a, x) => a + x.qty, 0);
  const cartTotal = () => cart.reduce((a, x) => a + x.qty * BYID[x.id].now, 0);
  const cartWas = () => cart.reduce((a, x) => a + x.qty * BYID[x.id].was, 0);
  function addToCart(id, qty = 1, note = '') {
    const l = cart.find(x => x.id === id && (x.note || '') === note);
    l ? l.qty += qty : cart.push({ id, qty, note });
    saveCart(); renderCart(true);
  }

  /* ---------- shell ---------- */
  const shopMain = document.body.dataset.page;
  const NAV = [['https://franksalotbah.com/', 'nav_home'], ['https://franksalotbah.com/about/', 'nav_about'], null, ['https://franksalotbah.com/gallery/', 'nav_gallery'], ['https://franksalotbah.com/delivery-zones/', 'nav_zones'], ['https://franksalotbah.com/faq/', 'nav_faq'], ['https://franksalotbah.com/contact/', 'nav_contact']];
  function shell() {
    const nav = NAV.map(n => n ? `<a href="${n[0]}" data-i18n="${n[1]}">${EN[n[1]]}</a>` : `<div class="hdr__drop"><a href="products.html" class="is-active" data-i18n="nav_menu">${EN.nav_menu}</a><div class="hdr__dropmenu"><a href="products.html" data-i18n="nav_menu_cat">${EN.nav_menu_cat}</a><a href="products.html" data-i18n="nav_menu_full">${EN.nav_menu_full}</a><a href="${SITE}/dine-in-menu/" data-i18n="nav_menu_dine">${EN.nav_menu_dine}</a></div></div>`).join('').replace('href="https://franksalotbah.com/" data-i18n="nav_home"', 'href="index.html" data-i18n="nav_home"');
    const mnav = ['index.html|nav_home', SITE + '/about/|nav_about', 'products.html|nav_menu', SITE + '/gallery/|nav_gallery', SITE + '/delivery-zones/|nav_zones', SITE + '/faq/|nav_faq', SITE + '/contact/|nav_contact'].map(x => { const [h, k] = x.split('|'); return `<a href="${h}" data-i18n="${k}">${EN[k]}</a>`; }).join('');
    document.body.insertAdjacentHTML('afterbegin', `
<div class="sloader" id="sloader" aria-hidden="true"><img src="assets/img/logo-512.png" alt=""></div>
<div class="grain" aria-hidden="true"></div>
<div class="cursor" id="cursor" aria-hidden="true"><span class="cursor__label" id="cursorLabel"></span></div>
<header class="hdr" id="hdr">
  <a href="index.html" class="hdr__logo" aria-label="Frank's A Lot home"><img src="assets/img/logo.png" alt="Frank's A Lot" width="56" height="56"></a>
  <nav class="hdr__nav" aria-label="Main">${nav}</nav>
  <div class="hdr__right">
    <button class="lang" id="langBtn" type="button" aria-label="Switch language"><span class="lang__opt" data-l="en">EN</span><span class="lang__opt" data-l="ar">ع</span><i class="lang__pill"></i></button>
    <button class="hdr__cart" id="cartBtn" type="button" aria-label="Cart"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 7h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 7Z"/><path d="M9 7V6a3 3 0 0 1 6 0v1"/></svg><span class="cbadge" id="cbadge">0</span></button>
    <a href="products.html" class="btn btn--fire magnetic hdr__cta"><span data-i18n="order_now">${EN.order_now}</span></a>
    <button class="burger" id="burger" aria-label="Menu"><i></i><i></i></button>
  </div>
</header>
<div class="mnav" id="mnav"><nav>${mnav}</nav><a href="tel:+97317811970" class="mnav__tel">+973 1781 1970</a></div>
<div class="drawer-bg" id="dbg"></div>
<aside class="drawer" id="drawer" aria-label="Cart"><div class="drawer__hd"><h3 data-i18n="cart">${EN.cart}</h3><button class="x" id="dx" aria-label="Close">✕</button></div><div class="drawer__list" id="dlist"></div><div class="drawer__ft" id="dft"></div></aside>
<div class="toast" id="toast" role="status"></div>`);
    document.body.insertAdjacentHTML('beforeend', `
<footer class="ftr">
  <div class="wrap ftr__top">
    <div class="ftr__brand"><img src="assets/img/logo.png" alt="Frank's A Lot" width="96" height="96"><p>${i('ft_tag1')}<br><em data-i18n="ft_tag2">${EN.ft_tag2}</em></p></div>
    <div class="ftr__col"><h4 data-i18n="ft_links">${EN.ft_links}</h4><a href="index.html" data-i18n="nav_home">${EN.nav_home}</a><a href="products.html" data-i18n="ft_full">${EN.ft_full}</a><a href="${SITE}/delivery-zones/" data-i18n="nav_zones">${EN.nav_zones}</a><a href="${SITE}/gallery/" data-i18n="nav_gallery">${EN.nav_gallery}</a></div>
    <div class="ftr__col"><h4 data-i18n="ft_more">${EN.ft_more}</h4><a href="${SITE}/about/" data-i18n="ft_about">${EN.ft_about}</a><a href="${SITE}/customer-reviews/" data-i18n="ft_reviews">${EN.ft_reviews}</a><a href="${SITE}/faq/" data-i18n="nav_faq">${EN.nav_faq}</a><a href="${SITE}/contact/" data-i18n="nav_contact">${EN.nav_contact}</a></div>
    <div class="ftr__col"><h4 data-i18n="ft_hours">${EN.ft_hours}</h4><p>${i('ft_daily')} · <span dir="ltr" data-i18n="ft_time">${EN.ft_time}</span></p><p data-i18n="ft_addr">${EN.ft_addr}</p><p dir="ltr">+973 1781 1970</p></div>
  </div>
  <div class="ftr__word" aria-hidden="true">FRANK'S A LOT</div>
  <div class="wrap ftr__bot"><p data-i18n="copy">${EN.copy}</p><nav><a href="${SITE}/privacy-policy/" data-i18n="privacy">${EN.privacy}</a><a href="${SITE}/refund_returns/" data-i18n="refund">${EN.refund}</a><a href="${SITE}/terms-and-conditions/" data-i18n="terms">${EN.terms}</a></nav><a href="#top" class="totop" data-i18n="totop">${EN.totop}</a></div>
</footer>
<a href="https://wa.me/${WA}" class="wa-float magnetic show" target="_blank" rel="noopener" aria-label="WhatsApp us"><svg viewBox="0 0 24 24"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7L4 20Z"/><path d="M9 9c0 3 3 6 6 6l1-1.5-2-1-1 .8c-1-.5-2-1.5-2.4-2.4l.8-1-1-2L9 9Z"/></svg></a>`);
  }

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (!reduce) {
    lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tt => lenis.raf(tt * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------- i18n ---------- */
  let onLang = () => {};
  function applyLang(l) {
    lang = l; root.lang = l; root.dir = l === 'ar' ? 'rtl' : 'ltr';
    $$('[data-i18n]').forEach(el => {
      if (el.dataset.en === undefined) el.dataset.en = el.innerHTML;
      const k = el.dataset.i18n;
      el.innerHTML = (l === 'ar' && AR[k]) ? AR[k] : el.dataset.en;
    });
    const ph = $('[data-i18n-ph]'); if (ph) ph.placeholder = t(ph.dataset.i18nPh);
    try { localStorage.setItem('fal-lang', l); } catch (e) {}
    renderCart(false); onLang();
  }

  /* ---------- cart UI ---------- */
  function toast(html) {
    const el = $('#toast'); el.innerHTML = `<i>✓</i>${html}`; el.classList.add('on');
    clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 3200);
  }
  function waLink() {
    const lines = cart.map(x => { const p = BYID[x.id]; return `• ${x.qty} × ${p.name} — BHD ${money(p.now * x.qty)}${x.note ? `\n   ${t('wa_note')}: ${x.note}` : ''}`; });
    return `https://wa.me/${WA}?text=` + encodeURIComponent(`${t('wa_hi')}\n\n${lines.join('\n')}\n\n${t('wa_total')}: BHD ${money(cartTotal())}`);
  }
  function renderCart(bump) {
    const n = cartCount(), b = $('#cbadge');
    b.textContent = n; b.classList.toggle('on', n > 0);
    if (bump && !reduce) gsap.fromTo('#cartBtn', { scale: 1 }, { scale: 1.22, duration: .18, yoyo: true, repeat: 1, ease: 'power2.out' });
    const list = $('#dlist'), ft = $('#dft');
    if (!cart.length) {
      list.innerHTML = `<div class="cempty"><b>${t('cart_empty')}</b>${t('cart_empty_p')}</div>`;
      ft.innerHTML = `<a href="products.html" class="btn btn--ghost" style="justify-content:center"><span>${t('browse')}</span></a>`; return;
    }
    list.innerHTML = cart.map((x, k) => { const p = BYID[x.id]; return `<div class="ci"><a href="product.html?p=${p.slug}"><img src="${p.img}" alt=""></a><div><h4>${esc(p.name)}</h4>${x.note ? `<small class="muted">${esc(x.note)}</small>` : ''}<div class="price"><b><small>BHD</small>${money(p.now * x.qty)}</b></div><button class="ci__rm" data-rm="${k}">${t('remove')}</button></div><div class="qty"><button data-d="-1" data-k="${k}" aria-label="-">−</button><span>${x.qty}</span><button data-d="1" data-k="${k}" aria-label="+">+</button></div></div>`; }).join('');
    const sv = cartWas() - cartTotal();
    ft.innerHTML = `${sv > .0005 ? `<div class="tot tot--s"><span>${t('save')}</span><span dir="ltr">BHD ${money(sv)}</span></div>` : ''}<div class="tot"><span>${t('subtotal')}</span><b>BHD ${money(cartTotal())}</b></div><a class="btn btn--wa" href="${waLink()}" target="_blank" rel="noopener"><span>${t('send_wa')}</span></a><small>${t('cart_note')}</small>`;
  }
  const openCart = () => { document.body.classList.add('cart-open'); lenis && lenis.stop(); };
  const closeCart = () => { document.body.classList.remove('cart-open'); lenis && lenis.start(); };
  function bindShell() {
    $('#langBtn').addEventListener('click', () => applyLang(lang === 'en' ? 'ar' : 'en'));
    $('#cartBtn').addEventListener('click', openCart); $('#dx').addEventListener('click', closeCart); $('#dbg').addEventListener('click', closeCart);
    addEventListener('keydown', e => { if (e.key === 'Escape') closeCart(); });
    $('#dlist').addEventListener('click', e => {
      const rm = e.target.closest('[data-rm]'), q = e.target.closest('[data-d]');
      if (rm) cart.splice(+rm.dataset.rm, 1);
      else if (q) { const l = cart[+q.dataset.k]; l.qty += +q.dataset.d; if (l.qty < 1) cart.splice(+q.dataset.k, 1); }
      else return;
      saveCart(); renderCart(false);
    });
    $('#burger').addEventListener('click', () => document.body.classList.toggle('menu-open'));
    $$('#mnav a').forEach(a => a.addEventListener('click', () => document.body.classList.remove('menu-open')));
    let last = 0; addEventListener('scroll', () => { const y = scrollY; $('#hdr').classList.toggle('is-hidden', y > last && y > 300 && !document.body.classList.contains('menu-open')); last = y; }, { passive: true });
    $('.totop').addEventListener('click', e => { e.preventDefault(); lenis ? lenis.scrollTo(0) : scrollTo({ top: 0, behavior: 'smooth' }); });
    if (!isTouch) {
      const cur = $('#cursor'), lab = $('#cursorLabel');
      const xT = gsap.quickTo(cur, 'x', { duration: .35, ease: 'power3' }), yT = gsap.quickTo(cur, 'y', { duration: .35, ease: 'power3' });
      addEventListener('pointermove', e => { xT(e.clientX); yT(e.clientY); });
      document.addEventListener('mouseover', e => { const el = e.target.closest('[data-cursor]'); if (el) { lab.textContent = el.dataset.cursor; cur.classList.add('is-big'); } else cur.classList.remove('is-big'); });
      $$('.magnetic').forEach(magnet);
    }
  }
  function magnet(el) {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      el.style.setProperty('--mx', x + 'px'); el.style.setProperty('--my', y + 'px');
      gsap.to(el, { x: (x - r.width / 2) * .22, y: (y - r.height / 2) * .3, duration: .4, ease: 'power3' });
    });
    el.addEventListener('pointerleave', () => gsap.to(el, { x: 0, y: 0, duration: .7, ease: 'elastic.out(1,.4)' }));
  }

  /* fly-to-cart */
  function fly(fromEl, src) {
    const to = $('#cartBtn').getBoundingClientRect(), fr = fromEl.getBoundingClientRect();
    if (reduce) return;
    const im = document.createElement('img'); im.src = src; im.className = 'fly'; document.body.appendChild(im);
    const sx = fr.left + fr.width / 2 - 32, sy = fr.top + fr.height / 2 - 32, ex = to.left + to.width / 2 - 32, ey = to.top + to.height / 2 - 32;
    gsap.set(im, { x: sx, y: sy, scale: 1 });
    gsap.timeline({ onComplete: () => im.remove() })
      .to(im, { x: (sx + ex) / 2, y: Math.min(sy, ey) - 120, scale: 1.15, duration: .38, ease: 'power2.out' })
      .to(im, { x: ex, y: ey, scale: .2, opacity: .4, duration: .5, ease: 'power2.in' });
  }

  /* tilt */
  function tilt(el, max = 9, glare = true) {
    if (isTouch || reduce) return;
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      gsap.to(el, { rotateY: (px - .5) * max * 2, rotateX: -(py - .5) * max * 2, duration: .5, ease: 'power3', transformPerspective: 1000 });
      if (glare) { el.style.setProperty('--gx', px * 100 + '%'); el.style.setProperty('--gy', py * 100 + '%'); }
    });
    el.addEventListener('pointerleave', () => gsap.to(el, { rotateX: 0, rotateY: 0, duration: .8, ease: 'elastic.out(1,.5)' }));
  }

  /* split text */
  function split(el) {
    const txt = el.dataset.raw || (el.dataset.raw = el.textContent);
    const parts = lang === 'ar' ? txt.split(/(\s+)/) : [...txt];
    el.innerHTML = parts.map(p => /^\s+$/.test(p) ? ' ' : `<span class="ch">${esc(p)}</span>`).join('');
    return $$('.ch', el);
  }
  function revealChars(chars) { if (!reduce) gsap.fromTo(chars, { yPercent: 110, rotate: 8, opacity: 0 }, { yPercent: 0, rotate: 0, opacity: 1, duration: .9, ease: 'expo.out', stagger: lang === 'ar' ? .07 : .022 }); }

  /* embers canvas */
  function embers(cv, n = 38) {
    if (reduce) return; const ctx = cv.getContext('2d'); let w, h, ps = [], raf, vis = true;
    const size = () => { const r = cv.getBoundingClientRect(); w = cv.width = r.width * devicePixelRatio; h = cv.height = r.height * devicePixelRatio; };
    size(); addEventListener('resize', size);
    const mk = (init) => ({ x: Math.random() * w, y: init ? Math.random() * h : h + 10, r: (Math.random() * 2.2 + .6) * devicePixelRatio, v: (Math.random() * .6 + .25) * devicePixelRatio, ph: Math.random() * 6.28, a: Math.random() * .6 + .3 });
    for (let k = 0; k < n; k++) ps.push(mk(true));
    new IntersectionObserver(en => { vis = en[0].isIntersecting; }).observe(cv);
    const step = () => {
      raf = requestAnimationFrame(step); if (!vis) return; ctx.clearRect(0, 0, w, h);
      ps.forEach((p, k) => { p.y -= p.v; p.ph += .02; p.x += Math.sin(p.ph) * .5 * devicePixelRatio; if (p.y < -10) ps[k] = mk(false);
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5); g.addColorStop(0, `rgba(255,170,60,${p.a})`); g.addColorStop(1, 'rgba(255,90,20,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 5, 0, 6.28); ctx.fill(); });
    }; step();
  }

  /* ---------- card ---------- */
  function card(p) {
    const c = primaryCat(p);
    return `<a class="pcard" href="product.html?p=${p.slug}" data-cursor="${lang === 'ar' ? 'عرض' : 'View'}" data-id="${p.id}">
      <div class="pcard__glare"></div>
      <div class="pcard__img"><img src="${p.img}" alt="${esc(p.name)}" loading="lazy" width="600" height="600">
        ${isBest(p) ? `<span class="tag tag--hot">🔥 ${t('best')}</span>` : ''}${hasOff(p) ? `<span class="tag tag--off">${t('off')}</span>` : ''}</div>
      <div class="pcard__body"><span class="pcard__cat">${esc(catName(c))}</span><h3>${esc(p.name)}</h3><p>${esc(p.short)}</p>
        <div class="pcard__foot"><div class="price">${hasOff(p) ? `<s>BHD ${money(p.was)}</s>` : ''}<b><small>BHD</small>${money(p.now)}</b></div>
        <button class="add" type="button" data-add="${p.id}" aria-label="${t('add')}"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button></div></div></a>`;
  }
  function bindCards(scope) {
    $$('.pcard', scope).forEach(c => { if (c._b) return; c._b = 1; tilt(c, 6); });
    if (!reduce) ScrollTrigger.batch($$('.pcard:not(.in)', scope), { start: 'top 94%', once: true, onEnter: els => gsap.to(els, { opacity: 1, y: 0, duration: .9, ease: 'expo.out', stagger: .06, onComplete() { els.forEach(e => { e.classList.add('in'); e.style.opacity = ''; e.style.transform = ''; }); } }) });
    else $$('.pcard', scope).forEach(c => c.classList.add('in'));
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-add]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const p = BYID[b.dataset.add]; const imgEl = b.closest('.pcard') ? $('img', b.closest('.pcard')) : b;
    fly(imgEl, p.img); addToCart(p.id, 1);
    b.classList.add('is-done'); setTimeout(() => b.classList.remove('is-done'), 900);
    toast(`${esc(p.name)} — ${t('added')} <a href="#" data-opencart>${t('view_cart')}</a>`);
  });
  document.addEventListener('click', e => { if (e.target.closest('[data-opencart]')) { e.preventDefault(); openCart(); } });

  /* =========================================================
     PAGE: LIST
     ========================================================= */
  function listPage() {
    const q = new URLSearchParams(location.search);
    const st = { cat: q.get('cat') || 'all', q: '', sort: 'feat' };
    const order = Object.fromEntries(CATS.map((c, k) => [c.slug, k]));
    const main = $('#app');
    const tiles = CATS.filter(c => c.count > 0);
    main.innerHTML = `
<section class="shero"><canvas id="sem"></canvas>
  <div class="wrap shero__row"><div>
    <p class="eyebrow"><span class="dot"></span>${i('s_eyebrow')}</p>
    <h1><span class="line"><span class="split" id="sh1" data-i18n="s_l1">${EN.s_l1}</span></span><span class="line line--serif"><em class="split" id="sh2" data-i18n="s_l2">${EN.s_l2}</em></span></h1></div>
    <div class="shero__side"><p data-i18n="s_side">${EN.s_side}</p><div class="shero__deal"><i>25%</i><span data-i18n="s_deal">${EN.s_deal}</span></div></div></div>
</section>
<div class="marq" aria-hidden="true"><div class="marq__in" id="marq"></div></div>
<div class="wrap">
  <div class="tools" id="tools">
    <div class="tools__top"><label class="search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="qin" type="search" autocomplete="off" data-i18n-ph="s_search" placeholder="${EN.s_search}"></label>
    <div class="sel"><select id="sort" aria-label="Sort"></select></div></div>
    <div class="chips" id="chips"></div>
  </div>
  <div class="count" id="count"></div>
  <div class="pgrid" id="grid"></div>
</div>`;
    $('#marq').innerHTML = (() => { const s = tiles.map(c => `<span>${esc(catName(c.slug))}</span>`).join(''); return s + s; })();

    function chips() {
      $('#chips').innerHTML = `<button class="chip${st.cat === 'all' ? ' is-on' : ''}" data-c="all">${t('all')} <small>${PRODUCTS.length}</small></button>` + tiles.map(c => `<button class="chip${st.cat === c.slug ? ' is-on' : ''}" data-c="${c.slug}">${esc(catName(c.slug))} <small>${c.count}</small></button>`).join('');
      $('#sort').innerHTML = [['feat', 'so_feat'], ['low', 'so_low'], ['high', 'so_high'], ['az', 'so_az']].map(([v, k]) => `<option value="${v}"${st.sort === v ? ' selected' : ''}>${t(k)}</option>`).join('');
    }
    function filtered() {
      let r = PRODUCTS.filter(p => (st.cat === 'all' || p.cats.includes(st.cat)) && (!st.q || (p.name + ' ' + p.short + ' ' + catName(primaryCat(p))).toLowerCase().includes(st.q)));
      if (st.sort === 'low') r.sort((a, b) => a.now - b.now); else if (st.sort === 'high') r.sort((a, b) => b.now - a.now); else if (st.sort === 'az') r.sort((a, b) => a.name.localeCompare(b.name));
      else r.sort((a, b) => (isBest(b) - isBest(a)) || (order[primaryCat(a)] - order[primaryCat(b)]));
      return r;
    }
    function draw(animate) {
      const r = filtered(), grid = $('#grid');
      const cc = st.cat !== 'all' ? CATMAP[st.cat] : null;
      $('#count').innerHTML = `<h2>${cc ? esc(catName(cc.slug)) : t('all')} <span>${r.length}</span></h2>${cc && lang !== 'ar' && cc.desc ? `<p>${esc(cc.desc)}</p>` : ''}`;
      const put = () => {
        grid.innerHTML = r.length ? r.map(card).join('') : `<div class="empty"><b>${t('none_t')}</b>${t('none_p')}</div>`;
        bindCards(grid); ScrollTrigger.refresh();
      };
      if (animate && !reduce && grid.children.length) gsap.to(grid.children, { opacity: 0, y: 20, duration: .22, stagger: .008, onComplete: put }); else put();
    }
    chips(); draw(false);
    $('#chips').addEventListener('click', e => {
      const b = e.target.closest('[data-c]'); if (!b) return;
      st.cat = b.dataset.c; chips(); draw(true);
      const url = new URL(location); st.cat === 'all' ? url.searchParams.delete('cat') : url.searchParams.set('cat', st.cat); history.replaceState(null, '', url);
      b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
    });
    let tm; $('#qin').addEventListener('input', e => { clearTimeout(tm); tm = setTimeout(() => { st.q = e.target.value.trim().toLowerCase(); draw(true); }, 160); });
    $('#sort').addEventListener('change', e => { st.sort = e.target.value; draw(true); });
    onLang = () => { chips(); draw(false); $('#marq').innerHTML = (() => { const s = tiles.map(c => `<span>${esc(catName(c.slug))}</span>`).join(''); return s + s; })(); split($('#sh1')); split($('#sh2')); };
    embers($('#sem'));
    return () => { const c = [...split($('#sh1')), ...split($('#sh2'))]; revealChars(c); };
  }

  /* =========================================================
     PAGE: DETAIL
     ========================================================= */
  function detailPage() {
    const slug = new URLSearchParams(location.search).get('p');
    const p = BYSLUG[slug]; const main = $('#app');
    if (!p) { main.innerHTML = `<div class="wrap"><div class="empty" style="padding-top:220px"><b>${t('nf_t')}</b>${t('nf_p')}<br><br><a class="btn btn--fire" href="products.html"><span>${t('nf_b')}</span></a></div></div>`; return () => {}; }
    document.title = `${p.name} | Frank's A Lot`;
    $('meta[name="description"]').content = `${p.name} — ${p.short || 'Made fresh to order at Frank\'s A Lot, Bahrain.'}`;
    const c = primaryCat(p);
    const rest = PRODUCTS.filter(x => x.id !== p.id);
    const sameCat = rest.filter(x => x.cats.includes(c)).slice(0, 4);
    const sidesPool = rest.filter(x => x.cats.some(k => ['sides-and-salsas', 'soft-drinks', 'lemonades', 'mocktails'].includes(k)) && !x.cats.includes(c));
    const pair = Array.from({ length: Math.min(4, sidesPool.length) }, (_, k) => sidesPool[(p.id * 7 + k * 5) % sidesPool.length]).filter((x, k, a) => a.indexOf(x) === k);
    let qty = 1;
    const sv = p.was - p.now;
    const perk = (d, k) => `<li><svg viewBox="0 0 24 24">${d}</svg><b data-i18n="${k}_t">${EN[k + '_t']}</b><span data-i18n="${k}_p">${EN[k + '_p']}</span></li>`;
    main.innerHTML = `
<div class="wrap">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html" data-i18n="nav_home">${EN.nav_home}</a><i>/</i><a href="products.html" data-i18n="crumb_menu">${EN.crumb_menu}</a><i>/</i><a href="products.html?cat=${c}" id="crc">${esc(catName(c))}</a><i>/</i><b>${esc(p.name)}</b></nav>
  <section class="pd">
    <div class="stage" id="stage"><div class="stage__ring"></div>
      <div class="stage__card" id="scard"><img src="${p.img}" alt="${esc(p.name)}" id="simg" width="900" height="900"><div class="stage__glare"></div></div>
      <canvas id="pem"></canvas>
      ${hasOff(p) ? `<div class="stamp"><div><b>25%</b><small data-i18n="off_w">OFF</small></div></div>` : ''}
    </div>
    <div class="info">
      <div class="tags"><a href="products.html?cat=${c}" id="tgc">${esc(catName(c))}</a>${isBest(p) ? `<a href="products.html?cat=best-sellers">🔥 ${t('best')}</a>` : ''}</div>
      <h1 id="pt">${esc(p.name)}</h1>
      <div class="pd__price"><b><small>BHD</small>${money(p.now)}</b>${hasOff(p) ? `<s>BHD ${money(p.was)}</s><em>${t('pd_save')} ${money(sv)}</em>` : ''}</div>
      <p class="pd__vat" data-i18n="pd_vat">${EN.pd_vat}</p>
      <p class="pd__desc">${esc(p.desc || p.short)}</p>
      <div class="buy">
        <div><label for="note" data-i18n="pd_notes">${EN.pd_notes}</label><textarea id="note" maxlength="240" data-i18n-ph="pd_notes_ph" placeholder="${EN.pd_notes_ph}"></textarea></div>
        <div class="buy__row"><div class="qty"><button type="button" id="qm" aria-label="-">−</button><span id="qv">1</span><button type="button" id="qp" aria-label="+">+</button></div>
          <button type="button" class="btn btn--fire magnetic" id="addbtn"><span data-i18n="pd_add">${EN.pd_add}</span><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div>
        <div class="buy__sum"><span data-i18n="pd_total">${EN.pd_total}</span><b id="tv">BHD ${money(p.now)}</b></div>
        <a class="btn btn--wa" id="wabtn" target="_blank" rel="noopener" style="justify-content:center"><span data-i18n="pd_wa">${EN.pd_wa}</span></a>
      </div>
      <ul class="perks">${perk('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', 'pk1')}${perk('<path d="M12 3c3 4 6 6 6 10a6 6 0 0 1-12 0c0-2 1-4 2-5 0 2 1 3 2 3 0-3 0-5 2-8Z"/>', 'pk2')}${perk('<path d="m12 3 2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7L12 3Z"/>', 'pk3')}</ul>
      <div class="acc">
        <details open><summary data-i18n="ac1_t">${EN.ac1_t}</summary><p><span data-i18n="ac1_p">${EN.ac1_p}</span> <a href="${SITE}/delivery-zones/" data-i18n="zones">${EN.zones}</a></p></details>
        <details><summary data-i18n="ac2_t">${EN.ac2_t}</summary><p data-i18n="ac2_p">${EN.ac2_p}</p></details>
        <details><summary data-i18n="ac3_t">${EN.ac3_t}</summary><p data-i18n="ac3_p">${EN.ac3_p}</p></details>
      </div>
      <p style="margin-top:20px"><a href="${p.url}" target="_blank" rel="noopener" class="muted" style="text-decoration:underline;font-size:13px" data-i18n="pd_site">${EN.pd_site}</a></p>
    </div>
  </section>
</div>
<div class="wrap">
  ${pair.length ? `<section class="rel"><div class="rel__hd"><div><p class="eyebrow"><span class="dot"></span><span data-i18n="pair_s">${EN.pair_s}</span></p><h2 class="h2" style="font-size:clamp(40px,5.5vw,76px)" data-i18n="pair">${EN.pair}</h2></div></div><div class="pgrid" id="pairGrid">${pair.map(card).join('')}</div></section>` : ''}
  ${sameCat.length ? `<section class="rel"><div class="rel__hd"><div><h2 class="h2" style="font-size:clamp(40px,5.5vw,76px)"><span data-i18n="more_in">${EN.more_in}</span> <em id="mic">${esc(catName(c))}</em></h2></div><a href="products.html?cat=${c}" class="btn btn--ghost magnetic"><span data-i18n="see_all">${EN.see_all}</span></a></div><div class="pgrid" id="catGrid">${sameCat.map(card).join('')}</div></section>` : ''}
</div>
<div class="sbar" id="sbar"><div class="price"><b><small>BHD</small>${money(p.now)}</b></div><button type="button" class="btn btn--fire" id="sadd"><span data-i18n="pd_add">${EN.pd_add}</span></button></div>`;

    const upd = () => { $('#qv').textContent = qty; $('#tv').textContent = 'BHD ' + money(p.now * qty); wa(); };
    const wa = () => { const nt = $('#note').value.trim(); $('#wabtn').href = `https://wa.me/${WA}?text=` + encodeURIComponent(`${t('wa_hi')}\n\n• ${qty} × ${p.name} — BHD ${money(p.now * qty)}${nt ? `\n   ${t('wa_note')}: ${nt}` : ''}\n\n${t('wa_total')}: BHD ${money(p.now * qty)}`); };
    $('#qm').onclick = () => { qty = Math.max(1, qty - 1); upd(); }; $('#qp').onclick = () => { qty = Math.min(50, qty + 1); upd(); };
    $('#note').addEventListener('input', wa); wa();
    const add = (btn) => { fly($('#simg'), p.img); addToCart(p.id, qty, $('#note').value.trim()); toast(`${qty} × ${esc(p.name)} — ${t('added')} <a href="#" data-opencart>${t('view_cart')}</a>`); };
    $('#addbtn').onclick = add; $('#sadd').onclick = add;
    const sb = $('#sbar'); ScrollTrigger.create({ trigger: '.buy', start: 'bottom top', onToggle: s => sb.classList.toggle('on', s.isActive || scrollY > $('.buy').offsetTop + 400) });
    tilt($('#scard'), 8); tilt($('#stage'), 0, false);
    $('#stage').addEventListener('pointermove', e => { if (isTouch || reduce) return; const r = $('#stage').getBoundingClientRect(); gsap.to('#simg', { x: -((e.clientX - r.left) / r.width - .5) * 24, y: -((e.clientY - r.top) / r.height - .5) * 24, duration: .6, ease: 'power3' }); });
    if (!reduce) gsap.to('#simg', { yPercent: 3, scale: 1.16, duration: 6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    embers($('#pem'), 24);
    bindCards(main);
    onLang = () => {
      main.dataset.rebuild = '1';
      // re-render dynamic strings that depend on language
      $('#crc').textContent = $('#tgc').textContent = catName(c); const m = $('#mic'); if (m) m.textContent = catName(c);
      $$('.pcard').forEach(e => { const x = BYID[e.dataset.id]; e.outerHTML = card(x); }); bindCards(main);
      $('#pt').textContent = p.name; split($('#pt')); wa();
    };
    return () => { revealChars(split($('#pt')));
      if (!reduce) { gsap.from('.info > *:not(h1)', { y: 34, opacity: 0, duration: .9, ease: 'expo.out', stagger: .07, delay: .25 }); gsap.from('.stage__card', { clipPath: 'inset(12% 12% 12% 12% round 60px)', scale: .92, opacity: 0, duration: 1.2, ease: 'expo.out' }); gsap.from('.stamp', { scale: 0, rotate: -90, duration: 1, ease: 'back.out(2)', delay: .7 }); } };
  }

  /* ---------- boot ---------- */
  shell(); bindShell();
  const intro = shopMain === 'detail' ? detailPage() : listPage();
  applyLang(lang);
  document.body.classList.add('ready');
  const sl = $('#sloader');
  const go = () => { gsap.to(sl, { clipPath: 'circle(0% at 50% 50%)', duration: .8, ease: 'expo.inOut', delay: reduce ? 0 : .35, onComplete: () => { sl.remove(); intro(); ScrollTrigger.refresh(); } }); };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(go);
})();
