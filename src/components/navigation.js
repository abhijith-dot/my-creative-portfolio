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

  const syncActiveFromScroll = () => {
    if (sections.length === 0) return;
    if (document.body.classList.contains('is-loading') || window.scrollY < 40) {
      updateActiveAnchor(sections[0].id);
      return;
    }

    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 28;
    if (atBottom) {
      updateActiveAnchor(sections[sections.length - 1].id);
      return;
    }

    const triggerOffset = Math.min(190, Math.round(window.innerHeight * 0.28));
    let activeId = sections[0].id;
    for (const sec of sections) {
      if (sec.getBoundingClientRect().top <= triggerOffset) {
        activeId = sec.id;
      } else {
        break;
      }
    }
    updateActiveAnchor(activeId);
  };

  let ticking = false;
  const onScrollOrResize = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      syncActiveFromScroll();
      ticking = false;
    });
  };

  window.addEventListener('scroll', onScrollOrResize, { passive: true });
  window.addEventListener('resize', onScrollOrResize, { passive: true });
  syncActiveFromScroll();
}
