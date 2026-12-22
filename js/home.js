(function () {
  const { $, $$, ar, money, C, motion } = App;
  $('#mapLink').href = C.mapUrl;

  /* وقت المكان: بيبدأ بوقت القاهرة الحقيقي، والزائر يقدر يغيّره */
  const root = document.documentElement, hero = $('#hero');
  const setTime = t => { root.dataset.time = t; hero.dataset.tone = t === 'ni' ? 'dark' : 'light'; if (scrollY < innerHeight * .6) App.setTone(hero); };
  $$('.hero-time input').forEach(i => { i.checked = i.value === root.dataset.time; i.addEventListener('change', () => setTime(i.value)); }); setTime(root.dataset.time);

  /* البخار والتقليب */
  let steamOk = false; try { steamOk = Liquid.steam($('.steam-gl'), motion); } catch { /* الرسم البديل */ } $('.cup').classList.toggle('has-gl', !!steamOk);
  {
    const sec = $('#stir'), touch = matchMedia('(hover: none)').matches; let n = 1, L = null;
    const what = () => ['espresso', 'cortado', 'flatwhite', 'flatwhite', 'cappuccino', 'cappuccino'][n];
    const say = () => { const i = item(what()); $('.stir-now b').textContent = i.name; const b = $('#stirAdd'); b.dataset.add = i.id; b.textContent = `ضيف ${i.name}، ${money(i.price)}`; $('#stirPour').disabled = n >= 5; $('#stirPour').textContent = n >= 5 ? 'كفاية لبن' : 'صب لبن'; $('#stirReset').hidden = n === 0; };
    const more = () => { if (n >= 5) return false; n++; say(); navigator.vibrate?.(8); };
    try { L = Liquid.stir($('canvas', sec), { moving: motion, onPour: more, center: a => a > 1 ? [.3, .5] : [.5, .68] }); } catch { /* من غير WebGL */ }
    sec.classList.toggle('no-gl', !L);
    $('.stir-tip').textContent = L ? (touch ? 'دوس تصب لبن، واسحب صباعك تقلّب. واللون اللي يعجبك هو مشروبك.' : 'حرّك الماوس تقلّب، ودوس تصب لبن. واللون اللي يعجبك هو مشروبك.') : 'صب اللبن لحد ما توصل للقهوة اللي تعجبك.';
    $('#stirPour').addEventListener('click', () => { if (more() !== false) L?.pour(); });
    $('#stirReset').addEventListener('click', () => { n = 0; say(); L?.reset(); });
    say();
    if (L && motion) new IntersectionObserver((e, io) => { if (e[0].isIntersecting) { io.disconnect(); L.pour(undefined, undefined, 1.7); } }, { threshold: .5 }).observe($('.stir-in'));
  }

  /* الأكثر طلباً */
  const best = ['flatwhite', 'spanish', 'turkish', 'coldbrew', 'cinnamon', 'matcha'].map(item);
  $('#bestList').innerHTML = best.map(i => `<li class="best-row" data-card data-id="${i.id}">
    <img src="${i.img}" alt="" width="96" height="120" loading="lazy">
    <button type="button" class="best-name" data-item="${i.id}">${i.name}</button>
    <p>${i.note}</p><b>${money(i.price)}</b>
    <button type="button" class="add" data-add="${i.id}" aria-label="ضيف ${i.name} للسلة">${App.I.plus}</button></li>`).join('');

  // صورة بتمشي ورا الماوس
  const peek = $('.best-peek');
  if (matchMedia('(hover: hover) and (min-width: 900px)').matches) {
    peek.innerHTML = best.map(i => `<img src="${i.img}" alt="" data-id="${i.id}" loading="lazy">`).join('');
    const list = $('#bestList'); let x = 0, y = 0, tx = 0, ty = 0, on = false, raf;
    const loop = () => { const k = motion ? .14 : 1; x += (tx - x) * k; y += (ty - y) * k; peek.style.transform = `translate3d(${x}px,${y}px,0) rotate(${Math.max(-7, Math.min(7, (tx - x) * .05))}deg)`; raf = on || Math.abs(tx - x) + Math.abs(ty - y) > .5 ? requestAnimationFrame(loop) : 0; };
    list.addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; const r = e.target.closest('.best-row'); if (r) $$('img', peek).forEach(i => i.classList.toggle('on', i.dataset.id === r.dataset.id)); if (!on) { on = true; x = tx; y = ty; peek.classList.add('on'); } if (!raf) raf = requestAnimationFrame(loop); });
    const off = () => { on = false; peek.classList.remove('on'); };
    list.addEventListener('pointerleave', off); addEventListener('scroll', () => { if (on && !list.matches(':hover')) off(); }, { passive: true });
  }

  /* مزاجك إيه؟ */
  const f = $('#moodForm'), arch = $('.mood-arch'), res = $('.mood-res'); let now;
  const drinks = ITEMS.filter(i => i.strength !== undefined);
  drinks.forEach(d => { const im = new Image(); im.src = d.img; });
  function mood() {
    const s = +f.strength.value, w = +f.sweet.value, t = f.temp.value;
    $$('input[type=range]', f).forEach(r => { r.style.setProperty('--v', r.value * 10 + '%'); r.setAttribute('aria-valuetext', `${ar(r.value)} من ١٠`); });
    const b = drinks.filter(d => t === 'any' || d.cat === t).map(d => [Math.hypot(d.strength - s, (d.sweet - w) * .9), d]).sort((a, z) => a[0] - z[0])[0][1];
    if (b === now) return; const first = !now; now = b;
    const paint = () => { $('h3', res).textContent = b.name; $('p', res).textContent = b.note; $('#moodAdd').textContent = `ضيفها للسلة، ${money(b.price)}`; $('#moodAdd').dataset.add = b.id; $('#moodMore').dataset.item = b.id; };
    paint(); if (first) { $('img', arch).src = b.img; return; }
    const im = new Image(960, 1200); im.src = b.img; im.alt = '';
    const old = $$('img', arch); arch.append(im);
    if (motion) {
      im.animate([{ clipPath: 'inset(100% 0 0 0)', transform: 'scale(1.15)' }, { clipPath: 'inset(0 0 0 0)', transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.22,1,.36,1)' }).finished.then(() => old.forEach(o => o.remove()), () => {});
      res.firstElementChild.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 400, easing: 'cubic-bezier(.22,1,.36,1)' });
    } else old.forEach(o => o.remove());
  }
  f.addEventListener('input', mood); f.addEventListener('submit', e => e.preventDefault()); mood();

  /* الوضع الهادي: اليوم بيتقلب بإيدك، والمحتوى بيظهر بتلاشي بس */
  if (!motion) {
    const day = $('#day'), P = { am: $('.p-am'), pm: $('.p-pm'), ni: $('.p-ni') }; day.classList.add('is-t');
    day.insertAdjacentHTML('afterbegin', `<fieldset class="seg day-tabs"><legend class="sr">وقت اليوم</legend>${[['am', 'الصبح'], ['pm', 'العصاري'], ['ni', 'الليل']].map(([v, t]) => `<label><input type="radio" name="dayt" value="${v}"${v === root.dataset.time ? ' checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>`);
    const set = v => { day.dataset.d = v; day.dataset.tone = v === 'ni' ? 'dark' : 'light'; for (const k in P) P[k].classList.toggle('on', k === v); };
    $('.day-tabs').addEventListener('change', e => { set(e.target.value); App.setTone(day); }); set(root.dataset.time);
  }

  /* البُن */
  $('#beansRow').innerHTML = ITEMS.filter(i => i.cat === 'beans').map(i => `<article class="bean" data-card data-id="${i.id}">
    <button type="button" class="bean-img" data-item="${i.id}" aria-label="تفاصيل ${i.name}"><img src="${i.img}" alt="كيس ${i.name}" width="960" height="1200" loading="lazy"></button>
    <h3>${i.name}</h3><p>${i.note}</p>
    <div class="row"><label class="sel"><span class="sr">الطحنة</span><select>${i.opts[0].options.map(o => `<option value="${o.id}">${o.label}</option>`).join('')}</select></label><button type="button" class="btn btn-foam btn-sm" data-bean="${i.id}">ضيفه، ${money(i.price)}</button></div></article>`).join('');
  $('#beansRow').addEventListener('click', e => { const b = e.target.closest('[data-bean]'); if (!b) return; const c = b.closest('.bean'); App.cart.add(b.dataset.bean, { grind: $('select', c).value }); App.fly?.($('img', c), $('img', c).src); App.toast(`اتضاف ${item(b.dataset.bean).name}`, 'شوف السلة'); });
  if (motion && matchMedia('(hover: hover)').matches) $$('.bean-img').forEach(b => { // الكيس بيميل ناحية الماوس
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; b.style.transform = `perspective(900px) rotateY(${x * 14}deg) rotateX(${-y * 10}deg)`; });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });
  if (!motion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
    $$('.stir-txt,.brew-art,.best-row,.mood-arch,.bean,.visit-txt').forEach(e => { e.classList.add('fd'); io.observe(e); });
  }

  // نجهّز باقي الصور بالراحة بعد ما الصفحة تفتح، عشان السكرول مايقفش عليها
  if (motion && !navigator.connection?.saveData) addEventListener('load', () => setTimeout(async () => { for (const i of document.images) { i.loading = 'eager'; try { await i.decode(); } catch { /* هتظهر لما تحمّل */ } } }, 1800));
})();
