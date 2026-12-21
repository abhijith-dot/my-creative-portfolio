/**
 * Unified accessible modal viewer for Artwork, 3D Renders, and Motion Videos.
 * Supports inline HTML5 video playback (never autoplaying with sound), Play/Pause controls,
 * Escape/backdrop/Close dismissal, scroll position preservation, and direct Behance links.
 */
export function initModalViewer() {
  const backdrop = document.getElementById('work-modal');
  const closeBtn = document.getElementById('modal-close-btn');
  const categoryEl = document.getElementById('modal-category');
  const titleEl = document.getElementById('modal-title');
  const descEl = document.getElementById('modal-description');
  const toolsEl = document.getElementById('modal-tools');
  const stageEl = document.getElementById('modal-stage');
  const behanceLinkEl = document.getElementById('modal-behance-link');

  if (!backdrop || !stageEl) {
    return { open: () => {}, close: () => {} };
  }

  let activeVideo = null;
  let lastTriggerEl = null;
  let lastActionTs = 0;

  const stopActiveVideo = () => {
    if (activeVideo) {
      activeVideo.pause();
      activeVideo.removeAttribute('src');
      activeVideo.load();
      activeVideo = null;
    }
  };

  const close = () => {
    if (!backdrop.classList.contains('is-open')) return;
    lastActionTs = performance.now();
    stopActiveVideo();
    backdrop.classList.remove('is-open');
    backdrop.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('modal-open');
    document.body.classList.remove('modal-open');
    stageEl.innerHTML = '';

    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus({ preventScroll: true });
    }
    lastTriggerEl = null;
  };

  const open = (item, triggerEl = null) => {
    const now = performance.now();
    if (now - lastActionTs < 220) return;
    lastActionTs = now;
    stopActiveVideo();
    lastTriggerEl = triggerEl;

    if (categoryEl) categoryEl.textContent = item.category || 'Portfolio Work';
    if (titleEl) titleEl.textContent = item.title;
    if (descEl) descEl.textContent = item.description;
    if (toolsEl) toolsEl.textContent = item.tools || 'Not specified on Behance';
    if (behanceLinkEl) behanceLinkEl.href = item.behanceUrl;

    stageEl.innerHTML = '';

    if (item.kind === 'video') {
      const video = document.createElement('video');
      video.className = 'modal-video-player';
      video.src = item.videoSrc;
      video.poster = item.thumbnail;
      video.controls = true;
      video.playsInline = true;
      video.preload = 'metadata';
      video.autoplay = false;

      const controlsBar = document.createElement('div');
      controlsBar.className = 'modal-video-controls';

      const playPauseBtn = document.createElement('button');
      playPauseBtn.type = 'button';
      playPauseBtn.id = 'modal-video-toggle';
      playPauseBtn.className = 'modal-play-btn';
      playPauseBtn.textContent = 'Play Video';

      const statusSpan = document.createElement('span');
      statusSpan.className = 'modal-video-status';
      statusSpan.textContent = `Duration: ${item.duration} · Ready (sound off until played)`;

      const syncPlayButton = () => {
        if (video.paused) {
          playPauseBtn.classList.remove('is-playing');
          playPauseBtn.textContent = 'Play Video';
          statusSpan.textContent = `Duration: ${item.duration} · Paused`;
        } else {
          playPauseBtn.classList.add('is-playing');
          playPauseBtn.textContent = 'Pause Video';
          statusSpan.textContent = `Duration: ${item.duration} · Playing`;
        }
      };

      playPauseBtn.addEventListener('click', () => {
        if (video.paused) {
          video.play().catch(() => {
            statusSpan.textContent = 'Playback unavailable in this environment — open on Behance to view.';
          });
        } else {
          video.pause();
        }
      });

      video.addEventListener('play', syncPlayButton);
      video.addEventListener('pause', syncPlayButton);
      video.addEventListener('ended', syncPlayButton);
      video.addEventListener('error', () => {
        stageEl.innerHTML = '';
        const fallbackImg = document.createElement('img');
        fallbackImg.className = 'modal-image-preview';
        fallbackImg.src = item.thumbnail;
        fallbackImg.alt = `${item.title} cover thumbnail`;
        const msg = document.createElement('p');
        msg.className = 'modal-video-status';
        msg.textContent = 'Direct video stream unavailable here. Use "Open on Behance" to watch the original video.';
        stageEl.append(fallbackImg, msg);
      });

      controlsBar.append(playPauseBtn, statusSpan);
      stageEl.append(video, controlsBar);
      activeVideo = video;
    } else {
      const img = document.createElement('img');
      img.className = 'modal-image-preview';
      img.src = item.image;
      img.alt = `${item.title} — ${item.category}`;
      stageEl.appendChild(img);
    }

    backdrop.classList.add('is-open');
    backdrop.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('modal-open');
    document.body.classList.add('modal-open');

    if (closeBtn) {
      window.setTimeout(() => closeBtn.focus({ preventScroll: true }), 30);
    }
  };

  if (closeBtn) closeBtn.addEventListener('click', close);

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && backdrop.classList.contains('is-open')) {
      close();
    }
  });

  return { open, close };
}
