/* اعمل كوبايتك: كوباية بتتملي قدامك، والسعر والاسم بيتغيروا مع اختيارك */
(function () {
  const { $, $$, money, cart, motion, fly, toast, store } = App, it = item('mix'), f = $('#mixForm'), cv = $('#glass'), c = cv.getContext('2d');
  const COL = { esp: '#5B2F1B', cold: '#3E2116', matcha: '#8FA65A', kark: '#A3263D', milk: { full: '#F6EEE2', oat: '#EADBC2', almond: '#F1E3CF', cond: '#F4DFB4' }, syr: { van: '#E8C27A', car: '#B9682B', honey: '#D9942B', rose: '#D77C8B' } };
  const SKY = { esp: 'var(--dew)', cold: '#E6D6C8', matcha: 'var(--hel)', kark: '#EFD3D3' };
  const S = store.get('mix', null) || { base: 'esp', milk2: 'full', syr: 'none', top: 'none', temp: 'ice', size: 'reg' };
  const lab = (g, o) => it.opts.find(x => x.id === g).options.find(x => x.id === o);

  $('#mixOpts').innerHTML = it.opts.map(g => `<fieldset><legend>${g.label}</legend><div class="chips">${g.options.map(o => `<label class="chip"><input type="radio" name="${g.id}" value="${o.id}"><span>${o.label}${o.add ? ` <small>+${App.ar(o.add)}</small>` : ''}</span></label>`).join('')}</div><p class="mix-why" data-why="${g.id}" hidden></p></fieldset>`).join('');

  /* قواعد البار: اختيارات ماينفعش تتجمع */
  function rules() {
    const off = {}, why = {};
    if (S.base === 'kark') { S.milk2 = 'none'; off.milk2 = ['full', 'oat', 'almond', 'cond']; why.milk2 = 'الكركديه واللبن مش صحاب.'; if (S.top === 'foam') S.top = 'none'; off.top = ['foam']; }
    if (S.base === 'cold') { S.temp = S.temp === 'hot' ? 'ice' : S.temp; off.temp = ['hot']; why.temp = 'الكولد برو بيتقدم ساقع بس.'; }
    if (S.milk2 === 'none' && S.top === 'foam') S.top = 'none'; if (S.milk2 === 'none') off.top = ['foam'];
    it.opts.forEach(g => { const w = $(`[data-why="${g.id}"]`); w.hidden = !why[g.id]; w.textContent = why[g.id] || ''; g.options.forEach(o => { const i = f.querySelector(`[name="${g.id}"][value="${o.id}"]`); i.disabled = !!off[g.id]?.includes(o.id); i.checked = S[g.id] === o.id; }); });
  }
  const NAMES = { esp: { none: ['أمريكانو', 'أمريكانو ساقع'], y: ['لاتيه', 'آيس لاتيه'] }, cold: { none: ['', 'كولد برو'], y: ['', 'كولد برو باللبن'] }, matcha: { none: ['ماتشا', 'ماتشا ساقعة'], y: ['ماتشا لاتيه', 'آيس ماتشا لاتيه'] }, kark: { none: ['كركديه سخن', 'كركديه ساقع'], y: ['', ''] } };
  const title = () => NAMES[S.base][S.milk2 === 'none' ? 'none' : 'y'][S.temp === 'hot' ? 0 : 1] + (S.syr !== 'none' ? ` ${S.syr === 'rose' ? 'بالورد' : 'ب' + { van: 'الفانيليا', car: 'الكراميل', honey: 'العسل' }[S.syr]}` : '');

  /* ---------- الطبقات ---------- */
  function want() {
    const L = [], k = S.size === 'lg' ? 1 : .84, milk = S.milk2 !== 'none', hot = S.temp === 'hot';
    if (S.syr !== 'none') L.push({ k: 'syr', c: COL.syr[S.syr], h: .07 * k });
    const b = { k: 'base', c: COL[S.base], h: (milk ? .3 : .66) * k }, m = { k: 'milk', c: COL.milk[S.milk2], h: .4 * k };
    if (milk) L.push(...(hot ? [b, m] : [m, b])); else L.push(b);
    if (S.top === 'foam') L.push({ k: 'foam', c: '#FFFAF2', h: .085 });
    return L;
  }
  let L = [], goal = [], cream = 0, ice = [], tilt = 0, tv = 0, T = 0;
  function change() {
    goal = want(); let same = true;
    const next = []; goal.forEach((g, i) => { const o = L[i]; same = same && o && o.k === g.k && o.c === g.c; next.push(same ? { ...o, to: g.h } : { ...g, to: g.h, h: 0, wait: true }); });
    const old = L.filter((o, i) => next[i]?.wait || !next[i]).map(o => ({ ...o, to: 0 })); L = [...next.filter(n => !n.wait), ...old, ...next.filter(n => n.wait)];
    const n = S.temp === 'hot' ? 0 : S.temp === 'ice' ? 4 : 7; while (ice.length < n) ice.push({ x: .24 + ((ice.length * .37) % .56), y: -.35 - ice.length * .13, v: 0, a: ice.length * 1.3, r: Math.floor(ice.length / 3) }); if (ice.length > n) ice.length = n;
    if (!motion) { L = goal.map(g => ({ ...g, to: g.h })); cream = S.top === 'cream' ? 1 : 0; Y.fill(0); ice.forEach(b => { b.y = null; }); draw(); cv.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 350, easing: 'ease-out' }); } else kick();
  }

  /* ---------- سطح السائل: أعمدة مربوطة بنوابض ---------- */
  const N = 44, Y = new Float32Array(N), Q = new Float32Array(N);
  let G = {}; // مقاسات الكوباية
  function size() { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); cv.width = r.width * d; cv.height = r.height * d; const h = Math.min(r.height * .74, r.width * 1.12), w = h * .56; G = { d, W: r.width, Hh: r.height, h, w, x: r.width / 2, b: r.height * .93, in: .1 }; }
  const half = k => G.w / 2 * (.8 + .2 * k); // نص عرض الكوباية عند ارتفاع k
  function path(inset = 0) { const { x, b, h } = G, t = half(1) - inset, o = half(0) - inset, r = h * .07; c.beginPath(); c.moveTo(x - t, b - h); c.lineTo(x - o, b - r); c.quadraticCurveTo(x - o + 2, b - inset, x - o + r, b - inset); c.lineTo(x + o - r, b - inset); c.quadraticCurveTo(x + o - 2, b - inset, x + o, b - r); c.lineTo(x + t, b - h); }
  const total = () => L.reduce((s, l) => s + l.h, 0);
  const surf = u => { const p = Math.max(0, Math.min(N - 1.01, u * (N - 1))), i = Math.floor(p); return Y[i] + (Y[i + 1] - Y[i]) * (p - i); };

  function sim(dt) {
    T += dt; let grow = null, shr = false;
    L.forEach(l => { if (l.h > l.to + .001 && l.to < l.h) { l.h = Math.max(l.to, l.h - dt * (l.to === 0 ? 1.7 : .5)); shr = true; } }); L = L.filter(l => l.to > 0 || l.h > 0);
    if (!shr) { grow = L.find(l => l.h < l.to - .0005); if (grow) grow.h = Math.min(grow.to, grow.h + dt * (grow.k === 'syr' ? .16 : .5)); }
    cream += ((S.top === 'cream' && !grow && !shr ? 1 : 0) - cream) * Math.min(1, dt * 6);
    tilt += tv * dt; tv += (-tilt * 90 - tv * 7) * dt;
    if (grow) { const i = Math.round(N * (.5 + Math.sin(T * 3) * .05)); Q[i] += dt * 520; Q[i - 1] += dt * 300; Q[i + 1] += dt * 300; }
    let m = 0; for (let i = 0; i < N; i++) { const l = Y[i ? i - 1 : 0], r = Y[i < N - 1 ? i + 1 : i]; Q[i] += ((l + r - 2 * Y[i]) * 900 - Y[i] * 60 - Q[i] * 2.6 - tv * 26 * (i / N - .5) * 4) * dt; } for (let i = 0; i < N; i++) { Y[i] += Q[i] * dt; m += Y[i]; } m /= N; for (let i = 0; i < N; i++) Y[i] = Math.max(-G.h * .09, Math.min(G.h * .09, Y[i] - m));
    const top = total(); ice.forEach((b, i) => { const s = top + surf(b.x) / G.h - .035 - b.r * .135, fl = top < .16 + b.r * .13 ? Math.max(s, .07 + b.r * .13) : s; b.v += ((fl - b.y) * (b.y > fl + .1 ? 14 : 70) - b.v * 6) * dt; const y0 = b.y; b.y += b.v * dt; if (y0 > top && b.y <= top) Q[Math.round(b.x * (N - 1))] -= 260; b.a += (Math.sin(T * .9 + i * 2) * .12 + tilt * 2 - (b.a % 6.28 > 3 ? 0 : 0)) * dt; });
    const e = Q.reduce((s, q) => s + Math.abs(q), 0) + Math.abs(tv) * 50; return shr || grow || e > 22 || Math.abs(cream - (S.top === 'cream')) > .01 || ice.some(b => Math.abs(b.v) > .004) ? grow || true : null;
  }

  function draw(grow) {
    const { d, W, Hh, h, x, b } = G; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, Hh); c.translate(x, b); c.rotate(tilt); c.translate(-x, -b);
    const H = total() * h, line = Math.max(3, h * .011), y = b - h * .02 - H, hot = S.temp === 'hot';
    c.fillStyle = 'rgba(43,27,20,.1)'; c.beginPath(); c.ellipse(x, b + 3, half(0) * 1.25, h * .025, 0, 0, 7); c.fill();
    if (hot) { c.strokeStyle = '#2B1B14'; c.lineWidth = line; c.beginPath(); c.moveTo(x - half(.8), b - h * .8); c.bezierCurveTo(x - half(1) - h * .28, b - h * .84, x - half(1) - h * .26, b - h * .25, x - half(.3), b - h * .3); c.stroke(); }
    else { c.strokeStyle = '#2F5A6B'; c.lineWidth = h * .034; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + h * .17, b - h * 1.17); c.lineTo(x + h * .06, b - h * .1); c.stroke(); }
    if (grow && grow.h !== undefined) { c.fillStyle = grow.c; const sw = grow.k === 'syr' ? 5 : h * .028, sx = x + Math.sin(T * 3) * 3; c.beginPath(); c.moveTo(sx - sw / 2, 0); c.lineTo(sx + sw / 2, 0); c.lineTo(sx + sw * .4, y + 8); c.lineTo(sx - sw * .4, y + 8); c.fill(); }
    c.save(); path(line * .4); c.closePath(); c.fillStyle = 'rgba(255,255,255,.34)'; c.fill(); c.clip();
    if (H > 1) {
      const g = c.createLinearGradient(0, b - h * .02, 0, y); let a = 0; const tot = total(); L.forEach((l, i) => { const s = a / tot, e = (a + l.h) / tot, m = Math.min((e - s) * .4, l.k === 'foam' ? .012 : .075); g.addColorStop(Math.min(1, i ? s + m : 0), l.c); g.addColorStop(Math.min(1, Math.max(0, i === L.length - 1 ? 1 : e - (L[i + 1].k === 'foam' ? .008 : m))), l.c); a += l.h; }); c.fillStyle = g;
      const w = G.w / (N - 1), l0 = x - G.w / 2; c.save();
      for (let i = 0; i < N - 1; i++) { const o = (Y[i] + Y[i + 1]) / 2, k = (H + o) / H; c.save(); c.translate(0, b - h * .02); c.scale(1, k); c.translate(0, -(b - h * .02)); c.fillRect(l0 + i * w, y, w + 1, H + h * .1); c.restore(); }
      c.restore(); c.fillRect(l0, b - h * .021, G.w, h * .03);
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < N; i++) c[i ? 'lineTo' : 'moveTo'](l0 + i * w, y - Y[i]); c.stroke();
    }
    ice.forEach((q, i) => { if (q.y === null) q.y = total() - .035 - q.r * .135; const s = h * .145, px = x + (q.x - .5) * G.w * .8, py = b - q.y * h; c.save(); c.translate(px, py); c.rotate(Math.sin(q.a) * .5); c.beginPath(); c.roundRect(-s / 2, -s / 2, s, s, s * .2); c.fillStyle = 'rgba(255,255,255,.34)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; c.stroke(); c.beginPath(); c.moveTo(-s * .28, s * .16); c.lineTo(-s * .28, -s * .28); c.lineTo(s * .1, -s * .28); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3; c.stroke(); c.restore(); });
    c.restore();
    if (cream > .02) { const yy = Math.min(y, b - h * .74), R = h * .17 * cream; c.fillStyle = '#FFFBF4'; c.strokeStyle = '#E8DCCB'; c.lineWidth = 2; [[-.62, 0, 1], [.62, 0, 1], [0, -.18, 1.2], [-.3, -.72, .8], [.32, -.76, .78], [0, -1.25, .56]].forEach(([u, v, r]) => { c.beginPath(); c.arc(x + u * R * 1.35, yy + v * R * .95, R * r * .78, 0, 7); c.fill(); c.stroke(); }); c.fillRect(x - R * 1.1, yy - R * .4, R * 2.2, R * .6); }
    path(); c.strokeStyle = '#2B1B14'; c.lineWidth = line; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = h * .016; c.beginPath(); c.moveTo(x + half(.86) - h * .05, b - h * .86); c.lineTo(x + half(.42) - h * .05, b - h * .42); c.stroke();
  }
  let raf = 0, last = 0, vis = true, quiet = 0;
  function loop(t) { raf = 0; let dt = Math.min(.033, (t - last) / 1000 || .016); last = t; let g; for (let i = 0; i < 2; i++) g = sim(dt / 2); draw(g === true ? null : g); quiet = g ? 0 : quiet + 1; if (vis && quiet < 30) raf = requestAnimationFrame(loop); }
  function kick() { quiet = 0; if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis && motion) kick(); }).observe(cv);

  // هزّ الكوباية بالماوس أو بصباعك
  let px = null; cv.addEventListener('pointerdown', e => { px = e.clientX; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (px === null || !motion) return; const dx = e.clientX - px; px = e.clientX; tv += Math.max(-1.2, Math.min(1.2, dx * .035)); kick(); });
  ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => { px = null; }));

  const price = () => cart.unit({ id: 'mix', opts: S });
  function paint() {
    rules(); $('#mixName').textContent = title(); $('#mixDesc').textContent = cart.desc({ id: 'mix', opts: S }) + '.'; $('#mixAdd b').textContent = money(price());
    cv.setAttribute('aria-label', `رسم لـ${title()}`); $('.mix-a').style.setProperty('--tone', SKY[S.base]); store.set('mix', S); change();
  }
  f.addEventListener('change', e => { if (e.target.type === 'radio') { S[e.target.name] = e.target.value; paint(); } });
  f.addEventListener('submit', e => { e.preventDefault(); cart.add('mix', { ...S }, 1, f.elements.nick.value.trim()); fly(cv, it.img); toast(`اتضاف ${title()}`, 'شوف السلة'); navigator.vibrate?.(8); });
  $('#mixRnd').addEventListener('click', () => { const was = JSON.stringify(S); do { it.opts.forEach(g => { const o = g.options; S[g.id] = o[Math.floor(Math.random() * o.length)].id; }); rules(); } while (JSON.stringify(S) === was); paint(); });
  size(); addEventListener('resize', () => { size(); draw(); if (motion) kick(); }); paint();
})();
