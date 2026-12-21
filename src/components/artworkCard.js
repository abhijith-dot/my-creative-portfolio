/**
 * Reusable image-led editorial card for Posters, Clay Sculptures, Portraits, 3D Renders, and Video Reels.
 * Preserves original aspect ratio via object-fit: contain without cropping and adds
 * subtle interactive 3D pointer tilt on hover without unwanted numbering prefixes.
 */
export function createArtworkCard(item, _unusedLabel, onSelect, options = {}) {
  const { extraClass = '', isDuplicate = false, showDescription = false } = options;

  const isVideo = item.kind === 'video';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `artwork-piece ${extraClass}`.trim();
  btn.setAttribute('aria-label', `${isVideo ? 'Play' : 'Inspect'} ${item.title}`);

  if (isDuplicate) {
    btn.tabIndex = -1;
    btn.setAttribute('aria-hidden', 'true');
  }

  const frame = document.createElement('div');
  frame.className = 'artwork-frame';

  const img = document.createElement('img');
  img.src = item.thumbnail || item.image;
  img.alt = `${item.title} — ${item.category}`;
  img.loading = options.eager ? 'eager' : 'lazy';
  // Always decode asynchronously so large portfolio images never block scroll/animation frames
  img.decoding = 'async';
  if (isDuplicate && 'fetchPriority' in img) {
    img.fetchPriority = 'low';
  }
  frame.appendChild(img);

  if (isVideo) {
    const playBadge = document.createElement('span');
    playBadge.className = 'video-badge-pill';
    playBadge.innerHTML = item.duration
      ? `<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg><span>${item.duration}</span>`
      : `<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>`;
    frame.appendChild(playBadge);
  }

  const meta = document.createElement('div');
  meta.className = 'artwork-meta';

  const titleWrap = document.createElement('div');
  titleWrap.className = 'artwork-title-wrap';

  const arrowEl = document.createElement('span');
  arrowEl.className = 'artwork-arrow';
  arrowEl.setAttribute('aria-hidden', 'true');
  arrowEl.textContent = '→';

  const titleEl = document.createElement('h4');
  titleEl.className = 'artwork-title';
  titleEl.textContent = item.title;

  titleWrap.append(arrowEl, titleEl);

  meta.append(titleWrap);
  btn.append(frame, meta);

  if (showDescription && item.description) {
    const descEl = document.createElement('p');
    descEl.className = 'artwork-desc';
    descEl.textContent = item.description;
    btn.appendChild(descEl);
  }

  const toolsEl = document.createElement('p');
  toolsEl.className = 'artwork-tools';
  toolsEl.textContent = isVideo ? `Tools: ${item.tools}` : item.tools;

  btn.appendChild(toolsEl);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!reducedMotion && finePointer) {
    btn.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const rect = frame.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      frame.style.transform = `perspective(900px) rotateX(${(-ny * 6).toFixed(2)}deg) rotateY(${(nx * 6).toFixed(2)}deg)`;
    });
    btn.addEventListener('pointerleave', () => {
      frame.style.transform = '';
    });
  }

  btn.addEventListener('click', () => onSelect(item, btn));
  return btn;
}
