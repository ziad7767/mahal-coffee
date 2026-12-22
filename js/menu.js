(function () {
  const { $, $$, ar, money, I, motion } = App;
  const root = $('#menu'), tabs = $('.tabs'), q = $('.search input');
  const norm = s => s.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  let cat = CATS.some(c => '#' + c.id === location.hash) ? location.hash.slice(1) : 'all';
  tabs.innerHTML = [{ id: 'all', name: 'الكل' }, ...CATS].map(c => `<button type="button" data-cat="${c.id}">${c.name}</button>`).join('') + '<i class="tab-ink" aria-hidden="true"></i>';
  root.innerHTML = CATS.map(c => `<section class="msec" data-sec="${c.id}"><div class="msec-h"><h2>${c.name}</h2><p>${c.note}</p></div><ul class="grid">${ITEMS.filter(i => i.cat === c.id).map(i => `
    <li class="card" data-card data-id="${i.id}" data-txt="${norm(i.name + ' ' + i.note + ' ' + c.name + ' ' + i.id + ' ' + (i.opts || []).flatMap(g => g.options.map(o => o.label)).join(' '))}">
      <button type="button" class="card-img" data-item="${i.id}" aria-label="تفاصيل ${i.name}" tabindex="-1"><img src="${i.img}" alt="" width="960" height="1200" loading="lazy"></button>
      <div class="card-b"><button type="button" class="card-n" data-item="${i.id}">${i.name}</button><b>${money(i.price)}</b><p>${i.note}</p></div>
      <button type="button" class="add" data-add="${i.id}" aria-label="ضيف ${i.name} للسلة">${I.plus}</button></li>`).join('')}</ul></section>`).join('') +
    `<div class="empty" id="none" hidden><p></p><button type="button" class="btn btn-ink" id="clr">امسح البحث</button></div>`;

  function ink() { const b = $('[aria-pressed="true"]', tabs), k = $('.tab-ink'); k.style.width = b.offsetWidth + 'px'; k.style.transform = `translateX(${b.offsetLeft}px)`; }
  let running = [];
  function apply(animate = true) {
    running.forEach(a => a.cancel()); running = [];
    const cards = $$('.card'), was = new Map(cards.filter(c => c.offsetParent).map(c => [c, c.getBoundingClientRect()]));
    const t = norm(q.value.trim()).split(/\s+/).filter(Boolean); let n = 0;
    $$('.msec').forEach(s => { let k = 0; $$('.card', s).forEach(c => { const on = (cat === 'all' || s.dataset.sec === cat) && t.every(w => c.dataset.txt.includes(w)); c.hidden = !on; on && k++; }); s.hidden = !k; n += k; });
    $$('button', tabs).forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === cat)); ink();
    $('#none').hidden = !!n; $('#none p').textContent = `مفيش حاجة باسم «${q.value.trim()}». جرّب كلمة تانية أو شوف المنيو كله.`;
    $('#menuCount').textContent = `${ar(n)} صنف`;
    if (animate && motion) cards.filter(c => !c.hidden).forEach(c => {
      const a = was.get(c), z = c.getBoundingClientRect(); if (z.top > innerHeight + 200) return;
      const o = { duration: 480, easing: 'cubic-bezier(.22,1,.36,1)' };
      running.push(a ? c.animate([{ transform: `translate(${a.left - z.left}px,${a.top - z.top}px)` }, { transform: 'none' }], o) : c.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], o));
    });
    window.ScrollTrigger?.refresh();
  }
  tabs.addEventListener('click', e => {
    const b = e.target.closest('[data-cat]'); if (!b) return; cat = b.dataset.cat;
    try { history.replaceState(null, '', cat === 'all' ? location.pathname + location.search : '#' + cat); } catch { /* ملف محلي */ }
    const y = $('#filters').offsetTop; if (scrollY > y) { window.lenis ? lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y); }
    apply();
  });
  q.addEventListener('input', () => { if (q.value.trim() && cat !== 'all') cat = 'all'; apply(); });
  $('#clr').addEventListener('click', () => { q.value = ''; cat = 'all'; apply(); q.focus(); });
  addEventListener('hashchange', () => { const h = location.hash.slice(1); if (CATS.some(c => c.id === h)) { cat = h; apply(); } });
  addEventListener('resize', ink); apply(false); document.fonts?.ready.then(ink);
  const deep = new URLSearchParams(location.search).get('item'); if (deep) App.openItem(deep);
})();
