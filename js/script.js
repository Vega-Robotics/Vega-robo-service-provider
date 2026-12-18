/* ==========================================================================
   VEGA ROBOTICS PVT. LTD. - MAIN SCRIPT (vanilla JavaScript, no dependencies)
   Modules:
     1. Helpers & motion preferences
     2. Navbar (glass on scroll, active link, mobile menu)
     3. Scroll reveal (IntersectionObserver)
     4. Hero mouse-follow parallax
     5. Card tilt + spotlight
     6. Services "Learn More"
     7. FAQ accordion (one open at a time)
     8. Project details modal
     9. Contact form validation + backend hook
    10. Placeholder social links
   ========================================================================== */
(function () {
  'use strict';

  /* 1. HELPERS ------------------------------------------------------------ */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* 2. NAVBAR ------------------------------------------------------------- */
  const navbar = $('#navbar');
  const hamburger = $('#hamburger');
  const navLinksWrap = $('#nav-links');
  const navLinks = $$('[data-nav]');
  const navTargets = navLinks
    .map((link) => ({ link, section: $(link.getAttribute('href')) }))
    .filter((item) => item.section);

  function updateNavbar() {
    navbar.classList.toggle('scrolled', window.scrollY > 24);

    // Active section = the last nav target whose top has passed ~35% of the viewport
    const marker = window.scrollY + window.innerHeight * 0.35;
    let current = navTargets[0];
    navTargets.forEach((item) => {
      if (item.section.offsetTop <= marker) current = item;
    });
    // Contact stays highlighted when the page bottom is reached
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      current = navTargets[navTargets.length - 1];
    }
    navLinks.forEach((l) => {
      const active = current && l === current.link;
      l.classList.toggle('active', active);
      if (active) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current');
    });
  }

  let navTick = false;
  window.addEventListener('scroll', () => {
    if (navTick) return;
    navTick = true;
    requestAnimationFrame(() => { updateNavbar(); navTick = false; });
  }, { passive: true });
  window.addEventListener('resize', updateNavbar);
  updateNavbar();

  function setMenu(open) {
    hamburger.setAttribute('aria-expanded', String(open));
    hamburger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    navLinksWrap.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
  }
  hamburger.addEventListener('click', () => setMenu(hamburger.getAttribute('aria-expanded') !== 'true'));
  navLinksWrap.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  document.addEventListener('click', (e) => {
    if (document.body.classList.contains('menu-open') && !e.target.closest('#nav-links, #hamburger')) setMenu(false);
  });
  window.matchMedia('(min-width: 961px)').addEventListener('change', (m) => { if (m.matches) setMenu(false); });

  /* 3. SCROLL REVEAL ------------------------------------------------------ */
  const revealEls = $$('.reveal');
  const timeline = $('#timeline');

  function markIn(el) {
    el.classList.add('in');
    // Tilt cards get their fast hover transition back once the reveal finished
    if (el.classList.contains('tilt')) setTimeout(() => el.classList.add('settled'), 1100);
  }

  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        markIn(entry.target);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach((el) => io.observe(el));

    if (timeline) {
      const tio = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) { timeline.classList.add('in'); tio.disconnect(); }
        });
      }, { threshold: 0.25 });
      tio.observe(timeline);
    }
  } else {
    revealEls.forEach(markIn);
    if (timeline) timeline.classList.add('in');
  }

  /* 4. HERO MOUSE-FOLLOW PARALLAX ---------------------------------------- */
  const scene = $('#scene');
  if (scene) {
    $$('.layer', scene).forEach((layer) => layer.style.setProperty('--d', layer.dataset.depth || 10));
    if (!reduceMotion && finePointer) {
      const hero = $('#home');
      let raf = 0;
      hero.addEventListener('pointermove', (e) => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          const r = hero.getBoundingClientRect();
          scene.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
          scene.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
          raf = 0;
        });
      });
      hero.addEventListener('pointerleave', () => {
        scene.style.setProperty('--mx', 0);
        scene.style.setProperty('--my', 0);
      });
      // Scene variables are inherited by each .layer (see CSS)
    }
  }

  /* 5. CARD TILT + SPOTLIGHT --------------------------------------------- */
  if (!reduceMotion && finePointer) {
    $$('.tilt').forEach((card) => {
      const MAX = 6; // degrees
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        card.style.setProperty('--ry', ((px - 0.5) * 2 * MAX).toFixed(2) + 'deg');
        card.style.setProperty('--rx', ((0.5 - py) * 2 * MAX).toFixed(2) + 'deg');
        card.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
        card.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* 6. SERVICES "LEARN MORE" --------------------------------------------- */
  $$('.learn-more').forEach((btn) => {
    btn.addEventListener('click', () => {
      const panel = btn.nextElementSibling;
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      panel.classList.toggle('open', open);
      btn.firstChild.textContent = open ? 'Show Less ' : 'Learn More ';
    });
  });

  /* 7. FAQ ACCORDION ------------------------------------------------------ */
  const faqItems = $$('.faq-item');
  faqItems.forEach((item) => {
    const q = $('.faq-q', item);
    q.addEventListener('click', () => {
      const willOpen = q.getAttribute('aria-expanded') !== 'true';
      // Only one FAQ stays expanded at a time
      faqItems.forEach((other) => {
        other.classList.remove('open');
        $('.faq-q', other).setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        item.classList.add('open');
        q.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* 8. PROJECT DETAILS MODAL --------------------------------------------- */
  const modal = $('#project-modal');
  const modalContent = $('#modal-content');
  let lastTrigger = null;

  function openProject(article, trigger) {
    const detail = $('.project-detail', article);
    if (!detail) return;
    modalContent.innerHTML = detail.innerHTML;
    const heading = $('h3', modalContent);
    if (heading) heading.id = 'modal-heading';
    lastTrigger = trigger;

    if (typeof modal.showModal === 'function') {
      modal.showModal();
    } else {
      modal.setAttribute('open', ''); // very old browsers: non-modal fallback
    }
    modalContent.scrollTop = 0;
    document.body.style.overflow = 'hidden';
  }

  function closeProject() {
    if (typeof modal.close === 'function') modal.close(); else modal.removeAttribute('open');
  }

  modal.addEventListener('close', () => {
    document.body.style.overflow = '';
    if (lastTrigger) lastTrigger.focus({ preventScroll: true });
  });

  $$('[data-project]').forEach((article) => {
    const trigger = $('[data-open-project]', article);
    trigger.addEventListener('click', () => openProject(article, trigger));
  });
  $('.modal-close', modal).addEventListener('click', closeProject);
  // Clicking the dimmed backdrop closes the dialog
  modal.addEventListener('click', (e) => { if (e.target === modal) closeProject(); });
  // "Discuss a Similar Project" closes the modal, then the anchor scrolls to #contact
  $('[data-close-modal]', modal).addEventListener('click', closeProject);

  /* 9. CONTACT FORM ------------------------------------------------------- */
  const form = $('#contact-form');
  const statusEl = $('#form-status');
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const rules = {
    name: (v) => (v.trim().length < 2 ? 'Please enter your full name.' : ''),
    email: (v) => (!v.trim() ? 'Please enter your business email.' : !EMAIL_RE.test(v.trim()) ? 'Please enter a valid email address.' : ''),
    service: (v) => (!v ? 'Please choose the service you need.' : ''),
    message: (v) => (v.trim().length < 20 ? 'Please describe your project in at least 20 characters.' : ''),
  };

  function validateField(name) {
    const input = form.elements[name];
    const msg = rules[name](input.value);
    const wrap = input.closest('.field');
    wrap.classList.toggle('invalid', Boolean(msg));
    $('#err-' + name).textContent = msg;
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    return !msg;
  }

  function setStatus(type, text) {
    statusEl.className = 'form-status' + (type ? ' ' + type : '');
    statusEl.textContent = text;
  }

  Object.keys(rules).forEach((name) => {
    const input = form.elements[name];
    input.addEventListener('blur', () => validateField(name));
    input.addEventListener('input', () => { if (input.closest('.field').classList.contains('invalid')) validateField(name); });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    setStatus('', '');

    const results = Object.keys(rules).map(validateField);
    if (results.includes(false)) {
      const firstBad = Object.keys(rules).find((n) => form.elements[n].getAttribute('aria-invalid') === 'true');
      form.elements[firstBad].focus();
      setStatus('error', 'Please fix the highlighted fields and try again.');
      return;
    }
    if (form.elements.website.value) return; // honeypot filled -> bot, silently ignore

    const endpoint = (form.dataset.endpoint || '').trim();
    const payload = Object.fromEntries(new FormData(form).entries());
    delete payload.website;

    // No backend connected yet: be honest, never pretend the message was delivered.
    if (!endpoint) {
      setStatus('info', 'Your details look valid, but this form is not connected to an email service or backend yet, so nothing has been sent. Please contact us directly using the details on this page.');
      return;
    }

    const submitBtn = $('button[type="submit"]', form);
    submitBtn.disabled = true;
    setStatus('info', 'Sending your inquiry...');
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      setStatus('success', 'Thank you. Your inquiry has been sent.'); // only after a real OK response
      form.reset();
    } catch (err) {
      setStatus('error', 'Sorry, we could not send your inquiry. Please try again or contact us directly.');
    } finally {
      submitBtn.disabled = false;
    }
  });

  /* 10. PLACEHOLDER SOCIAL LINKS ----------------------------------------- */
  // Links still marked data-placeholder have no real URL: keep the page from jumping to top.
  $$('a[data-placeholder]').forEach((a) => {
    a.addEventListener('click', (e) => e.preventDefault());
    a.title = 'Add your official link in index.html';
  });
})();
