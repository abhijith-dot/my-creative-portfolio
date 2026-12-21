/**
 * Lusion-inspired minimal top navigation + full-screen interactive Menu Overlay,
 * plus deterministic scroll-position spy across Hero -> About -> Creative Showcase -> Projects -> Skills -> Contact.
 */
export function initNavigation() {
  const menuToggleBtn = document.getElementById('menu-toggle-btn');
  const menuOverlay = document.getElementById('menu-overlay');
  const inlineLinks = Array.from(document.querySelectorAll('.nav-link'));
  const overlayLinks = Array.from(document.querySelectorAll('.menu-nav-item a'));
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  let lastMenuOpener = null;

  const setMenuOpen = (open) => {
    if (!menuToggleBtn || !menuOverlay) return;
    menuOverlay.classList.toggle('is-open', open);
    menuOverlay.setAttribute('aria-hidden', String(!open));
    menuToggleBtn.setAttribute('aria-expanded', String(open));
    document.documentElement.classList.toggle('menu-open', open);
    document.body.classList.toggle('menu-open', open);

    const labelSpan = menuToggleBtn.querySelector('.menu-toggle-text');
    if (labelSpan) labelSpan.textContent = open ? 'Close' : 'Menu';

    if (open) {
      lastMenuOpener = menuToggleBtn;
      if (overlayLinks[0]) {
        window.setTimeout(() => overlayLinks[0].focus({ preventScroll: true }), 40);
      }
    } else if (lastMenuOpener) {
      lastMenuOpener.focus({ preventScroll: true });
      lastMenuOpener = null;
    }
  };

  const scrollToHash = (e, link) => {
    const href = link.getAttribute('href');
    if (!href || !href.startsWith('#')) return;
    e.preventDefault();
    if (href === '#home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const targetEl = document.querySelector(href);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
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
        setMenuOpen(false);
        scrollToHash(e, link);
      });
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuOverlay.classList.contains('is-open')) {
        setMenuOpen(false);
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
