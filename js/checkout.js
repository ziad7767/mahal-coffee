(function () {
  const { $, $$, ar, money, esc, latin, store, C, clock, shopNow, openState, cart, listeners } = App;
  const root = $('#co'), S = store.get('who', {}); let mode = 'pickup';
  const fee = () => mode === 'delivery' ? C.deliveryFee : 0;
  function times() { // كل ربع ساعة لحد القفل
    const s = openState(), n = shopNow(); let h = n.getHours() + n.getMinutes() / 60; if (h < C.closeHour - 24) h += 24;
    let t = s.open ? Math.ceil((h + .4) * 4) / 4 : C.openHour + .25; const o = s.open ? [['asap', `أول ما يجهز (حوالي ${ar(mode === 'delivery' ? 40 : 15)} دقيقة)`]] : [];
    for (; t < C.closeHour - .24; t += .25) o.push([String(t), `${!s.open && h >= C.closeHour ? 'بكره ' : ''}${clock(Math.floor(t), Math.round((t % 1) * 60))}`]);
    return o;
  }
  const sumHtml = () => `<h2>طلبك</h2><ul>${cart.lines.map(l => `<li data-key="${esc(l.key)}"><img src="${item(l.id).img}" alt="" width="56" height="70"><div><b>${item(l.id).name}</b><p>${esc(cart.desc(l))}</p>${App.stepper(l.qty, 'data-q')}</div><span>${money(l.qty * cart.unit(l))}</span></li>`).join('')}</ul>
    <div class="row"><span>المجموع</span><span>${money(cart.total())}</span></div>${fee() ? `<div class="row"><span>التوصيل</span><span>${money(fee())}</span></div>` : ''}<div class="row total"><span>هتدفع</span><b>${money(cart.total() + fee())}</b></div>`;

  function empty() { root.innerHTML = `<div class="empty tall"><img src="assets/img/cup.webp" alt="" width="260"><h1>سلتك فاضية</h1><p>اختار حاجة من المنيو وارجع كمّل الطلب من هنا.</p><a class="btn btn-ink" href="menu.html">شوف المنيو</a></div>`; }
  function build() {
    if (!cart.count()) return empty();
    const n = shopNow(), s = openState();
    root.innerHTML = `<div class="page-head"><h1>كمّل طلبك</h1>${s.open ? '' : `<p class="lede">${s.text}. اختار ميعاد وهنجهّزه لك.</p>`}</div>
    <div class="co"><form id="cof" novalidate>
      <fieldset><legend>هتستلمه إزاي؟</legend><div class="modes">${[['pickup', 'هعدّي آخده', 'جاهز على البار باسمك'], ['table', 'قاعد في المحل', 'يجي لك على ترابيزتك'], ['delivery', 'توصيل', `${money(C.deliveryFee)}، للمناطق القريبة`]].map(([v, t, d]) => `<label class="mode"><input type="radio" name="mode" value="${v}"${v === mode ? ' checked' : ''}><span><b>${t}</b><small>${d}</small></span></label>`).join('')}</div></fieldset>
      <div class="two" data-only="delivery"><label class="field"><span>المنطقة</span><select name="area">${C.areas.map(a => `<option${S.area === a ? ' selected' : ''}>${a}</option>`).join('')}</select></label><label class="field"><span>العنوان</span><input name="addr" autocomplete="street-address" placeholder="الشارع، رقم العمارة، الدور" value="${esc(S.addr)}"><em></em></label></div>
      <label class="field" data-only="table"><span>رقم الترابيزة</span><input name="tbl" inputmode="numeric" placeholder="مكتوب على الترابيزة، من ١ لـ ١٢"><em></em></label>
      <label class="field" data-only="pickup delivery"><span>إمتى؟</span><select name="time"></select></label>
      <div class="two"><label class="field"><span>اسمك</span><input name="name" autocomplete="name" value="${esc(S.name)}"><em></em></label><label class="field"><span>موبايلك</span><input name="phone" inputmode="tel" autocomplete="tel" dir="ltr" placeholder="01xxxxxxxxx" value="${esc(S.phone)}"><em></em></label></div>
      <fieldset><legend>الدفع عند الاستلام</legend><div class="chips"><label class="chip"><input type="radio" name="pay" value="كاش" checked><span>كاش</span></label><label class="chip"><input type="radio" name="pay" value="كارت"><span>كارت</span></label></div></fieldset>
      <button class="btn btn-ink wide" type="submit"><span>أكّد الطلب</span><b data-total></b></button>
      ${C.demo ? '<p class="demo">نسخة عرض: الطلب بيتسجل على جهازك بس، ومحدش هيحضّره.</p>' : ''}
    </form><aside class="sum" aria-label="ملخص الطلب"></aside></div>`;
    const f = $('#cof'), sel = f.elements.time;
    const sync = () => { $$('[data-only]', f).forEach(e => e.hidden = !e.dataset.only.split(' ').includes(mode)); const v = sel.value, o = times(); sel.innerHTML = o.map(([a, b]) => `<option value="${a}">${b}</option>`).join(''); if (o.some(x => x[0] === v)) sel.value = v; paint(); };
    f.addEventListener('change', e => { if (e.target.name === 'mode') { mode = e.target.value; sync(); } });
    const rules = {
      name: v => v.trim().length >= 2 ? '' : 'اكتب اسمك عشان ننده عليه.',
      phone: v => /^01[0125]\d{8}$/.test(latin(v).replace(/[\s-]/g, '')) ? '' : 'الرقم لازم يكون ١١ رقم ويبدأ بـ 010 أو 011 أو 012 أو 015.',
      addr: v => mode !== 'delivery' || v.trim().length >= 6 ? '' : 'اكتب الشارع ورقم العمارة عشان نوصل لك.',
      tbl: v => mode !== 'table' || (+latin(v) >= 1 && +latin(v) <= 12) ? '' : 'اكتب رقم من ١ لـ ١٢.'
    };
    const show = (n, live) => { const i = f.elements[n], w = i.closest('.field'), m = rules[n](i.value); if (live && !w.classList.contains('bad')) return m; w.classList.toggle('bad', !!m); i.setAttribute('aria-invalid', !!m); $('em', w).textContent = m; return m; };
    Object.keys(rules).forEach(n => { f.elements[n].addEventListener('blur', () => f.elements[n].value && show(n)); f.elements[n].addEventListener('input', () => show(n, true)); });
    f.addEventListener('submit', e => {
      e.preventDefault();
      const bad = ['tbl', 'addr', 'name', 'phone'].filter(x => show(x)); if (bad.length) return f.elements[bad[0]].focus();
      if (mode === 'table' && !openState().open) { mode = 'pickup'; f.elements.mode.value = 'pickup'; sync(); return App.toast('المحل قافل دلوقتي. حوّلناه لاستلام، اختار الميعاد.'); }
      const who = { name: f.elements.name.value.trim(), phone: latin(f.elements.phone.value).replace(/[\s-]/g, ''), area: f.elements.area.value, addr: f.elements.addr.value.trim() };
      store.set('who', who);
      const had = store.get('orders', []); let id = 1000 + (Date.now() % 9000); while (had.some(x => x.id === String(id))) id = 1000 + (id - 999) % 9000;
      const o = { id: String(id), at: Date.now(), mode, ...who, table: latin(f.elements.tbl.value), time: mode === 'table' ? '' : sel.selectedOptions[0].textContent, pay: f.elements.pay.value, lines: cart.lines.map(l => ({ ...l, name: item(l.id).name, desc: cart.desc(l), unit: cart.unit(l) })), fee: fee(), total: cart.total() + fee() };
      store.set('orders', [o, ...store.get('orders', [])].slice(0, 30));
      if (C.whatsapp) open(`https://wa.me/${C.whatsapp}?text=${encodeURIComponent([`طلب ${o.id} باسم ${o.name}`, ...o.lines.map(l => `${l.qty} × ${l.name}${l.desc ? ` (${l.desc})` : ''}${l.note ? ` «${l.note}»` : ''}`), `الإجمالي: ${o.total} جنيه، ${o.pay}`, mode === 'delivery' ? `توصيل: ${o.area}، ${o.addr}` : mode === 'table' ? `ترابيزة ${o.table}` : 'استلام من المحل', o.time, o.phone].filter(Boolean).join('\n'))}`, '_blank');
      done = true; cart.clear(); location.href = 'order.html?id=' + o.id;
    });
    sync();
  }
  let done = false;
  function paint() { const a = $('.sum'); if (!a) return; a.innerHTML = sumHtml(); $('[data-total]').textContent = money(cart.total() + fee()); }
  listeners.push(() => { if (done) return; cart.count() ? ($('.sum') ? paint() : build()) : empty(); });
  build();
})();
