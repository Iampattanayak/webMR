/* ==========================================================================
   MAMA ROBOTICS — APP (deferred)
   Reveal · counters · journey tabs · modals · hero slider · nav
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  let modalReturnFocus = null;

  const openModal = (modal, focusSel) => {
    if (!modal) return;
    modalReturnFocus = document.activeElement;
    modal.classList.add('is-active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (focusSel) modal.querySelector(focusSel)?.focus();
  };
  const closeModal = (modal) => {
    if (!modal) return;
    modal.classList.remove('is-active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (modalReturnFocus instanceof HTMLElement) modalReturnFocus.focus();
  };

  // Impact photos open in a native dialog so keyboard focus and Escape work consistently.
  const impactGrid = document.querySelector('.impact-photo-grid');
  if (impactGrid) {
    const lightbox = document.createElement('dialog');
    lightbox.className = 'impact-lightbox';
    lightbox.setAttribute('aria-label', 'Expanded impact photo');
    lightbox.innerHTML = '<button class="impact-lightbox-close" type="button" aria-label="Close image">×</button><img alt=""><p></p>';
    document.body.appendChild(lightbox);

    const lightboxImage = lightbox.querySelector('img');
    const lightboxCaption = lightbox.querySelector('p');
    const openImage = (image) => {
      lightboxImage.src = image.currentSrc || image.src;
      lightboxImage.alt = image.alt;
      lightboxCaption.textContent = image.closest('figure')?.querySelector('figcaption')?.textContent.trim() || image.alt;
      lightbox.showModal();
    };

    impactGrid.querySelectorAll('img').forEach((image) => {
      image.tabIndex = 0;
      image.setAttribute('role', 'button');
      image.setAttribute('aria-label', 'View larger: ' + (image.closest('figure')?.querySelector('figcaption')?.textContent.trim() || image.alt));
    });
    impactGrid.addEventListener('click', (event) => {
      const image = event.target.closest('img');
      if (image && impactGrid.contains(image)) openImage(image);
    });
    impactGrid.addEventListener('keydown', (event) => {
      if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('img')) {
        event.preventDefault();
        openImage(event.target);
      }
    });
    lightbox.querySelector('.impact-lightbox-close').addEventListener('click', () => lightbox.close());
    lightbox.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        lightbox.close();
      }
    });
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) lightbox.close();
    });
  }

  // 1. Scroll progress + header shadow (single rAF-throttled listener)
  const bar = document.getElementById('scrollProgress');
  const hdr = document.getElementById('siteHeader');
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const h = document.documentElement;
      const p = h.scrollHeight - h.clientHeight;
      if (bar) bar.style.width = (p > 0 ? (h.scrollTop / p) * 100 : 0) + '%';
      if (hdr) hdr.classList.toggle('is-scrolled', h.scrollTop > 10);
      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Card tilt: attach pointer handlers once, independently of scroll updates.
  document.querySelectorAll('.solution-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = 'perspective(700px) rotateY(' + (x * 4) + 'deg) rotateX(' + (-y * 4) + 'deg) translateY(-4px)';
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });

  // 2. Reveal on scroll
  const reveals = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          setTimeout(() => e.target.classList.add('is-revealed'), e.target.dataset.delay || 0);
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -40px 0px', threshold: 0.1 });
    reveals.forEach((el) => io.observe(el));
  } else reveals.forEach((el) => el.classList.add('is-revealed'));

  // Auto-stagger: cascade children inside grids for Apple choreography
  document.querySelectorAll('.stat-strip, .stage-grid, .feature-grid, .roadmap, .gallery-strip, .hero-trust-bar, .stats-grid, .skills-cards-grid, .solutions-grid, .gallery-grid').forEach((grid) => {
    [...grid.children].forEach((child, i) => child.style.setProperty('--stagger', (i * 0.08) + 's'));
  });

  // 3. Word reveal (hero)
  requestAnimationFrame(() => {
    document.querySelectorAll('.w-reveal').forEach((el, i) =>
      setTimeout(() => el.classList.add('in'), 80 + i * 90));
  });

  // 4. Animated counters
  const counters = document.querySelectorAll('.stat-counter');
  if (counters.length) {
    const run = () => counters.forEach((c) => {
      const target = +c.dataset.target || 0, t0 = performance.now(), dur = 1600;
      const step = (now) => {
        const p = Math.min((now - t0) / dur, 1), e = 1 - Math.pow(1 - p, 4);
        c.textContent = Math.floor(e * target).toLocaleString('en-IN');
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    const sec = document.getElementById('statistics');
    if (sec && 'IntersectionObserver' in window) {
      const so = new IntersectionObserver((es) => { if (es[0].isIntersecting) { run(); so.disconnect(); } }, { threshold: 0.25 });
      so.observe(sec);
    } else run();
  }

  // 5. Journey tabs
  const JOURNEY = {
    foundational:{badge:'STAGE 1 · FOUNDATIONAL',title:'LKG & UKG — Early Sensory STEM',age:'Ages 3–5',desc:'Spatial orientation, fine motor skills, cause-and-effect sequencing and curiosity-driven building.',items:['Modular magnetic block construction','Screen-free tactile directional algorithms','Gears, levers and balancing mechanics','Smart voice assistants & safe tech habits'],kit:'Tangible Starter Kit & Wooden Logic Tiles',out:'Spatial cognition, pattern recognition, peer collaboration.'},
    preparatory:{badge:'STAGE 2 · PREPARATORY',title:'Classes 1–5 — Mechanics & Visual Coding',age:'Ages 6–10',desc:'Storytelling, drag-and-drop animation, motorized rovers and sensor discovery.',items:['Block-based logic (Scratch & Blockly)','Light, IR and ultrasonic sensors','DC motors, pulleys, chassis assembly','Visual AI with Teachable Machine'],kit:'Explorer Robotics Hub & Sensor Pack',out:'Algorithmic thinking, problem decomposition, basic electronics.'},
    middle:{badge:'STAGE 3 · MIDDLE',title:'Classes 6–8 — Microcontrollers & Intro AI',age:'Ages 11–13',desc:'Breadboarding, Arduino/ESP32, autonomous rovers and introductory Python.',items:['Arduino/ESP32 programming & circuits','Line followers, obstacle avoiders, robotic arms','Intro Python: variables, loops, conditionals','Computer vision & emotion recognition'],kit:'Innovator Lab Kit (Arduino + ESP32 + 18 sensors)',out:'Circuit prototyping, autonomous control, text-based coding.'},
    secondary:{badge:'STAGE 4 · SECONDARY',title:'Classes 9–10 — IoT & Machine Learning',age:'Ages 14–15',desc:'Connected systems, smart-home automation, drone dynamics and bespoke neural classifiers.',items:['Cloud IoT dashboards (Blynk/MQTT)','OpenCV camera object detection','Drone flight dynamics & PID tuning','Design thinking for social good'],kit:'Cyber-Physical IoT & Quadcopter Kit',out:'Cloud telemetry, functional drone flight, vision models.'},
    senior:{badge:'STAGE 5 · SENIOR SECONDARY',title:'Classes 11–12 — Capstone & Research',age:'Ages 16–18',desc:'Advanced Python, deep learning, 3D CAD prototyping and patent guidance.',items:['TensorFlow/PyTorch pipelines & NLP','Fusion 360 CAD & 3D printing','6-DoF robotic manipulators','Hackathons, research papers & patents'],kit:'Advanced Research & 3D Prototyping Station',out:'Published research, championship experience, engineering portfolio.'}
  };
  const disp = document.getElementById('journeyStageDisplay');
  const renderStage = (k) => {
    const d = JOURNEY[k]; if (!d || !disp) return;
    disp.innerHTML =
      '<div style="display:grid;grid-template-columns:1.4fr 1fr;gap:28px;align-items:start" class="journey-grid">' +
      '<div><span class="eyebrow">' + d.badge + '</span><h3 style="margin-top:10px;font-family:Space Grotesk,sans-serif;font-size:1.6rem;letter-spacing:-.02em">' + d.title + '</h3>' +
      '<p style="margin-top:6px;color:#6E6E73;font-size:.86rem">' + d.age + '</p><p style="margin-top:12px;color:#515154;line-height:1.7">' + d.desc + '</p>' +
      '<h4 style="margin-top:20px;font-size:.72rem;letter-spacing:.1em;text-transform:uppercase;color:#6E6E73">Key modules</h4>' +
      '<ul style="margin-top:10px;list-style:none;display:grid;gap:8px;font-size:.92rem;color:#515154">' +
      d.items.map((i) => '<li style="display:flex;gap:10px"><span style="color:#9BE615;font-weight:800">✓</span>' + i + '</li>').join('') + '</ul></div>' +
      '<div style="background:#F5F5F7;border-radius:18px;padding:22px"><p style="font-size:.68rem;font-weight:800;letter-spacing:.1em;color:#6E6E73">KIT DEPLOYED</p><p style="margin-top:6px;font-weight:700">' + d.kit + '</p>' +
      '<p style="margin-top:16px;font-size:.68rem;font-weight:800;letter-spacing:.1em;color:#6E6E73">OUTCOME</p><p style="margin-top:6px;font-size:.92rem;color:#515154">' + d.out + '</p>' +
      '<button class="btn-primary open-demo-modal" style="margin-top:20px;width:100%">Request sample syllabus →</button></div></div>';
  };
  document.querySelectorAll('.journey-tab').forEach((t) =>
    t.addEventListener('click', () => {
      document.querySelectorAll('.journey-tab').forEach((x) => x.classList.remove('active'));
      t.classList.add('active');
      renderStage(t.dataset.stage);
    }));
  renderStage('foundational');

  // 6. Gallery filter
  document.querySelectorAll('.gallery-filter-btn').forEach((btn) =>
    btn.addEventListener('click', () => {
      document.querySelectorAll('.gallery-filter-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.filter;
      document.querySelectorAll('.gallery-card').forEach((card) => {
        const show = f === 'all' || card.dataset.category === f;
        card.style.display = show ? '' : 'none';
      });
    }));

  // 7. Testimonial slider
  const slides = [...document.querySelectorAll('.testimonial-slide')];
  const dotsWrap = document.getElementById('testimonialDots');
  let cur = 0, timer;
  const go = (i) => {
    if (!slides.length) return;
    slides[cur].classList.remove('active');
    dotsWrap?.querySelectorAll('.t-dot')[cur]?.classList.remove('active');
    cur = (i + slides.length) % slides.length;
    slides[cur].classList.add('active');
    dotsWrap?.querySelectorAll('.t-dot')[cur]?.classList.add('active');
  };
  if (slides.length && dotsWrap) {
    slides.forEach((_, idx) => {
      const d = document.createElement('button');
      d.className = 't-dot' + (idx === 0 ? ' active' : '');
      d.setAttribute('aria-label', 'Go to testimonial ' + (idx + 1));
      d.addEventListener('click', () => { go(idx); reset(); });
      dotsWrap.appendChild(d);
    });
    const reset = () => { clearInterval(timer); timer = setInterval(() => go(cur + 1), 6000); };
    document.getElementById('prevTestimonial')?.addEventListener('click', () => { go(cur - 1); reset(); });
    document.getElementById('nextTestimonial')?.addEventListener('click', () => { go(cur + 1); reset(); });
    reset();
  }

  // 8. Modals (demo / brochure / solution / blog)
  const demoModal = document.getElementById('demoModal');
  document.addEventListener('click', (e) => {
    if (e.target.closest('.open-demo-modal')) {
      openModal(demoModal, '.modal-close-btn');
    }
    if (e.target.closest('.open-brochure-modal')) {
      e.preventDefault();
      openModal(document.getElementById('brochureModal'), '.modal-close-btn');
    }
  });
  ['demoModal', 'brochureModal', 'solutionModal'].forEach((id) => {
    const m = document.getElementById(id);
    if (!m) return;
    m.querySelector('.modal-close-btn')?.addEventListener('click', () => closeModal(m));
    m.querySelector('.modal-backdrop')?.addEventListener('click', () => closeModal(m));
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') ['demoModal','brochureModal','solutionModal'].forEach((id) => closeModal(document.getElementById(id)));
  });

  // 9. Hero slider + dots + parallax
  const heroSlides = document.querySelectorAll('.hv-slide');
  const heroDots = document.querySelectorAll('.hv-dot');
  let hi = 0;
  const showHero = (i) => {
    heroSlides.forEach((s, idx) => s.classList.toggle('active', idx === i));
    heroDots.forEach((d, idx) => d.classList.toggle('active', idx === i));
    hi = i;
  };
  if (heroSlides.length) {
    heroDots.forEach((d, idx) => d.addEventListener('click', () => showHero(idx)));
    setInterval(() => showHero((hi + 1) % heroSlides.length), 5000);
  }
  const frame = document.getElementById('heroVisualFrame');
  if (frame) {
    const hero = frame.closest('.hero-hero');
    hero?.addEventListener('mousemove', (e) => {
      const r = frame.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      frame.style.transform = 'perspective(900px) rotateY(' + (x * 5) + 'deg) rotateX(' + (-y * 5) + 'deg)';
    });
    hero?.addEventListener('mouseleave', () => { frame.style.transform = ''; });
  }

  
  // Magnetic buttons (Apple: subtly chase cursor within 8px, snap back on leave)
  document.querySelectorAll('[data-magnetic]').forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.12, y = (e.clientY - r.top - r.height / 2) * 0.24;
      el.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
  });

  // 11. Mobile navigation drawer
  (function initMobileNav() {
    const nav = document.getElementById('customNavMenu');
    const ham = document.getElementById('mainNavHamBtn');
    if (!nav) return;

    const setOpen = (open) => {
      nav.classList.toggle('is-active', open);
      nav.setAttribute('aria-hidden', String(!open));
      if (ham) ham.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
      if (open) {
        const first = nav.querySelector('.custom-nav-link');
        if (first) setTimeout(() => first.focus(), 60);
      }
    };

    if (ham) ham.addEventListener('click', () => setOpen(true));
    const closeBtn = document.getElementById('customNavCloseBtn');
    if (closeBtn) closeBtn.addEventListener('click', () => setOpen(false));

    // close when a link is followed, when the backdrop is clicked, or on Escape
    nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setOpen(false)));
    nav.addEventListener('click', (e) => { if (e.target === nav) setOpen(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-active')) {
        setOpen(false);
        if (ham) ham.focus();
      }
    });
  })();
});




// Safe-area aware bottom padding for notched phones
document.documentElement.style.setProperty("--sat", "env(safe-area-inset-top)");

document.addEventListener('DOMContentLoaded', () => {
  const frame = document.getElementById('heroVisualFrame');
  if (!frame) return;
  let ticking = false;
  const drift = () => {
    const r = frame.getBoundingClientRect();
    if (r.bottom > 0 && r.top < window.innerHeight) {
      const p = (window.scrollY - r.top) / r.height;
      if (p > -0.4 && p < 0.6) frame.style.transform = 'translateY(' + (p * 8) + 'px)';
    }
    ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(drift); } }, { passive: true });
});
