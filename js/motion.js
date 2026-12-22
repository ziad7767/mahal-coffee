/* الحركات. لو الحركة مقفولة أو المكتبة محمّلتش، الموقع بيفضل شغال ثابت */
(function () {
  const { $, $$, ar, motion, head } = App;

  /* رسم التحضير: كل حاجة محسوبة من ثانية التحضير */
  const lerp = (tb, t) => { for (let i = 1; i < tb.length; i++) if (t <= tb[i][0]) { const [a, x] = tb[i - 1], [b, y] = tb[i]; return x + (y - x) * (t - a) / (b - a); } return tb[tb.length - 1][1]; };
  const art = $('.brew-art svg'), stepsEl = $$('.brew-steps li');
  function brew(t) {
    const water = lerp([[0, 0], [14, 45], [45, 45], [72, 150], [90, 150], [118, 250], [180, 250]], t), out = lerp([[0, 0], [18, 0], [45, 14], [72, 62], [90, 96], [118, 158], [150, 214], [178, 236], [180, 236]], t);
    const pour = (t > .5 && t < 14) || (t > 45 && t < 72) || (t > 90 && t < 118), dripOn = t > 18 && t < 178;
    const sy = 330 - 138 * Math.sqrt(Math.max(0, Math.min(1, (water - out) / 96))), cy = 618 - 178 * (out / 236);
    const s = (q, o) => { const e = $(q, art); for (const k in o) e.setAttribute(k, o[k]); };
    s('.slurry', { y: sy }); s('.stream', { height: Math.max(0, Math.min(sy, 282) - 60), opacity: pour ? 1 : 0 }); s('.coffee', { y: cy }); s('.drip', { height: Math.max(0, cy - 348), opacity: dripOn ? (t > 150 ? .35 + .5 * (Math.sin(t * 2.2) > 0) : .9) : 0 });
    $$('.bub', art).forEach((b, i) => { b.setAttribute('cy', sy + 6 + i * 2); b.setAttribute('opacity', t > 3 && t < 130 ? .9 : 0); b.setAttribute('r', [7, 10, 6][i] * (1 + .35 * Math.sin(t * .5 + i * 2))); });
    $('.brew-clock').textContent = `${ar(Math.floor(t / 60))}:${ar(Math.floor(t % 60)).padStart(2, '٠')}`; $('.brew-g').textContent = `${ar(Math.round(water))} جرام`;
    const k = t < 45 ? 0 : t < 90 ? 1 : t < 146 ? 2 : 3; stepsEl.forEach((l, i) => { l.classList.toggle('on', i === k); l.classList.toggle('was', i < k); });
  }
  if (art) brew(180);
  if (!motion) return;
  if (!window.gsap || !window.ScrollTrigger) { document.documentElement.classList.remove('motion'); return; }

  gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
  if (window.Lenis) {
    const lenis = window.lenis = new Lenis({ lerp: .11, anchors: true });
    lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  }

  /* الفوتر: الاسم بيتمد لحد آخر الشاشة */
  const foot = () => gsap.fromTo('.foot-word', { '--fs': 0 }, { '--fs': 1, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top 70%', end: 'max', scrub: true } });
  if (document.body.dataset.page !== 'home') { foot(); return; }

  const mm = gsap.matchMedia(), hero = $('.hero-in'), bar = $('.k-bar');

  /* 1. الافتتاحية: الكلمة تتمد، والفنجان ينزل عليها */
  if (scrollY < 40) {
    const intro = gsap.timeline({ defaults: { ease: 'expo.out' } })
      .fromTo('.kash', { '--in': .04 }, { '--in': 1, duration: 1.9, ease: 'expo.inOut' }, 0)
      .fromTo(['.k-1', '.k-m', '.k-bar', '.k-h'], { opacity: 0 }, { opacity: 1, duration: .7, ease: 'none' }, 0)
      .fromTo('.cup img', { yPercent: -34, rotation: -7, opacity: 0 }, { yPercent: 0, rotation: 0, opacity: 1, duration: 1.35, ease: 'power3.out' }, 1.1)
      .fromTo('.cup img', { opacity: 0 }, { opacity: 1, duration: .35, ease: 'none' }, 1.15)
      .fromTo('.steam', { opacity: 0 }, { opacity: 1, duration: 1.4, ease: 'none' }, 2.1)
      .fromTo('.hero-copy', { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 1 }, 1.45)
      .fromTo('.hero-open', { opacity: 0 }, { opacity: 1, duration: .8, ease: 'none' }, 1.75);
    const skip = () => { if (scrollY > 30) { intro.progress(1); removeEventListener('scroll', skip); } };
    addEventListener('scroll', skip, { passive: true });
  }

  /* 2. السكرول: المدّة تكبر وتبقى قهوة، والفنجان يعوم عليها */
  const top0 = () => bar.getBoundingClientRect().top - hero.getBoundingClientRect().top, H = () => hero.offsetHeight;
  const flood = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: hero, start: 'top top', end: '+=170%', pin: true, scrub: true, anticipatePin: 1, invalidateOnRefresh: true, onUpdate: s => { if (s.isActive) head.dataset.tone = s.progress > .86 ? 'dark' : 'light'; } } })
    .to('.kash', { '--grow': 1, duration: .42, ease: 'power2.in' }, 0)
    .to(['.hero-copy .lede', '.hero-copy .acts', '.hero-open span'], { autoAlpha: 0, duration: .14 }, .02)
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

  /* 3. التحضير مع السكرول */
  const clock = { t: 0 }; brew(0);
  gsap.to(clock, { t: 180, ease: 'none', onUpdate: () => brew(clock.t), scrollTrigger: { trigger: '.brew-in', start: 'top top', end: '+=280%', pin: true, scrub: true, anticipatePin: 1 } });

  /* ألوان الصفحة بتتغير بهدوء بين الأقسام الفاتحة */
  const css = getComputedStyle(document.documentElement);
  gsap.set(['.best', '.mood'], { backgroundColor: 'transparent' });
  gsap.timeline({ scrollTrigger: { trigger: '.mood', start: 'top 85%', end: 'top 25%', scrub: true } }).fromTo('body', { backgroundColor: css.getPropertyValue('--foam') }, { backgroundColor: css.getPropertyValue('--hel'), ease: 'none' });

  /* 4. خطوط القايمة بتتمد زي الكشيدة */
  $$('.best-row').forEach(r => gsap.fromTo(r, { '--ln': 0 }, { '--ln': 1, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: r, start: 'top 92%', once: true } }));

  /* 5. القوس بيتفتح */
  gsap.fromTo('.mood-arch', { clipPath: 'inset(62% 26% 0% 26% round 50vw 50vw 0 0)' }, { clipPath: 'inset(0% 0% 0% 0% round 50vw 50vw 0 0)', ease: 'none', scrollTrigger: { trigger: '.mood-arch', start: 'top 95%', end: 'top 35%', scrub: true } });

  /* 6. اليوم: من الصبح لليل */
  mm.add('(min-width: 900px)', () => {
    const day = $('.day'), track = $('.day-track'); day.classList.add('is-h');
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: day, start: 'top top', end: '+=320%', pin: true, scrub: true, anticipatePin: 1, invalidateOnRefresh: true, onUpdate: s => { if (s.isActive) head.dataset.tone = s.progress > .74 ? 'dark' : 'light'; } } });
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
    return () => { day.classList.remove('is-h'); gsap.set([day, track], { clearProps: 'all' }); };
  });
  mm.add('(max-width: 899px)', () => {
    $$('.panel').forEach((p, i) => { gsap.fromTo($('h3 i', p), { width: '.1em' }, { width: i === 1 ? '.3em' : '.95em', ease: 'none', scrollTrigger: { trigger: p, start: 'top 80%', end: 'top 10%', scrub: true } }); gsap.fromTo($('figure img', p), { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: $('figure', p), start: 'top bottom', end: 'bottom bottom', scrub: true } }); });
  });

  /* 7. أكياس البن */
  mm.add('(min-width: 900px)', () => { $$('.bean').forEach((b, i) => gsap.fromTo(b, { y: [180, 320, 90][i], rotation: [4, -5, 3][i] }, { y: 0, rotation: 0, ease: 'none', scrollTrigger: { trigger: '.beans-row', start: 'top bottom', end: 'top 25%', scrub: true } })); });

  /* 8. القوس بيكبر لحد ما يبقى المكان كله */
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.visit-in', start: 'top top', end: '+=130%', pin: true, scrub: true, anticipatePin: 1 } })
    .fromTo('.visit-img', { clipPath: () => innerWidth < 900 ? 'inset(24% 16% 0% 16% round 50vw 50vw 0vw 0vw)' : 'inset(20% 35% 0% 35% round 50vw 50vw 0vw 0vw)' }, { clipPath: 'inset(0% 0% 0% 0% round 0vw 0vw 0vw 0vw)', duration: .7, ease: 'power1.inOut' }, 0)
    .fromTo('.visit-img img', { scale: 1.3 }, { scale: 1, duration: .8 }, 0)
    .fromTo('.visit-txt', { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: .22, ease: 'power2.out' }, .56).to({}, { duration: .12 });

  foot();
  document.fonts?.ready.then(() => ScrollTrigger.refresh()); addEventListener('load', () => ScrollTrigger.refresh());
})();
