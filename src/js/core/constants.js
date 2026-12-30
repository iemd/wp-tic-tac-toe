/**
 * @fileoverview Shared platform-level constants reused across all Slate Grid games
 * and HTML pages (theme presets, audio defaults, storage keys).
 */

/** @typedef {'slate' | 'cobalt' | 'emerald' | 'violet'} AccentTheme */

/** Validated accent preset identifiers. */
export const VALID_ACCENT_THEMES = Object.freeze(['slate', 'cobalt', 'emerald', 'violet']);

/** UI labels for accent theme presets. */
export const ACCENT_LABELS = Object.freeze({
  slate: 'Slate',
  cobalt: 'Cobalt',
  emerald: 'Mint',
  violet: 'Violet',
});

/** Shared key prefix for per-game or global browser persistence. */
export const PLATFORM_STORAGE_PREFIX = 'slate_grid';

/** Shared platform UI preferences. */
export const DEFAULT_PLATFORM_PREFERENCES = Object.freeze({
  isMuted: false,
  isDark: false,
  animEnabled: true,
  accentTheme: /** @type {AccentTheme} */ ('slate'),
});

/** Duration (ms) to display temporary clipboard copy confirmation text. */
export const COPY_FEEDBACK_MS = 1600;
