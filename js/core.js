/* الأساس المشترك: الهيدر، الفوتر، السلة، نافذة المنتج، التخزين */
(function () {
  const C = window.MAHAL;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const ar = n => Number(n).toLocaleString('ar-EG', { useGrouping: false });
  const money = n => `${Number(n).toLocaleString('ar-EG')} جنيه`;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const latin = s => String(s).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
  const mem = {};
  const store = {
    get(k, d) { try { const v = localStorage.getItem('mahal.' + k); return v ? JSON.parse(v) : (k in mem ? mem[k] : d); } catch { return k in mem ? mem[k] : d; } },
    set(k, v) { mem[k] = v; try { localStorage.setItem('mahal.' + k, JSON.stringify(v)); } catch { /* التخزين مقفول: نكمل من الذاكرة */ } }
  };
  const motion = document.documentElement.classList.contains('motion');

  /* ---------- الوقت ---------- */
  function shopNow() { // الوقت الحالي في القاهرة كتاريخ محلي
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: C.timeZone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(new Date()).map(x => [x.type, +x.value]));
    return new Date(p.year, p.month - 1, p.day, p.hour, p.minute);
  }
  function clock(h, m = 0) {
    h = ((h % 24) + 24) % 24;
    const part = h < 5 ? 'بالليل' : h < 12 ? 'الصبح' : h < 16 ? 'الضهر' : h < 19 ? 'العصر' : 'بالليل';
    const hh = h % 12 || 12;
    return `${ar(hh)}${m ? ':' + ar(m).padStart(2, '٠') : ''} ${part}`;
  }
  function openState() {
    const n = shopNow(); let h = n.getHours() + n.getMinutes() / 60;
    if (h < C.closeHour - 24) h += 24;
    const open = h >= C.openHour && h < C.closeHour;
    return { open, h, text: open ? `فاتحين دلوقتي لحد ${clock(C.closeHour)}` : `قافلين دلوقتي، بنفتح ${clock(C.openHour)}` };
  }

  /* ---------- السلة ---------- */
  const listeners = [];
  const defaults = it => Object.fromEntries((it.opts || []).filter(g => g.type === 'one').map(g => [g.id, g.options[0].id]));
  const picked = (it, opts) => (it.opts || []).flatMap(g => g.options.filter(o => g.type === 'one' ? opts[g.id] === o.id : (opts[g.id] || []).includes(o.id)).map(o => ({ g, o })));
  const cart = {
    lines: store.get('cart', []).filter(l => window.item(l.id)),
    unit: l => { const it = item(l.id); return it.price + picked(it, l.opts).reduce((s, x) => s + x.o.add, 0); },
    desc: l => picked(item(l.id), l.opts).map(x => x.o.id === 'none' && x.g.id !== 'sweet' ? '' : x.g.id === 'warm' ? (x.o.id === 'yes' ? 'متسخّن' : 'من غير تسخين') : x.g.id === 'spice' && x.o.id === 'plain' ? '' : x.g.id === 'milk' ? 'لبن ' + x.o.label : x.o.label).filter(Boolean).join('، '),
    count: () => cart.lines.reduce((s, l) => s + l.qty, 0),
    total: () => cart.lines.reduce((s, l) => s + l.qty * cart.unit(l), 0),
    add(id, opts, qty = 1, note = '') {
      const it = item(id); if (!it) return; opts = opts || defaults(it);
      const key = id + JSON.stringify(opts) + note;
      const f = cart.lines.find(l => l.key === key);
      if (f) f.qty = Math.min(20, f.qty + qty); else cart.lines.push({ key, id, opts, qty, note });
      cart.save();
    },
    qty(key, d) { const l = cart.lines.find(x => x.key === key); if (!l) return; l.qty = Math.min(20, l.qty + d); if (l.qty < 1) cart.lines = cart.lines.filter(x => x !== l); cart.save(); },
    clear() { cart.lines = []; cart.save(); },
    save() { store.set('cart', cart.lines); listeners.forEach(f => f()); }
  };

  /* ---------- أيقونات ---------- */
  const I = {
    bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8.5h14l-1 11.5H6L5 8.5Z"/><path d="M9 11V7a3 3 0 0 1 6 0v4"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>',
    trash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/></svg>'
  };
  const logo = (tail = 'هل') => `<span class="kw" aria-hidden="true"><span>م&zwj;</span><i></i><span>&zwj;${tail}</span></span>`;

  /* ---------- الهيكل ---------- */
  const page = document.body.dataset.page;
  const nav = [['index.html', 'الرئيسية', 'home'], ['menu.html', 'المنيو', 'menu'], ['mix.html', 'اعمل كوبايتك', 'mix'], ['reserve.html', 'احجز ترابيزة', 'reserve'], ['order.html', 'طلباتي', 'order']];
  const links = nav.map(([h, t, p]) => `<a href="${h}"${p === page ? ' aria-current="page"' : ''}>${t}</a>`).join('');

  document.body.insertAdjacentHTML('afterbegin', `
  <a class="skip" href="#main">روح للمحتوى</a>
  <header class="head" id="head">
    <a class="logo" href="index.html" aria-label="مهل، الرئيسية">${logo()}</a>
    <nav class="nav" aria-label="الأقسام">${links}</nav>
    <div class="head-end">
      <button class="cart-btn" type="button" data-open-cart aria-label="افتح السلة">${I.bag}<span class="cart-n" hidden></span></button>
      <button class="burger" type="button" aria-expanded="false" aria-controls="mnav" aria-label="القائمة"><i></i><i></i></button>
    </div>
  </header>
  <div class="mnav" id="mnav" inert>
    <nav aria-label="القائمة">${links}</nav>
    <p class="mnav-foot"><span data-open-state></span><br>${esc(C.area)}</p>
  </div>`);

  const social = [
    C.whatsapp && `<a href="https://wa.me/${C.whatsapp}" target="_blank" rel="noopener">واتساب</a>`,
    C.phone && `<a href="tel:${C.phone}" dir="ltr">${C.phone}</a>`,
    C.instagram && `<a href="${C.instagram}" target="_blank" rel="noopener">انستجرام</a>`
  ].filter(Boolean).join('');
  document.body.insertAdjacentHTML('beforeend', `
  <footer class="foot" data-tone="dark">
    <div class="foot-top">
      <p class="foot-line">الكرسي بتاعك مستنيك.<br>ومحدش هيقولك «هتطلب حاجة تانية؟»</p>
      <div class="foot-cols">
        <div><h2>الموقع</h2>${links}</div>
        <div><h2>المكان</h2><a href="${C.mapUrl}" target="_blank" rel="noopener">${esc(C.area)}، افتح الخريطة</a><span>كل يوم من ${clock(C.openHour)} لـ ${clock(C.closeHour)}</span><span data-open-state></span>${social}</div>
        <div><h2>الموقع بيتحرك</h2><button type="button" class="linkish" data-motion>${motion ? 'وقّف الحركة' : 'شغّل الحركة'}</button><button type="button" class="linkish" data-top>ارجع لأول الصفحة</button></div>
      </div>
    </div>
    <div class="foot-word" aria-hidden="true">${logo()}</div>
  </footer>
  <dialog class="drawer" id="cart" aria-labelledby="cart-h" data-lenis-prevent></dialog>
  <dialog class="sheet" id="sheet" aria-labelledby="sheet-h" data-lenis-prevent></dialog>
  <div class="toast" role="status" aria-live="polite"></div>`);

  $$('[data-open-state]').forEach(e => { const s = openState(); e.textContent = s.text; e.classList.toggle('is-open', s.open); });

  /* ---------- النوافذ ---------- */
  function openDialog(d) { if (!d.open) { d.showModal(); document.documentElement.classList.add('locked'); window.lenis?.stop(); } }
  function closeDialog(d) { d.close(); }
  $$('dialog').forEach(d => {
    d.addEventListener('close', () => { if (d.contains(toastEl)) { hideToast(); document.body.append(toastEl); } if (!$('dialog[open]')) { document.documentElement.classList.remove('locked'); window.lenis?.start(); } });
    d.addEventListener('mousedown', e => { if (e.target === d) closeDialog(d); });
  });

  const stepper = (q, a) => `<div class="step"><button type="button" ${a}="-1" aria-label="${q === 1 ? 'شيل' : 'قلّل'}">${q === 1 && a === 'data-q' ? I.trash : I.minus}</button><output aria-live="polite">${ar(q)}</output><button type="button" ${a}="1" aria-label="زوّد"${q >= 20 ? ' disabled' : ''}>${I.plus}</button></div>`;

  function renderCart() {
    const n = cart.count(), b = $('.cart-n');
    b.hidden = !n; b.textContent = ar(n);
    $('.cart-btn').setAttribute('aria-label', n ? `افتح السلة، فيها ${ar(n)}` : 'افتح السلة، فاضية');
    const d = $('#cart'), keep = document.activeElement?.closest?.('[data-key]')?.dataset.key, dir = document.activeElement?.dataset?.q, y = $('.drawer-list', d)?.scrollTop;
    d.innerHTML = `<div class="drawer-in">
      <div class="drawer-head"><h2 id="cart-h">سلتك</h2><button type="button" class="icon-btn" data-close aria-label="اقفل السلة">${I.close}</button></div>
      ${n ? `<ul class="drawer-list">${cart.lines.map(l => { const it = item(l.id); return `<li data-key="${esc(l.key)}"><img src="${it.img}" alt="" width="72" height="90"><div><h3>${it.name}</h3><p>${esc(cart.desc(l))}${l.note ? `<br>«${esc(l.note)}»` : ''}</p><div class="row">${stepper(l.qty, 'data-q')}<b>${money(l.qty * cart.unit(l))}</b></div></div></li>`; }).join('')}</ul>
      <div class="drawer-foot"><div class="row total"><span>المجموع</span><b>${money(cart.total())}</b></div><a class="btn btn-ink wide" href="checkout.html">كمّل الطلب</a><button type="button" class="linkish" data-empty>فضّي السلة</button></div>`
      : `<div class="empty"><img src="assets/img/cup.webp" alt="" width="220"><p>لسه مفيش حاجة هنا. خد وقتك واختار.</p><a class="btn btn-ink" href="menu.html">شوف المنيو</a></div>`}
    </div>`;
    if (y) $('.drawer-list', d) && ($('.drawer-list', d).scrollTop = y);
    if (d.open && keep) ($$('[data-key]', d).find(x => x.dataset.key === keep)?.querySelector(`[data-q="${dir}"]`) || $('[data-close]', d)).focus();
  }
  listeners.push(renderCart);

  // الرسالة لازم تبقى جوه النافذة المفتوحة، وإلا مش هتتداس
  let toastT; const toastEl = $('.toast');
  const hideToast = () => toastEl.classList.remove('on');
  function toast(msg, action, run) {
    const t = toastEl, host = $('dialog[open]') || document.body; if (t.parentNode !== host) { hideToast(); host.append(t); }
    t.innerHTML = `<span>${msg}</span>`;
    if (action) { const b = document.createElement('button'); b.type = 'button'; b.textContent = action; run ? b.addEventListener('click', () => { hideToast(); run(); }) : b.setAttribute('data-open-cart', ''); t.append(b); }
    void t.offsetWidth; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(hideToast, run ? 6000 : 3600);
  }

  function fly(from, src) {
    const b = $('.cart-btn'); $('#head').classList.remove('up');
    b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
    if (!motion || !from || !src) return;
    const a = from.getBoundingClientRect(), z = b.getBoundingClientRect(); if (!a.width) return;
    const s = Math.min(150, a.width), g = new Image(); g.src = src; g.className = 'fly'; g.alt = '';
    g.style.cssText = `width:${s}px;height:${s * 1.25}px;left:${a.left + a.width / 2 - s / 2}px;top:${a.top + a.height / 2 - s * .62}px`;
    document.body.append(g);
    const dx = z.left + z.width / 2 - (a.left + a.width / 2), dy = z.top + z.height / 2 - (a.top + a.height / 2);
    g.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx * .45}px,${dy * .75 - 40}px) scale(.55) rotate(-8deg)`, opacity: 1, offset: .55 }, { transform: `translate(${dx}px,${dy}px) scale(.08)`, opacity: .4 }], { duration: 750, easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = () => g.remove();
  }
  function quickAdd(ids, from) {
    ids.forEach(id => cart.add(id));
    fly(from, item(ids[0]).img);
    navigator.vibrate?.(8); toast(ids.length > 1 ? `اتضاف ${ids.map(i => item(i).name).join(' و')}` : `اتضاف ${item(ids[0]).name}`, 'شوف السلة');
  }

  /* ---------- نافذة المنتج ---------- */
  let cur;
  // الصورة تكبر من مكانها في الصفحة لحد نافذة المنتج
  function openItem(id, from) {
    const r = from?.getBoundingClientRect();
    if (!motion || !document.startViewTransition || !r?.width || r.bottom < 80 || r.top > innerHeight - 40) return showItem(id);
    const H = document.documentElement; H.classList.add('vt'); from.style.viewTransitionName = 'pic';
    const t = document.startViewTransition(async () => { from.style.viewTransitionName = ''; showItem(id); const im = $('.sheet-img'); im.style.viewTransitionName = 'pic'; try { await im.decode(); } catch { /* هتظهر لما تحمّل */ } });
    t.ready.catch(() => {}); t.finished.catch(() => {}).then(() => { H.classList.remove('vt'); const im = $('.sheet-img'); if (im) im.style.viewTransitionName = ''; });
  }
  function showItem(id) {
    const it = item(id); if (!it) return;
    cur = { it, opts: defaults(it), qty: 1 };
    const d = $('#sheet');
    d.innerHTML = `<div class="sheet-in"><img class="sheet-img" src="${it.img}" alt="${it.name}" width="960" height="1200">
      <form class="sheet-body" method="dialog"><button type="button" class="icon-btn sheet-x" data-close aria-label="اقفل">${I.close}</button>
      <h2 id="sheet-h">${it.name}</h2><p class="lede">${it.note}</p>
      ${(it.opts || []).map(g => `<fieldset><legend>${g.label}</legend><div class="chips">${g.options.map((o, i) => `<label class="chip"><input type="${g.type === 'one' ? 'radio' : 'checkbox'}" name="${g.id}" value="${o.id}"${g.type === 'one' && !i ? ' checked' : ''}><span>${o.label}${o.add ? ` <small>+${ar(o.add)}</small>` : ''}</span></label>`).join('')}</div></fieldset>`).join('')}
      <label class="field"><span>ملحوظة للباريستا</span><input name="note" maxlength="80" placeholder="مثلاً: سخنة زيادة" autocomplete="off"></label>
      <div class="sheet-foot"><div data-stepper></div><button type="submit" class="btn btn-ink" data-add-sheet></button></div></form></div>`;
    const f = $('form', d);
    const paint = () => { $('[data-stepper]', d).innerHTML = stepper(cur.qty, 'data-sq'); $('[data-sq="-1"]', d).disabled = cur.qty === 1; $('[data-add-sheet]', d).innerHTML = `<span>ضيف للسلة</span><b>${money(cur.qty * cart.unit({ id: it.id, opts: cur.opts }))}</b>`; };
    f.addEventListener('change', () => { (it.opts || []).forEach(g => { cur.opts[g.id] = g.type === 'one' ? f.elements[g.id].value : $$(`[name=${g.id}]:checked`, f).map(x => x.value); }); paint(); });
    f.addEventListener('click', e => { const b = e.target.closest('[data-sq]'); if (!b) return; const s = b.dataset.sq; cur.qty = Math.max(1, Math.min(20, cur.qty + +s)); paint(); ($(`[data-sq="${s}"]:not(:disabled)`, d) || $('[data-sq="1"]', d)).focus(); });
    f.addEventListener('submit', e => { e.preventDefault(); cart.add(it.id, { ...cur.opts }, cur.qty, f.elements.note.value.trim()); const img = $('.sheet-img', d); closeDialog(d); fly(img.getBoundingClientRect().width ? img : $('.cart-btn'), it.img); toast(`اتضاف ${it.name}`, 'شوف السلة'); });
    paint(); openDialog(d); d.scrollTop = 0;
  }

  /* الموبايل: اسحب النافذة لتحت عشان تقفلها */
  {
    const d = $('#sheet'); let y0 = null, t0, dy = 0;
    d.addEventListener('pointerdown', e => { if (innerWidth < 700 && e.target.matches('.sheet-img')) { y0 = e.clientY; t0 = performance.now(); dy = 0; e.target.setPointerCapture(e.pointerId); d.style.transition = 'none'; } });
    d.addEventListener('pointermove', e => { if (y0 === null) return; dy = e.clientY - y0; d.style.transform = `translateY(${dy > 0 ? dy : dy * .12}px)`; });
    const up = () => { if (y0 === null) return; const v = dy / (performance.now() - t0); y0 = null; void d.offsetWidth; d.style.transition = ''; if (dy > 120 || (dy > 24 && v > .55)) closeDialog(d); d.style.transform = ''; };
    d.addEventListener('pointerup', up); d.addEventListener('pointercancel', up);
  }
  /* المنيو على الموبايل: السلة دايماً تحت إيدك */
  if (page === 'menu') {
    document.body.insertAdjacentHTML('beforeend', '<button type="button" class="btn btn-ink cbar off" data-open-cart><span></span><b></b></button>');
    const paint = () => { const n = cart.count(), b = $('.cbar'); b.classList.toggle('off', !n); document.body.classList.toggle('cbar-on', !!n); if (n) { $('span', b).textContent = `شوف السلة (${ar(n)})`; $('b', b).textContent = money(cart.total()); } };
    listeners.push(paint); paint();
  }

  // الصور اللي بتحمّل متأخر تظهر بتلاشي بدل ما تنط
  document.addEventListener('load', e => { if (e.target.matches?.('main img[loading=lazy]')) e.target.animate([{ opacity: 0 }, {}], { duration: 500, easing: 'ease-out' }); }, true);

  /* ---------- أحداث عامة ---------- */
  const burger = $('.burger'), mnav = $('#mnav');
  const setNav = o => { burger.setAttribute('aria-expanded', o); mnav.inert = !o; document.documentElement.classList.toggle('nav-open', o); o ? window.lenis?.stop() : window.lenis?.start(); };
  burger.addEventListener('click', () => setNav(burger.getAttribute('aria-expanded') !== 'true'));
  matchMedia('(min-width: 900px)').addEventListener('change', e => e.matches && setNav(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { setNav(false); burger.focus(); } });

  document.addEventListener('click', e => {
    const t = e.target.closest('button,a,[data-item]'); if (!t) return;
    if (t.matches('[data-open-cart]')) { setNav(false); $('#sheet').open && closeDialog($('#sheet')); renderCart(); openDialog($('#cart')); hideToast(); }
    else if (t.matches('[data-close]')) closeDialog(t.closest('dialog'));
    else if (t.matches('[data-q]')) cart.qty(t.closest('[data-key]').dataset.key, +t.dataset.q);
    else if (t.matches('[data-empty]')) { const old = cart.lines; cart.clear(); toast('السلة فضيت', 'رجّعها', () => { cart.lines = old; cart.save(); $('#cart').open && $('#cart [data-close]').focus(); }); $('#cart [data-close]').focus(); }
    else if (t.matches('[data-add]')) quickAdd(t.dataset.add.split(','), t.closest('[data-card]')?.querySelector('img') || t);
    else if (t.matches('[data-item]')) { e.preventDefault(); openItem(t.dataset.item, t.closest('[data-card]')?.querySelector('.card-img,.bean-img,.mood-arch')); }
    else if (t.matches('[data-top]')) window.lenis ? lenis.scrollTo(0, { duration: 1.6 }) : scrollTo({ top: 0, behavior: motion ? 'smooth' : 'auto' });
    else if (t.matches('[data-motion]')) { store.set('motion', motion ? 'off' : 'on'); location.reload(); }
    else if (t.matches('[data-motion-no]')) { store.set('motion', 'off'); $('.ask').remove(); }
  });

  // الجهاز طالب تقليل الحركة: نحترمه، ونسيب الاختيار للزائر
  if (page === 'home' && !motion && store.get('motion', null) === null) {
    document.body.insertAdjacentHTML('beforeend', `<aside class="ask" aria-label="حركة الموقع"><p>ده الوضع الهادي، زي إعدادات جهازك.</p><button type="button" class="btn btn-sm btn-ink" data-motion>شغّل الحركة</button><button type="button" class="linkish" data-motion-no>خليه هادي</button></aside>`);
  }

  // الهيدر: يستخبى وانت نازل ويرجع وانت طالع
  let last = scrollY; const head = $('#head'), bar = $('.logo i'), meta = $('meta[name="theme-color"]');
  const setTone = s => { head.dataset.tone = s.dataset.tone; const bg = getComputedStyle(s).backgroundColor; meta.content = /, 0\)$/.test(bg) ? '#F2F5F4' : bg; };
  addEventListener('scroll', () => { const y = scrollY; head.classList.toggle('stuck', y > 40); if (motion) bar.style.setProperty('--k', .45 + .75 * Math.min(1, y / Math.max(1, document.documentElement.scrollHeight - innerHeight)) + 'em'); if (Math.abs(y - last) > 6) { head.classList.toggle('up', y > last && y > 240 && !head.contains(document.activeElement)); last = y; } }, { passive: true });
  head.addEventListener('focusin', () => head.classList.remove('up'));
  // لون الهيدر حسب القسم اللي تحته
  const tones = $$('[data-tone]');
  if (tones.length) {
    const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) setTone(x.target); }), { rootMargin: '-40px 0px -94% 0px' });
    tones.forEach(t => io.observe(t));
  }
  addEventListener('storage', e => { if (e.key === 'mahal.cart') { cart.lines = store.get('cart', []); listeners.forEach(f => f()); } });
  addEventListener('pageshow', e => { if (e.persisted) { cart.lines = store.get('cart', []); renderCart(); setNav(false); } });

  window.App = { C, $, $$, ar, money, esc, latin, store, motion, shopNow, clock, openState, cart, defaults, I, logo, openItem, quickAdd, fly, toast, stepper, listeners, head, setTone };
  renderCart();
})();
