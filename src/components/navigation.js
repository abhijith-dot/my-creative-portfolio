/**
 * Lusion-inspired minimal top navigation + full-screen interactive Menu Overlay,
 * plus deterministic scroll-position spy across Hero -> About -> Creative Showcase -> Projects -> Skills -> Contact.
 */
export function initNavigation() {
  const headerEl = document.querySelector('.site-header');
  const menuToggleBtn = document.getElementById('menu-toggle-btn');
  const menuOverlay = document.getElementById('menu-overlay');
  const inlineLinks = Array.from(document.querySelectorAll('.nav-link'));
  const overlayLinks = Array.from(document.querySelectorAll('.menu-nav-item a'));
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  let lastMenuOpener = null;
  let focusTimer = null;
  let pendingScrollRaf1 = null;
  let pendingScrollRaf2 = null;
  let scrollAnimRaf = null;
  let pendingScrollTimer = null;

  const cancelScrollAnim = () => {
    if (scrollAnimRaf !== null) {
      cancelAnimationFrame(scrollAnimRaf);
      scrollAnimRaf = null;
    }
  };

  const cancelPendingScroll = () => {
    if (pendingScrollRaf1 !== null) {
      cancelAnimationFrame(pendingScrollRaf1);
      pendingScrollRaf1 = null;
    }
    if (pendingScrollRaf2 !== null) {
      cancelAnimationFrame(pendingScrollRaf2);
      pendingScrollRaf2 = null;
    }
    cancelScrollAnim();
    if (pendingScrollTimer !== null) {
      window.clearTimeout(pendingScrollTimer);
      pendingScrollTimer = null;
    }
  };

  // Let manual touch/wheel/key scrolling immediately take control without fighting the transition
  window.addEventListener('wheel', cancelScrollAnim, { passive: true });
  window.addEventListener('touchstart', cancelScrollAnim, { passive: true });
  window.addEventListener('keydown', (e) => {
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(e.key)) {
      cancelScrollAnim();
    }
  }, { passive: true });

  const setMenuOpen = (open, options = {}) => {
    const { restoreFocus = true } = options;
    if (!menuToggleBtn || !menuOverlay) return;
    if (focusTimer !== null) {
      window.clearTimeout(focusTimer);
      focusTimer = null;
    }

    const isCurrentlyOpen = menuOverlay.classList.contains('is-open');
    if (open === isCurrentlyOpen) return;

    if (open) {
      cancelPendingScroll();
    }

    menuOverlay.classList.toggle('is-open', open);
    menuOverlay.setAttribute('aria-hidden', String(!open));
    menuToggleBtn.classList.toggle('is-open', open);
    menuToggleBtn.setAttribute('aria-expanded', String(open));
    menuToggleBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    document.documentElement.classList.toggle('menu-open', open);
    document.body.classList.toggle('menu-open', open);

    if (open) {
      lastMenuOpener = menuToggleBtn;
      if (overlayLinks[0]) {
        focusTimer = window.setTimeout(() => {
          focusTimer = null;
          if (menuOverlay.classList.contains('is-open')) {
            overlayLinks[0].focus({ preventScroll: true });
          }
        }, 60);
      }
    } else {
      if (restoreFocus && lastMenuOpener) {
        lastMenuOpener.focus({ preventScroll: true });
      } else if (menuOverlay.contains(document.activeElement)) {
        document.activeElement.blur();
      }
      lastMenuOpener = null;
    }
  };

  const getScrollTopForHash = (href) => {
    if (href === '#home') return 0;
    const targetEl = document.querySelector(href);
    if (!targetEl) return null;
    const navH = headerEl ? Math.round(headerEl.getBoundingClientRect().height) : 0;
    const sy = window.scrollY || window.pageYOffset || 0;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    return Math.max(0, Math.min(maxScroll, Math.round(targetEl.getBoundingClientRect().top + sy - navH)));
  };

  const setScrollTopInstant = (y) => {
    try {
      window.scrollTo({ top: y, behavior: 'instant' });
    } catch {
      window.scrollTo(0, y);
    }
  };

  // Frame-rate-independent eased scroll (smoothly animates at 60/90/120 Hz and lands cleanly at exact pixel)
  const animateScrollToHash = (href) => {
    cancelScrollAnim();
    const initialTarget = getScrollTopForHash(href);
    if (initialTarget === null) return;

    const targetId = href.replace('#', '');
    if (targetId) updateActiveAnchor(targetId);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const startY = window.scrollY || window.pageYOffset || 0;
    const dist = Math.abs(initialTarget - startY);

    if (reducedMotion || dist < 2) {
      setScrollTopInstant(initialTarget);
      window.dispatchEvent(new Event('scroll'));
      if (window.ScrollTrigger && typeof window.ScrollTrigger.update === 'function') {
        window.ScrollTrigger.update();
      }
      return;
    }

    const duration = Math.max(460, Math.min(980, 380 + Math.sqrt(dist) * 6.5));
    const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Avoid per-frame layout reads during the glide; re-check live offset only on final settle
      const nextY = startY + (initialTarget - startY) * easeInOutCubic(progress);

      setScrollTopInstant(Math.round(nextY));

      if (progress < 1) {
        scrollAnimRaf = requestAnimationFrame(step);
      } else {
        scrollAnimRaf = null;
        const finalTarget = getScrollTopForHash(href);
        setScrollTopInstant(finalTarget !== null ? finalTarget : initialTarget);
        window.dispatchEvent(new Event('scroll'));
        if (window.ScrollTrigger && typeof window.ScrollTrigger.update === 'function') {
          window.ScrollTrigger.update();
        }
      }
    };

    scrollAnimRaf = requestAnimationFrame(step);
  };

  const scrollToHash = (e, link, { fromMenu = false } = {}) => {
    const href = link.getAttribute('href');
    if (!href || !href.startsWith('#')) return;
    e.preventDefault();
    cancelPendingScroll();

    if (!fromMenu) {
      animateScrollToHash(href);
      return;
    }

    // Unlock root scroll container cleanly before animating so Android Chrome / iOS Safari never drop
    // or stall the glide when exiting html/body overflow: hidden.
    void document.documentElement.offsetHeight;
    pendingScrollRaf1 = requestAnimationFrame(() => {
      pendingScrollRaf1 = null;
      pendingScrollRaf2 = requestAnimationFrame(() => {
        pendingScrollRaf2 = null;
        animateScrollToHash(href);
        if (menuOverlay) {
          pendingScrollTimer = window.setTimeout(() => {
            pendingScrollTimer = null;
            if (!menuOverlay.classList.contains('is-open')) {
              menuOverlay.scrollTop = 0;
            }
          }, 380);
        }
      });
    });
  };

  inlineLinks.forEach((link) => {
    link.addEventListener('click', (e) => scrollToHash(e, link));
  });

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    if (!link.classList.contains('nav-link') && !link.closest('.menu-nav-item')) {
      link.addEventListener('click', (e) => scrollToHash(e, link));
    }
  });

  if (menuToggleBtn && menuOverlay) {
    menuToggleBtn.addEventListener('click', () => {
      const isOpen = menuOverlay.classList.contains('is-open');
      setMenuOpen(!isOpen);
    });

    overlayLinks.forEach((link) => {
      link.addEventListener('click', (e) => {
        setMenuOpen(false, { restoreFocus: false });
        scrollToHash(e, link, { fromMenu: true });
      });
    });

    window.addEventListener('keydown', (e) => {
      if (!menuOverlay.classList.contains('is-open')) return;
      if (e.key === 'Escape') {
        setMenuOpen(false);
        return;
      }
      // Keep keyboard focus trapped smoothly inside open menu + toggle button
      if (e.key === 'Tab') {
        const focusables = [menuToggleBtn, ...menuOverlay.querySelectorAll('a[href], button:not([disabled])')];
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  const updateActiveAnchor = (sectionId) => {
    if (!sectionId) return;
    inlineLinks.forEach((link) => {
      const target = link.getAttribute('href')?.replace('#', '');
      const matches = target === sectionId || (target === 'skills' && sectionId === 'experience');
      link.classList.toggle('is-active', matches);
    });
  };

  // Cache section top offsets to avoid forced layout reads during every scroll frame
  let sectionTops = [];
  let cachedDocHeight = 0;
  let cachedWinHeight = window.innerHeight;

  const measureSections = () => {
    const sy = window.scrollY || window.pageYOffset || 0;
    cachedWinHeight = window.innerHeight;
    cachedDocHeight = document.documentElement.scrollHeight;
    sectionTops = sections.map((sec) => ({
      id: sec.id,
      top: sec.getBoundingClientRect().top + sy
    }));
  };

  const syncActiveFromScroll = () => {
    if (sectionTops.length === 0) return;
    const sy = window.scrollY || window.pageYOffset || 0;
    if (document.body.classList.contains('is-loading') || sy < 40) {
      updateActiveAnchor(sectionTops[0].id);
      return;
    }

    if (cachedWinHeight + sy >= cachedDocHeight - 28) {
      updateActiveAnchor(sectionTops[sectionTops.length - 1].id);
      return;
    }

    const triggerOffset = Math.min(190, Math.round(cachedWinHeight * 0.28));
    let activeId = sectionTops[0].id;
    for (let i = 0; i < sectionTops.length; i++) {
      if (sectionTops[i].top - sy <= triggerOffset) {
        activeId = sectionTops[i].id;
      } else {
        break;
      }
    }
    updateActiveAnchor(activeId);
  };

  let ticking = false;
  let resizeTimer = null;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      syncActiveFromScroll();
      ticking = false;
    });
  };
  const onResize = () => {
    if (resizeTimer) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      resizeTimer = null;
      measureSections();
      syncActiveFromScroll();
    }, 120);
  };

  measureSections();
  window.addEventListener('load', () => {
    measureSections();
    syncActiveFromScroll();
  });
  window.addEventListener('orientationchange', onResize, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  syncActiveFromScroll();
}
