// Shared IntersectionObserver pauses offscreen auto-slideshows so hidden galleries burn 0 CPU cycles
const activeMarquees = new Set();
let sharedObserver = null;

function getMarqueeObserver() {
  if (sharedObserver || typeof IntersectionObserver === 'undefined') return sharedObserver;
  sharedObserver = new IntersectionObserver(
    (entries) => {
      for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        const visible = entry.isIntersecting;
        entry.target.classList.toggle('is-offscreen', !visible);
        if (entry.target.__marqueeCtrl) {
          entry.target.__marqueeCtrl.setVisible(visible);
        }
      }
    },
    { rootMargin: '220px 0px', threshold: 0 }
  );
  return sharedObserver;
}

// Single shared rAF loop advances all visible strips smoothly at native 60/90/120/144 Hz
let tickerRaf = null;
let tickerLastTs = 0;
let isTabHidden = typeof document !== 'undefined' ? document.hidden : false;

function stopTicker() {
  if (tickerRaf !== null) {
    cancelAnimationFrame(tickerRaf);
    tickerRaf = null;
  }
  tickerLastTs = 0;
}

function tickMarquees(now) {
  tickerRaf = null;
  if (isTabHidden) {
    tickerLastTs = 0;
    return;
  }
  const dt = tickerLastTs > 0 ? Math.min(Math.max((now - tickerLastTs) / 1000, 0.001), 0.05) : 1 / 60;
  tickerLastTs = now;

  let anyVisible = false;
  activeMarquees.forEach((ctrl) => {
    if (ctrl.isVisible()) {
      anyVisible = true;
      ctrl.tick(now, dt);
    }
  });

  if (anyVisible && !isTabHidden) {
    tickerRaf = requestAnimationFrame(tickMarquees);
  } else {
    tickerLastTs = 0;
  }
}

function ensureTicker() {
  if (!isTabHidden && tickerRaf === null && activeMarquees.size > 0) {
    tickerRaf = requestAnimationFrame(tickMarquees);
  }
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    isTabHidden = document.hidden;
    if (isTabHidden) {
      stopTicker();
    } else {
      ensureTicker();
    }
  });
}

/**
 * Renders a seamless, infinitely looping horizontal gallery combining:
 * 1. Real native horizontal scrolling (overflow-x: auto) for mobile touch, trackpad swipe, & wheel.
 * 2. Smooth desktop mouse click-and-drag scrolling (suppressing accidental clicks after drags).
 * 3. Quick < / > navigation buttons with eased card-step transitions & ArrowLeft/ArrowRight support.
 * 4. Float-accumulated delta-time auto-slideshow that pauses when offscreen or interacted with,
 *    never pauses behind an open modal, and seamlessly resumes from the exact scroll position.
 */
