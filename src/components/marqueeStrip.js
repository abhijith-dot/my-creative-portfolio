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
      container.classList.remove('is-stepping');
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
      const { stepW, loopW } = getMetrics();
      if (!isStepping) {
        const liveMat = new DOMMatrixReadOnly(getComputedStyle(track).transform);
        currentX = normalizeX(liveMat.m41 || 0, loopW);
        isStepping = true;
        track.style.animationDelay = '';
        container.classList.add('is-stepping');
        applyInstantX(currentX);
      }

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
