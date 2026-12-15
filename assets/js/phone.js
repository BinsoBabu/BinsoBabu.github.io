/* The phone in the hero.
   Its home screen shows the nine core competencies as apps. Tapping one slides in a
   screen about it, with facts from the CV and a link to the part of the site that shows
   the work. "Ask my AI guide" answers a few preset questions and can open the full chat.
   Back, the home bar, Escape or a swipe to the right return to the home screen.
   Until the first tap, the apps take turns showing a tap, as a hint that they open.
   Without JavaScript the apps are plain links to those sections. */
(() => {
  const phone = document.querySelector('.phone');
  if (!phone) return;
  const home = phone.querySelector('.ph-home');
  const page = phone.querySelector('.ph-page');
  const clock = phone.querySelector('.ph-clock');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let opener = null;
  let touched = false;

  /* ---------------- content, all from the CV */
  const metric = (v, label) => `<div class="ph-metric"><b>${v}</b><span>${label}</span></div>`;
  const metrics = (rows) => `<div class="ph-metrics" style="--n:${rows.length}">${rows.map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>`;
  const chips = (items) => `<ul class="ph-chips">${items.map((t) => `<li>${t}</li>`).join('')}</ul>`;
  const steps = (items) => `<ol class="ph-steps">${items.map((t) => `<li>${t}</li>`).join('')}</ol>`;
  const badges = (rows) => `<ul class="ph-badges">${rows.map(([b, l]) => `<li><span class="ph-shield"><svg class="ic"><use href="#i-shield"/></svg></span><span><b>${b}</b><span>${l}</span></span></li>`).join('')}</ul>`;

  const APPS = {
    arch: {
      title: 'Solution &amp; Enterprise Architecture',
      text: 'I lead architecture for Elevance Health’s <strong>Sydney Health Provider Finder</strong>: a micro-frontend, Nx monorepo platform with a shared component library across the web and mobile apps.',
      extra: metric('10M+', 'people use the Sydney Health app'),
      cta: { label: 'Explore the project', href: '#projects', tab: 'provider' },
    },
    mobile: {
      title: 'Mobile Platform Strategy',
      text: 'Fifteen years of mobile and enterprise work: a health app for millions, offline-first apps used at sea, and a secure iPad app for film studios.',
      extra: metrics([['10M+', 'health app users'], ['3', 'ship apps, offline-first'], ['500+', 'studio executives']]),
      cta: { label: 'See the ship apps', href: '#projects', tab: 'ship' },
    },
    mfe: {
      title: 'Micro-Frontend Architecture',
      text: 'I redesigned the Provider Finder as micro-frontends on an <strong>Nx monorepo</strong> (React Native with Hermes and Angular 14) with a shared Storybook component library.',
      extra: metrics([['~35%', 'shorter feature cycle time'], ['28%', 'lower render latency']]),
      cta: { label: 'Explore the project', href: '#projects', tab: 'provider' },
    },
    ai: {
      title: 'AI Agents &amp; LLM Integration',
      text: 'I build <strong>LLM-powered AI agent features</strong>, with tool calling, the Model Context Protocol, retrieval and guardrails.',
      extra: chips(['Claude', 'OpenAI GPT', 'Azure OpenAI', 'Amazon Bedrock', 'MCP', 'RAG', 'LangGraph']),
      cta: { label: 'See my AI skills', href: '#skills', skill: 'ai' },
    },
    flows: {
      title: 'Agentic Engineering Workflows',
      text: 'I bring AI agents into everyday delivery: they review code, generate tests and automate CI/CD.',
      extra: steps(['Review the code', 'Generate the tests', 'Run CI/CD']),
      cta: { label: 'See how', href: '#projects', tab: 'ai' },
    },
    adopt: {
      title: 'AI Adoption &amp; Enablement',
      text: 'I led AI adoption for the engineering team, introducing AI coding assistants and agentic workflows to raise delivery speed and software quality.',
      extra: chips(['GitHub Copilot', 'Cursor', 'ChatGPT', 'Claude Code']),
      cta: { label: 'See how', href: '#projects', tab: 'ai' },
    },
    lead: {
      title: 'Engineering Leadership',
      text: 'I directed a 12-person cross-functional team through 6 major releases over 18 months, and earlier led 8 engineers and mentored 3 junior developers.',
      extra: metrics([['12', 'people on the team'], ['6', 'major releases'], ['100%', 'sprint commitments met']]),
      cta: { label: 'See my experience', href: '#experience' },
    },
    sec: {
      title: 'Security &amp; Compliance',
      text: 'I protect health, payment and passenger data with strong encryption, certificate pinning and OAuth 2.0/OIDC sign-in.',
      extra: badges([['HIPAA', 'health data'], ['PCI-DSS', 'payments'], ['GDPR', 'passenger data']]),
      cta: { label: 'See my expertise', href: '#expertise' },
    },
    people: {
      title: 'Stakeholder Engagement',
      text: 'I partner with clients and executives across healthcare, hospitality and media.',
      extra: chips(['Elevance Health', 'Ritz-Carlton Yacht Collection', 'Sony Pictures', 'Warner Bros.', 'Universal', 'KPMG']) + metric('500+', 'studio executives use C2 Mobile'),
      cta: { label: 'See my experience', href: '#experience' },
    },
  };
  const QA = [
    ['What has he built?', 'He leads architecture for Elevance Health’s Sydney Health Provider Finder, used by 10M+ people. Before that he built three offline-first apps for The Ritz-Carlton Yacht Collection, and C2 Mobile, a secure iPad app used by 500+ studio executives.'],
    ['How does he use AI?', 'He builds LLM-powered AI agent features, brings agentic workflows into code review, test generation and CI/CD, and leads AI adoption across engineering teams.'],
    ['What teams has he led?', 'He directed a 12-person cross-functional team through 6 major releases, meeting 100% of sprint commitments, and earlier led 8 engineers across Swift, Ionic, Angular and React Native.'],
    ['Can he work in the U.S.?', 'Yes. He is based in Richmond, Virginia, and is an H-1B visa holder authorized to work in the U.S.'],
  ];

  const back = '<button class="ph-back" type="button"><span aria-hidden="true">‹</span> Home</button>';
  function appHTML(key) {
    const a = APPS[key];
    const link = home.querySelector(`[data-app="${key}"]`);
    const icon = link.querySelector('.ph-ic').outerHTML;
    const style = link.getAttribute('style');
    const c = a.cta;
    return `${back}<div class="ph-card" style="${style}">${icon}<p class="ph-kicker">Core competency</p><h3 class="ph-title" tabindex="-1">${a.title}</h3><p class="ph-text">${a.text}</p>${a.extra}<a class="ph-cta" href="${c.href}"${c.tab ? ` data-tab="${c.tab}"` : ''}${c.skill ? ` data-skill="${c.skill}"` : ''}>${c.label} <span aria-hidden="true">→</span></a></div>`;
  }
  function guideHTML() {
    return `${back}<div class="ph-guide-head"><span class="ph-bot" aria-hidden="true"></span><span><b tabindex="-1">AI guide</b><small>Preset answers from my CV</small></span></div>
      <div class="ph-chat"><p class="ph-msg">Hi! I’m Binso’s guide. What would you like to know?</p></div>
      <div class="ph-qs">${QA.map(([q], i) => `<button class="ph-q" type="button" data-q="${i}">${q}</button>`).join('')}</div>
      <button class="ph-fullchat" type="button">Open the full chat</button>`;
  }

  /* ---------------- open and close */
  function open(key, from) {
    touched = true;
    opener = from || null;
    page.innerHTML = key === 'guide' ? guideHTML() : appHTML(key);
    page.scrollTop = 0;
    phone.classList.add('is-app');
    home.inert = true;
    page.inert = false;
    const target = page.querySelector('[tabindex="-1"]') || page.querySelector('.ph-back');
    setTimeout(() => target.focus({ preventScroll: true }), reduce ? 0 : 80);
  }
  function goHome() {
    if (!phone.classList.contains('is-app')) return;
    phone.classList.remove('is-app');
    page.inert = true;
    home.inert = false;
    if (opener && phone.contains(document.activeElement)) opener.focus({ preventScroll: true });
    opener = null;
  }
  page.inert = true;
  page.hidden = false;

  home.addEventListener('click', (e) => {
    const app = e.target.closest('[data-app]');
    if (!app) return;
    e.preventDefault();
    open(app.dataset.app, app);
  });
  page.addEventListener('click', (e) => {
    if (e.target.closest('.ph-back')) { goHome(); return; }
    const cta = e.target.closest('.ph-cta');
    if (cta) {
      // open the matching project tab or skill category on the way
      if (cta.dataset.tab) { const t = document.querySelector(`.project-tab[data-tab="${cta.dataset.tab}"]`); if (t) t.click(); }
      if (cta.dataset.skill) { const t = document.getElementById(`sx-t-${cta.dataset.skill}`); if (t) t.click(); }
      return;
    }
    const q = e.target.closest('.ph-q');
    if (q) { ask(+q.dataset.q, q); return; }
    if (e.target.closest('.ph-fullchat')) {
      const launch = document.querySelector('.chat-launch');
      if (launch) launch.click();
    }
  });
  phone.querySelector('.ph-homebar').addEventListener('click', goHome);
  phone.addEventListener('keydown', (e) => { if (e.key === 'Escape') goHome(); });
  // swipe right on a page to go back
  let sx = null, sy = 0;
  page.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; });
  page.addEventListener('pointerup', (e) => {
    if (sx != null && e.clientX - sx > 60 && Math.abs(e.clientY - sy) < 40) goHome();
    sx = null;
  });

  /* ---------------- the guide's answers */
  function ask(i, btn) {
    btn.disabled = true;
    const log = page.querySelector('.ph-chat');
    const add = (html, me) => { const p = document.createElement('p'); p.className = 'ph-msg' + (me ? ' is-me' : ''); p.innerHTML = html; log.appendChild(p); page.scrollTo({ top: page.scrollHeight, behavior: reduce ? 'auto' : 'smooth' }); return p; };
    add(QA[i][0], true);
    const typing = add('<span class="ph-typing" aria-label="Typing"><i></i><i></i><i></i></span>');
    setTimeout(() => { typing.textContent = QA[i][1]; page.scrollTo({ top: page.scrollHeight, behavior: reduce ? 'auto' : 'smooth' }); }, reduce ? 0 : 750);
  }

  /* ---------------- tap hint
     Until the visitor uses the phone, one app at a time shows a tap (a press and a ripple),
     so the icons read as things to open. It waits while the phone is off screen, while the
     pointer is over it, or while motion is paused, and stops for good after the first tap. */
  const apps = [...home.querySelectorAll('.ph-app')];
  const hero = phone.closest('.hero');
  let hintI = 0, onScreen = false, hovering = false, hintTimer = 0;
  function hintStep() {
    apps.forEach((a) => a.classList.remove('is-hint'));
    if (touched) { clearInterval(hintTimer); return; }
    if (!onScreen || hovering || document.hidden || (hero && hero.classList.contains('is-paused'))) return;
    const app = apps[hintI++ % apps.length];
    void app.offsetWidth; // restart its animation
    app.classList.add('is-hint');
  }
  if (!reduce && apps.length && 'IntersectionObserver' in window) {
    new IntersectionObserver((entries) => { onScreen = entries[0].isIntersecting; }, { threshold: 0.5 }).observe(phone);
    phone.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hovering = true; hintStep(); } });
    phone.addEventListener('pointerleave', () => { hovering = false; });
    hintTimer = setInterval(hintStep, 1500);
  }

  /* ---------------- clock */
  const tick = () => { clock.textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M$/i, ''); };
  tick();
  setInterval(tick, 20000);
})();
