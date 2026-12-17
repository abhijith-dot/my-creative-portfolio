/**
 * Renders a seamless, gap-free infinite horizontal filmstrip.
 * Duplicates items once for continuous -50% loop, pauses on hover/focus,
 * supports mobile touch scrolling and explicit Pause/Resume toggle.
 */
export function renderMarqueeStrip({
  container,
  items,
  createCard,
  durationSeconds = 42,
  reverse = false,
  toggleBtn = null
}) {
  if (!container) return;

  container.classList.add('marquee-shell');
  if (reverse) container.classList.add('is-reverse');
  container.style.setProperty('--marquee-duration', `${durationSeconds}s`);

  const track = document.createElement('div');
  track.className = 'marquee-track';

  items.forEach((item, idx) => {
    const label = String(idx + 1).padStart(2, '0');
    track.appendChild(createCard(item, label, { isDuplicate: false }));
  });

  items.forEach((item, idx) => {
    const label = String(idx + 1).padStart(2, '0');
    track.appendChild(createCard(item, label, { isDuplicate: true }));
  });

  container.innerHTML = '';
  container.appendChild(track);

  if (toggleBtn) {
    let userPaused = false;
    toggleBtn.addEventListener('click', () => {
      userPaused = !userPaused;
      container.classList.toggle('is-paused', userPaused);
      toggleBtn.textContent = userPaused ? 'Resume Motion' : 'Pause Motion';
      toggleBtn.setAttribute('aria-pressed', String(userPaused));
    });
  }
}
