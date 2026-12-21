import {
  PROFILE_DATA,
  POSTER_WORKS,
  SCULPTURE_WORKS,
  PORTRAIT_WORKS,
  THREE_D_RENDERS,
  MOTION_VIDEOS
} from './data/portfolioData.js';
import { initFaceLoader } from './components/faceLoader.js';
import { initNavigation } from './components/navigation.js';
import { initLusionStage } from './webgl/lusionStage.js';
import { initScrollChoreography } from './motion/scrollChoreography.js';
import { createArtworkCard } from './components/artworkCard.js';
import { createVideoCard } from './components/videoCard.js';
import { renderMarqueeStrip } from './components/marqueeStrip.js';
import { initModalViewer } from './components/modalViewer.js';
import { renderProfileSections } from './components/profileSection.js';
import { initAtelierCursor } from './components/atelierCursor.js';

function initMagneticControls() {
  if (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    !window.matchMedia('(hover: hover) and (pointer: fine)').matches
  ) {
    return;
  }
  const targets = document.querySelectorAll('.pill-btn, .menu-toggle-btn');

  targets.forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.16;
      el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
    });
  });
}

function bootstrapPortfolio() {
  initNavigation();

  const webglCanvas = document.getElementById('webgl-stage');
  const lusionStage = initLusionStage(webglCanvas);

  const modal = initModalViewer();

  const heroSummaryEl = document.getElementById('hero-summary-text');
  if (heroSummaryEl) heroSummaryEl.textContent = PROFILE_DATA.heroSummary;

  renderProfileSections(PROFILE_DATA);

  // Section C1: Dedicated Posters Gallery (6 works)
  renderMarqueeStrip({
    container: document.getElementById('posters-marquee'),
    items: POSTER_WORKS,
    durationSeconds: 36,
    prevBtn: document.getElementById('posters-prev-btn'),
    nextBtn: document.getElementById('posters-next-btn'),
    createCard: (item, label, opts) =>
      createArtworkCard(item, label, (sel, btn) => modal.open(sel, btn, opts.collection, opts.index), { ...opts, eager: true })
  });

  // Section C2: Separate Sculptures Gallery (5 works — identical presentation & modal style)
  renderMarqueeStrip({
    container: document.getElementById('sculptures-marquee'),
    items: SCULPTURE_WORKS,
    durationSeconds: 34,
    reverse: true,
    prevBtn: document.getElementById('sculptures-prev-btn'),
    nextBtn: document.getElementById('sculptures-next-btn'),
    createCard: (item, label, opts) =>
      createArtworkCard(item, label, (sel, btn) => modal.open(sel, btn, opts.collection, opts.index), { ...opts, eager: true })
  });

  // Section C3: Traditional Portraits & Sketches (4 works)
  renderMarqueeStrip({
    container: document.getElementById('portraits-marquee'),
    items: PORTRAIT_WORKS,
    durationSeconds: 32,
    prevBtn: document.getElementById('portraits-prev-btn'),
    nextBtn: document.getElementById('portraits-next-btn'),
    createCard: (item, label, opts) =>
      createArtworkCard(item, label, (sel, btn) => modal.open(sel, btn, opts.collection, opts.index), { ...opts, eager: true })
  });

  // Section D1: 3D Modelling, Fluid Simulation & Maya Renders (6 works — identical horizontal gallery)
  renderMarqueeStrip({
    container: document.getElementById('renders-marquee'),
    items: THREE_D_RENDERS,
    durationSeconds: 36,
    reverse: true,
    prevBtn: document.getElementById('renders-prev-btn'),
    nextBtn: document.getElementById('renders-next-btn'),
    createCard: (item, label, opts) =>
      createArtworkCard(item, label, (sel, btn) => modal.open(sel, btn, opts.collection, opts.index), { ...opts, eager: true })
  });

  // Section D2: Motion Graphics, SaaS Animations & Creative Edits (8 works — identical horizontal gallery)
  renderMarqueeStrip({
    container: document.getElementById('videos-marquee'),
    items: MOTION_VIDEOS,
    durationSeconds: 46,
    prevBtn: document.getElementById('videos-prev-btn'),
    nextBtn: document.getElementById('videos-next-btn'),
    createCard: (item, label, opts) =>
      createVideoCard(item, label, (sel, btn) => modal.open(sel, btn, opts.collection, opts.index), { ...opts, eager: true })
  });

  initScrollChoreography(lusionStage);
  initMagneticControls();
  initAtelierCursor();

  initFaceLoader({
    onComplete: () => {
      window.dispatchEvent(new Event('scroll'));
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
      if (lusionStage && typeof lusionStage.refreshBounds === 'function') {
        lusionStage.refreshBounds();
      }
    }
  });
}

document.addEventListener('DOMContentLoaded', bootstrapPortfolio);