export function renderMarqueeStrip({
  container,
  items,
  createCard,
  durationSeconds = 42,
  reverse = false,
  prevBtn = null,
  nextBtn = null
}) {
  if (!container) return;

  container.classList.add('marquee-shell');
  if (reverse) container.classList.add('is-reverse');
  container.style.setProperty('--marquee-duration', `${durationSeconds}s`);

  const track = document.createElement('div');
  track.className = 'marquee-track';

  items.forEach((item, idx) => {
    const label = String(idx + 1).padStart(2, '0');
    track.appendChild(createCard(item, label, { isDuplicate: false, index: idx, collection: items }));
  });

  items.forEach((item, idx) => {
    const label = String(idx + 1).padStart(2, '0');
    track.appendChild(createCard(item, label, { isDuplicate: true, index: idx, collection: items }));
  });

  container.innerHTML = '';
  container.appendChild(track);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fineHoverMedia = window.matchMedia('(hover: hover) and (pointer: fine)');

  let visible = false;
  let loopW = 0;
  let stepW = 280;
  let virtualX = 0;
  let lastAppliedX = 0;
  let pausedUntil = 0;
  let isHovered = false;
  let isTouchActive = false;
  let isMouseDragging = false;
  let isProgrammaticWrap = false;
  let stepRaf = null;
  let suppressNextClick = false;
  let suppressTimer = null;

  const measure = () => {
    const firstCard = track.firstElementChild;
    const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 24;
    const cardW = firstCard ? firstCard.getBoundingClientRect().width : 260;
    stepW = cardW + gap;
    loopW = Math.max(track.scrollWidth * 0.5, stepW);
  };

  const wrapVal = (x) => {
    if (loopW <= 0) return x;
    let nx = x % loopW;
    if (nx < 0) nx += loopW;
    return nx;
  };

  const applyScrollLeft = (x) => {
    isProgrammaticWrap = true;
    container.scrollLeft = x;
    lastAppliedX = container.scrollLeft;
    isProgrammaticWrap = false;
  };

  const cancelStepAnim = () => {
    if (stepRaf !== null) {
      cancelAnimationFrame(stepRaf);
      stepRaf = null;
    }
  };

  const pauseAutoBriefly = (ms = 1100) => {
    pausedUntil = Math.max(pausedUntil, performance.now() + ms);
  };

  const initPosition = () => {
    measure();
    if (reverse && loopW > 0 && container.scrollLeft < 2) {
      virtualX = loopW;
      applyScrollLeft(virtualX);
    } else {
      virtualX = wrapVal(container.scrollLeft);
      lastAppliedX = container.scrollLeft;
    }
  };

  // Seamless wrapping on every native scroll (touch fling, trackpad swipe, wheel, mouse drag)
  container.addEventListener(
    'scroll',
    () => {
      if (isProgrammaticWrap || loopW <= 0) return;
      const sl = container.scrollLeft;
      const deltaFromAuto = Math.abs(sl - lastAppliedX);

      if (sl >= loopW) {
        const wrapped = sl - loopW;
        applyScrollLeft(wrapped);
        virtualX = wrapped;
        if (deltaFromAuto > 1.5) pauseAutoBriefly(1200);
      } else if (sl <= 0 && deltaFromAuto > 1.5) {
        const wrapped = loopW;
        applyScrollLeft(wrapped);
        virtualX = wrapped;
        pauseAutoBriefly(1200);
      } else if (deltaFromAuto > 1.5) {
        // Real user scroll took over — sync accumulator & yield auto-slideshow briefly.
        // Never overwrite virtualX on rounded auto-scroll echo events (preserves 120 Hz sub-pixel glide!).
        virtualX = sl;
        lastAppliedX = sl;
        pauseAutoBriefly(1200);
      }
    },
    { passive: true }
  );

  // Touch lifecycle pauses auto-advance while finger is on screen (native compositor handles dragging!)
  container.addEventListener(
    'touchstart',
    () => {
      isTouchActive = true;
      cancelStepAnim();
      measure();
      if (container.scrollLeft <= 1 && loopW > 0) {
        virtualX = loopW;
        applyScrollLeft(virtualX);
      }
      pauseAutoBriefly(1200);
    },
    { passive: true }
  );
  const onTouchEnd = () => {
    isTouchActive = false;
    pauseAutoBriefly(1200);
  };
  container.addEventListener('touchend', onTouchEnd, { passive: true });
  container.addEventListener('touchcancel', onTouchEnd, { passive: true });

  // Desktop hover pause (ignored when a modal is open so background keeps flowing smoothly)
  container.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse' && fineHoverMedia.matches) isHovered = true;
  });
  container.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') isHovered = false;
  });

  // Desktop mouse click-and-drag scrolling with click suppression after drags
  let dragStartX = 0;
  let dragStartScroll = 0;
  let dragMoved = false;

  container.addEventListener(
    'click',
    (e) => {
      if (suppressNextClick) {
        suppressNextClick = false;
        if (suppressTimer !== null) {
          window.clearTimeout(suppressTimer);
          suppressTimer = null;
        }
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true
  );

  container.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    cancelStepAnim();
    measure();
    isMouseDragging = true;
    dragMoved = false;
    dragStartX = e.clientX;
    dragStartScroll = container.scrollLeft;
  });

  window.addEventListener('pointermove', (e) => {
    if (!isMouseDragging || e.pointerType !== 'mouse') return;
    const dx = e.clientX - dragStartX;
    if (!dragMoved && Math.abs(dx) > 6) {
      dragMoved = true;
      container.classList.add('is-dragging');
      suppressNextClick = true;
      if (suppressTimer !== null) {
        window.clearTimeout(suppressTimer);
        suppressTimer = null;
      }
    }
    if (!dragMoved) return;
    e.preventDefault();
    const next = wrapVal(dragStartScroll - dx);
    applyScrollLeft(next);
    virtualX = next;
    pauseAutoBriefly(1200);
  });

  const endMouseDrag = () => {
    if (!isMouseDragging) return;
    isMouseDragging = false;
    container.classList.remove('is-dragging');
    if (dragMoved) {
      dragMoved = false;
      suppressTimer = window.setTimeout(() => {
        suppressTimer = null;
        suppressNextClick = false;
      }, 120);
      pauseAutoBriefly(1100);
    }
  };
  window.addEventListener('pointerup', endMouseDrag);
  window.addEventListener('pointercancel', endMouseDrag);

  // Smooth eased < / > button navigation with seamless boundary wrapping
  const step = (dir) => {
    cancelStepAnim();
    measure();
    if (loopW <= 0) return;

    const startX = wrapVal(container.scrollLeft);
    const delta = dir > 0 ? stepW : -stepW;
    const rawTarget = startX + delta;
    pauseAutoBriefly(1550);

    if (reducedMotion) {
      const target = wrapVal(rawTarget);
      applyScrollLeft(target);
      virtualX = target;
      return;
    }

    // Shift seamlessly by one loop width if crossing 0 so reverse stepping never hits a wall
    const baseStart = rawTarget < 0 ? startX + loopW : startX;
    const endX = baseStart + delta;
    const dur = 420;
    const t0 = performance.now();
    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

    const runStep = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const next = wrapVal(baseStart + (endX - baseStart) * easeOutCubic(p));
      applyScrollLeft(next);
      virtualX = next;
      if (p < 1) {
        stepRaf = requestAnimationFrame(runStep);
      } else {
        stepRaf = null;
        pauseAutoBriefly(1100);
      }
    };
    stepRaf = requestAnimationFrame(runStep);
  };

  const onKeyNav = (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      step(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      step(1);
    }
  };

  if (prevBtn) {
    prevBtn.addEventListener('click', () => step(-1));
    prevBtn.addEventListener('keydown', onKeyNav);
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => step(1));
    nextBtn.addEventListener('keydown', onKeyNav);
  }

  // Controller registered on shared 60/90/120/144 Hz ticker
  const ctrl = {
    isVisible: () => visible,
    setVisible: (v) => {
      visible = v;
      if (v) {
        measure();
        ensureTicker();
      }
    },
    tick: (now, dt) => {
      if (reducedMotion || loopW <= 0 || isTouchActive || isMouseDragging || stepRaf !== null) return;
      if (now < pausedUntil) return;

      const modalOpen = document.body.classList.contains('modal-open');
      if (!modalOpen) {
        if (isHovered && fineHoverMedia.matches) return;
        try {
          if (container.matches(':has(:focus-visible)')) return;
        } catch {}
      }

      const activeDur = window.innerWidth <= 640 ? durationSeconds * 1.15 : durationSeconds;
      const speed = (loopW / Math.max(activeDur, 1)) * (reverse ? -1 : 1);
      virtualX = wrapVal(virtualX + speed * dt);
      applyScrollLeft(virtualX);
    }
  };

  container.__marqueeCtrl = ctrl;
  activeMarquees.add(ctrl);

  const onResize = () => {
    measure();
    virtualX = wrapVal(container.scrollLeft);
  };
  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('orientationchange', () => window.setTimeout(onResize, 220), { passive: true });
  window.addEventListener('load', initPosition);
  requestAnimationFrame(initPosition);

  const observer = getMarqueeObserver();
  if (observer) {
    container.classList.add('is-offscreen');
    observer.observe(container);
  } else {
    visible = true;
    ensureTicker();
  }
}
