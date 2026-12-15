/* Skills explorer.
   Categories on the left, their skills on the right. Picking a skill shows where it
   was used: the projects the CV ties it to, placed on a small career timeline, with a
   link to each project. A search box finds skills across every category ("/" focuses
   it, Escape clears it). Without JavaScript all categories simply show as lists. */
(() => {
  const root = document.querySelector('.sx');
  if (!root) return;
  const $$ = (s, el = root) => [...el.querySelectorAll(s)];
  const tabs = $$('.sx-tab');
  const panels = $$('.sx-panel');
  const chips = $$('.sx-chip');
  const input = root.querySelector('.sx-search input');
  const status = root.querySelector('.sx-status');
  const detail = root.querySelector('.sx-detail');
  const empty = root.querySelector('.sx-empty');
  const EMAIL = 'binsobabu@gmail.com';
  const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* Projects from the CV. "seg" is the role on the career timeline. */
  const now = new Date();
  const NOW = now.getFullYear() + now.getMonth() / 12;
  const ROLES = {
    P: { org: 'Elevance Health (Anthem)', what: 'Sydney Health Provider Finder, used by 10M+ people', from: 2021.35, to: null, tab: 'provider', seg: 'P', link: 'View project' },
    A: { org: 'Elevance Health (Anthem)', what: 'AI adoption and agentic workflows for the engineering team', from: 2021.35, to: null, tab: 'ai', seg: 'P', link: 'See how' },
    S: { org: 'The Ritz-Carlton Yacht Collection', what: 'Ship operations apps: Point of Sale, iCheck-In, Gangway', from: 2019.25, to: 2021.35, tab: 'ship', seg: 'S', link: 'View project' },
    C: { org: 'Sony Pictures, Warner Bros., Universal', what: 'C2 Mobile, a secure iPad app for script review', from: 2016.35, to: 2019.25, tab: 'c2', seg: 'C', link: 'View project' },
    I: { org: 'Intellipattern Software Solutions', what: '4 native iOS apps on the App Store', from: 2013.85, to: 2016.35, href: '#experience', seg: 'I', link: 'See the role' },
    K: { org: 'KPMG, through Orion India Systems', what: 'Alex Mobile and eReader hybrid apps', from: 2011.92, to: 2013.8, href: '#experience', seg: 'K', link: 'See the role' },
  };
  const CAREER = [ // the five roles, oldest first
    { seg: 'K', from: 2011.92, to: 2013.8, label: 'Orion' },
    { seg: 'I', from: 2013.85, to: 2016.35, label: 'Intellipattern' },
    { seg: 'C', from: 2016.35, to: 2019.25, label: 'UST · studios' },
    { seg: 'S', from: 2019.25, to: 2021.35, label: 'IBS' },
    { seg: 'P', from: 2021.35, to: null, label: 'UST · Elevance' },
  ];
  const T0 = 2011.6, T1 = Math.max(NOW, 2026) + 0.3;
  const pct = (y) => (((y ?? NOW) - T0) / (T1 - T0)) * 100;
  const year = (y) => (y == null ? 'present' : String(Math.floor(y)));

  chips.forEach((c) => { c.dataset.label = c.textContent; });

  /* ---------------- detail card */
  function timeline(keys) {
    const on = new Set(keys.map((k) => ROLES[k].seg));
    const segs = CAREER.map((r, i) => `<span class="sx-tl-seg${on.has(r.seg) ? ' is-on' : ''}" style="left:${pct(r.from)}%;width:calc(${pct(r.to) - pct(r.from)}% - 3px);--d:${i * 60}ms" title="${r.label}"></span>`).join('');
    const ticks = [2012, 2015, 2018, 2021, 2024].map((y, i) => `<span class="sx-tl-tick${i % 2 ? ' is-minor' : ''}" style="left:${pct(y)}%">${y}</span>`).join('');
    return `<div class="sx-tl" aria-hidden="true"><span class="sx-tl-track"></span>${segs}${ticks}<span class="sx-tl-now" style="left:${pct(NOW)}%">now</span></div>`;
  }
  function showDetail(chip, scroll = false) {
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    const panel = chip.closest('.sx-panel');
    const name = chip.dataset.label;
    const keys = (chip.dataset.use || '').split(' ').filter(Boolean);
    let body;
    if (keys.length) {
      const from = Math.min(...keys.map((k) => ROLES[k].from));
      const current = keys.some((k) => ROLES[k].to == null);
      const until = current ? 'present' : year(Math.max(...keys.map((k) => ROLES[k].to)));
      const list = keys.map((k) => {
        const r = ROLES[k];
        const href = r.tab ? '#projects' : r.href;
        return `<li><span class="sx-d-dot" aria-hidden="true"></span><span class="sx-d-text"><span class="sx-d-org">${r.org}</span><span class="sx-d-what">${r.what} · ${year(r.from)} – ${year(r.to)}</span></span><a class="sx-d-link" href="${href}"${r.tab ? ` data-tab="${r.tab}"` : ''}>${r.link} <span aria-hidden="true">→</span></a></li>`;
      }).join('');
      body = `<p class="sx-d-meta">Shown in ${keys.length} project${keys.length > 1 ? 's' : ''} · ${year(from)} – ${until}</p>${timeline(keys)}<ul class="sx-d-list">${list}</ul>`;
    } else {
      const mail = `mailto:${EMAIL}?subject=${encodeURIComponent('Your experience with ' + name)}`;
      body = `<p class="sx-d-meta">In my toolkit</p><p class="sx-d-note">${esc(name)} is part of my current toolkit, but it isn’t tied to a specific project on this site. <a class="sx-d-link" href="${mail}">Ask me about it <span aria-hidden="true">→</span></a></p>`;
    }
    detail.style.setProperty('--accent', panel.style.getPropertyValue('--accent'));
    detail.innerHTML = `<div class="sx-d-top"><span class="sx-d-cat">${esc(panel.dataset.name)}</span><h3 class="sx-d-name">${esc(name)}</h3></div>${body}`;
    detail.hidden = false;
    detail.classList.remove('is-in'); void detail.offsetWidth; detail.classList.add('is-in');
    if (scroll) {
      const r = detail.getBoundingClientRect();
      if (r.bottom > innerHeight || r.top < 80) detail.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' });
    }
  }
  // Links in the card open the matching project tab in the Work section.
  detail.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-tab]');
    if (!a) return;
    const tab = document.querySelector(`.project-tab[data-tab="${a.dataset.tab}"]`);
    if (tab) tab.click();
  });

  /* ---------------- categories */
  const firstChip = (panel) => panel.querySelector('li:not([hidden]) .sx-chip.has-use') || panel.querySelector('li:not([hidden]) .sx-chip');
  function selectTab(tab, focus = false) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    const panel = document.getElementById(tab.getAttribute('aria-controls'));
    panels.forEach((p) => p.classList.toggle('is-active', p === panel));
    if (focus) tab.focus();
    showDetail(firstChip(panel));
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => {
      if (input.value) { input.value = ''; search(''); }
      selectTab(tab);
    });
    tab.addEventListener('keydown', (e) => {
      const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
      let j = null;
      if (e.key in keys) j = (i + keys[e.key] + tabs.length) % tabs.length;
      if (e.key === 'Home') j = 0;
      if (e.key === 'End') j = tabs.length - 1;
      if (j == null) return;
      e.preventDefault();
      if (input.value) { input.value = ''; search(''); }
      selectTab(tabs[j], true);
    });
  });
  chips.forEach((chip) => chip.addEventListener('click', () => showDetail(chip, true)));

  /* ---------------- search */
  function search(raw) {
    const q = raw.trim().toLowerCase();
    const words = q.split(/\s+/).filter(Boolean);
    root.classList.toggle('is-searching', !!q);
    let total = 0, cats = 0, first = null;
    panels.forEach((panel, k) => {
      let n = 0;
      panel.querySelectorAll('.sx-chip').forEach((chip) => {
        const label = chip.dataset.label;
        const hay = (label + ' ' + chip.dataset.alias).toLowerCase();
        const hit = !q || words.every((w) => hay.includes(w));
        chip.parentElement.hidden = !hit;
        const at = q ? label.toLowerCase().indexOf(q) : -1;
        chip.innerHTML = at >= 0 ? esc(label.slice(0, at)) + '<mark>' + esc(label.slice(at, at + q.length)) + '</mark>' + esc(label.slice(at + q.length)) : esc(label);
        if (hit && q) { n++; if (!first) first = chip; }
      });
      panel.classList.toggle('is-hit', n > 0);
      const count = tabs[k].querySelector('.sx-tab-n');
      count.textContent = q ? n : count.dataset.n;
      tabs[k].classList.toggle('is-zero', !!q && n === 0);
      tabs[k].classList.toggle('is-hit', !!q && n > 0);
      total += n; if (n) cats++;
    });
    if (!q) {
      status.textContent = '';
      empty.hidden = true;
      selectTab(tabs.find((t) => t.classList.contains('is-active')) || tabs[0]);
      return;
    }
    status.textContent = total ? `${total} match${total === 1 ? '' : 'es'} in ${cats} categor${cats === 1 ? 'y' : 'ies'}` : '';
    empty.hidden = total > 0;
    if (first) showDetail(first); else detail.hidden = true;
  }
  input.addEventListener('input', () => search(input.value));
  input.addEventListener('keydown', (e) => { if (e.key === 'Escape') { input.value = ''; search(''); } });
  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.target.closest('input, textarea, [contenteditable]')) return;
    const r = root.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) { e.preventDefault(); input.focus(); }
  });

  selectTab(tabs[0]);

  /* ---------------- links elsewhere on the page that open a category, and
     optionally one skill: <a href="#skills" data-sx-tab="sec" data-sx-skill="HIPAA"> */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-sx-tab]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const tab = document.getElementById(`sx-t-${a.dataset.sxTab}`);
    if (!tab) return; // fall back to the plain link
    e.preventDefault();
    tab.click();
    const panel = document.getElementById(tab.getAttribute('aria-controls'));
    const name = a.dataset.sxSkill;
    const chip = name && panel && [...panel.querySelectorAll('.sx-chip')]
      .find((c) => (c.dataset.label || c.textContent).trim() === name);
    if (chip) chip.click();
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    (document.querySelector('#skills .sx') || document.getElementById('skills')).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    (chip || tab).focus({ preventScroll: true });
  });
})();
