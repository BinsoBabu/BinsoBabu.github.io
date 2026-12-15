/* Page behaviour: navigation highlight, reveal-on-scroll, work tabs,
   experience filters, highlights carousel, charts, portrait photo,
   back-to-top and the footer note. No libraries, no tracking. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------ portrait photo
     If assets/img/profile.jpg exists it replaces the initials, in the phone and above
     the name. */
  const heroImg = $('.hero-avatar img');
  if (heroImg) {
    const miss = () => heroImg.closest('.hero-avatar').classList.add('no-photo');
    if (heroImg.complete && !heroImg.naturalWidth) miss();
    else heroImg.addEventListener('error', miss, { once: true });
  }
  const photo = $('.portrait-photo');
  if (photo) {
    const show = () => { photo.hidden = false; photo.parentElement.classList.add('has-photo'); const ini = $('.portrait-initials'); if (ini) ini.hidden = true; };
    if (photo.complete && photo.naturalWidth) show();
    else photo.addEventListener('load', show, { once: true });
  }

  /* ------------------------------------------------ CV preview
     "Preview CV" opens the PDF in a viewer on the page, with Download and "Open in new
     tab". Where the browser cannot show a PDF inside the page (most phones), the link
     simply opens it in a new tab. */
  const cvBtn = $('.cv-preview');
  const cvDlg = $('.cv-modal');
  if (cvBtn && cvDlg && typeof cvDlg.showModal === 'function') {
    const frame = cvDlg.querySelector('.cvm-frame');
    const canEmbed = () => navigator.pdfViewerEnabled !== false && window.matchMedia('(min-width: 761px)').matches;
    cvBtn.addEventListener('click', (e) => {
      if (!canEmbed()) return;
      e.preventDefault();
      if (!frame.getAttribute('src')) frame.src = cvBtn.getAttribute('href') + '#view=FitH';
      cvDlg.showModal();
    });
    cvDlg.querySelector('.cvm-close').addEventListener('click', () => cvDlg.close());
    cvDlg.addEventListener('click', (e) => { if (e.target === cvDlg) cvDlg.close(); }); // a click on the dimmed backdrop
    cvDlg.addEventListener('close', () => cvBtn.focus());
  }

  /* ------------------------------------------------ nav highlight */
  const navLinks = $$('.site-nav a[href^="#"]');
  const byId = new Map(navLinks.map((a) => [a.getAttribute('href').slice(1), a]));
  const watched = [...byId.keys()].map((id) => document.getElementById(id)).filter(Boolean);
  const setCurrent = (id) => navLinks.forEach((a) => a.classList.toggle('is-current', a.getAttribute('href') === '#' + id));
  if (watched.length) {
    // A line just below the sticky header; its height differs on small screens.
    const lineY = () => (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 100) + 40;
    const pick = () => {
      const y = lineY();
      // The last watched block that spans the line wins, so a block inside a
      // section (Education inside Awards & certifications) beats the section.
      let best = null;
      for (const el of watched) {
        const r = el.getBoundingClientRect();
        if (r.top <= y && r.bottom > y) best = el.id;
      }
      if (best) setCurrent(best); else if (window.scrollY < 200) setCurrent('');
    };
    // Checked on every scrolled frame, so the highlight is right where a jump ends.
    let queued = false;
    addEventListener('scroll', () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; pick(); });
    }, { passive: true });
    addEventListener('resize', pick);
    pick();
  }

  /* ------------------------------------------------ reveal on scroll */
  const revealOnce = (el, cb, margin = '0px 0px -12% 0px') => {
    if (!('IntersectionObserver' in window)) { cb(); return; }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { cb(); io.disconnect(); }
    }, { rootMargin: margin });
    io.observe(el);
  };
  if (!reduceMotion) {
    const groups = [
      ['.xp-list', '.xp'],
    ];
    groups.forEach(([g, item]) => $$(g).forEach((grid) => {
      $$(item, grid).forEach((el, i) => el.style.setProperty('--i', i));
      grid.classList.add('will-reveal');
      revealOnce(grid, () => grid.classList.add('is-revealed'));
    }));
  }

  /* steps draw in, and charts fill, the first time they are seen */
  const drawPanel = (panel) => {
    $$('.steps', panel).forEach((s) => {
      if (reduceMotion || s.classList.contains('is-drawn')) return;
      s.classList.add('will-draw');
      requestAnimationFrame(() => requestAnimationFrame(() => s.classList.add('is-drawn')));
    });
    $$('.chart', panel).forEach((c) => { setTimeout(() => c.classList.add('is-drawn'), reduceMotion ? 0 : 250); });
  };
  $$('.project-panel').forEach((panel) => {
    if (panel.classList.contains('is-active')) revealOnce(panel, () => drawPanel(panel), '0px 0px -20% 0px');
  });

  /* ------------------------------------------------ hover glow on cards */
  $$('.theme-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  /* ------------------------------------------------ work tabs */
  const tabs = $$('.project-tab');
  const ink = $('.tab-ink');
  const moveInk = (tab) => {
    if (!ink || !tab) return;
    ink.style.setProperty('--ink-x', `${tab.offsetLeft}px`);
    ink.style.setProperty('--ink-w', `${tab.offsetWidth}px`);
  };
  const selectTab = (key, focus = false) => {
    const tab = tabs.find((t) => t.dataset.tab === key);
    if (!tab) return;
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      if (!panel) return;
      panel.classList.toggle('is-active', on);
      if (on) {
        panel.classList.remove('is-entering'); void panel.offsetWidth; panel.classList.add('is-entering');
        drawPanel(panel);
      }
    });
    moveInk(tab);
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => selectTab(t.dataset.tab));
    t.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      selectTab(tabs[(i + d + tabs.length) % tabs.length].dataset.tab, true);
    });
  });
  const activeTab = () => tabs.find((t) => t.getAttribute('aria-selected') === 'true');
  window.addEventListener('load', () => moveInk(activeTab()));
  window.addEventListener('resize', () => moveInk(activeTab()));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => moveInk(activeTab()));
  moveInk(activeTab());
  // Links elsewhere on the page (theme chips, highlight cards) open a tab.
  $$('a[data-tab]').forEach((a) => a.addEventListener('click', () => selectTab(a.dataset.tab)));

  /* ------------------------------------------------ experience filters */
  const chips = $$('.xp-filters .chip');
  chips.forEach((chip) => chip.addEventListener('click', () => {
    chips.forEach((c) => { const on = c === chip; c.classList.toggle('is-active', on); c.setAttribute('aria-pressed', on); });
    const f = chip.dataset.filter;
    $$('.xp').forEach((xp) => { xp.hidden = f !== 'all' && xp.dataset.kind !== f; });
  }));

  /* ------------------------------------------------ experience details
     Each role's achievements sit in a <details> dropdown; one button opens or closes them all. */
  const allBtn = $('.xp-all');
  const mores = $$('.xp-more');
  if (allBtn) {
    const sync = () => allBtn.setAttribute('aria-pressed', String(mores.every((d) => d.open)));
    allBtn.addEventListener('click', () => {
      const open = allBtn.getAttribute('aria-pressed') !== 'true';
      mores.forEach((d) => { d.open = open; });
      sync();
    });
    mores.forEach((d) => d.addEventListener('toggle', sync));
  }

  /* ------------------------------------------------ organization logos
     A tile with data-logo="name" shows initials until a logo file is added at
     assets/img/logos/name.svg or name.png; then the logo replaces them. */
  $$('.xp-logo[data-logo]').forEach((tile) => {
    const exts = ['svg', 'png'];
    const img = new Image();
    let i = 0;
    img.alt = '';
    img.addEventListener('load', () => { tile.prepend(img); tile.classList.add('has-img'); });
    img.addEventListener('error', () => { if (++i < exts.length) img.src = `assets/img/logos/${tile.dataset.logo}.${exts[i]}`; });
    img.src = `assets/img/logos/${tile.dataset.logo}.${exts[0]}`;
  });

  /* ------------------------------------------------ highlights carousel */
  const track = $('#hl-track');
  if (track) {
    const prev = $('.car-prev'), next = $('.car-next'), dots = $('#hl-dots');
    const cards = $$('.hl-card', track);
    const step = () => (cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth);
    const perView = () => Math.max(1, Math.round(track.clientWidth / step()));
    const pages = () => Math.max(1, cards.length - perView() + 1);
    const page = () => Math.round(track.scrollLeft / step());
    const buildDots = () => {
      dots.innerHTML = '';
      for (let i = 0; i < pages(); i++) {
        const d = document.createElement('span');
        d.addEventListener('click', () => track.scrollTo({ left: i * step() }));
        dots.appendChild(d);
      }
      update();
    };
    const update = () => {
      const p = page();
      $$('span', dots).forEach((d, i) => d.classList.toggle('is-on', i === p));
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
    };
    prev.addEventListener('click', () => track.scrollBy({ left: -step() }));
    next.addEventListener('click', () => track.scrollBy({ left: step() }));
    track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
    window.addEventListener('resize', buildDots);
    buildDots();
  }

  /* ------------------------------------------------ SVG animations
     Diagram dots use SMIL; stop them for visitors who prefer less motion. */
  if (reduceMotion) $$('svg').forEach((s) => s.pauseAnimations && s.pauseAnimations());

  /* ------------------------------------------------ back to top */
  const toTop = $('.to-top');
  if (toTop) {
    const onScroll = () => { toTop.hidden = window.scrollY < 900; };
    window.addEventListener('scroll', onScroll, { passive: true });
    toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
    onScroll();
  }

  /* ------------------------------------------------ sending notes
     Notes go to a small Google Apps Script in Binso's Google account, which emails
     them to him from his own Gmail (its URL is the "notes-endpoint" meta tag in
     index.html). The visitor's email app is never opened: if sending fails, the note
     stays in the form so they can try again. The chat (chat.js) sends its messages
     the same way, through window.siteNotes. */
  const pageStart = Date.now();
  const endpoint = () => ((document.querySelector('meta[name="notes-endpoint"]') || {}).content || '').trim();
  async function sendNote({ message, email = '', source = 'note', website = '' }) {
    const url = endpoint();
    if (!url) return { ok: false, reason: 'no-endpoint' };
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    try {
      // A plain-text body keeps this a "simple" request, which Apps Script accepts from any site.
      const res = await fetch(url, {
        method: 'POST',
        body: JSON.stringify({ message, email, source, website, page: location.href.split('#')[0], elapsed: Date.now() - pageStart }),
        signal: ctrl.signal,
      });
      const data = await res.json().catch(() => ({}));
      return data.ok ? { ok: true } : { ok: false, reason: data.error || 'server' };
    } catch (err) {
      return { ok: false, reason: 'network' };
    } finally {
      clearTimeout(timer);
    }
  }
  const failText = (reason) => reason === 'busy'
    ? 'Sorry, a lot of notes arrived in the last hour. Please try again a little later.'
    : 'Sorry, the note couldn’t be sent just now. Please check your connection and try again.';
  window.siteNotes = { send: sendNote, failText, enabled: () => !!endpoint() };

  /* ------------------------------------------------ footer note */
  const note = $('.footer-note');
  if (note) {
    const status = $('.fn-status', note);
    const btn = $('button[type="submit"]', note);
    const say = (text, cls) => {
      status.className = 'fn-status' + (cls ? ` ${cls}` : '');
      status.textContent = text;
    };
    note.addEventListener('submit', async (e) => {
      e.preventDefault();
      const msg = note.message.value.trim();
      const from = note.email.value.trim();
      if (!msg) { say('Please write a note first.', 'is-err'); note.message.focus(); return; }
      if (from && !note.email.checkValidity()) { say('That email address doesn’t look right. Please fix it, or leave it empty.', 'is-err'); note.email.focus(); return; }
      btn.disabled = true; btn.textContent = 'Sending…'; say('');
      const result = await sendNote({ message: msg, email: from, source: 'note', website: note.website ? note.website.value : '' });
      btn.disabled = false; btn.textContent = 'Send note';
      if (result.ok) {
        note.reset();
        say(from ? 'Thank you! Your note was sent to Binso, and he can reply to your email.' : 'Thank you! Your note was sent to Binso.', 'is-ok');
      } else {
        say(failText(result.reason), 'is-err'); // the note stays in the form
      }
    });
  }
})();
