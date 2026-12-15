/* The looping video that opens the Highlights section, and the two panels beside it.

   - The video plays only while it is on screen and the tab is visible. The button
     pauses and resumes it. Visitors who prefer less motion see its still frame
     until they press play.
   - The workflow steps on the left follow the video's own playback time, so they
     tick along with what the video shows and stop when it stops.
   - The results on the right count up the first time the band comes into view,
     then one is highlighted at a time, also in step with the video.
   - The chat button shrinks to its icon while the band is on screen. */
(() => {
  const band = document.querySelector('.band-video');
  if (!band) return;
  const video = band.querySelector('video');
  const toggle = band.querySelector('.pipe-toggle');
  const hero = document.querySelector('.hero');
  const chat = document.querySelector('.chat');
  const steps = [...band.querySelectorAll('.wf-step')];
  const kpis = [...band.querySelectorAll('.kpi')];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let wanted = !reduce;
  let visible = true;
  let raf = 0;

  /* ---------------- workflow steps, in seconds of the 10-second video:
     reviewing the chart, writing SwiftUI code, building, preview ready.
     All four stay ticked while the preview shows; at 9.6 s the video starts its
     next round, so the steps start again too. */
  const PHASES = [[0, 1.1], [1.1, 4.0], [4.0, 6.0], [6.0, 7.4]];
  const RESTART = 9.6;
  function showStep(t) {
    if (t >= RESTART) t = 0;
    steps.forEach((li, i) => {
      const [a, b] = PHASES[i];
      const done = t >= b, active = t >= a && t < b;
      li.classList.toggle('is-done', done);
      li.classList.toggle('is-active', active);
      li.style.setProperty('--p', active ? ((t - a) / (b - a)).toFixed(3) : done ? 1 : 0);
    });
    const lit = Math.floor(t / 2.5) % kpis.length;
    kpis.forEach((li, i) => li.classList.toggle('is-lit', i === lit));
  }
  const tick = () => { showStep(video.currentTime); raf = requestAnimationFrame(tick); };
  const startTick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  const stopTick = () => { cancelAnimationFrame(raf); raf = 0; showStep(video.currentTime); };
  video.addEventListener('playing', startTick);
  video.addEventListener('pause', stopTick);

  /* ---------------- play / pause */
  const update = () => {
    if (wanted && visible && !document.hidden) {
      const p = video.play();
      if (p) p.catch(() => {}); // a browser may refuse autoplay; the poster stays
    } else {
      video.pause();
    }
  };
  const showState = () => {
    toggle.setAttribute('aria-pressed', String(!wanted));
    toggle.setAttribute('aria-label', wanted ? 'Pause the video' : 'Play the video');
    band.classList.toggle('is-paused', !wanted);
    if (hero) hero.classList.toggle('is-paused', !wanted); // also stills the hero's phone ring and the emoji
  };
  toggle.addEventListener('click', () => { wanted = !wanted; showState(); update(); });
  document.addEventListener('visibilitychange', update);

  /* ---------------- results count up once */
  const values = [...band.querySelectorAll('.kpi-v[data-to]')];
  let counted = reduce;
  function countUp() {
    if (counted) return;
    counted = true;
    const t0 = performance.now(), dur = 1600;
    band.classList.remove('is-counting');
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      values.forEach((el) => {
        const from = +el.dataset.from, to = +el.dataset.to;
        el.textContent = (el.dataset.prefix || '') + Math.round(from + (to - from) * e) + (el.dataset.suffix || '');
      });
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  if (!counted) {
    // start from the "before" numbers and bar widths
    band.classList.add('is-counting');
    values.forEach((el) => { el.textContent = (el.dataset.prefix || '') + el.dataset.from + (el.dataset.suffix || ''); });
  }

  /* ---------------- on screen or not */
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) requestAnimationFrame(countUp);
      if (chat) chat.classList.toggle('is-compact', entry.intersectionRatio > 0.25);
      update();
    }, { threshold: [0, 0.25, 0.5] }).observe(band);
  } else {
    countUp();
  }

  showState();
  showStep(reduce ? 9 : 0); // reduced motion: the finished workflow
  update();
})();
