/* Expertise map: six areas around a hub. Selecting an area (click, arrow keys,
   the previous/next buttons, or the auto-tour) lights its spoke, shows its key
   figure in the hub and shows its card beside the map. The auto-tour pauses
   while the pointer is over the map or card, and stops once the visitor picks
   an area. Without this script the six cards show as a grid. */
(() => {
  const root = document.querySelector('.xm');
  if (!root) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nodes = [...root.querySelectorAll('.xm-node')];
  const panels = nodes.map((n) => document.getElementById(n.getAttribute('aria-controls')));
  const spokes = [...root.querySelectorAll('.xm-spoke')];
  const hub = root.querySelector('.xm-hub');
  const hubVal = root.querySelector('.xm-hub-val');
  const hubLabel = root.querySelector('.xm-hub-label');
  const count = root.querySelector('.xm-count');
  if (!nodes.length || panels.some((p) => !p)) return;

  root.classList.add('is-ready');
  nodes.forEach((n) => n.setAttribute('role', 'tab'));
  panels.forEach((p, i) => {
    p.setAttribute('role', 'tabpanel');
    p.setAttribute('aria-labelledby', nodes[i].id);
    p.tabIndex = 0;
  });

  let current = -1;
  function select(i, { focus = false, user = false } = {}) {
    if (user) root.classList.add('is-manual');
    if (i === current) return;
    current = i;
    nodes.forEach((n, k) => {
      const on = k === i;
      n.classList.toggle('is-active', on);
      n.setAttribute('aria-selected', String(on));
      n.tabIndex = on ? 0 : -1;
    });
    panels.forEach((p, k) => p.classList.toggle('is-active', k === i));
    spokes.forEach((s, k) => s.classList.toggle('is-active', k === i));
    // the hub takes the area's colours and key figure
    const style = getComputedStyle(nodes[i]);
    root.style.setProperty('--xa', style.getPropertyValue('--a'));
    root.style.setProperty('--xb', style.getPropertyValue('--b'));
    const m = panels[i].querySelector('.theme-metric');
    if (m) {
      hubVal.textContent = m.querySelector('b').textContent;
      hubLabel.textContent = m.querySelector('span').textContent;
    }
    hub.classList.remove('is-swap');
    void hub.offsetWidth; // restart the swap animation
    hub.classList.add('is-swap');
    if (count) count.textContent = `${i + 1} / ${nodes.length}`;
    if (focus) nodes[i].focus();
    // on small screens the card sits below the map: bring it into view after a tap
    if (user && matchMedia('(max-width: 960px)').matches) {
      const r = panels[i].getBoundingClientRect();
      if (r.top > innerHeight - 160) panels[i].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
    }
  }

  nodes.forEach((n, i) => {
    n.addEventListener('click', () => select(i, { user: true }));
    n.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      let j = null;
      if (step) j = (i + step + nodes.length) % nodes.length;
      if (e.key === 'Home') j = 0;
      if (e.key === 'End') j = nodes.length - 1;
      if (j == null) return;
      e.preventDefault();
      select(j, { focus: true, user: true });
    });
  });
  root.querySelectorAll('[data-xm-step]').forEach((b) => b.addEventListener('click', () => {
    select((current + Number(b.dataset.xmStep) + nodes.length) % nodes.length, { user: true });
  }));

  /* auto-tour: when the active node's progress ring finishes, move on */
  if (reduce) {
    root.classList.add('is-manual');
  } else {
    root.addEventListener('animationend', (e) => {
      if (!e.target.classList || !e.target.classList.contains('xm-prog') || root.classList.contains('is-manual')) return;
      select((current + 1) % nodes.length);
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => root.classList.toggle('is-visible', e.isIntersecting), { threshold: 0.4 }).observe(root);
    } else {
      root.classList.add('is-visible');
    }
  }

  select(0);
})();
