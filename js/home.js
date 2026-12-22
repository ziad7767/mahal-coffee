(function () {
  const { $, $$, ar, money, C, motion } = App;
  $('#mapLink').href = C.mapUrl;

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

  /* البُن */
  $('#beansRow').innerHTML = ITEMS.filter(i => i.cat === 'beans').map(i => `<article class="bean" data-card data-id="${i.id}">
    <button type="button" class="bean-img" data-item="${i.id}" aria-label="تفاصيل ${i.name}"><img src="${i.img}" alt="كيس ${i.name}" width="960" height="1200" loading="lazy"></button>
    <h3>${i.name}</h3><p>${i.note}</p>
    <div class="row"><label class="sel"><span class="sr">الطحنة</span><select>${i.opts[0].options.map(o => `<option value="${o.id}">${o.label}</option>`).join('')}</select></label><button type="button" class="btn btn-foam btn-sm" data-bean="${i.id}">ضيفه، ${money(i.price)}</button></div></article>`).join('');
  $('#beansRow').addEventListener('click', e => { const b = e.target.closest('[data-bean]'); if (!b) return; const c = b.closest('.bean'); App.cart.add(b.dataset.bean, { grind: $('select', c).value }); App.fly?.($('img', c), $('img', c).src); App.toast(`اتضاف ${item(b.dataset.bean).name}`, 'شوف السلة'); });
})();
