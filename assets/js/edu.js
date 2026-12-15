/* Awards, certifications & education: blocks animate in on first view, the
   certification list gets topic filters and a count built from its rows, and
   each row opens the related skills (the jump lives in skills.js). Without
   this script the section is fully visible and the rows are plain links to #skills. */
(() => {
  const sec = document.getElementById('recognition');
  if (!sec) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- reveal once */
  if (!reduce && 'IntersectionObserver' in window) {
    sec.classList.add('edu-anim');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        el.classList.add('is-in');
        // after the staggered entrance, hover effects run without delays
        setTimeout(() => el.classList.add('is-settled'), 3000);
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    sec.querySelectorAll('[data-edu-reveal]').forEach((el) => io.observe(el));
  }

  /* ---------------- certifications: count and topic filters from the list,
     so adding a row to the list is all a new certification needs */
  const list = sec.querySelector('.cert-list');
  const filters = sec.querySelector('.cert-filters');
  const status = sec.querySelector('.cert-status');
  if (list && filters) {
    const items = [...list.children];
    const count = sec.querySelector('.certs-count');
    if (count) count.textContent = items.length;
    const topics = new Map();
    items.forEach((li) => topics.set(li.dataset.topic, (topics.get(li.dataset.topic) || 0) + 1));
    const chip = (label, n, value) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cf-chip';
      b.dataset.topic = value;
      b.setAttribute('aria-pressed', String(value === ''));
      const num = document.createElement('span');
      num.className = 'cf-n';
      num.textContent = n;
      b.append(label, num);
      return b;
    };
    if (topics.size > 1) {
      filters.append(chip('All', items.length, ''));
      [...topics].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .forEach(([t, n]) => filters.append(chip(t, n, t)));
      filters.hidden = false;
      filters.addEventListener('click', (e) => {
        const btn = e.target.closest('.cf-chip');
        if (!btn || btn.getAttribute('aria-pressed') === 'true') return;
        const t = btn.dataset.topic;
        filters.querySelectorAll('.cf-chip').forEach((c) => c.setAttribute('aria-pressed', String(c === btn)));
        let n = 0;
        items.forEach((li) => {
          const on = !t || li.dataset.topic === t;
          li.hidden = !on;
          li.classList.remove('is-shown');
          if (on && !reduce) {
            li.style.setProperty('--n', n);
            void li.offsetWidth; // restart the entrance animation
            li.classList.add('is-shown');
          }
          if (on) n += 1;
        });
        if (status) status.textContent = t ? `Showing ${n} of ${items.length}: ${t}` : `Showing all ${items.length}`;
      });
    }
  }

  /* ---------------- glow follows the pointer on rows */
  sec.querySelectorAll('.cert-row').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

})();
