import { safeStorage } from '../storage.js';

export const GUIDE_PREFS_KEY = 'everydaykit_guide_prefs';

export const VALID_GUIDE_CHARACTERS = Object.freeze(['nila', 'santo']);
export const VALID_GUIDE_STATES = Object.freeze([
  'idle',
  'walk',
  'turn',
  'greet',
  'point',
  'talk',
  'think',
  'celebrate',
  'rest'
]);
export const VALID_INTENSITIES = Object.freeze(['low', 'normal', 'high']);

export function normalizeGuideCharacter(id) {
  if (id === 'ava' || id === 'nila') return 'nila';
  if (id === 'alex' || id === 'santo') return 'santo';
  return null;
}

export const GUIDE_CHARACTER_PROFILES = Object.freeze({
  nila: {
    id: 'nila',
    name: 'Nila',
    role: 'AI Utility Guide',
    appearance: 'Brown hair, round glasses, white & violet hoodie, purple headphones',
    modelPath: 'assets/models/ava.glb'
  },
  santo: {
    id: 'santo',
    name: 'Santo',
    role: 'AI Utility Guide',
    appearance: 'Dark styled hair, glasses, white & violet hoodie, purple headphones',
    modelPath: 'assets/models/alex.glb'
  }
});

export function getGuidePreferences(storage = safeStorage) {
  const defaults = {
    character: 'nila',
    enabled: true,
    animationsEnabled: true,
    intensity: 'normal'
  };
  const saved = storage.getJSON(GUIDE_PREFS_KEY, null);
  if (!saved || typeof saved !== 'object') return defaults;
  const char = normalizeGuideCharacter(saved.character) || defaults.character;
  return {
    character: char,
    enabled: typeof saved.enabled === 'boolean' ? saved.enabled : defaults.enabled,
    animationsEnabled: typeof saved.animationsEnabled === 'boolean' ? saved.animationsEnabled : defaults.animationsEnabled,
    intensity: VALID_INTENSITIES.includes(saved.intensity) ? saved.intensity : defaults.intensity
  };
}

export function saveGuidePreferences(partial = {}, storage = safeStorage) {
  const current = getGuidePreferences(storage);
  const nextChar = normalizeGuideCharacter(partial.character) || current.character;
  const next = {
    character: nextChar,
    enabled: typeof partial.enabled === 'boolean' ? partial.enabled : current.enabled,
    animationsEnabled: typeof partial.animationsEnabled === 'boolean' ? partial.animationsEnabled : current.animationsEnabled,
    intensity: VALID_INTENSITIES.includes(partial.intensity) ? partial.intensity : current.intensity
  };
  storage.setJSON(GUIDE_PREFS_KEY, next);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('everydaykit:guide-prefs-changed', { detail: next }));
  }
  return next;
}

export function getIntensityMultiplier(intensity = 'normal') {
  if (intensity === 'low') return 0.6;
  if (intensity === 'high') return 1.35;
  return 1.0;
}

/**
 * Controlled Movement & Animation State Machine for Santo & Nila.
 * Ensures predictable non-blocking positions and valid state transitions.
 */
export class GuideStateMachine {
  constructor(initialPrefs = {}) {
    this.character = normalizeGuideCharacter(initialPrefs.character) || 'nila';
    this.state = 'idle';
    this.previousState = 'idle';
    this.dockAnchor = { side: 'right', x: 16, y: 16 }; // bottom-right offset in px (non-blocking corner)
    this.targetLabel = '';
    this.lastActivityAt = Date.now();
  }

  transition(nextState, { targetLabel = '' } = {}) {
    if (!VALID_GUIDE_STATES.includes(nextState)) return false;
    this.previousState = this.state;
    this.state = nextState;
    this.targetLabel = targetLabel || '';
    this.lastActivityAt = Date.now();
    return true;
  }

  setCharacter(characterId) {
    const norm = normalizeGuideCharacter(characterId);
    if (!norm) return false;
    this.character = norm;
    this.lastActivityAt = Date.now();
    return true;
  }

  computeSafeViewportPoint(targetRect, viewport = { width: 1280, height: 800 }, stageSize = { width: 120, height: 150 }) {
    const pad = 16;
    if (!targetRect) {
      return {
        left: Math.max(pad, viewport.width - stageSize.width - pad),
        top: Math.max(pad, viewport.height - stageSize.height - pad)
      };
    }
    // Position guide to the right side of target without covering interactive controls
    const spaceRight = viewport.width - targetRect.right - pad;
    const rawLeft = spaceRight >= stageSize.width + 12
      ? targetRect.right + 12
      : Math.max(pad, targetRect.left - stageSize.width - 12);
    const clampedLeft = Math.min(Math.max(pad, rawLeft), Math.max(pad, viewport.width - stageSize.width - pad));
    const rawTop = Math.min(targetRect.top + 8, viewport.height - stageSize.height - pad);
    const clampedTop = Math.max(72, rawTop); // Keep clear of 60px top navbar
    return { left: Math.round(clampedLeft), top: Math.round(clampedTop) };
  }
}
