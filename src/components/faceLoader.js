/**
 * Full-Screen Automatic Portrait Loading Experience (No Enter Button).
 * - Displays Abhijith's full-screen studio portrait without distorting facial features.
 * - Blends Racing Red (#D90429) & Egyptian Blue (#1034A6) lighting & subtle particles.
 * - Transitions automatically into Hero at 100%.
 */
export function initFaceLoader({ onComplete } = {}) {
  const loaderEl = document.getElementById('face-loader');
  if (!loaderEl) {
    document.documentElement.classList.remove('is-loading');
    document.body.classList.remove('is-loading');
    if (typeof onComplete === 'function') onComplete();
    return;
  }

  document.documentElement.classList.add('is-loading');

  const atmosphereEl = document.getElementById('loader-atmosphere');
  const rigEl = document.getElementById('loader-portrait-rig');
  const percentEl = document.getElementById('loader-percent');
  const fillEl = document.getElementById('loader-fill');
  const particleCanvas = document.getElementById('loader-particles');

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  let finished = false;
  let rafParticles = null;
  let progressInterval = null;
  let resizeCanvas = null;

  if (particleCanvas && !reducedMotion) {
    const ctx = particleCanvas.getContext('2d');
    if (ctx) {
      const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
      const dpr = Math.min(window.devicePixelRatio || 1, isTouch ? 1.5 : 2);
      resizeCanvas = () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        particleCanvas.width = Math.round(w * dpr);
        particleCanvas.height = Math.round(h * dpr);
        particleCanvas.style.width = `${w}px`;
        particleCanvas.style.height = `${h}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resizeCanvas();
      window.addEventListener('resize', resizeCanvas);

      const dotCount = isTouch ? 24 : 44;
      const dots = Array.from({ length: dotCount }, (_, i) => ({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: 0.9 + Math.random() * 1.9,
        vx: (Math.random() - 0.5) * 0.3,
        vy: -0.24 - Math.random() * 0.45,
        color:
          i % 6 === 0
            ? 'rgba(255, 213, 0, 0.62)'
            : i % 3 === 0
              ? 'rgba(217, 4, 41, 0.66)'
              : i % 2 === 0
                ? 'rgba(16, 52, 166, 0.68)'
                : 'rgba(245, 244, 240, 0.58)'
      }));

      const drawParticles = () => {
        if (finished) return;
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        ctx.clearRect(0, 0, vw, vh);
        dots.forEach((d) => {
          d.x += d.vx;
          d.y += d.vy;
          if (d.y < -10) {
            d.y = vh + 10;
            d.x = Math.random() * vw;
          }
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          ctx.fillStyle = d.color;
          ctx.fill();
        });
        rafParticles = requestAnimationFrame(drawParticles);
      };
      rafParticles = requestAnimationFrame(drawParticles);
    }
  }

  // Restrained multi-depth parallax on fine-pointer desktop devices only
  const onPointerMove = (e) => {
    if (!rigEl || reducedMotion || finished || e.pointerType !== 'mouse') return;
    const nx = (e.clientX / Math.max(window.innerWidth, 1)) - 0.5;
    const ny = (e.clientY / Math.max(window.innerHeight, 1)) - 0.5;
    rigEl.style.transform = `translate3d(${(nx * -10).toFixed(1)}px, ${(ny * -7).toFixed(1)}px, 0)`;
    if (atmosphereEl) {
      atmosphereEl.style.transform = `translate3d(${(nx * 6).toFixed(1)}px, ${(ny * 4).toFixed(1)}px, 0)`;
    }
  };
  if (finePointer) {
    window.addEventListener('pointermove', onPointerMove, { passive: true });
  }

  const completeLoading = () => {
    if (finished) return;
    finished = true;
    if (progressInterval) clearInterval(progressInterval);
    if (rafParticles) cancelAnimationFrame(rafParticles);
    if (resizeCanvas) window.removeEventListener('resize', resizeCanvas);
    if (finePointer) window.removeEventListener('pointermove', onPointerMove);

    if (percentEl) percentEl.textContent = '100';
    if (fillEl) fillEl.style.width = '100%';

    const finishTransition = () => {
      loaderEl.classList.add('is-complete');
      loaderEl.setAttribute('aria-hidden', 'true');
      window.setTimeout(() => {
        loaderEl.classList.add('is-hidden');
        document.documentElement.classList.remove('is-loading');
        document.body.classList.remove('is-loading');
        if (typeof onComplete === 'function') onComplete();
      }, reducedMotion ? 20 : 680);
    };

    if (window.gsap && !reducedMotion && rigEl) {
      window.gsap.to(rigEl, {
        scale: 1.04,
        duration: 0.45,
        ease: 'power2.out',
        onComplete: finishTransition
      });
    } else {
      window.setTimeout(finishTransition, reducedMotion ? 40 : 220);
    }
  };

  if (reducedMotion) {
    completeLoading();
    return;
  }

  let progress = 0;
  progressInterval = window.setInterval(() => {
    progress = Math.min(100, progress + 4);
    if (percentEl) percentEl.textContent = String(progress).padStart(3, '0');
    if (fillEl) fillEl.style.width = `${progress}%`;

    if (progress >= 100) {
      clearInterval(progressInterval);
      window.setTimeout(completeLoading, 240);
    }
  }, 56);
}
