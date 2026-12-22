/* الحركات. لو الحركة مقفولة أو المكتبة محمّلتش، الموقع بيفضل شغال ثابت */
(function () {
  const { $, $$, ar, motion, head } = App;

  /* رسم التحضير: كل حاجة محسوبة من ثانية التحضير */
  const lerp = (tb, t) => { for (let i = 1; i < tb.length; i++) if (t <= tb[i][0]) { const [a, x] = tb[i - 1], [b, y] = tb[i]; return x + (y - x) * (t - a) / (b - a); } return tb[tb.length - 1][1]; };
  const art = $('.brew-art svg'), stepsEl = $$('.brew-steps li');
  function brew(t) {
    const water = lerp([[0, 0], [14, 45], [45, 45], [72, 150], [90, 150], [118, 250], [180, 250]], t), out = lerp([[0, 0], [18, 0], [45, 14], [72, 62], [90, 96], [118, 158], [150, 214], [178, 236], [180, 236]], t);
    // خيط الماية: راسه بينزل من الصبّاب أول الصبة، وديله بيحصّله في آخرها
    const run = [[.5, 14], [45, 72], [90, 118]].find(([a, b]) => t > a && t < b), ease = x => Math.max(0, Math.min(1, x)) ** 1.6, head1 = run ? ease((t - run[0]) / 4) : 0, tail = run ? ease((t - run[1] + 4) / 4) : 0;
    const dripIn = Math.max(0, Math.min(1, (t - 18) / 6, (180 - t) / 6)), bubIn = Math.max(0, Math.min(1, (t - 3) / 6, (136 - t) / 10));
    const sy = 330 - 138 * Math.sqrt(Math.max(0, Math.min(1, (water - out) / 96))), cy = 618 - 178 * (out / 236);
    const s = (q, o) => { const e = $(q, art); for (const k in o) e.setAttribute(k, o[k]); };
    s('.slurry', { y: sy }); const fall = Math.max(0, Math.min(sy, 282) - 60); s('.stream', { y: 66 + fall * tail, height: Math.max(0, fall * (head1 - tail)) }); s('.coffee', { y: cy }); s('.drip', { height: Math.max(0, (cy - 348) * dripIn), opacity: .9 * Math.min(1, dripIn * 2) * (t > 150 ? .65 + .35 * Math.sin(t * 1.4) : 1) });
    $$('.bub', art).forEach((b, i) => { b.setAttribute('cy', sy + 6 + i * 2); b.setAttribute('opacity', .9 * bubIn); b.setAttribute('r', bubIn * [7, 10, 6][i] * (1 + .35 * Math.sin(t * .5 + i * 2))); });
    $('.brew-clock').textContent = `${ar(Math.floor(t / 60))}:${ar(Math.floor(t % 60)).padStart(2, '٠')}`; $('.brew-g').textContent = `${ar(Math.round(water))} جرام`;
    const k = t < 45 ? 0 : t < 90 ? 1 : t < 146 ? 2 : 3; stepsEl.forEach((l, i) => { l.classList.toggle('on', i === k); l.classList.toggle('was', i < k); });
  }
  if (art) brew(180);
  if (!motion) { // الوضع الهادي: دوس على الخطوة تشوف شكلها
    if (art) { const at = [40, 86, 140, 180]; stepsEl.forEach((l, i) => { const h = $('h3', l); h.innerHTML = `<button type="button">${h.textContent}</button>`; h.firstChild.addEventListener('click', () => { brew(at[i]); mark(i); $('.brew-art').animate([{ opacity: .3 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' }); }); }); const mark = i => stepsEl.forEach((l, j) => { l.classList.toggle('on', i === j); $('button', l).setAttribute('aria-pressed', i === j); }); mark(3); }
    return;
  }
  if (!window.gsap || !window.ScrollTrigger) { document.documentElement.classList.remove('motion'); return; }

  gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
  const early = matchMedia('(hover: none)').matches ? 1 : 0; // التثبيت المبكر مفيد للمس بس، ومع الماوس بيعمل نطة
  // لما عرض الشاشة يتغير المشاهد بتتعمل من جديد، فلازم تتحسب بترتيبها في الصفحة وإلا بتركب على بعض
  const order = (a, b) => { const x = a.trigger, y = b.trigger; return (a.vars.containerAnimation ? 1 : 0) - (b.vars.containerAnimation ? 1 : 0) || (x === y || !x || !y ? 0 : x.compareDocumentPosition(y) & 4 ? -1 : 1); };
  ScrollTrigger.addEventListener('refreshInit', () => ScrollTrigger.sort(order));
  if (window.Lenis) {
    const lenis = window.lenis = new Lenis({ lerp: .11, anchors: true });
    lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  }

  /* دخول الأقسام: كل عنصر له حركته، ومرة واحدة بس. translate وscale منفصلين عن transform عشان مايتخانقوش مع حركات الماوس */
  const OUT = 'cubic-bezier(.16,1,.3,1)';
  const enter = (els, from, { at = 'top 88%', trigger, dur = 900, gap = 80, wait = 0 } = {}) => {
    els = (typeof els === 'string' ? $$(els) : els).filter(Boolean); if (!els.length) return;
    els.forEach(e => { e.style.opacity = 0; });
    ScrollTrigger.create({ trigger: trigger || els[0], start: at, once: true, onEnter: () => els.forEach((e, i) => { e.style.opacity = ''; e.animate([{ opacity: 0, ...from }, { opacity: 1, offset: .55 }, from.clipPath ? { clipPath: 'inset(-20% -5% -20% -5%)' } : {}], { duration: dur, delay: wait + i * gap, easing: OUT, fill: 'backwards' }); }) });
  };
  // العناوين بتطلع من ورا السطر
  const title = (el, o) => enter(el, { translate: '0 .55em', clipPath: 'inset(-20% -5% 100% -5%)' }, { dur: 1100, ...o });

  /* الفوتر: الاسم بيتمد لحد آخر الشاشة */
  const foot = () => gsap.fromTo('.foot-word', { '--fs': 0 }, { '--fs': 1, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top 70%', end: 'max', scrub: .35 } });
  const footIn = () => { title('.foot-line', { at: 'top 94%' }); enter('.foot-cols>div', { translate: '0 34px' }, { at: 'top 96%', gap: 110 }); };
  if (document.body.dataset.page !== 'home') { footIn(); foot(); return; }

  const mm = gsap.matchMedia(), hero = $('.hero-in'), bar = $('.k-bar');

  /* تجهيز كارت الشاشة: أول مرة يرسم فيها قص أو تدرّج بيقف لحظة، فنخليه يعملها هنا بشفافية شبه كاملة بدل ما تحصل وقت السكرول */
  {
    const w = document.createElement('div'); w.setAttribute('aria-hidden', 'true'); w.inert = true;
    w.style.cssText = 'position:fixed;z-index:40;top:0;left:0;width:100%;height:100%;overflow:hidden;opacity:.004;pointer-events:none;contain:strict';
    brew(100); const v = art.cloneNode(true); brew(20); const v2 = art.cloneNode(true); brew(0);
    [v, v2].forEach((x, i) => { x.querySelector('defs')?.remove(); x.style.cssText = `position:absolute;top:8%;left:${i * 45}%;height:70svh;width:auto`; $$('.ln', x).forEach(l => { l.setAttribute('pathLength', 1); l.style.strokeDasharray = i ? '1 1' : 'none'; l.style.strokeDashoffset = i ? .4 : 0; }); });
    const t = document.createElement('p'); t.className = 'kw'; t.textContent = 'مهل'; t.style.cssText = 'position:absolute;bottom:4%;right:6%;font-size:70px';
    const im = document.createElement('div'); im.style.cssText = 'position:absolute;bottom:0;left:30%;width:300px;height:380px;overflow:hidden;border-radius:50vw 50vw 0 0;clip-path:inset(20% 12% 0% 12% round 50vw 50vw 0 0)'; im.innerHTML = '<img src="assets/img/flatwhite.webp" alt="" style="width:100%;height:100%;object-fit:cover;transform:scale(1.2)">';
    w.append(v, v2, t, im); document.body.append(w);
    t.animate([{ opacity: 0, translate: '0 .5em', clipPath: 'inset(-20% -5% 100% -5%)' }, { clipPath: 'inset(-20% -5% -20% -5%)' }], { duration: 700 });
    gsap.to(v, { rotation: 2, duration: .7 }); setTimeout(() => { gsap.killTweensOf(v); w.remove(); }, 1500);
  }

  /* 1. الافتتاحية: الكلمة تتمد، والفنجان ينزل عليها */
  if (scrollY < 40) {
    const intro = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } })
      .fromTo('.kash', { '--in': .04 }, { '--in': 1, duration: 1.9, ease: 'expo.inOut' }, 0)
      .fromTo(['.k-1', '.k-m', '.k-bar', '.k-h'], { opacity: 0 }, { opacity: 1, duration: .7, ease: 'none' }, 0)
      .fromTo('.cup img', { yPercent: -34, rotation: -7, opacity: 0 }, { yPercent: 0, rotation: 0, opacity: 1, duration: 1.35, ease: 'power3.out' }, 1.1)
      .fromTo('.cup img', { opacity: 0 }, { opacity: 1, duration: .35, ease: 'none' }, 1.15)
      .fromTo(['.steam', '.steam-gl'], { opacity: 0 }, { opacity: 1, duration: 1.4, ease: 'none' }, 2.1)
      .fromTo('.hero-copy', { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 1 }, 1.45)
      .fromTo('.hero-open', { opacity: 0 }, { opacity: 1, duration: .8, ease: 'none' }, 1.75);
    const skip = () => { if (scrollY > 30) { intro.progress(1); removeEventListener('scroll', skip); } };
    addEventListener('scroll', skip, { passive: true });
    // نبدأ لما الفريمات تهدى (أو بعد ٠٫٩ ثانية بالكتير) عشان البداية ماتقطّعش
    const t0 = performance.now(); let last = t0, calm = 0;
    requestAnimationFrame(function wait(t) { calm = t - last < 24 ? calm + 1 : 0; last = t; calm > 5 || t - t0 > 900 ? intro.progress() < 1 && intro.play() : requestAnimationFrame(wait); });
  }

  /* عمق خفيف مع الماوس */
  if (matchMedia('(hover: hover)').matches) {
    const cx = gsap.quickTo('.cup img', 'x', { duration: .9, ease: 'power3' }), orb = $('.orb'), o = { x: 0, y: 0 };
    hero.addEventListener('pointermove', e => { const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; cx(x * 16); gsap.to(o, { x: x * -34, y: y * -22, duration: 1.2, ease: 'power3', overwrite: true, onUpdate: () => { orb.style.translate = `${o.x}px ${o.y}px`; } }); }, { passive: true });
  }

  /* 2. السكرول: المدّة تكبر وتبقى قهوة، والفنجان يعوم عليها */
  const top0 = () => bar.getBoundingClientRect().top - hero.getBoundingClientRect().top, H = () => hero.offsetHeight;
  const flood = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: hero, start: 'top top', end: '+=170%', pin: true, scrub: true, anticipatePin: early, invalidateOnRefresh: true, onUpdate: s => { if (s.isActive) head.dataset.tone = s.progress > .86 ? 'dark' : $('#hero').dataset.tone; } } })
    .to('.kash', { '--grow': 1, duration: .42, ease: 'power2.in' }, 0)
    .to('.kash', { '--mix': 1, duration: .16 }, .2)
    .to(['.hero-copy .lede', '.hero-copy .acts', '.hero-open > *'], { autoAlpha: 0, duration: .14 }, .02)
    .to('.k-1', { x: () => innerWidth < 700 ? innerWidth : 0, duration: .36, ease: 'power2.in' }, .04)
    .set('.flood', { visibility: 'visible' }, .4)
    .fromTo('.flood', { '--fb': () => H() - top0() - bar.offsetHeight + 'px' }, { '--fb': '0px', duration: .2, ease: 'power1.in' }, .4)
    .fromTo('.flood', { '--ft': () => top0() + 'px' }, { '--ft': '-90px', duration: .46, ease: 'power1.inOut' }, .54)
    .set('.wave', { visibility: 'visible' }, .54)
    .fromTo('.wave', { y: () => top0() - 42 }, { y: -132, duration: .46, ease: 'power1.inOut' }, .54)
    .fromTo('.wave path', { scaleY: .02, transformOrigin: '50% 100%' }, { scaleY: 1, duration: .1 }, .54)
    .to('.wave', { xPercent: 25, duration: .46 }, .54)
    .to('.cup', { x: () => { const c = $('.cup').getBoundingClientRect(), k = $('.kash').getBoundingClientRect(); return innerWidth < 700 ? k.left + k.width / 2 - (bar.getBoundingClientRect().left + bar.offsetWidth / 2) : 0; }, duration: .36, ease: 'power2.in' }, .04)
    .to('.cup', { y: () => -top0() - 90, duration: .46, ease: 'power1.inOut' }, .54)
    .to('.cup', { keyframes: { rotation: [0, -5, 4, -3, 2] }, duration: .46, ease: 'sine.inOut' }, .54);

  /* نص مشهد التقليب */
  title('.stir-txt h2', { trigger: '.stir-txt', at: 'top 86%' });
  enter('.stir-txt>:not(h2)', { translate: '0 30px' }, { trigger: '.stir-txt', at: 'top 86%', wait: 160 });

  /* 3. التحضير مع السكرول: الرسمة بتترسم وإنت داخل عليها */
  const lines = $$('.brew-art .ln, .brew-art .spout'); lines.forEach(l => l.setAttribute('pathLength', 1));
  gsap.fromTo(lines, { strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', stagger: .12, scrollTrigger: { trigger: '.brew-in', start: 'top 75%', end: 'top 5%', scrub: .35 } });
  gsap.fromTo('.brew-art g', { opacity: 0 }, { opacity: 1, ease: 'none', scrollTrigger: { trigger: '.brew-in', start: 'top 38%', end: 'top 8%', scrub: .35 } });
  title('.brew h2', { at: 'top 86%' }); enter('.brew-nums', { translate: '-40px 0' }, { at: 'top 82%' }); enter('.brew-text .btn', { translate: '0 26px' }, { at: 'top 94%', wait: 200 });
  const clock = { t: 0 }; brew(0);
  gsap.to(clock, { t: 180, ease: 'none', onUpdate: () => brew(clock.t), scrollTrigger: { trigger: '.brew-in', start: 'top top', end: '+=280%', pin: true, scrub: .35, anticipatePin: early } });

  /* ألوان الصفحة بتتغير بهدوء بين الأقسام الفاتحة */
  const css = getComputedStyle(document.documentElement);
  gsap.set(['.best', '.mood'], { backgroundColor: 'transparent' });
  gsap.timeline({ scrollTrigger: { trigger: '.mood', start: 'top 85%', end: 'top 25%', scrub: .35 } }).fromTo('body', { backgroundColor: css.getPropertyValue('--foam') }, { backgroundColor: css.getPropertyValue('--hel'), ease: 'none' });

  /* 4. خطوط القايمة بتتمد زي الكشيدة */
  $$('.best-row').forEach(r => gsap.fromTo(r, { '--ln': 0 }, { '--ln': 1, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: r, start: 'top 92%', once: true } }));
  // الاسم بيمشي مع الخط من اليمين، والباقي بيحصّله
  title('.best h2'); enter('.best .btn', { translate: '-30px 0' }, { at: 'top 90%', wait: 200 });
  $$('.best-row').forEach(r => {
    enter([$('.best-name', r)], { translate: '70px 0' }, { trigger: r, at: 'top 90%', dur: 1100 });
    enter([$('p', r), $('b', r)], { translate: '36px 0' }, { trigger: r, at: 'top 90%', wait: 140 });
    enter([$('.add', r)], { scale: .4 }, { trigger: r, at: 'top 90%', wait: 320, dur: 700 });
    enter([$('img', r)], { clipPath: 'inset(100% 0 0 0)', translate: '0 14px' }, { trigger: r, at: 'top 90%', dur: 1100 });
  });

  /* 5. القوس بيتفتح */
  gsap.fromTo('.mood-arch', { clipPath: 'inset(62% 26% 0% 26% round 50vw 50vw 0 0)' }, { clipPath: 'inset(0% 0% 0% 0% round 50vw 50vw 0 0)', ease: 'none', scrollTrigger: { trigger: '.mood-arch', start: 'top 95%', end: 'top 35%', scrub: .35 } });

  title('.mood h2', { at: 'top 86%' }); enter('.mood-ctrl>p, .mood form>*', { translate: '44px 0' }, { at: 'top 90%', gap: 90, wait: 100 }); enter('.mood-res', { translate: '0 40px' }, { at: 'top 88%', wait: 120 });

  /* 6. اليوم: من الصبح لليل */
  const open1 = day => gsap.fromTo('.p-am figure', { clipPath: 'inset(46% 24% 0% 24% round 50vw 50vw 0 0)' }, { clipPath: 'inset(0% 0% 0% 0% round 50vw 50vw 0 0)', ease: 'none', scrollTrigger: { trigger: day, start: 'top 75%', end: 'top 5%', scrub: .35 } });
  enter('.p-am .panel-txt>*', { translate: '50px 0' }, { at: 'top 88%', gap: 100, dur: 1100 });
  mm.add('(min-width: 900px)', () => {
    const day = $('.day'), track = $('.day-track'); day.classList.add('is-h'); open1(day);
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: day, start: 'top top', end: '+=320%', pin: true, scrub: .35, anticipatePin: early, invalidateOnRefresh: true, onUpdate: s => { if (s.isActive) head.dataset.tone = s.progress > .74 ? 'dark' : 'light'; } } });
    const move = gsap.to(track, { x: () => track.offsetWidth - innerWidth, ease: 'none', paused: true });
    tl.to(move, { progress: 1, duration: .92 }, .04)
      .to(day, { backgroundColor: '#F0D0BB', duration: .3 }, .2).to(day, { backgroundColor: '#1E2440', duration: .13 }, .6)
      .fromTo('.p-ni', { color: '#2B1B14' }, { color: '#F2F5F4', duration: .05 }, .64)
      .fromTo('.sun', { x: () => innerWidth * .8 }, { x: () => innerWidth * -.05, duration: .68 }, 0)
      .fromTo('.sun', { y: () => innerHeight * .75 }, { y: () => innerHeight * .1, duration: .34, ease: 'sine.out' }, 0)
      .to('.sun', { y: () => innerHeight * 1.05, duration: .34, ease: 'sine.in' }, .34)
      .to('.sun', { backgroundColor: '#F08A5D', duration: .3 }, .3)
      .set('.sun', { backgroundColor: '#E9E4CF', x: () => innerWidth * .44, scale: .5 }, .69)
      .fromTo('.sun', { y: () => innerHeight * 1.05 }, { y: () => innerHeight * .04, duration: .27, ease: 'sine.out', immediateRender: false }, .7);
    $$('.panel').forEach((p, i) => {
      const a = [0, .34, .72][i], z = [.3, .5, .92][i];
      tl.fromTo($('h3 i', p), { width: '.2em' }, { width: i === 1 ? '.75em' : '1.5em', duration: z - a, ease: 'power1.out' }, a);
      tl.fromTo($('figure img', p), { xPercent: -7 }, { xPercent: 7, duration: .62 }, Math.max(0, [0, .16, .4][i]));
    });
    return () => { day.classList.remove('is-h'); gsap.set([day, track, '.panel figure'], { clearProps: 'all' }); };
  });
  mm.add('(max-width: 899px)', () => {
    const day = $('.day'), P = $$('.panel'); day.classList.add('is-v'); open1(day);
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: day, start: 'top top', end: '+=300%', pin: true, scrub: .35, anticipatePin: early, invalidateOnRefresh: true, onUpdate: s => { if (s.isActive) head.dataset.tone = s.progress > .7 ? 'dark' : 'light'; } } });
    tl.to(day, { backgroundColor: '#F0D0BB', duration: .16 }, .24).to(day, { backgroundColor: '#1E2440', duration: .14 }, .62)
      .fromTo('.sun', { x: () => innerWidth * .74 }, { x: () => innerWidth * -.5, duration: .66 }, 0)
      .fromTo('.sun', { y: () => innerHeight * .3 }, { y: () => innerHeight * .02, duration: .3, ease: 'sine.out' }, 0)
      .to('.sun', { y: () => innerHeight * .5, duration: .34, ease: 'sine.in' }, .32).to('.sun', { backgroundColor: '#F08A5D', duration: .24 }, .28)
      .set('.sun', { backgroundColor: '#E9E4CF', x: () => innerWidth * .02, scale: .5, opacity: 0 }, .67).to('.sun', { opacity: 1, duration: .07 }, .69).fromTo('.sun', { y: () => innerHeight * .5 }, { y: () => innerHeight * -.02, duration: .22, ease: 'sine.out', immediateRender: false }, .68);
    P.forEach((p, i) => {
      const a = [0, .27, .64][i], z = [.24, .6, 1][i], txt = $('.panel-txt', p), fig = $('figure', p);
      tl.fromTo($('h3 i', p), { width: '.1em' }, { width: i === 1 ? '.3em' : '.95em', duration: .22, ease: 'power1.out' }, a);
      tl.fromTo($('img', fig), { scale: 1.22 }, { scale: 1, duration: z - a }, a);
      if (i) tl.fromTo(txt, { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: .13, ease: 'power2.out' }, a + .03).fromTo(fig, { clipPath: 'inset(100% 0% 0% 0% round 50vw 50vw 0 0)' }, { clipPath: 'inset(0% 0% 0% 0% round 50vw 50vw 0 0)', duration: .16, ease: 'power1.inOut' }, a);
      if (i < 2) tl.to(txt, { autoAlpha: 0, y: -50, duration: .09, ease: 'power1.in' }, z - .03).set(fig, { autoAlpha: 0 }, z + .2);
    });
    return () => { day.classList.remove('is-v'); gsap.set([day, '.panel-txt', '.panel figure', '.sun'], { clearProps: 'all' }); };
  });

  /* 7. أكياس البن */
  title('.beans h2'); enter('.beans-head>:not(h2)', { translate: '0 28px' }, { at: 'top 90%', wait: 140 });
  mm.add('(max-width: 899px)', () => { gsap.fromTo('.bean', { y: i => 90 + i * 70, rotation: 5 }, { y: 0, rotation: 0, ease: 'none', scrollTrigger: { trigger: '.beans-row', start: 'top bottom', end: 'top 35%', scrub: .35 } }); });
  mm.add('(min-width: 900px)', () => { $$('.bean').forEach((b, i) => gsap.fromTo(b, { y: [180, 320, 90][i], rotation: [4, -5, 3][i] }, { y: 0, rotation: 0, ease: 'none', scrollTrigger: { trigger: '.beans-row', start: 'top bottom', end: 'top 25%', scrub: .35 } })); });

  /* 8. القوس بيكبر لحد ما يبقى المكان كله */
  gsap.fromTo('.visit-img', { yPercent: 22 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.visit-in', start: 'top bottom', end: 'top top', scrub: .35 } });
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.visit-in', start: 'top top', end: '+=130%', pin: true, scrub: .35, anticipatePin: early } })
    .fromTo('.visit-img', { clipPath: () => innerWidth < 900 ? 'inset(24% 16% 0% 16% round 50vw 50vw 0vw 0vw)' : 'inset(20% 35% 0% 35% round 50vw 50vw 0vw 0vw)' }, { clipPath: 'inset(0% 0% 0% 0% round 0vw 0vw 0vw 0vw)', duration: .7, ease: 'power1.inOut' }, 0)
    .fromTo('.visit-img img', { scale: 1.3 }, { scale: 1, duration: .8 }, 0)
    .fromTo('.visit-txt>*', { autoAlpha: 0, y: 70 }, { autoAlpha: 1, y: 0, duration: .24, stagger: .06, ease: 'power2.out' }, .46).to({}, { duration: .12 });

  footIn(); foot();
  document.fonts?.ready.then(() => ScrollTrigger.refresh()); addEventListener('load', () => ScrollTrigger.refresh());
})();
