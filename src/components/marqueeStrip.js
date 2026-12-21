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
 * Renders a seamless, gap-free infinite horizontal filmstrip.
 * Duplicates items once for continuous -50% loop, pauses on fine-pointer hover/focus
 * and when scrolled offscreen for smooth mobile performance and battery efficiency.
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

  const observer = getMarqueeObserver();
  if (observer) {
    container.classList.add('is-offscreen');
    observer.observe(container);
  }
}
