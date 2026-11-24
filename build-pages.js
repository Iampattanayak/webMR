const fs = require('fs');
const path = require('path');

const root = __dirname;
const sourcePath = path.join(root, '_site-source.html');

const pages = [
  { id: 'statistics', file: 'impact.html', label: 'Our impact', title: 'Our Impact', description: 'See the schools, students and teachers reached through MAMA Robotics future-skills learning programmes.' },
  { id: 'about', file: 'about.html', label: 'About us', title: 'About MAMA Robotics', description: 'Meet MAMA Robotics and learn how we help schools bring hands-on future-skills education into the classroom.' },
  { id: 'future-skills', file: 'future-skills.html', label: 'Future skills', title: 'Future Skills for Students', description: 'Explore how students learn artificial intelligence, robotics, coding, IoT and design thinking.' },
  { id: 'mrfsls', file: 'learning-journey.html', label: 'Learning journey', title: 'The MRFSLS Learning Journey', description: 'Explore a progressive, age-appropriate robotics and future-skills curriculum from LKG through Class XII.' },
  { id: 'solutions', file: 'solutions.html', label: 'School solutions', title: 'Robotics and STEM Solutions for Schools', description: 'Explore MAMA Robotics curriculum, lab, teacher-development and innovation solutions for schools.' },
  { id: 'schools', file: 'why-mama.html', label: 'Why MAMA', title: 'Why Schools Choose MAMA Robotics', description: 'Learn how curriculum, teacher support, practical kits and ongoing mentorship help schools build lasting STEM programmes.' },
  { id: 'process', file: 'implementation.html', label: 'Implementation', title: 'School Programme Implementation', description: 'See the seven steps for planning, launching and growing a robotics and future-skills programme at your school.' },
  { id: 'projects', file: 'student-projects.html', label: 'Student projects', title: 'Student Robotics Projects and Showcase', description: 'See student robotics projects, school events and innovation showcases from the MAMA Robotics learning community.' },
  { id: 'achievements', file: 'achievements.html', label: 'Achievements', title: 'Achievements and Milestones', description: 'Explore MAMA Robotics milestones, recognition and educational partnerships.' },
  { id: 'testimonials', file: 'testimonials.html', label: 'Testimonials', title: 'What School Leaders Say', description: 'Read perspectives from educators on robotics, AI and future-skills learning in their schools.' },
  { id: 'cta', file: 'partner.html', label: 'Partner with us', title: 'Partner with MAMA Robotics', description: 'Talk with MAMA Robotics about a hands-on robotics, AI and future-skills programme for your school.' },
  { id: 'contact', file: 'contact.html', label: 'Contact', title: 'Contact MAMA Robotics', description: 'Contact MAMA Robotics at its office in Mangalbari, Malda, West Bengal to discuss robotics, AI and future-skills education for your school.' }
];

const pageById = new Map(pages.map(page => [page.id, page]));

function extractElement(html, tagName, openingTag) {
  const start = html.indexOf(openingTag);
  if (start < 0) throw new Error(`Could not find ${openingTag}`);

  const tokenPattern = new RegExp(`<\\/?${tagName}\\b[^>]*>`, 'gi');
  tokenPattern.lastIndex = start;
  let depth = 0;
  let match;

  while ((match = tokenPattern.exec(html))) {
    if (match[0].startsWith('</')) {
      depth -= 1;
      if (depth === 0) return html.slice(start, tokenPattern.lastIndex);
    } else if (!match[0].endsWith('/>')) {
      depth += 1;
    }
  }

  throw new Error(`Could not find the closing ${tagName} tag`);
}

function extractSections(html) {
  const sections = new Map();
  const openingPattern = /<section\b[^>]*\bid="([^"]+)"[^>]*>/gi;
  let match;

  while ((match = openingPattern.exec(html))) {
    const id = match[1];
    if (!pageById.has(id) || id === 'contact') continue;
    sections.set(id, extractElement(html, 'section', match[0]));
  }

  for (const page of pages) {
    if (page.id !== 'contact' && !sections.has(page.id)) throw new Error(`Missing section #${page.id}`);
  }

  return sections;
}

