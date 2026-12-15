/**
 * Persistence adapter for the flashcard deck and the theme preference.
 *
 * Every deck is stored inside a versioned envelope so future schema changes
 * can migrate old payloads instead of silently discarding them. All storage
 * access is wrapped in try/catch because localStorage can be unavailable
 * (private browsing) or full.
 *
 * @typedef {import('./data.js').Flashcard} Flashcard
 */

import { STARTER_FLASHCARDS, validateDeckImport } from './data.js';

export const STORAGE_KEY = 'codealpha_flashcards_store_v1';
export const THEME_KEY = 'codealpha_flashcards_theme_v1';
export const SCHEMA_VERSION = 1;

/**
 * @typedef {'light' | 'dark'} ThemePreference
 *
 * @typedef {object} StoredDeckEnvelope
 * @property {number} version
 * @property {string} updatedAt
 * @property {Flashcard[]} cards
 */

/**
 * @param {Flashcard[]} cards
 * @returns {StoredDeckEnvelope}
 */
export function buildDeckEnvelope(cards) {
  return {
    version: SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
    cards,
  };
}

/**
 * Deep-enough copy of the curated deck, so runtime mutations never touch the
 * module-level starter data.
 *
 * @returns {Flashcard[]}
 */
export function cloneStarterCards() {
  return STARTER_FLASHCARDS.map((card) => ({ ...card }));
}

/**
 * Reads and validates the persisted deck. Corrupt or outdated payloads are
 * replaced with the starter deck instead of breaking the first render.
 *
 * @returns {Flashcard[]}
 */
export function loadFlashcardsFromStorage() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const defaults = cloneStarterCards();
      saveFlashcardsToStorage(defaults);
      return defaults;
    }

    const parsed = JSON.parse(raw);
    const result = validateDeckImport(parsed);
    if (result.valid) {
      return result.cards;
    }

    const defaults = cloneStarterCards();
    saveFlashcardsToStorage(defaults);
    return defaults;
  } catch {
    return cloneStarterCards();
  }
}

/**
 * @param {Flashcard[]} cards
 * @returns {void}
 */
export function saveFlashcardsToStorage(cards) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(buildDeckEnvelope(cards)));
  } catch {
    // Quota exceeded or storage disabled: the in-memory deck stays usable.
  }
}

/**
 * @returns {Flashcard[]}
 */
export function resetFlashcardsToDefaults() {
  const defaults = cloneStarterCards();
  saveFlashcardsToStorage(defaults);
  return defaults;
}

/**
 * Downloads the current deck as a pretty-printed JSON envelope.
 *
 * @param {Flashcard[]} cards
 * @returns {void}
 */
export function exportDeckAsJson(cards) {
  const payload = buildDeckEnvelope(cards);
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);

  anchor.href = url;
  anchor.download = `codealpha-flashcards-${dateStamp}.json`;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

/**
 * @returns {ThemePreference}
 */
export function loadThemePreference() {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // Fall through to the light theme.
  }
  return 'light';
}

/**
 * @param {ThemePreference} theme
 * @returns {void}
 */
export function saveThemePreference(theme) {
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore write failures — the theme still applies for this session.
  }
}
