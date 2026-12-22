// Shared IntersectionObserver pauses offscreen marquee tracks so hidden galleries burn 0 GPU cycles
let sharedObserver = null;
function getMarqueeObserver() {
  if (sharedObserver || typeof IntersectionObserver === 'undefined') return sharedObserver;
  sharedObserver = new IntersectionObserver(
    (entries) => {
      for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        entry.target.classList.toggle('is-offscreen', !entry.isIntersecting);
      }
    },
    { rootMargin: '220px 0px', threshold: 0 }
  );
  return sharedObserver;
}

/**
 * Renders a seamless, gap-free infinite horizontal filmstrip with quick < / > navigation.
 * Clicking < or > captures the exact live translateX position (zero jump), transitions smoothly
 * by one full card step via GPU transform, and wraps seamlessly across first <-> last.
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

  const observer = getMarqueeObserver();
  if (observer) {
    container.classList.add('is-offscreen');
    observer.observe(container);
  }

  if (prevBtn || nextBtn) {
    let isStepping = false;
    let currentX = 0;
    let lastWidth = window.innerWidth;
    let resumeTimer = null;
    let momentumRaf = null;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const getMetrics = () => {
      const firstCard = track.firstElementChild;
      const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 24;
      const cardW = firstCard ? firstCard.getBoundingClientRect().width : 260;
      const loopW = Math.max(track.scrollWidth * 0.5, cardW + gap);
      return { stepW: cardW + gap, loopW };
    };

    const applyInstantX = (x) => {
      track.classList.add('is-stepping-instant');
      track.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
      // Force single style commit so the subsequent animated move transitions smoothly from wrapped position
      void track.offsetWidth;
      track.classList.remove('is-stepping-instant');
    };

    const normalizeX = (x, loopW) => {
      let nx = x;
      while (nx > 0) nx -= loopW;
      while (nx <= -loopW) nx += loopW;
      return nx;
    };

    const clearResumeTimer = () => {
      if (resumeTimer !== null) {
        window.clearTimeout(resumeTimer);
        resumeTimer = null;
      }
    };

    const stopMomentum = () => {
      if (momentumRaf !== null) {
        cancelAnimationFrame(momentumRaf);
        momentumRaf = null;
      }
    };

    const enterManualMode = () => {
      const metrics = getMetrics();
      if (!isStepping) {
        const liveMat = new DOMMatrixReadOnly(getComputedStyle(track).transform);
        currentX = normalizeX(liveMat.m41 || 0, metrics.loopW);
        isStepping = true;
        track.style.animationDelay = '';
        container.classList.add('is-stepping');
        applyInstantX(currentX);
      }
      return metrics;
    };

    const resumeAutoMotion = () => {
      resumeTimer = null;
      if (!isStepping || reducedMotion) return;
      const { loopW } = getMetrics();
      const liveMat = new DOMMatrixReadOnly(getComputedStyle(track).transform);
      const curX = normalizeX(Number.isFinite(liveMat.m41) ? liveMat.m41 : currentX, loopW);
      const activeDur = window.innerWidth <= 640 ? durationSeconds * 1.15 : durationSeconds;
      const progress = Math.max(0, Math.min(0.9999, (-curX) / Math.max(loopW, 1)));
      const phase = reverse ? (1 - progress) % 1 : progress;

      // Seamlessly hand back to GPU marqueeLoop at the exact pixel offset (zero jump)
      isStepping = false;
      track.classList.remove('is-stepping-instant');
      container.classList.remove('is-stepping', 'is-dragging');
      track.style.animationDelay = `${-(phase * activeDur).toFixed(3)}s`;
      track.style.transform = '';
      void track.offsetWidth;
    };

    const scheduleResume = () => {
      clearResumeTimer();
      if (!reducedMotion) {
        resumeTimer = window.setTimeout(resumeAutoMotion, 1100);
      }
    };

    const step = (dir) => {
      stopMomentum();
      const { stepW, loopW } = enterManualMode();

      // Seamlessly wrap within [-loopW, 0] before gliding so boundaries never rewind visually
      const target = currentX + (dir > 0 ? -stepW : stepW);
      if (target < -loopW) {
        currentX += loopW;
        applyInstantX(currentX);
      } else if (target > 0) {
        currentX -= loopW;
        applyInstantX(currentX);
      }

      currentX = currentX + (dir > 0 ? -stepW : stepW);
      track.style.transform = `translate3d(${currentX.toFixed(2)}px, 0, 0)`;
      scheduleResume();
    };

    // Native-feeling horizontal touch drag with momentum fling & seamless infinite wrapping
    let dragState = 'idle'; // 'idle' | 'pending' | 'horizontal' | 'vertical'
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastTs = 0;
    let velocityX = 0;
    let cachedLoopW = 0;
    let suppressNextClick = false;
    let suppressTimer = null;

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

    container.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length !== 1) {
          dragState = 'idle';
          return;
        }
        const t = e.touches[0];
        stopMomentum();
        clearResumeTimer();
        startX = t.clientX;
        startY = t.clientY;
        lastX = t.clientX;
        lastTs = performance.now();
        velocityX = 0;
        dragState = 'pending';
      },
      { passive: true }
    );

    container.addEventListener(
      'touchmove',
      (e) => {
        if (dragState === 'idle' || dragState === 'vertical' || e.touches.length !== 1) return;
        const t = e.touches[0];
        const totalDx = t.clientX - startX;
        const totalDy = t.clientY - startY;

        if (dragState === 'pending') {
          if (Math.abs(totalDy) > 8 && Math.abs(totalDy) > Math.abs(totalDx) * 1.1) {
            dragState = 'vertical';
            return;
          }
          if (Math.abs(totalDx) > 8 && Math.abs(totalDx) >= Math.abs(totalDy)) {
            dragState = 'horizontal';
            cachedLoopW = enterManualMode().loopW;
            container.classList.add('is-dragging');
            lastX = t.clientX;
            lastTs = performance.now();
            suppressNextClick = true;
            if (suppressTimer !== null) {
              window.clearTimeout(suppressTimer);
              suppressTimer = null;
            }
          } else {
            return;
          }
        }

        if (e.cancelable) e.preventDefault();
        const now = performance.now();
        const dx = t.clientX - lastX;
        const dt = Math.max(now - lastTs, 1);
        lastX = t.clientX;
        lastTs = now;

        const instV = Math.max(-2.4, Math.min(2.4, dx / dt));
        velocityX = velocityX * 0.35 + instV * 0.65;
        currentX = normalizeX(currentX + dx, cachedLoopW);
        track.style.transform = `translate3d(${currentX.toFixed(2)}px, 0, 0)`;
      },
      { passive: false }
    );

    const endTouchDrag = () => {
      if (dragState !== 'horizontal') {
        dragState = 'idle';
        if (isStepping) scheduleResume();
        return;
      }
      dragState = 'idle';
      container.classList.remove('is-dragging');

      // Keep click guard just long enough to swallow the synthetic tap fired on touchend
      suppressTimer = window.setTimeout(() => {
        suppressTimer = null;
        suppressNextClick = false;
      }, 140);

      if (Math.abs(velocityX) > 0.08 && cachedLoopW > 0) {
        let prevNow = performance.now();
        const coast = (now) => {
          const dt = Math.min(Math.max(now - prevNow, 1), 50);
          prevNow = now;
          currentX = normalizeX(currentX + velocityX * dt, cachedLoopW);
          track.style.transform = `translate3d(${currentX.toFixed(2)}px, 0, 0)`;
          velocityX *= Math.pow(0.92, (dt / 1000) * 60);

          if (Math.abs(velocityX) > 0.04) {
            momentumRaf = requestAnimationFrame(coast);
          } else {
            momentumRaf = null;
            scheduleResume();
          }
        };
        momentumRaf = requestAnimationFrame(coast);
      } else {
        scheduleResume();
      }
    };

    container.addEventListener('touchend', endTouchDrag, { passive: true });
    container.addEventListener('touchcancel', endTouchDrag, { passive: true });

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

    // Re-normalize step position cleanly on orientation change or significant width change
    const syncOnResize = () => {
      if (!isStepping) return;
      const nowW = window.innerWidth;
      if (Math.abs(nowW - lastWidth) <= 2) return;
      lastWidth = nowW;
      const { loopW } = getMetrics();
      currentX = normalizeX(currentX, loopW);
      applyInstantX(currentX);
    };
    window.addEventListener('resize', syncOnResize, { passive: true });
    window.addEventListener('orientationchange', () => {
      window.setTimeout(() => {
        if (!isStepping) return;
        lastWidth = window.innerWidth;
        const { loopW } = getMetrics();
        currentX = normalizeX(currentX, loopW);
        applyInstantX(currentX);
      }, 220);
    }, { passive: true });
  }
}
