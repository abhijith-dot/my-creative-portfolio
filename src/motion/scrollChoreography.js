/**
 * Bidirectional Experimental Atelier Scroll Choreography.
 * - Scrubs WebGL chapter transitions & light/dark polarity shifts continuously (0% <-> 100%).
 * - Adapts timings, drift amplitudes, and scrub tightness consistently across desktop,
 *   tablet, mobile portrait, and mobile landscape — recalculating cleanly on orientation changes
 *   without resetting or rebuilding timelines.
 */
export function initScrollChoreography(lusionStage) {
  const progressFillEl = document.getElementById('scroll-progress-fill');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion || !window.gsap || !window.ScrollTrigger) {
    return;
  }

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);

  const isCoarsePointer = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  // Prevent mobile URL-bar show/hide from forcing full ScrollTrigger recalculations or jumps
  ScrollTrigger.config({
    ignoreMobileResize: true,
    autoRefreshEvents: 'visibilitychange,DOMContentLoaded,load'
  });

  const isLandscapePhone = () => window.innerHeight <= 540 && window.innerWidth > window.innerHeight;
  const getScale = () => {
    const w = window.innerWidth;
    if (isLandscapePhone()) return 0.45;
    if (w <= 640) return 0.28;
    if (w <= 1024) return 0.58;
    return 1;
  };
  const scrubVal = (desktopVal, touchVal) => (isCoarsePointer ? touchVal : desktopVal);

  // Master Scroll Progress -> 3D WebGL Polarity/Chapters + Edge Scroll Rail
  ScrollTrigger.create({
    trigger: 'main',
    start: 'top top',
    end: 'bottom bottom',
    scrub: scrubVal(0.25, 0.12),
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

  // 01. OPENING HERO -> ABOUT: Consistent opposing split & aperture choreography in portrait & landscape
  const heroSection = document.getElementById('home');
  if (heroSection) {
    const heroTl = gsap.timeline({
      scrollTrigger: {
        trigger: heroSection,
        start: 'top top',
        end: () => {
          const extra = heroSection.offsetHeight - window.innerHeight;
          if (extra > 60) return `+=${Math.round(extra * 0.92)}`;
          return `+=${Math.round(window.innerHeight * (isLandscapePhone() ? 0.85 : 0.72))}`;
        },
        scrub: scrubVal(0.3, 0.15),
        invalidateOnRefresh: true
      }
    });

    heroTl
      .fromTo('.hero-line-top', { x: 0, y: 0, opacity: 1 }, { x: () => -64 * getScale(), y: () => (isLandscapePhone() ? -14 : -28), opacity: 0.12, ease: 'none' }, 0)
      .fromTo('.hero-line-bottom', { x: 0, y: 0, opacity: 1 }, { x: () => 64 * getScale(), y: () => (isLandscapePhone() ? -8 : -16), opacity: 0.12, ease: 'none' }, 0)
      .fromTo('.hero-side', { y: 0, opacity: 1 }, { y: () => (isLandscapePhone() ? -16 : -34), opacity: 0.1, ease: 'none' }, 0)
      .fromTo('.hero-kicker', { y: 0, opacity: 1 }, { y: () => (isLandscapePhone() ? -10 : -16), opacity: 0, ease: 'none' }, 0)
      .fromTo('.hero-stage-frame', { scale: 1, opacity: 1 }, { scale: () => (isLandscapePhone() ? 1.06 : window.innerWidth <= 640 ? 1.08 : 1.24), opacity: 0, ease: 'none' }, 0)
      .fromTo('.hero-scroll-bar', { y: 0, opacity: 1 }, { y: 14, opacity: 0, ease: 'none' }, 0);
  }

  // 02. ABOUT ME: Bidirectional Clip-Path Portrait Curtain Reveal + Editorial Copy Drift
  const aboutSection = document.getElementById('about');
  if (aboutSection) {
    const aboutPortrait = document.getElementById('about-portrait-wrap');
    const aboutCopy = document.getElementById('about-copy-col');

    if (aboutPortrait) {
      gsap.fromTo(
        aboutPortrait,
        { clipPath: 'inset(12% 0% 0% 0%)', scale: 0.94, y: () => (isLandscapePhone() ? 22 : 44) },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          scale: 1,
          y: () => (isLandscapePhone() ? -6 : -16),
          ease: 'none',
          scrollTrigger: {
            trigger: aboutSection,
            start: 'top 94%',
            end: () => (isLandscapePhone() ? 'top 46%' : 'top 38%'),
            scrub: scrubVal(0.68, 0.25),
            invalidateOnRefresh: true
          }
        }
      );
    }

    if (aboutCopy) {
      gsap.fromTo(
        aboutCopy,
        { x: () => 48 * getScale(), opacity: 0.8 },
        {
          x: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: aboutSection,
            start: 'top 94%',
            end: 'top 66%',
            scrub: scrubVal(0.65, 0.25),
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
      { y: () => (isLandscapePhone() ? 16 : 28), opacity: 0.8 },
      {
        y: 0,
        opacity: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: header,
          start: 'top 96%',
          end: 'top 72%',
          scrub: scrubVal(0.6, 0.22),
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
      { scale: 0.95, y: () => (isLandscapePhone() ? 16 : 26) },
      {
        scale: 1,
        y: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: host,
          start: 'top 96%',
          end: 'top 68%',
          scrub: scrubVal(0.65, 0.22),
          invalidateOnRefresh: true
        }
      }
    );

    const shell = host.querySelector('.marquee-shell') || host;
    // Skip horizontal container drift on phones so vertical thumb momentum never fights sideways motion
    const drift = () => (window.innerWidth <= 640 || isLandscapePhone() ? 0 : window.innerWidth <= 1024 ? 26 : 56);
    gsap.fromTo(
      shell,
      { x: () => dir * drift() },
      {
        x: () => dir * -drift(),
        ease: 'none',
        scrollTrigger: {
          trigger: host,
          start: 'top bottom',
          end: 'bottom top',
          scrub: scrubVal(0.7, 0.25),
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
        { x: () => sign * (window.innerWidth <= 640 ? 0 : 22 * getScale()), y: () => (window.innerWidth <= 640 ? 16 : 0), opacity: 0.84 },
        {
          x: 0,
          y: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: row,
            start: 'top 96%',
            end: 'top 78%',
            scrub: scrubVal(0.55, 0.2),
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
        { y: () => (isLandscapePhone() ? 22 : 40), opacity: 0.8 },
        {
          y: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: row,
            start: 'top 96%',
            end: 'top 70%',
            scrub: scrubVal(0.65, 0.22),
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
      { y: () => (isLandscapePhone() ? 18 : 30), opacity: 0.78 },
      {
        y: 0,
        opacity: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: header,
          start: 'top 96%',
          end: 'top 72%',
          scrub: scrubVal(0.6, 0.22),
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
        { scale: 0.95, y: () => (isLandscapePhone() ? 18 : 32) },
        {
          scale: 1,
          y: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: contactSection,
            start: 'top 96%',
            end: () => (isLandscapePhone() ? 'top 76%' : 'top 72%'),
            scrub: scrubVal(0.62, 0.22),
            invalidateOnRefresh: true
          }
        }
      );
    }
  }

  let resizeTimer = null;
  let orientTimer = null;
  let lastW = window.innerWidth;
  let lastLandscape = window.innerWidth > window.innerHeight;

  const refreshTriggers = () => {
    ScrollTrigger.refresh();
    if (lusionStage && typeof lusionStage.refreshBounds === 'function') {
      lusionStage.refreshBounds();
    }
  };

  const handleOrientationChange = () => {
    if (orientTimer) window.clearTimeout(orientTimer);
    requestAnimationFrame(() => {
      refreshTriggers();
      lastW = window.innerWidth;
      lastLandscape = window.innerWidth > window.innerHeight;
    });
    orientTimer = window.setTimeout(() => {
      orientTimer = null;
      refreshTriggers();
    }, 240);
  };

  const orientMedia = typeof window.matchMedia === 'function' ? window.matchMedia('(orientation: landscape)') : null;
  window.addEventListener('load', refreshTriggers);
  window.addEventListener('orientationchange', handleOrientationChange, { passive: true });
  if (orientMedia && typeof orientMedia.addEventListener === 'function') {
    orientMedia.addEventListener('change', handleOrientationChange);
  }
  window.addEventListener(
    'resize',
    () => {
      const nowW = window.innerWidth;
      const nowLandscape = nowW > window.innerHeight;
      // Ignore mobile vertical URL-bar jitter so scrolling never stalls or jumps
      if (isCoarsePointer && Math.abs(nowW - lastW) <= 1 && nowLandscape === lastLandscape) {
        return;
      }
      lastW = nowW;
      lastLandscape = nowLandscape;
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(refreshTriggers, 160);
    },
    { passive: true }
  );
  window.setTimeout(refreshTriggers, 650);
}
