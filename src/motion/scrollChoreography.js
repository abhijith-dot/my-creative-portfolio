/**
 * Bidirectional Experimental Atelier Scroll Choreography.
 * - Scrubs WebGL chapter transitions & light/dark polarity shifts continuously (0% <-> 100%).
 * - Performs reversible CSS clip-path mask reveals on portrait & exhibition sections.
 * - Maintains full legibility and zero stuck states under rapid direction changes.
 */
export function initScrollChoreography(lusionStage) {
  const progressFillEl = document.getElementById('scroll-progress-fill');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion || !window.gsap || !window.ScrollTrigger) {
    return;
  }

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);

  // Master Scroll Progress -> 3D WebGL Polarity/Chapters + Edge Scroll Rail
  ScrollTrigger.create({
    trigger: 'main',
    start: 'top top',
    end: 'bottom bottom',
    scrub: 0.25,
    invalidateOnRefresh: true,
    onUpdate: (self) => {
      if (progressFillEl) {
        progressFillEl.style.height = `${(self.progress * 100).toFixed(2)}%`;
      }
      if (lusionStage && typeof lusionStage.setScrollProgress === 'function') {
        lusionStage.setScrollProgress(self.progress);
      }
    }
  });

  const getScale = () => {
    const w = window.innerWidth;
    if (w <= 640) return 0.34;
    if (w <= 1024) return 0.62;
    return 1;
  };

  // 01. OPENING HERO -> ABOUT: Typographic opposing split & aperture expansion synced to sticky dwell
  const heroSection = document.getElementById('home');
  if (heroSection) {
    const heroTl = gsap.timeline({
      scrollTrigger: {
        trigger: heroSection,
        start: 'top top',
        end: () => {
          const extra = heroSection.offsetHeight - window.innerHeight;
          return `+=${Math.round(extra > 60 ? extra * 0.92 : window.innerHeight * 0.65)}`;
        },
        scrub: 0.3,
        invalidateOnRefresh: true
      }
    });

    heroTl
      .fromTo('.hero-line-top', { x: 0, y: 0, opacity: 1 }, { x: () => -64 * getScale(), y: -28, opacity: 0.1, ease: 'none' }, 0)
      .fromTo('.hero-line-bottom', { x: 0, y: 0, opacity: 1 }, { x: () => 64 * getScale(), y: -16, opacity: 0.1, ease: 'none' }, 0)
      .fromTo('.hero-side', { y: 0, opacity: 1 }, { y: -34, opacity: 0.08, ease: 'none' }, 0)
      .fromTo('.hero-kicker', { y: 0, opacity: 1 }, { y: -16, opacity: 0, ease: 'none' }, 0)
      .fromTo('.hero-stage-frame', { scale: 1, opacity: 1 }, { scale: () => (window.innerWidth <= 640 ? 1.08 : 1.24), opacity: 0, ease: 'none' }, 0)
      .fromTo('.hero-scroll-bar', { y: 0, opacity: 1 }, { y: 18, opacity: 0, ease: 'none' }, 0);
  }

  // 02. ABOUT ME: Bidirectional Clip-Path Portrait Curtain Reveal + Editorial Copy Drift
  const aboutSection = document.getElementById('about');
  if (aboutSection) {
    const aboutPortrait = document.getElementById('about-portrait-wrap');
    const aboutCopy = document.getElementById('about-copy-col');

    if (aboutPortrait) {
      gsap.fromTo(
        aboutPortrait,
        { clipPath: 'inset(14% 0% 0% 0%)', scale: 0.92, y: 48 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          scale: 1,
          y: -18,
          ease: 'none',
          scrollTrigger: {
            trigger: aboutSection,
            start: 'top 92%',
            end: 'top 38%',
            scrub: 0.75,
            invalidateOnRefresh: true
          }
        }
      );
    }

    if (aboutCopy) {
      gsap.fromTo(
        aboutCopy,
        { x: () => 48 * getScale(), opacity: 0.78 },
        {
          x: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: aboutSection,
            start: 'top 94%',
            end: 'top 66%',
            scrub: 0.68,
            invalidateOnRefresh: true
          }
        }
      );
    }
  }

  // 03–06. CREATIVE SHOWCASE & PROJECTS UNIFIED HORIZONTAL GALLERIES
  const allBandHeaders = document.querySelectorAll('#showcase .band-header, #projects .band-header');
  allBandHeaders.forEach((header) => {
    gsap.fromTo(
      header,
      { y: 30, opacity: 0.78 },
      {
        y: 0,
        opacity: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: header,
          start: 'top 95%',
          end: 'top 70%',
          scrub: 0.65,
          invalidateOnRefresh: true
        }
      }
    );
  });

  const allMarquees = document.querySelectorAll(
    '#posters-marquee, #sculptures-marquee, #portraits-marquee, #renders-marquee, #videos-marquee'
  );
  allMarquees.forEach((host, idx) => {
    const dir = idx % 2 === 0 ? 1 : -1;

    gsap.fromTo(
      host,
      { scale: 0.94, y: 28 },
      {
        scale: 1,
        y: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: host,
          start: 'top 95%',
          end: 'top 65%',
          scrub: 0.72,
          invalidateOnRefresh: true
        }
      }
    );

    const shell = host.querySelector('.marquee-shell') || host;
    gsap.fromTo(
      shell,
      { x: () => dir * (window.innerWidth <= 640 ? 12 : window.innerWidth <= 1024 ? 32 : 60) },
      {
        x: () => dir * (window.innerWidth <= 640 ? -12 : window.innerWidth <= 1024 ? -32 : -60),
        ease: 'none',
        scrollTrigger: {
          trigger: host,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.7,
          invalidateOnRefresh: true
        }
      }
    );
  });

  // 07. SKILLS & CAPABILITIES: Opposing Subtle Matrix Sweep
  const skillsSection = document.getElementById('skills');
  if (skillsSection) {
    skillsSection.querySelectorAll('.skill-row').forEach((row, idx) => {
      const sign = idx % 2 === 0 ? -1 : 1;
      gsap.fromTo(
        row,
        { x: () => sign * (window.innerWidth <= 640 ? 8 : 24 * getScale()), opacity: 0.82 },
        {
          x: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: row,
            start: 'top 95%',
            end: 'top 78%',
            scrub: 0.55,
            invalidateOnRefresh: true
          }
        }
      );
    });
  }

  // 08. EXPERIENCE & BACKGROUND: Architectural Column Elevation
  const expSection = document.getElementById('experience');
  if (expSection) {
    expSection.querySelectorAll('.cred-row').forEach((row) => {
      gsap.fromTo(
        row,
        { y: 42, opacity: 0.78 },
        {
          y: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: row,
            start: 'top 95%',
            end: 'top 68%',
            scrub: 0.7,
            invalidateOnRefresh: true
          }
        }
      );
    });
  }

  // 09. SECTION HEADERS: Editorial Arrival
  document.querySelectorAll('.section-header').forEach((header) => {
    gsap.fromTo(
      header,
      { y: 32, opacity: 0.76 },
      {
        y: 0,
        opacity: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: header,
          start: 'top 95%',
          end: 'top 70%',
          scrub: 0.65,
          invalidateOnRefresh: true
        }
      }
    );
  });

  // 10. CLOSING CONTACT COLOPHON: Scale Pullback Reveal
  const contactSection = document.getElementById('contact');
  if (contactSection) {
    const contactHeadline = contactSection.querySelector('.contact-stage');
    if (contactHeadline) {
      gsap.fromTo(
        contactHeadline,
        { scale: 0.94, y: 34 },
        {
          scale: 1,
          y: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: contactSection,
            start: 'top 96%',
            end: 'top 72%',
            scrub: 0.65,
            invalidateOnRefresh: true
          }
        }
      );
    }
  }

  let resizeTimer = null;
  const refreshTriggers = () => {
    ScrollTrigger.refresh();
    if (lusionStage && typeof lusionStage.refreshBounds === 'function') {
      lusionStage.refreshBounds();
    }
  };
  window.addEventListener('load', refreshTriggers);
  window.addEventListener(
    'resize',
    () => {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(refreshTriggers, 140);
    },
    { passive: true }
  );
  window.setTimeout(refreshTriggers, 650);
}