function sharedHeader(activePage, topBar, drawer) {
  const strip = topBar.replace(/<div class="nav-right-btns">[\s\S]*<\/div>\s*<\/div>/, '</div>');
  return `<a class="skip-link" href="#main-content">Skip to main content</a>
  ${strip}
  <header id="siteHeader" class="site-header site-header-premium">
    <div class="site-header-inner site-header-inner-premium">
      <div class="site-brand-row">
        <a href="/" class="nav-brand-wrap" aria-label="MAMA Robotics home"><img class="nav-brand-logo" src="/mama-robotics-logo.svg" alt="" width="48" height="48"><span class="nav-brand-text"><span class="brand-line-1">MAMA</span><span class="brand-line-2">ROBOTICS</span></span></a>
        <div class="nav-utility"><a href="tel:+918967332634" class="nav-util-link">Call +91 8967332634</a><a href="mailto:mamarobotics@gmail.com" class="nav-util-link">mamarobotics@gmail.com</a></div>
        <div class="nav-right-btns">
          <button type="button" class="btn-primary open-demo-modal nav-cta" style="flex-shrink:0;white-space:nowrap;min-height:36px;padding:0 18px;font-size:13px;font-weight:600">Book a school demo <span aria-hidden="true">→</span></button>
          <button id="mainNavHamBtn" class="nav-ham-signature" aria-label="Open Navigation Menu" aria-controls="customNavMenu" aria-expanded="false" title="Menu">
            <svg width="20" height="16" viewBox="0 0 20 16" fill="none" aria-hidden="true" focusable="false">
              <rect y="1" width="20" height="2" rx="1" fill="currentColor"/>
              <rect y="7" width="20" height="2" rx="1" fill="currentColor"/>
              <rect y="13" width="20" height="2" rx="1" fill="currentColor"/>
            </svg>
          </button>
        </div>
      </div>
      <div class="site-nav-row">
        <nav class="section-nav" aria-label="Main navigation">
          <a href="/learning-journey.html"${activePage === 'mrfsls' ? ' aria-current="page"' : ''}>Programme</a>
          <span class="nav-dropdown">
            <button type="button" class="nav-drop-btn" aria-expanded="false" aria-haspopup="true">Turnkey Labs <span aria-hidden="true">▾</span></button>
            <span class="nav-menu">
              <a href="/solutions.html"${activePage === 'solutions' ? ' aria-current="page"' : ''}>Solutions</a>
              <a href="/implementation.html"${activePage === 'process' ? ' aria-current="page"' : ''}>Implementation</a>
              <a href="/why-mama.html"${activePage === 'schools' ? ' aria-current="page"' : ''}>Why MAMA</a>
            </span>
          </span>
          <a href="/impact.html"${activePage === 'statistics' ? ' aria-current="page"' : ''}>Impact</a>
          <a href="/student-projects.html"${activePage === 'projects' ? ' aria-current="page"' : ''}>Student Work</a>
          <a href="/contact.html"${activePage === 'contact' ? ' aria-current="page"' : ''}>Contact</a>
        </nav>
      </div>
    </div>
  </header>${drawer || ''}`;
}

