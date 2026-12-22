(function () {
  const { $, $$, ar, esc, latin, store, C, clock, shopNow, stepper } = App;
  const f = $('#rsv'), plan = $('#plan');
  // x / y / w / h نسب مئوية من الخريطة
  const T = [
    { id: 1, s: 2, z: 'جنب الشباك', x: 12, y: 12 }, { id: 2, s: 2, z: 'جنب الشباك', x: 31, y: 12 }, { id: 3, s: 4, z: 'جنب الشباك', x: 52, y: 12, sq: 1 }, { id: 4, s: 2, z: 'جنب الشباك', x: 72, y: 12 },
    { id: 5, s: 4, z: 'الصالة', x: 40, y: 38 }, { id: 6, s: 6, z: 'الصالة', x: 63, y: 38, sq: 1 }, { id: 7, s: 2, z: 'الصالة', x: 40, y: 60 }, { id: 8, s: 4, z: 'الصالة', x: 63, y: 60 },
    { id: 9, s: 2, z: 'الحوش', x: 13, y: 44 }, { id: 10, s: 4, z: 'الحوش', x: 13, y: 64 }, { id: 11, s: 8, z: 'الحوش', x: 18, y: 86, sq: 1 }, { id: 12, s: 2, z: 'الصالة', x: 84, y: 86 }
  ];
  const dkey = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  const now = shopNow(), base = new Date(now); if (now.getHours() < C.closeHour - 24) base.setDate(base.getDate() - 1); // بعد نص الليل لسه «النهارده»
  const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(base); d.setDate(base.getDate() + i); return d; });
  const st = { day: 0, guests: 2, slot: null, table: null };
  const all = () => store.get('rsv', []);
  const slotsOf = i => { const nh = now.getHours() + now.getMinutes() / 60 + (now.getHours() < C.closeHour - 24 ? 24 : 0); const o = []; for (let h = C.openHour + 1; h <= C.closeHour - 1.5; h += 1) o.push({ h, off: i === 0 && h < nh + .5 }); return o; };
  const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  const busy = t => { const k = dkey(days[st.day]); return all().some(r => r.day === k && Math.abs(r.h - st.slot) < 2 && r.table === t.id) || (C.demo && hash(`${k}|${Math.floor(st.slot / 2)}|${t.id}`) % 100 < 28); };
  const dayName = (d, i) => i === 0 ? 'النهارده' : i === 1 ? 'بكره' : d.toLocaleDateString('ar-EG', { weekday: 'long' });
  const people = n => n === 1 ? 'شخص واحد' : n === 2 ? 'شخصين' : n <= 10 ? `${ar(n)} أشخاص` : `${ar(n)} شخص`;

  if (slotsOf(0).every(s => s.off)) st.day = 1;
  $('#days').innerHTML = days.map((d, i) => `<label class="day-c"><input type="radio" name="day" value="${i}"${i === st.day ? ' checked' : ''}${slotsOf(i).every(s => s.off) ? ' disabled' : ''}><span><small>${dayName(d, i)}</small><b>${ar(d.getDate())}</b><small>${d.toLocaleDateString('ar-EG', { month: 'long' })}</small></span></label>`).join('');

  function slots() {
    const s = slotsOf(st.day); if (!s.some(x => x.h === st.slot && !x.off)) { const free = s.filter(x => !x.off); st.slot = (free.find(x => x.h === 18) || free[0])?.h ?? null; }
    $('#slots').innerHTML = s.map(x => `<label class="chip"><input type="radio" name="slot" value="${x.h}"${x.h === st.slot ? ' checked' : ''}${x.off ? ' disabled' : ''}><span>${clock(x.h)}</span></label>`).join('');
  }
  const free = t => t.s >= st.guests && !(st.guests <= 2 && t.s > 4) && !busy(t);
  function tables() {
    if (st.table && !free(T.find(t => t.id === st.table))) st.table = null;
    plan.innerHTML = `<span class="pl-win"></span><span class="pl-z" style="right:6%;top:-1.2%">الشباك</span><span class="pl-court"></span><span class="pl-z" style="left:4%;top:24.6%">الحوش</span><span class="pl-bar">البار</span>` + T.map(t => {
      const ok = free(t), on = st.table === t.id;
      return `<button type="button" class="tb${t.sq ? ' sq' : ''} s${t.s}" style="left:${t.x}%;top:${t.y}%" data-t="${t.id}" aria-pressed="${on}"${ok ? '' : ' disabled'} aria-label="ترابيزة ${ar(t.id)}، ${t.z}، ${ar(t.s)} كراسي${ok ? '' : '، مش متاحة'}">${Array.from({ length: t.s }, (_, i) => `<i style="--a:${360 / t.s * i + (t.s === 2 ? 90 : 45)}deg"></i>`).join('')}<b>${ar(t.id)}</b></button>`;
    }).join('');
    sum();
  }
  function sum() {
    const t = T.find(x => x.id === st.table), d = days[st.day], any = T.some(free);
    $('#rsvSum').textContent = !any ? `مفيش ترابيزة لـ ${people(st.guests)} في الميعاد ده. جرّب ساعة تانية.` : t ? `ترابيزة ${ar(t.id)}، ${t.z}. ${dayName(d, st.day)} ${ar(d.getDate())} ${d.toLocaleDateString('ar-EG', { month: 'long' })} الساعة ${clock(st.slot)}، ${people(st.guests)}.` : 'اختار ترابيزة من الخريطة.';
    $('.rsv-sum').classList.remove('bad');
  }
  const guests = () => { $('#guests').innerHTML = stepper(st.guests, 'data-g'); $('[data-g="-1"]').disabled = st.guests === 1; $('[data-g="1"]').disabled = st.guests === 8; };
  $('#guests').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b) return; const v = b.dataset.g; st.guests = Math.max(1, Math.min(8, st.guests + +v)); guests(); tables(); ($(`[data-g="${v}"]:not(:disabled)`) || $('[data-g]:not(:disabled)')).focus(); });
  f.addEventListener('change', e => { if (e.target.name === 'day') { st.day = +e.target.value; slots(); tables(); } if (e.target.name === 'slot') { st.slot = +e.target.value; tables(); } });
  plan.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; st.table = +b.dataset.t; $$('.tb', plan).forEach(x => x.setAttribute('aria-pressed', x === b)); sum(); });

  const check = { name: v => v.trim().length >= 2 ? '' : 'اكتب اسمك عشان نعرف نستقبلك.', phone: v => /^01[0125]\d{8}$/.test(latin(v).replace(/[\s-]/g, '')) ? '' : 'الرقم لازم يكون ١١ رقم ويبدأ بـ 010 أو 011 أو 012 أو 015.' };
  const show = (n, live) => { const i = f.elements[n], m = check[n](i.value); if (live && !i.closest('.field').classList.contains('bad')) return m; i.closest('.field').classList.toggle('bad', !!m); i.setAttribute('aria-invalid', !!m); i.closest('.field').querySelector('em').textContent = m; return m; };
  ['name', 'phone'].forEach(n => { f.elements[n].addEventListener('blur', () => f.elements[n].value && show(n)); f.elements[n].addEventListener('input', () => show(n, true)); });

  f.addEventListener('submit', e => {
    e.preventDefault();
    const bad = ['name', 'phone'].filter(n => show(n));
    if (!st.table) { $('.rsv-sum').classList.add('bad'); $('#rsvSum').textContent = 'لسه ناقص تختار ترابيزة من الخريطة.'; if (!bad.length) { plan.scrollIntoView({ block: 'center' }); return $('.tb:not(:disabled)')?.focus({ preventScroll: true }); } }
    if (bad.length) return f.elements[bad[0]].focus();
    const t = T.find(x => x.id === st.table), d = days[st.day];
    const r = { code: 'M' + Math.random().toString(36).slice(2, 6).toUpperCase().replace(/[O0I1L]/g, '7'), day: dkey(d), h: st.slot, table: t.id, zone: t.z, guests: st.guests, name: f.elements.name.value.trim(), phone: latin(f.elements.phone.value).replace(/[\s-]/g, '') };
    store.set('rsv', [...all(), r]); st.table = null; mine(); tables(); ticket(r);
  });

  const dt = r => { const [y, m, d] = r.day.split('-').map(Number); return new Date(y, m - 1, d, r.h); };
  const when = r => { const [y, m, d] = r.day.split('-').map(Number); return `${new Date(y, m - 1, d).toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' })}، الساعة ${clock(r.h)}`; };
  function ics(r) {
    const z = n => String(n).padStart(2, '0'), s = dt(r), e = new Date(+s + 5400e3), x = d => `${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}T${z(d.getHours())}${z(d.getMinutes())}00`;
    const t = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Mahal//Reserve//AR', 'BEGIN:VEVENT', `UID:${r.code}@mahal`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART;TZID=${C.timeZone}:${x(s)}`, `DTEND;TZID=${C.timeZone}:${x(e)}`, `SUMMARY:ترابيزة في مهل (${r.code})`, `LOCATION:${C.area.replace(/،/g, '\\,')}`, `DESCRIPTION:ترابيزة ${r.table}\\, ${r.zone}\\, ${r.guests} أشخاص`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/calendar' })); a.download = `mahal-${r.code}.ics`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2e3);
  }
  function ticket(r) {
    const d = $('#ticket');
    d.innerHTML = `<div class="tk"><div class="tk-top">${App.logo()}<h2 id="tk-h">مستنيينك يا ${esc(r.name)}</h2></div><dl><div><dt>الميعاد</dt><dd>${when(r)}</dd></div><div><dt>الترابيزة</dt><dd>${ar(r.table)}، ${r.zone}</dd></div><div><dt>العدد</dt><dd>${people(r.guests)}</dd></div><div><dt>كود الحجز</dt><dd class="code" dir="ltr">${r.code}</dd></div></dl><div class="tk-act"><button type="button" class="btn btn-ink" data-ics>ضيفه للتقويم</button><button type="button" class="btn btn-line" data-close>تمام</button></div>${C.demo ? '<p class="demo">نسخة عرض: الحجز متسجل على جهازك بس.</p>' : ''}</div>`;
    $('[data-ics]', d).onclick = () => ics(r); d.showModal(); document.documentElement.classList.add('locked'); window.lenis?.stop();
  }
  function mine() {
    const list = all().filter(r => +dt(r) > +now - 5400e3).sort((a, b) => dt(a) - dt(b));
    $('#mine').innerHTML = list.length ? `<section class="mine"><h2>حجوزاتك الجاية</h2><ul>${list.map(r => `<li><p><b>${when(r)}</b>ترابيزة ${ar(r.table)}، ${r.zone}، ${people(r.guests)}. كود <span dir="ltr">${r.code}</span></p><div class="acts"><button type="button" class="btn btn-line btn-sm" data-cal="${r.code}">ضيفه للتقويم</button><button type="button" class="linkish" data-cancel="${r.code}">الغي الحجز</button></div></li>`).join('')}</ul></section>` : '';
    window.ScrollTrigger?.refresh();
  }
  $('#mine').addEventListener('click', e => {
    const c = e.target.closest('[data-cal]'), x = e.target.closest('[data-cancel]');
    if (c) ics(all().find(r => r.code === c.dataset.cal));
    if (x) { if (x.dataset.sure) { store.set('rsv', all().filter(r => r.code !== x.dataset.cancel)); mine(); tables(); App.toast('الحجز اتلغى'); } else { x.dataset.sure = 1; x.textContent = 'متأكد؟ دوس تاني للإلغاء'; setTimeout(() => { if (x.isConnected) { delete x.dataset.sure; x.textContent = 'الغي الحجز'; } }, 4000); } }
  });
  guests(); slots(); mine(); tables();
})();
