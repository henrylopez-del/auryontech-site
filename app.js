/* Aury · animation layer
   Stack: Lenis (smooth scroll) + GSAP + ScrollTrigger
   Loaded after the DOM via defer.
*/

(function () {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Lenis smooth scroll ----------
  // IMPORTANT: pick ONE raf driver. If GSAP present, drive Lenis from gsap.ticker.
  // Otherwise use plain requestAnimationFrame. Never both — double-driving causes
  // the scroll to feel laggy/locked.
  if (!reduced && window.Lenis) {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      smoothTouch: false
    });
    window.__lenis = lenis;

    if (window.gsap && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  } else if (!window.Lenis) {
    console.warn('[Aury] Lenis no cargó. Scroll será nativo.');
  }

  // ---------- Word-split for hero/section titles ----------
  function splitTitle(el) {
    const text = el.textContent.trim();
    const html = text.split(' ').map((w) =>
      `<span class="split-line"><span class="split-word">${w}</span></span> `
    ).join('');
    el.innerHTML = html;
  }
  // Special split that preserves <em> wrappers inside hero title
  function splitHero(el) {
    // walk child nodes, wrap text words; keep <em> as a separate span
    const out = [];
    el.childNodes.forEach((node) => {
      if (node.nodeType === 3) {
        node.nodeValue.split(' ').forEach((w) => {
          if (!w.trim()) return;
          out.push(`<span class="split-line"><span class="split-word">${w}</span></span>`);
        });
      } else if (node.nodeType === 1) {
        const w = node.outerHTML;
        out.push(`<span class="split-line"><span class="split-word">${w}</span></span>`);
      }
    });
    el.innerHTML = out.join(' ');
  }

  const heroTitle = document.querySelector('.hero__title');
  if (heroTitle) splitHero(heroTitle);
  document.querySelectorAll('.section__title').forEach(splitTitle);

  // ---------- GSAP ScrollTrigger reveals ----------
  if (!reduced && window.gsap && window.ScrollTrigger) {
    // Hero entrance
    gsap.from('.hero__eyebrow', { opacity: 0, y: 12, duration: 0.7, delay: 0.1 });
    gsap.from('.hero__title .split-word', {
      yPercent: 110, opacity: 0, duration: 1, stagger: 0.06,
      ease: 'expo.out', delay: 0.2
    });
    gsap.from('.hero__sub', { opacity: 0, y: 18, duration: 0.9, delay: 0.9, ease: 'expo.out' });
    gsap.from('.hero__scroll', { opacity: 0, duration: 0.8, delay: 1.4 });

    // Section title reveals (per-page, on scroll)
    document.querySelectorAll('.section__title').forEach((el) => {
      gsap.from(el.querySelectorAll('.split-word'), {
        yPercent: 110, opacity: 0, duration: 0.9, stagger: 0.04,
        ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 82%' }
      });
    });

    // Section eyebrows + leads
    gsap.utils.toArray('.section__eyebrow').forEach((el) => {
      gsap.from(el, {
        opacity: 0, y: 14, duration: 0.7, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 88%' }
      });
    });
    gsap.utils.toArray('.section__lead').forEach((el) => {
      gsap.from(el, {
        opacity: 0, y: 18, duration: 0.9, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 85%' }
      });
    });

    // Pillars stagger
    gsap.utils.toArray('.pillars').forEach((grid) => {
      gsap.from(grid.querySelectorAll('.pillar'), {
        opacity: 0, y: 40, duration: 0.9, stagger: 0.12, ease: 'expo.out',
        scrollTrigger: { trigger: grid, start: 'top 80%' }
      });
    });

    // Capability grid stagger
    gsap.utils.toArray('.cap-grid').forEach((grid) => {
      gsap.from(grid.querySelectorAll('.cap'), {
        opacity: 0, y: 30, duration: 0.7, stagger: 0.06, ease: 'expo.out',
        scrollTrigger: { trigger: grid, start: 'top 82%' }
      });
    });

    // Case feature
    gsap.utils.toArray('.case-feature').forEach((el) => {
      gsap.from(el, {
        opacity: 0, y: 50, duration: 1, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 80%' }
      });
    });

    // Logos band
    gsap.utils.toArray('.logos__item-v2').forEach((el, i) => {
      gsap.from(el, {
        opacity: 0, y: 18, duration: 0.7, ease: 'expo.out',
        delay: i * 0.08,
        scrollTrigger: { trigger: el, start: 'top 90%' }
      });
    });

    // Testimonials
    gsap.utils.toArray('.testimonial').forEach((el, i) => {
      gsap.from(el, {
        opacity: 0, y: 36, duration: 0.9, ease: 'expo.out', delay: i * 0.1,
        scrollTrigger: { trigger: el, start: 'top 85%' }
      });
    });

    // Hero orbs parallax on scroll
    gsap.utils.toArray('.hero__orb').forEach((orb, i) => {
      gsap.to(orb, {
        yPercent: (i + 1) * 25,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.8 }
      });
    });

    // Hero grid subtle parallax
    gsap.to('.hero__grid', {
      yPercent: -10, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.5 }
    });

    // Manifest scale + glow
    gsap.utils.toArray('.manifest').forEach((el) => {
      gsap.from(el, {
        scale: 0.92, opacity: 0.6, duration: 1.2, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 80%', end: 'top 30%', scrub: 0.5 }
      });
    });

    // Mockup chart draw on enter
    gsap.utils.toArray('.mockup__chart').forEach((el) => {
      ScrollTrigger.create({
        trigger: el, start: 'top 80%', once: true,
        onEnter: () => el.classList.add('is-in')
      });
    });

    // Count-up for metric cards
    function animateCount(node) {
      const raw = node.textContent.trim();
      const match = raw.match(/^(\D*)([\d.,]+)(.*)$/);
      if (!match) return;
      const prefix = match[1], num = match[2], suffix = match[3];
      const isFloat = num.includes('.') || num.includes(',');
      const value = parseFloat(num.replace(',', '.'));
      const obj = { v: 0 };
      gsap.to(obj, {
        v: value, duration: 1.6, ease: 'expo.out',
        onUpdate: () => {
          const v = isFloat ? obj.v.toFixed(1) : Math.round(obj.v);
          node.textContent = prefix + v + suffix;
        }
      });
    }
    gsap.utils.toArray('.case-feature__metric, .mockup__card-value').forEach((el) => {
      ScrollTrigger.create({
        trigger: el, start: 'top 85%', once: true,
        onEnter: () => animateCount(el)
      });
    });

    // CTA block reveal
    gsap.utils.toArray('.cta-block h2').forEach((el) => {
      gsap.from(el, {
        opacity: 0, y: 30, duration: 1, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 85%' }
      });
    });
  }

  // ---------- Magnetic CTAs ----------
  if (!reduced) {
    const wrap = (btn) => {
      const span = document.createElement('span');
      span.className = 'magnet';
      btn.parentNode.insertBefore(span, btn);
      span.appendChild(btn);
      span.addEventListener('mousemove', (e) => {
        const r = span.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.25;
        const y = (e.clientY - r.top - r.height / 2) * 0.25;
        span.style.transform = `translate(${x}px, ${y}px)`;
      });
      span.addEventListener('mouseleave', () => {
        span.style.transform = 'translate(0,0)';
      });
    };
    document.querySelectorAll('.nav__cta, .cta-block .btn, .form button').forEach(wrap);
  }

  // ---------- Mouse parallax on hero orbs ----------
  if (!reduced) {
    const hero = document.querySelector('.hero');
    if (hero) {
      const orbs = hero.querySelectorAll('.hero__orb');
      hero.addEventListener('mousemove', (e) => {
        const r = hero.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        orbs.forEach((orb, i) => {
          const f = (i + 1) * 18;
          orb.style.translate = `${px * f}px ${py * f}px`;
        });
      });
    }
  }

  // ---------- Page transition curtain ----------
  // Wrap internal links so navigation slides an orange curtain up before
  // unload, then up-and-out after the new page is parsed.
  (function () {
    let curtain = document.querySelector('.page-curtain');
    if (!curtain) {
      curtain = document.createElement('div');
      curtain.className = 'page-curtain';
      document.body.appendChild(curtain);
    }

    // Reveal (slide curtain up off screen) on initial paint
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        curtain.classList.add('is-in');
        setTimeout(() => {
          curtain.classList.remove('is-in');
          curtain.style.transform = 'translateY(100%)';
        }, 750);
      });
    });

    // Intercept internal anchor clicks
    const internal = (a) => {
      if (!a || a.target === '_blank') return false;
      const href = a.getAttribute('href') || '';
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return false;
      try {
        const u = new URL(href, location.href);
        return u.origin === location.origin;
      } catch { return false; }
    };

    document.addEventListener('click', (e) => {
      const a = e.target.closest('a');
      if (!a || !internal(a)) return;
      e.preventDefault();
      curtain.classList.remove('is-in');
      curtain.style.transform = '';
      curtain.classList.add('is-out');
      setTimeout(() => { location.href = a.href; }, 520);
    });
  })();

  // ---------- Nav blur intensity on scroll ----------
  const nav = document.querySelector('.nav');
  if (nav) {
    const update = () => {
      const y = window.scrollY;
      nav.style.background = y > 40
        ? 'rgba(11, 10, 31, 0.92)'
        : 'rgba(11, 10, 31, 0.62)';
      nav.style.borderBottomColor = y > 40 ? 'rgba(248,243,236,0.12)' : 'transparent';
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
  }
})();
