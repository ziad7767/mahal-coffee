(function () {
  const { $, ar, money, esc, store, C, cart } = App;
  const root = $('#od'), id = new URLSearchParams(location.search).get('id');
  const all = () => store.get('orders', []);
  const names = o => ['وصلنا طلبك', 'بنحضّره على مهله', o.mode === 'delivery' ? 'في الطريق ليك' : o.mode === 'table' ? 'جاي على ترابيزتك' : 'جاهز على البار', 'بالهنا والشفا'];
  const step = o => o.off ? -1 : C.demoSteps.filter(s => (Date.now() - o.at) / 1000 >= s).length - 1;
  const when = o => new Date(o.at).toLocaleString('ar-EG', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' });
  let tm;
  const again = o => { o.lines.forEach(l => item(l.id) && cart.add(l.id, l.opts, l.qty, l.note)); App.toast('الطلب رجع في سلتك', 'شوف السلة'); };

  function list() {
    const o = all();
    root.innerHTML = o.length ? `<div class="page-head"><h1>طلباتي</h1></div><ul class="orders">${o.map(x => `<li><div><h2>طلب ${ar(x.id)}</h2><p>${when(x)}. ${x.lines.map(l => `${l.name}${l.qty > 1 ? ` × ${ar(l.qty)}` : ''}`).join('، ')}</p></div><span class="tag${step(x) < 0 ? ' off' : ''}">${step(x) < 0 ? 'ملغي' : names(x)[step(x)]}</span><b>${money(x.total)}</b><div class="acts"><a class="btn btn-line btn-sm" href="order.html?id=${x.id}">التفاصيل</a><button type="button" class="btn btn-ink btn-sm" data-again="${x.id}">اطلبه تاني</button></div></li>`).join('')}</ul>`
      : `<div class="empty tall"><img src="assets/img/cup.webp" alt="" width="260"><h1>لسه مطلبتش حاجة</h1><p>أول طلب ليك هيظهر هنا، وتقدر تعيده بدوسة.</p><a class="btn btn-ink" href="menu.html">شوف المنيو</a></div>`;
  }
  function one(o) {
    root.innerHTML = `<div class="track"><div class="track-a"><svg viewBox="0 0 300 260" aria-hidden="true"><defs><clipPath id="cp"><path d="M40 60h180c0 80-22 140-60 150h-60C62 200 40 140 40 60Z"/></clipPath></defs><g clip-path="url(#cp)"><rect width="300" height="260" class="tr-bg"/><g class="tr-fill"><path d="M-60 0q30-12 60 0t60 0 60 0 60 0 60 0 60 0 60 0v240H-60z"/></g></g><path class="tr-ln" d="M40 60h180c0 80-22 140-60 150h-60C62 200 40 140 40 60ZM218 84c60-14 62 74-14 76M20 226h220"/></svg><p class="demo">طلب ${ar(o.id)}، ${when(o)}</p></div>
      <div class="track-b"><h1 aria-live="polite"></h1><p class="lede"></p><ol class="tl">${names(o).map(n => `<li>${n}</li>`).join('')}</ol>
      <ul class="lines">${o.lines.map(l => `<li><span>${ar(l.qty)} × ${l.name}${l.desc ? `<small>${esc(l.desc)}</small>` : ''}</span><span>${money(l.unit * l.qty)}</span></li>`).join('')}${o.fee ? `<li><span>التوصيل</span><span>${money(o.fee)}</span></li>` : ''}<li class="total"><span>${o.pay} عند الاستلام</span><b>${money(o.total)}</b></li></ul>
      <div class="acts"><button type="button" class="btn btn-ink" data-again="${o.id}">اطلبه تاني</button><button type="button" class="btn btn-line" data-off="${o.id}">الغي الطلب</button><a class="linkish" href="order.html">كل طلباتي</a></div>
      ${C.demo ? '<p class="demo">نسخة عرض: الخطوات بتتحرك لوحدها عشان تشوف شكل التتبع.</p>' : ''}</div></div>`;
    let was;
    const tick = () => {
      const s = step(o); if (s === was) return; was = s;
      $('h1', root).textContent = s < 0 ? 'الطلب اتلغى' : names(o)[s];
      $('.lede', root).textContent = s < 0 ? 'تقدر تطلبه تاني في أي وقت.' : [`شكراً يا ${o.name}. هنبدأ فيه حالاً.`, 'خد نفس، دي أحلى حتة.', o.mode === 'delivery' ? `${o.area}، ${o.addr}` : o.mode === 'table' ? `ترابيزة ${ar(o.table)}` : `الميعاد: ${o.time}`, 'لو عجبتك، اطلبها تاني بدوسة.'][s];
      root.querySelectorAll('.tl li').forEach((l, i) => { l.className = s < 0 ? '' : i < s || s === 3 ? 'done' : i === s ? 'now' : ''; i === s ? l.setAttribute('aria-current', 'step') : l.removeAttribute('aria-current'); });
      $('.track', root).style.setProperty('--fill', s < 0 ? 0 : [.12, .55, .92, .92][s]);
      $('[data-off]', root).hidden = s !== 0;
      if (s === 3 || s < 0) clearInterval(tm);
    };
    tick(); tm = setInterval(tick, 1000);
  }
  root.addEventListener('click', e => {
    const a = e.target.closest('[data-again]'), x = e.target.closest('[data-off]');
    if (a) again(all().find(o => o.id === a.dataset.again));
    if (x) { store.set('orders', all().map(o => o.id === x.dataset.off ? { ...o, off: 1 } : o)); clearInterval(tm); one(all().find(o => o.id === x.dataset.off)); App.toast('الطلب اتلغى'); }
  });
  const o = id && all().find(x => x.id === id);
  if (o) one(o);
  else { list(); if (id) App.toast('ملقيناش الطلب ده على الجهاز ده'); }
})();
