/* Chat assistant.

   A small automated assistant in the corner of the page. It answers common
   questions from the content of this site (no AI service, no cost, nothing
   stored), and it can pass a visitor's message on: it is sent to Binso by email
   through window.siteNotes (main.js), never through the visitor's email app. If
   sending fails, the message goes back into the box so it can be sent again. */
(() => {
  const EMAIL = 'binsobabu@gmail.com';
  const LINKEDIN = 'https://www.linkedin.com/in/binso-babu-65109919';
  const CV = 'assets/Binso_Babu_CV.pdf?v=5'; // bump ?v= with each new CV, in index.html too

  const root = document.querySelector('.chat');
  if (!root) return;
  const launch = root.querySelector('.chat-launch');
  const panel = root.querySelector('.chat-panel');
  const log = root.querySelector('.chat-log');
  const chipsBox = root.querySelector('.chat-chips');
  const form = root.querySelector('.chat-form');
  const input = root.querySelector('.chat-input');
  const closeBtn = root.querySelector('.chat-close');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const link = (href, text, ext) => `<a href="${href}"${ext ? ' target="_blank" rel="noopener"' : ''}>${text}</a>`;
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* Each topic has keywords, suggested follow-ups and an answer. Answers are
     written here, so they can contain links; visitor text is always escaped. */
  const TOPICS = [
    {
      id: 'about',
      words: ['who', 'about', 'summary', 'introduce', 'yourself', 'background', 'what do you do', 'tell me'],
      chips: ['Current role', 'AI work', 'Experience'],
      answer: () => `Binso is a solutions architect and engineering leader with <strong>15 years</strong> of experience building secure, large-scale mobile and enterprise platforms for healthcare, hospitality and media.
        <ul><li><strong>Architecture at scale</strong>: leads architecture for Elevance Health’s Sydney Health Provider Finder, used by 10M+ people</li>
        <li><strong>Leadership</strong>: has directed cross-functional teams of up to 12</li>
        <li><strong>Applied AI</strong>: builds LLM-powered AI agent features and leads AI adoption</li>
        <li><strong>Security</strong>: delivers solutions that meet HIPAA, PCI-DSS and GDPR requirements</li></ul>`,
    },
    {
      id: 'current',
      words: ['current', 'now', 'today', 'present', 'ust', 'elevance', 'anthem', 'sydney', 'provider finder', 'job'],
      chips: ['Provider Finder results', 'AI work', 'Contact'],
      answer: () => `Since May 2021 Binso has been a <strong>Software Architect I at UST</strong>, working for Elevance Health (Anthem) in Richmond, VA. He architected the end-to-end redesign of the Provider Finder module in the Sydney Health app, used by 10M+ people, as a micro-frontend platform on an Nx monorepo (React Native with Hermes and Angular 14) with a shared Storybook component library. ${link('#projects', 'See the project')}`,
    },
    {
      id: 'results',
      words: ['result', 'impact', 'metric', 'number', 'achievement', 'provider finder results', 'outcome', 'release time'],
      chips: ['Leadership', 'Security', 'Experience'],
      answer: () => `Some measured results from the Provider Finder work:
        <ul><li>Release time cut from <strong>4 hours to under 45 minutes</strong></li>
        <li>Defects down <strong>40%</strong>; test coverage at <strong>85%+</strong></li>
        <li>Render latency down <strong>28%</strong>; feature cycle time down <strong>about 35%</strong></li>
        <li><strong>100% of sprint commitments</strong> met over 18 months, across 6 major releases</li></ul>`,
    },
    {
      id: 'ai',
      words: ['ai', 'agent', 'llm', 'gpt', 'claude', 'copilot', 'cursor', 'chatgpt', 'agentic', 'mcp', 'rag', 'langchain', 'machine learning', 'ml'],
      chips: ['Skills', 'Certifications', 'Current role'],
      answer: () => `Binso works with AI in three ways:
        <ul><li><strong>Team adoption</strong>: introduced AI coding assistants (GitHub Copilot, Cursor, ChatGPT) across the engineering team</li>
        <li><strong>Agentic workflows</strong>: AI agents in code review, test generation and CI/CD automation</li>
        <li><strong>Product features</strong>: LLM-powered AI agent features using tool calling, MCP and retrieval-augmented generation</li></ul>
        Models and tools include Claude (Anthropic API), OpenAI GPT, Azure OpenAI, Amazon Bedrock, LangChain, LangGraph and Claude Code. ${link('#projects', 'See AI-assisted engineering')}`,
    },
    {
      id: 'architecture',
      words: ['architecture', 'architect', 'micro-frontend', 'microfrontend', 'monorepo', 'nx', 'design system', 'storybook', 'clean architecture', 'mvvm'],
      chips: ['Mobile', 'Skills', 'Provider Finder results'],
      answer: () => `Architecture work includes micro-frontend platforms on Nx monorepos with shared Storybook component libraries, offline-first and event-driven design, and patterns such as Clean Architecture, MVVM, VIPER and Coordinator. At Elevance Health this lets web and mobile teams deliver in parallel. ${link('#expertise', 'See expertise')}`,
    },
    {
      id: 'mobile',
      words: ['mobile', 'ios', 'android', 'react native', 'swift', 'swiftui', 'flutter', 'ionic', 'app', 'ipad', 'kotlin'],
      chips: ['Ship operations', 'Architecture', 'Skills'],
      answer: () => `Binso has built mobile apps across React Native (New Architecture with Fabric, TurboModules and Hermes), SwiftUI, UIKit, Swift Concurrency, Jetpack Compose, Flutter and Ionic/Capacitor. Highlights:
        <ul><li>Provider Finder in the Sydney Health app, used by 10M+ people</li>
        <li>3 offline-first ship operations apps for The Ritz-Carlton Yacht Collection</li>
        <li>C2 Mobile, a secure iPad app rolled out to 500+ executives at 3 studios</li>
        <li>4 native iOS apps shipped to the App Store</li></ul>`,
    },
    {
      id: 'ship',
      words: ['ship', 'ritz', 'yacht', 'cruise', 'ibs', 'passport', 'mrz', 'check-in', 'hospitality', 'ship operations'],
      chips: ['Security', 'Leadership', 'Experience'],
      answer: () => `As Solution Architect at IBS Software (2019–2021), Binso delivered <strong>3 mission-critical apps</strong> for The Ritz-Carlton Yacht Collection: Point of Sale, iCheck-In and Gangway/Muster-In, all built offline-first for use at sea. His MRZ passport scanner reads passports in <strong>under 2 seconds</strong> at <strong>99%+ accuracy</strong>, cutting check-in time by about 60%. ${link('#projects', 'See the project')}`,
    },
    {
      id: 'security',
      words: ['security', 'secure', 'hipaa', 'pci', 'gdpr', 'compliance', 'encryption', 'oauth', 'privacy'],
      chips: ['Current role', 'Ship operations', 'Skills'],
      answer: () => `Security and compliance run through Binso’s work:
        <ul><li><strong>HIPAA</strong> at Elevance Health: Keychain/Keystore encryption, certificate pinning, PHI masking and OAuth 2.0/OIDC (Ping Identity)</li>
        <li><strong>PCI-DSS and GDPR</strong> for ship operations: hybrid RSA-2048/AES-256-GCM encryption, Keychain Services and TLS certificate pinning</li>
        <li><strong>DRM content</strong> for film studios: AES-256 encryption and jailbreak detection</li></ul>`,
    },
    {
      id: 'leadership',
      words: ['lead', 'leadership', 'team', 'manage', 'manager', 'mentor', 'director', 'people'],
      chips: ['Provider Finder results', 'Experience', 'Contact'],
      answer: () => `Binso directed a <strong>12-person</strong> cross-functional team through 6 major releases, meeting 100% of sprint commitments over 18 months. Earlier he led <strong>8 engineers</strong> across Swift, Ionic, Angular and React Native and mentored 3 junior developers. He also leads AI adoption across engineering teams.`,
    },
    {
      id: 'experience',
      words: ['experience', 'career', 'history', 'roles', 'worked', 'companies', 'previous', 'years'],
      chips: ['Current role', 'Ship operations', 'Education'],
      answer: () => `15 years across five roles:
        <ul><li><strong>Software Architect I</strong>, UST (Elevance Health), 2021 – present</li>
        <li><strong>Solution Architect</strong>, IBS Software (The Ritz-Carlton Yacht Collection), 2019 – 2021</li>
        <li><strong>Senior Software Engineer</strong>, UST (Sony Pictures, Warner Bros., Universal), 2016 – 2019</li>
        <li><strong>Senior Software Engineer</strong>, Intellipattern Software Solutions (IMACC), 2013 – 2016</li>
        <li><strong>Software Developer</strong>, Orion India Systems (KPMG), 2011 – 2013</li></ul>${link('#experience', 'See full experience')}`,
    },
    {
      id: 'skills',
      words: ['skill', 'stack', 'technology', 'technologies', 'tools', 'languages', 'cloud', 'aws', 'azure', 'devops', 'testing'],
      chips: ['AI work', 'Mobile', 'Architecture'],
      answer: () => `A quick view of the stack:
        <ul><li><strong>AI</strong>: Claude, OpenAI GPT, Azure OpenAI, Amazon Bedrock, MCP, RAG, LangChain, LangGraph</li>
        <li><strong>Mobile</strong>: React Native, SwiftUI, UIKit, Jetpack Compose, Flutter, Ionic/Capacitor</li>
        <li><strong>Languages</strong>: TypeScript, JavaScript, Swift, Objective-C, Kotlin, Dart</li>
        <li><strong>Cloud and DevOps</strong>: AWS, Azure, Firebase, Kafka, Jenkins, GitHub Actions, Fastlane</li></ul>${link('#skills', 'See all skills')}`,
    },
    {
      id: 'education',
      words: ['education', 'degree', 'university', 'college', 'study', 'studied', 'btech', 'b.tech', 'cusat'],
      chips: ['Certifications', 'Awards', 'Experience'],
      answer: () => `Binso holds a <strong>Bachelor of Technology in Computer Science and Engineering</strong> from Cochin University of Science and Technology (CUSAT), Kerala, India (2013).`,
    },
    {
      id: 'certs',
      words: ['certification', 'certificate', 'certified', 'course', 'training', 'certifications'],
      chips: ['AI work', 'Awards', 'Education'],
      answer: () => `Certifications and training:
        <ul><li>HIPAA Privacy and Security (Anthem certified)</li><li>Software Architecture: From Developer to Architect</li>
        <li>iOS App Development: Design Patterns for Mobile Architecture</li><li>AI for Developers with GitHub Copilot, Cursor AI and ChatGPT</li>
        <li>GitHub Copilot Beginner to Pro: AI for Coding and Development</li></ul>`,
    },
    {
      id: 'awards',
      words: ['award', 'awards', 'honor', 'honour', 'recognition', 'prize'],
      chips: ['Experience', 'Leadership', 'Contact'],
      answer: () => `Honors and awards:
        <ul><li><strong>Best Execution Mindset Award</strong>, UST, 2022 and 2024</li><li><strong>Excellence Award</strong>, IBS Software, 2020</li><li><strong>Department Champ</strong>, IBS Software, 2019</li></ul>`,
    },
    {
      id: 'authorization',
      words: ['visa', 'h-1b', 'h1b', 'h1-b', 'authorization', 'authorized', 'sponsor', 'sponsorship', 'work permit', 'eligible', 'status'],
      chips: ['Location', 'Contact', 'Download CV'],
      answer: () => `Binso is an <strong>H-1B visa holder</strong> and is <strong>authorized to work in the U.S.</strong> For anything more specific, please ${link(`mailto:${EMAIL}`, 'send an email')}.`,
    },
    {
      id: 'location',
      words: ['where', 'location', 'based', 'live', 'city', 'relocate', 'relocation', 'remote', 'richmond', 'virginia'],
      chips: ['Work authorization', 'Contact', 'Current role'],
      answer: () => `Binso is based in <strong>Richmond, Virginia</strong>. For questions about remote work or relocation, please ${link(`mailto:${EMAIL}`, 'get in touch')}.`,
    },
    {
      id: 'cv',
      words: ['cv', 'resume', 'résumé', 'download', 'pdf'],
      chips: ['Contact', 'Experience', 'Skills'],
      answer: () => `Here is the CV: ${link(CV, 'Download the CV (PDF)', true)}.`,
    },
    {
      id: 'contact',
      words: ['contact', 'email', 'reach', 'hire', 'hiring', 'connect', 'linkedin', 'call', 'phone', 'interview', 'opportunity', 'job opening'],
      chips: ['Send a message', 'Download CV', 'Work authorization'],
      answer: () => `The best ways to reach Binso:
        <ul><li>Email: ${link(`mailto:${EMAIL}`, EMAIL)}</li><li>LinkedIn: ${link(LINKEDIN, 'linkedin.com/in/binso-babu-65109919', true)}</li></ul>
        I can also pass on a message for you.`,
    },
    {
      id: 'thanks',
      words: ['thanks', 'thank you', 'great', 'cool', 'awesome', 'bye', 'goodbye'],
      chips: ['Send a message', 'Download CV'],
      answer: () => `You’re welcome. Thank you for visiting!`,
    },
    {
      id: 'hello',
      words: ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening'],
      chips: ['About Binso', 'AI work', 'Experience'],
      answer: () => `Hello! What would you like to know about Binso’s work?`,
    },
  ];

  // Chip labels map onto topics.
  const CHIP_TOPIC = {
    'About Binso': 'about', 'Current role': 'current', 'Provider Finder results': 'results', 'AI work': 'ai', 'Architecture': 'architecture',
    'Mobile': 'mobile', 'Ship operations': 'ship', 'Security': 'security', 'Leadership': 'leadership', 'Experience': 'experience',
    'Skills': 'skills', 'Education': 'education', 'Certifications': 'certs', 'Awards': 'awards', 'Work authorization': 'authorization',
    'Location': 'location', 'Download CV': 'cv', 'Contact': 'contact',
  };
  const START_CHIPS = ['About Binso', 'AI work', 'Experience', 'Work authorization', 'Send a message'];

  let mode = 'ask'; // or 'message' while composing a message

  function add(html, who = 'bot') {
    const el = document.createElement('div');
    el.className = `msg msg-${who}`;
    el.innerHTML = html;
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
    return el;
  }
  function setChips(list) {
    chipsBox.innerHTML = '';
    list.forEach((label) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'chip'; b.textContent = label;
      b.addEventListener('click', () => handle(label, true));
      chipsBox.appendChild(b);
    });
  }
  function reply(html, chips) {
    const typing = add('<span></span><span></span><span></span>');
    typing.classList.add('msg-typing');
    setChips([]);
    setTimeout(() => { typing.remove(); add(html); setChips(chips || START_CHIPS); }, reduceMotion ? 0 : 450);
  }

  function match(text) {
    const q = ` ${text.toLowerCase().replace(/[^a-z0-9.+#\- ]/g, ' ')} `;
    let best = null, score = 0;
    for (const t of TOPICS) {
      let s = 0;
      for (const w of t.words) {
        if (q.includes(` ${w} `) || (w.length > 3 && q.includes(w))) s += w.length > 3 ? 2 : 1;
      }
      if (s > score) { score = s; best = t; }
    }
    return best;
  }

  function startMessage() {
    mode = 'message';
    reply('Of course. Type your message below, and add your email address if you’d like a reply. I’ll send it straight to Binso.', ['Cancel']);
    input.placeholder = 'Write your message...';
    input.focus();
  }

  function handle(raw, fromChip) {
    const text = raw.trim();
    if (!text) return;
    add(esc(text), 'user');
    if (mode === 'message') {
      if (text === 'Cancel') { mode = 'ask'; input.placeholder = 'Ask about experience, AI, skills...'; reply('No problem. What else would you like to know?'); return; }
      mode = 'ask';
      input.placeholder = 'Ask about experience, AI, skills...';
      const notes = window.siteNotes;
      const retry = (msg) => {
        // Nothing is lost: the message goes back into the box so the visitor can send it again.
        add(msg);
        mode = 'message';
        input.placeholder = 'Write your message...';
        input.value = text;
        setChips(['Cancel']);
      };
      if (!notes || !notes.enabled()) { retry('Sorry, messages can’t be sent right now. Please try again a little later.'); return; }
      // Send it directly; an email address inside the message becomes the reply address.
      const email = (text.match(/[^\s@<>()"',;:]+@[^\s@<>()"',;:]+\.[a-z]{2,}/i) || [''])[0];
      const typing = add('<span></span><span></span><span></span>');
      typing.classList.add('msg-typing');
      setChips([]);
      notes.send({ message: text, email, source: 'chat' }).then((result) => {
        typing.remove();
        if (!result.ok) { retry(esc(notes.failText(result.reason)) + ' Your message is back in the box below.'); return; }
        add(email ? `Sent! Binso will get your message by email and can reply to ${esc(email)}.` : 'Sent! Binso will get your message by email. If you’d like a reply, send another message with your email address.');
        setChips(['About Binso', 'Download CV']);
      });
      return;
    }
    if (text === 'Send a message') { startMessage(); return; }
    const topic = fromChip && CHIP_TOPIC[text] ? TOPICS.find((t) => t.id === CHIP_TOPIC[text]) : match(text);
    if (topic) reply(topic.answer(), topic.chips);
    else reply(`I don’t have an answer for that yet. I can tell you about Binso’s experience, AI work, skills, education or work authorization, or pass a message on.`, START_CHIPS);
  }

  function open() {
    root.classList.add('is-open');
    panel.hidden = false;
    launch.setAttribute('aria-expanded', 'true');
    if (!log.children.length) {
      add('Hello! I’m Binso’s assistant. I can answer questions about his experience, AI work and skills, or pass a message to him.');
      setChips(START_CHIPS);
    }
    input.focus();
  }
  function close() {
    root.classList.remove('is-open');
    panel.hidden = true;
    launch.setAttribute('aria-expanded', 'false');
    launch.focus();
  }

  launch.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  form.addEventListener('submit', (e) => { e.preventDefault(); const v = input.value; input.value = ''; handle(v, false); });
})();
