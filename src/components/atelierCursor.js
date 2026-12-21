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
  let isHoveringCard = false;
  let rafId = null;
  let lastTs = 0;

  // Match CSS dimensions (14px default / 28px card hover) and use delta-time for 60–144 Hz parity
  const tick = (now) => {
    rafId = null;
    const dt = lastTs > 0 ? Math.min(Math.max((now - lastTs) / 1000, 0.001), 0.05) : 1 / 60;
    lastTs = now;
    const ease = 1 - Math.pow(1 - 0.22, dt * 60);
    curX += (targetX - curX) * ease;
    curY += (targetY - curY) * ease;

    const half = isHoveringCard ? 14 : 7;
    cursorEl.style.transform = `translate3d(${(curX - half).toFixed(1)}px, ${(curY - half).toFixed(1)}px, 0)`;

    if (Math.hypot(targetX - curX, targetY - curY) > 0.35) {
      rafId = requestAnimationFrame(tick);
    } else {
      lastTs = 0;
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

      const card = Boolean(e.target?.closest?.('.artwork-piece'));
      if (card !== isHoveringCard) {
        isHoveringCard = card;
        cursorEl.classList.toggle('is-card-hover', card);
      }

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
