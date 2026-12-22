/**
 * Unified accessible modal viewer for Artwork, 3D Renders, and Motion Videos.
 * Supports inline HTML5 video playback (never autoplaying with sound), Play/Pause controls,
 * seamless < / > navigation within the opened item's gallery collection, Escape/backdrop/Close
 * dismissal, scroll position preservation, and direct Behance links.
 */
export function initModalViewer() {
  const backdrop = document.getElementById('work-modal');
  const closeBtn = document.getElementById('modal-close-btn');
  const navGroup = document.getElementById('modal-nav');
  const prevBtn = document.getElementById('modal-prev-btn');
  const nextBtn = document.getElementById('modal-next-btn');
  const counterEl = document.getElementById('modal-counter');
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
  let lastCloseTs = 0;
  let activeCollection = null;
  let activeIndex = -1;
  let focusRaf = null;
  let focusTimer = null;
  let lastInputWasKeyboard = false;
  let openedViaKeyboard = false;

  document.addEventListener('pointerdown', () => {
    lastInputWasKeyboard = false;
  }, { capture: true, passive: true });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ') {
      lastInputWasKeyboard = true;
    }
  }, { capture: true, passive: true });

  const clearPendingFocus = () => {
    if (focusRaf !== null) {
      cancelAnimationFrame(focusRaf);
      focusRaf = null;
    }
    if (focusTimer !== null) {
      window.clearTimeout(focusTimer);
      focusTimer = null;
    }
  };

  const focusCloseIfStillOutside = () => {
    if (!closeBtn || !backdrop.classList.contains('is-open')) return;
    if (backdrop.contains(document.activeElement)) return;
    closeBtn.focus({ preventScroll: true, focusVisible: openedViaKeyboard });
  };

  const stopActiveVideo = () => {
    if (activeVideo) {
      activeVideo.pause();
      activeVideo.removeAttribute('src');
      activeVideo.load();
      activeVideo = null;
    }
  };

  const syncNavUI = () => {
    const hasCollection = Array.isArray(activeCollection) && activeCollection.length > 1 && activeIndex >= 0;
    if (navGroup) navGroup.hidden = !hasCollection;
    if (counterEl && hasCollection) {
      counterEl.textContent = `${activeIndex + 1} / ${activeCollection.length}`;
    }
  };

  const renderItem = (item) => {
    stopActiveVideo();

    if (categoryEl) categoryEl.textContent = item.category || 'Portfolio Work';
    if (titleEl) titleEl.textContent = item.title;
    if (descEl) descEl.textContent = item.description;
    if (toolsEl) toolsEl.textContent = item.tools || '—';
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

    syncNavUI();
  };

  const close = (fromKeyboard = false) => {
    if (!backdrop.classList.contains('is-open')) return;
    clearPendingFocus();
    const shouldRestoreFocusVisible = openedViaKeyboard || fromKeyboard === true;
    lastCloseTs = performance.now();
    stopActiveVideo();
    backdrop.classList.remove('is-open');
    backdrop.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('modal-open');
    document.body.classList.remove('modal-open');
    stageEl.innerHTML = '';
    activeCollection = null;
    activeIndex = -1;
    openedViaKeyboard = false;
    syncNavUI();

    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      if (shouldRestoreFocusVisible) {
        lastTriggerEl.focus({ preventScroll: true });
      } else {
        // Keep accessible focus position without triggering :focus-visible pause on mouse/touch close
        // (and blur safely if a mobile/older engine ignores focusVisible: false)
        lastTriggerEl.focus({ preventScroll: true, focusVisible: false });
        try {
          if (lastTriggerEl.matches(':focus-visible')) lastTriggerEl.blur();
        } catch {}
      }
    }
    lastTriggerEl = null;
  };

  const open = (item, triggerEl = null, collection = null, index = -1) => {
    const alreadyOpen = backdrop.classList.contains('is-open');
    if (!alreadyOpen && performance.now() - lastCloseTs < 200) return;
    clearPendingFocus();
    if (!alreadyOpen) {
      lastTriggerEl = triggerEl;
      openedViaKeyboard = lastInputWasKeyboard;
    }
    activeCollection = Array.isArray(collection) && collection.length > 0 ? collection : null;
    activeIndex = activeCollection ? (index >= 0 ? index : activeCollection.findIndex((it) => it.id === item.id)) : -1;

    renderItem(item);

    backdrop.classList.add('is-open');
    backdrop.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('modal-open');
    document.body.classList.add('modal-open');

    if (closeBtn && !alreadyOpen) {
      // Move focus out of any background marquee immediately once visibility commits,
      // without ever stealing focus if the user already clicked < / > or closed the modal.
      focusCloseIfStillOutside();
      focusRaf = requestAnimationFrame(() => {
        focusRaf = null;
        focusCloseIfStillOutside();
      });
      focusTimer = window.setTimeout(() => {
        focusTimer = null;
        focusCloseIfStillOutside();
      }, 60);
    }
  };

  const stepCollection = (dir) => {
    if (!Array.isArray(activeCollection) || activeCollection.length < 2 || activeIndex < 0) return;
    const len = activeCollection.length;
    activeIndex = (activeIndex + dir + len) % len;
    renderItem(activeCollection[activeIndex]);
  };

  if (prevBtn) prevBtn.addEventListener('click', () => stepCollection(-1));
  if (nextBtn) nextBtn.addEventListener('click', () => stepCollection(1));
  if (closeBtn) closeBtn.addEventListener('click', (e) => close(e.detail === 0 && lastInputWasKeyboard));

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close(false);
  });

  window.addEventListener('keydown', (e) => {
    if (!backdrop.classList.contains('is-open')) return;
    if (e.key === 'Escape') {
      close(true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepCollection(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepCollection(1);
    }
  });

  return { open, close };
}
