import { createArtworkCard } from './artworkCard.js';

/**
 * Unified editorial card for Motion Graphics, SaaS Animations & Video Editing.
 * Shares exact horizontal gallery dimensions, hover tilt, and frame geometry with
 * Posters, Sculptures, Portraits, and 3D Renders while showing concise descriptions underneath.
 */
export function createVideoCard(item, indexLabel, onSelect, options = {}) {
  return createArtworkCard(item, indexLabel, onSelect, {
    ...options,
    showDescription: true
  });
}
