/**
 * Subtle Precision Atelier Cursor Follower (Desktop fine pointer only).
 * Smoothly tracks pointer position without blocking clicks or covering artwork with text labels.
 */
export function initAtelierCursor() {
  const cursorEl = document.getElementById('atelier-cursor');
  if (!cursorEl) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (reducedMotion || !finePointer) return;

  let targetX = -100;
  let targetY = -100;
  let curX = -100;
  let curY = -100;
  let visible = false;
  let rafId = null;

  const tick = () => {
    rafId = null;
    curX += (targetX - curX) * 0.22;
    curY += (targetY - curY) * 0.22;

    const halfW = cursorEl.offsetWidth * 0.5;
    const halfH = cursorEl.offsetHeight * 0.5;
    cursorEl.style.transform = `translate3d(${(curX - halfW).toFixed(1)}px, ${(curY - halfH).toFixed(1)}px, 0)`;

    if (Math.hypot(targetX - curX, targetY - curY) > 0.35) {
      rafId = requestAnimationFrame(tick);
    }
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        visible = true;
        curX = targetX;
        curY = targetY;
        cursorEl.classList.add('is-visible');
      }

      const card = e.target?.closest?.('.artwork-piece');
      cursorEl.classList.toggle('is-card-hover', Boolean(card));

      if (rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    },
    { passive: true }
  );

  document.addEventListener('pointerleave', () => {
    visible = false;
    cursorEl.classList.remove('is-visible', 'is-card-hover');
  });
}