function pageHead(source, title, description, file) {
  const headEnd = source.indexOf('</head>');
  if (headEnd < 0) throw new Error('Could not find </head>');
  let head = source.slice(0, headEnd);
  const canonical = file === 'index.html' ? 'https://www.mamarobotics.com/' : `https://www.mamarobotics.com/${file}`;
  const displayTitle = title.includes('MAMA Robotics') ? title : `${title} | MAMA Robotics`;

  head = head.replace(/<title>[\s\S]*?<\/title>/i, `<title>${displayTitle}</title>`);
  head = head.replace(/<meta name="description" content="[^"]*">/i, `<meta name="description" content="${description}">`);
  head = head.replace(/<link rel="canonical" href="[^"]*">/i, `<link rel="canonical" href="${canonical}">`);
  head = head.replace(/<meta name="theme-color" content="[^"]*">/i, `<meta name="theme-color" content="#0A0A0B">`);
  head = head.replace(/css\/main\.css\?v=[^"]+/i, `css/main.css?v=2026.41`);
  head = head.replace(/css\/components\.css\?v=[^"]+/i, `css/components.css?v=2026.41`);
  head = head.replace(/css\/responsive\.css\?v=[^"]+/i, `css/responsive.css?v=2026.41`);
  head = head.replace(/<meta property="og:url" content="[^"]*">/i, `<meta property="og:url" content="${canonical}">`);
  head = head.replace(/<meta property="og:title" content="[^"]*">/i, `<meta property="og:title" content="${displayTitle}">`);
  head = head.replace(/<meta property="og:description" content="[^"]*">/i, `<meta property="og:description" content="${description}">`);
  head = head.replace(/<meta name="twitter:title" content="[^"]*">/i, `<meta name="twitter:title" content="${displayTitle}">`);
  head = head.replace(/<meta name="twitter:description" content="[^"]*">/i, `<meta name="twitter:description" content="${description}">`);
  return `${head}</head>`;
}

function rewriteSectionLinks(html) {
  return html.replace(/href="#([^"]+)"/g, (original, id) => {
    if (id === 'main-content') return 'href="#main-content"';
    if (id === 'hero') return 'href="/"';
    if (id === 'contact') return 'href="/contact.html"';
    const page = pageById.get(id);
    return page ? `href="/${page.file}"` : original;
  });
}

function pageSchema(title, description, file) {
  const url = file === 'index.html' ? 'https://www.mamarobotics.com/' : `https://www.mamarobotics.com/${file}`;
  return `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description,
    url,
    isPartOf: { '@id': 'https://www.mamarobotics.com/#website' },
    publisher: { '@id': 'https://www.mamarobotics.com/#organization' }
  })}</script>`;
}

function shell({ source, header, main, footer, modals, title, description, file, drawer }) {
  return `${pageHead(source, title, description, file)}
<body class="bg-body font-sans text-slate-900 antialiased">
${header}
${main}
${footer}
${modals}
${pageSchema(title, description, file)}
<script src="js/app.js?v=2026.41" defer></script>
</body>
</html>
`;
}

function renderHome(source, hero, footer, modals, topBar, drawer) {
  const imgAlt = 'Indian school students building autonomous robotics kits in a MAMA Robotics STEM lab';
  const overview = `
  <section class="b2b-section" id="impact" data-reveal="up" aria-labelledby="b2b-impact-title">
    <div class="container">
      <p class="eyebrow">Programme impact</p>
      <h2 id="b2b-impact-title" class="section-heading">Proven at scale for Indian schools</h2>
      <p class="section-subtext">Verified institutional outcomes, not vanity metrics.</p>
      <div class="stat-strip outcome-strip">
        <div class="stat-cell outcome"><span class="stat-big">14</span><span class="stat-cap"><strong>Years of continuous learning.</strong><br>From LKG through Class XII on one progressive pathway.</span></div>
        <div class="stat-cell outcome"><span class="stat-big">10</span><span class="stat-cap"><strong>Continuous learning pathways.</strong><br>Technology, design, innovation and life skills develop year after year.</span></div>
        <div class="stat-cell outcome"><span class="stat-big">5</span><span class="stat-cap"><strong>Clear learning stages.</strong><br>Foundational, preparatory, middle, secondary and senior programmes.</span></div>
        <div class="stat-cell outcome"><span class="stat-big">360°</span><span class="stat-cap"><strong>Assessment and growth visibility.</strong><br>Mission badges, learning passport, project portfolio and growth dashboard.</span></div>
      </div>
      <div class="impact-photo-grid" aria-label="MAMA Robotics activity photo gallery">
        <figure><img src="/assets/real-gallery/01-rocket-model.webp" alt="Student presenting a rocket model project" loading="lazy" decoding="async"><figcaption>Rocket model</figcaption></figure>
        <figure><img src="/assets/real-gallery/02-kart-project.webp" alt="Student-built robotics kart project" loading="lazy" decoding="async"><figcaption>Robotics kart</figcaption></figure>
        <figure><img src="/assets/real-gallery/03-gtf-event.webp" alt="Students at the GTF 3.0 robotics event" loading="lazy" decoding="async"><figcaption>GTF 3.0 event</figcaption></figure>
        <figure><img src="/assets/real-gallery/04-engineering-project.webp" alt="Students demonstrating an outdoor engineering project" loading="lazy" decoding="async"><figcaption>Engineering demo</figcaption></figure>
        <figure><img src="/assets/real-gallery/05-arena-setup.webp" alt="Students preparing a robot competition arena" loading="lazy" decoding="async"><figcaption>Arena setup</figcaption></figure>
        <figure><img src="/assets/real-gallery/06-robot-programming.webp" alt="Student programming a robot in the competition arena" loading="lazy" decoding="async"><figcaption>Robot programming</figcaption></figure>
        <figure><img src="/assets/real-gallery/07-student-team-project.webp" alt="Student team presenting an engineering project" loading="lazy" decoding="async"><figcaption>Team project</figcaption></figure>
        <figure><img src="/assets/real-gallery/08-arena-operation.webp" alt="Student operating a robot in a competition arena" loading="lazy" decoding="async"><figcaption>Arena challenge</figcaption></figure>
        <figure><img src="/assets/real-gallery/09-student-demo.webp" alt="Students demonstrating their robot project" loading="lazy" decoding="async"><figcaption>Student demo</figcaption></figure>
        <figure><img src="/assets/real-gallery/10-hands-on-electronics.webp" alt="Student working with hands-on electronics" loading="lazy" decoding="async"><figcaption>Hands-on electronics</figcaption></figure>
        <figure><img src="/assets/real-gallery/11-coding-project.webp" alt="Student testing a coded LED circuit" loading="lazy" decoding="async"><figcaption>Coding &amp; circuits</figcaption></figure>
        <figure><img src="/assets/real-gallery/12-circuit-test.webp" alt="Student testing a circuit project with a laptop" loading="lazy" decoding="async"><figcaption>Circuit testing</figcaption></figure>
        <figure><img src="/assets/real-gallery/13-led-circuit.webp" alt="Student demonstrating a green LED circuit" loading="lazy" decoding="async"><figcaption>LED project</figcaption></figure>
        <figure><img src="/assets/real-gallery/14-team-coding.webp" alt="Students collaborating around computers and electronics" loading="lazy" decoding="async"><figcaption>Team coding</figcaption></figure>
        <figure><img src="/assets/real-gallery/15-led-robotics.webp" alt="Student testing an illuminated robotics circuit" loading="lazy" decoding="async"><figcaption>LED robotics</figcaption></figure>
      </div>
      <div class="cta-row cta-bar">
        <ul class="pill-row" style="margin:0"><li>NEP 2020 aligned</li><li>NCF 2023 ready</li><li>CBSE &amp; ICSE compatible</li><li>Hands-on STEM kits</li></ul>
        <div class="cta-links">
          <a class="text-link" href="/impact.html">View our school impact report <span aria-hidden="true">→</span></a>
          <a class="text-link" href="/achievements.html">Explore milestones &amp; achievements <span aria-hidden="true">→</span></a>
        </div>
      </div>
    </div>
  </section>

  <section class="b2b-section b2b-grey" id="programme" data-reveal="up" aria-labelledby="b2b-prog-title">
    <div class="container">
      <p class="eyebrow">Curriculum · MRFSLS</p>
      <h2 id="b2b-prog-title" class="section-heading">One 14-year journey, five clear stages</h2>
      <p class="section-subtext">MRFSLS is a continuous LKG–XII pathway: every stage prepares learners for the next, with no isolated courses or lost learning.</p>
      <div class="stage-grid">
        <article class="stage-card"><div><span class="stage-head"><span class="stage-num">01</span><span class="stage-range">LKG–UKG</span></span><h3 class="stage-title">Foundational</h3></div><div><h3>Curiosity through play</h3><p>Patterns, sequencing, observation, and screen-free mechanical exploration.</p></article>
        <article class="stage-card"><div><span class="stage-head"><span class="stage-num">02</span><span class="stage-range">I–V</span></span><h3 class="stage-title">Preparatory</h3></div><div><h3>Visual code &amp; first builds</h3><p>Scratch-style logic, basic electricity, mechanics, and working projects.</p></article>
        <article class="stage-card"><div><span class="stage-head"><span class="stage-num">03</span><span class="stage-range">VI–VIII</span></span><h3 class="stage-title">Middle</h3></div><div><h3>Sensors, Arduino &amp; AI</h3><p>Microcontrollers, sensors, Python foundations, IoT, and design thinking.</p></article>
        <article class="stage-card"><div><span class="stage-head"><span class="stage-num">04</span><span class="stage-range">IX–X</span></span><h3 class="stage-title">Secondary</h3></div><div><h3>Embedded systems &amp; ML</h3><p>ESP32, wireless communication, machine learning, drones, CAD, and prototyping.</p></article>
        <article class="stage-card"><div><span class="stage-head"><span class="stage-num">05</span><span class="stage-range">XI–XII</span></span><h3 class="stage-title">Senior</h3></div><div><h3>Research &amp; capstones</h3><p>Advanced robotics, computer vision, entrepreneurship, and community innovation.</p></article>
      </div>
      <figure class="pptx-diagram pptx-diagram-wide"><img src="/assets/pptx-media/image11.webp" alt="MRFSLS age-appropriate technology progression from curiosity to innovation" loading="lazy" decoding="async"><figcaption>Age-appropriate technology progression — building future-ready skills step by step</figcaption></figure>
      <ul class="pill-row"><li>Robotics</li><li>Artificial Intelligence</li><li>Coding</li><li>IoT</li><li>Design Thinking</li></ul>
      <div class="cta-row"><a class="text-link" href="/learning-journey.html">Explore the LKG–Class XII curriculum <span aria-hidden="true">→</span></a></div>
    </div>
  </section>

  <section class="b2b-section" id="turnkey" data-reveal="up" aria-labelledby="b2b-turnkey-title">
    <div class="container">
      <p class="eyebrow">Turnkey labs · Why MAMA</p>
      <h2 id="b2b-turnkey-title" class="section-heading">Not a kit in a box. A lab that keeps running.</h2>
      <p class="section-subtext">Fragmented vendors leave you with hardware and homework. MAMA installs, trains, and maintains the whole system.</p>
      <div class="feature-grid">
        <article class="feature-card"><span class="f-ico" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9 9h2v6H9zM13 9h2v6h-2z"/></svg></span><h3>Custom lab setup &amp; hardware kits</h3><p>Durable, reusable robotics and IoT kits placed, labelled, and maintained end to end.</p></article>
        <article class="feature-card"><span class="f-ico" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/></svg></span><h3>Teacher guides &amp; facilitation</h3><p>Grade-ready lesson plans and facilitation support keep learning consistent across the school.</p></article>
        <article class="feature-card"><span class="f-ico" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15z"/></svg></span><h3>NEP 2020 graded curriculum &amp; workbooks</h3><p>Ready-to-teach lessons, assessments, and student portfolios from day one.</p></article>
        <article class="feature-card"><span class="f-ico" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.45 1-1 1H7.8A1.8 1.8 0 0 1 6 16.2V9h12v7.2a1.8 1.8 0 0 1-1.8 1.8H15c-.55 0-1-.45-1-1v-2.34"/></svg></span><h3>Annual showcases &amp; competitions</h3><p>School exhibitions and national robotics challenges that build student confidence.</p></article>
      </div>
      <div class="cta-row">
        <a class="text-link" href="/solutions.html">Explore turnkey lab solutions <span aria-hidden="true">→</span></a>
        <a class="text-link" href="/why-mama.html">See why schools choose MAMA <span aria-hidden="true">→</span></a>
        <a class="text-link" href="/about.html">Meet the MAMA Robotics team <span aria-hidden="true">→</span></a>
      </div>
    </div>
  </section>

  <section class="b2b-section b2b-grey" id="roadmap" data-reveal="up" aria-labelledby="b2b-road-title">
    <div class="container">
      <p class="eyebrow">Implementation roadmap</p>
      <h2 id="b2b-road-title" class="section-heading">From audit to showcase in 7 steps</h2>
      <p class="section-subtext">A fixed, school-friendly path. No classroom disruption.</p>
      <ol class="roadmap">
        <li><span class="step-num">01</span><h3>School audit &amp; lab design</h3><span>We map space, schedule, and goals.</span></li>
        <li><span class="step-num">02</span><h3>Curriculum planning</h3><span>Grade-wise MRFSLS timetable agreed.</span></li>
        <li><span class="step-num">03</span><h3>Kit delivery &amp; teacher training</h3><span>Hardware arrives; faculty certified.</span></li>
        <li><span class="step-num">04</span><h3>Lab go-live</h3><span>First weekly sessions in your new lab.</span></li>
        <li><span class="step-num">05</span><h3>Weekly classroom execution</h3><span>Students build every week.</span></li>
        <li><span class="step-num">06</span><h3>Assessment &amp; portfolios</h3><span>Progress you can show parents.</span></li>
        <li class="roadmap-final"><span class="final-badge">FINAL MILESTONE</span><span class="step-num">07</span><h3>Annual innovation showcase</h3><span>Families see what their children built.</span></li>
      </ol>
      <div class="cta-row"><a class="text-link" href="/implementation.html">See the 7-step implementation process <span aria-hidden="true">→</span></a></div>
    </div>
  </section>

  <section class="b2b-section" id="gallery" data-reveal="up" aria-labelledby="b2b-gallery-title">
    <div class="container">
      <p class="eyebrow">Student work</p>
      <h2 id="b2b-gallery-title" class="section-heading">Real builds from real classrooms</h2>
      <p class="section-subtext">Smart irrigation, autonomous rovers, and AI vision projects made by students with MAMA mentors.</p>
      <div class="gallery-strip">
        <figure><div class="img-wrap"><img src="/assets/real-gallery/11-coding-project.webp" alt="Student building and testing an LED circuit project" loading="lazy" decoding="async" width="900" height="560"></div><figcaption><span class="grade-pill">Primary</span><h3>LED circuit programming</h3><p>Students connect components, write code and test a working circuit.</p></figcaption></figure>
        <figure><div class="img-wrap"><img src="/assets/real-gallery/02-kart-project.webp" alt="Student-built robotics kart project" loading="lazy" decoding="async" width="900" height="560"></div><figcaption><span class="grade-pill">Middle School</span><h3>Mechanics &amp; motion</h3><p>Learners explore chassis design, wheels and mechanical movement.</p></figcaption></figure>
        <figure><div class="img-wrap"><img src="/assets/real-gallery/08-arena-operation.webp" alt="Student operating a robot in a school challenge arena" loading="lazy" decoding="async" width="900" height="560"></div><figcaption><span class="grade-pill">Secondary</span><h3>Arena robot challenge</h3><p>Teams test control, navigation and problem-solving under competition conditions.</p></figcaption></figure>
      </div>
      <div class="cta-row">
        <a class="text-link" href="/student-projects.html">View student robotics projects &amp; events <span aria-hidden="true">→</span></a>
      </div>
    </div>
  </section>

  <section class="b2b-section" id="demo-banner" data-reveal="scale" aria-labelledby="b2b-demo-title">
    <div class="container">
      <div class="demo-banner">
        <h2 id="b2b-demo-title">Bring NEP 2020 aligned Robotics &amp; AI to your school for 2026–27.</h2>
        <p>Free 15-minute call. We bring the curriculum map, kit demo, and a site plan.</p>
        <div class="banner-actions">
          <button type="button" class="btn-primary open-demo-modal" style="background:#84CC16;border-color:#84CC16;color:#0F172A">Book a free school demo <span aria-hidden="true">→</span></button>
          <button type="button" class="btn-ghost on-dark open-brochure-modal">Request the curriculum guide</button>
        </div>
      </div>
    </div>
  </section>`;

  return shell({
    source,
    header: sharedHeader('home', topBar, drawer),
    drawer, main: `<main id="main-content">${rewriteSectionLinks(hero)}${overview}</main>`,
    footer,
    modals,
    title: 'Robotics, AI & STEM Lab Solutions for Schools (LKG–XII) | MAMA Robotics Malda',
    description: 'MAMA Robotics (MRFSLS) provides NEP 2020 aligned Robotics, AI, Coding and STEM learning for schools from LKG to Class XII through a continuous 14-year curriculum.',
    file: 'index.html'
  });
}

function renderSectionPage(source, page, section, footer, modals, topBar, drawer) {
  const content = rewriteSectionLinks(section);
  const contactIntro = page.id === 'contact' ? `
  <section class="contact-intro" aria-labelledby="contact-title">
    <div class="container contact-intro-inner">
      <div><span class="tech-badge">LET'S TALK</span><h2 class="section-heading" id="contact-title">Let’s make learning hands-on.</h1><p>Tell us what your school is working towards. We’ll help you explore a practical next step.</p></div>
      <div class="contact-actions"><a class="btn-primary-tech" href="tel:+918967332634">Call +91 8967332634</a><a class="btn-outline-tech" href="mailto:mamarobotics@gmail.com">Email our team</a><button type="button" class="btn-outline-tech open-demo-modal">Request a school demo</button></div>
    </div>
  </section>` : '';
  const pageEyebrow = page.id==='statistics'?'Impact':page.id==='about'?'About us':page.id==='future-skills'?'Future skills':page.id==='mrfsls'?'MRFSLS':page.id==='solutions'?'School solutions':page.id==='schools'?'Why MAMA':page.id==='process'?'Implementation':page.id==='projects'?'Student projects':page.id==='achievements'?'Achievements':page.id==='testimonials'?'Testimonials':'MAMA Robotics';
  const intro = page.id === 'contact' ? '' : `<div class="page-breadcrumb"><div class="container"><a href="/">Home</a><span aria-hidden="true">/</span><span aria-current="page">${page.label}</span></div></div>
  <header class="section-page-heading" data-reveal="up"><div class="container"><span class="tech-badge">${pageEyebrow}</span><h2 class="section-heading">${page.title}</h2><p>${page.description}</p></div></header>`;
  const pageMain = `<main id="main-content">${contactIntro}${intro}<div class="section-page-content">${content}</div><nav class="page-pagination container" aria-label="Explore another page"><a href="/">← All sections</a>${nextPageLink(page)}</nav></main>`;

  return shell({
    source,
    header: sharedHeader(page.id, topBar, drawer),
    main: pageMain,
    footer,
    modals,
    title: page.title,
    description: page.description,
    file: page.file
  });
}

function nextPageLink(page) {
  const currentIndex = pages.findIndex(item => item.id === page.id);
  const next = pages[(currentIndex + 1) % pages.length];
  return `<a href="/${next.file}">Next: ${next.label} →</a>`;
}

function writeDeploymentOutput(htmlPages, sitemap) {
  const outputDir = path.join(root, 'dist');
  if (fs.existsSync(outputDir)) fs.rmSync(outputDir, { recursive: true, force: true });
  fs.mkdirSync(outputDir, { recursive: true });

  for (const [file, html] of htmlPages) {
    fs.writeFileSync(path.join(outputDir, file), html);
  }

  for (const directory of ['css', 'js']) {
    fs.cpSync(path.join(root, directory), path.join(outputDir, directory), { recursive: true });
  }

  for (const file of ['favicon.svg', 'mama-robotics-logo.svg', 'og-cover.svg', 'robots.txt']) {
    fs.copyFileSync(path.join(root, file), path.join(outputDir, file));
  }

  const referencedAssets = new Set();
  for (const html of htmlPages.values()) {
    for (const match of html.matchAll(/(?:src|href)=["']\/(assets\/[^"']+)["']/g)) {
      referencedAssets.add(match[1]);
    }
  }

  for (const asset of referencedAssets) {
    const sourcePath = path.join(root, asset);
    if (!fs.existsSync(sourcePath)) throw new Error(`Missing referenced deployment asset: ${sourcePath}`);
    const targetPath = path.join(outputDir, asset);
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.copyFileSync(sourcePath, targetPath);
  }

  fs.writeFileSync(path.join(outputDir, 'sitemap.xml'), sitemap);
}

function main() {
  if (!fs.existsSync(sourcePath)) throw new Error(`Missing page content source: ${sourcePath}`);

  const source = fs.readFileSync(sourcePath, 'utf8');
  const sections = extractSections(source);
  sections.set('hero', extractElement(source, 'section', '<section id="hero"'));
  sections.set('contact', `
  <section id="contact-details" class="contact-details-section" aria-labelledby="contact-details-title">
    <div class="container contact-details-grid">
      <div><span class="tech-badge">MAMA ROBOTICS</span><h2 id="contact-details-title">Let’s plan what’s next for your school.</h2><p>Talk to our team about curriculum, robotics labs, teacher development and future-skills learning.</p></div>
      <div class="contact-details-card"><p><strong>Phone</strong><a href="tel:+918967332634">+91 8967332634</a></p><p><strong>Email</strong><a href="mailto:mamarobotics@gmail.com">mamarobotics@gmail.com</a></p><p><strong>Office</strong><span>Shop No. 209, New Rajiv Gandhi Market, P.O. Mangalbari, P.S. &amp; Dist. Malda, West Bengal - 732142</span></p><a class="btn-primary-tech" href="mailto:mamarobotics@gmail.com">Email us about a school demo</a></div>
    </div>
  </section>`);
  const topBar = extractElement(source, 'aside', '<aside class="top-info-bar"').replace(/<button[^>]*id="adminLoginBtn"[\s\S]*?<\/button>/, '');
  const footer = rewriteSectionLinks(extractElement(source, 'footer', '<footer id="contact"'));
  const modalsStart = source.indexOf('<!-- MODALS -->');
  const scriptsStart = source.indexOf('  <!-- JavaScript Modules -->', modalsStart);
  if (modalsStart < 0 || scriptsStart < 0) throw new Error('Could not find shared modal markup');
  const modals = source.slice(modalsStart, scriptsStart).replace('<!-- MODALS -->', '<!-- Shared contact and content dialogs -->');
  const hero = sections.get('hero');
  const drawerStart = source.indexOf('<div id="customNavMenu"');
  const drawerEnd = source.indexOf('<main id="main-content">');
  const drawer = drawerStart > -1 && drawerEnd > drawerStart ? source.slice(drawerStart, drawerEnd) : '';

  const htmlPages = new Map([
    ['index.html', renderHome(source, hero, footer, modals, topBar, drawer)]
  ]);
  for (const page of pages) {
    htmlPages.set(page.file, renderSectionPage(source, page, sections.get(page.id), footer, modals, topBar, drawer));
  }

  for (const [file, html] of htmlPages) {
    fs.writeFileSync(path.join(root, file), html);
  }

  const sitemapUrls = ['https://www.mamarobotics.com/', ...pages.map(page => `https://www.mamarobotics.com/${page.file}`)];
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls.map(url => `  <url><loc>${url}</loc></url>`).join('\n')}\n</urlset>\n`;
  fs.writeFileSync(path.join(root, 'sitemap.xml'), sitemap);
  writeDeploymentOutput(htmlPages, sitemap);
  console.log(`Generated the homepage, ${pages.length} section pages, and the Vercel-ready dist/ output.`);
}

main();
