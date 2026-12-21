/**
 * Renders a seamless, gap-free infinite horizontal filmstrip.
 * Duplicates items once for continuous -50% loop, pauses on fine-pointer hover/focus,
 * and supports mobile touch interaction.
 */
export function renderMarqueeStrip({
  container,
  items,
  createCard,
  durationSeconds = 42,
  reverse = false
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
}
