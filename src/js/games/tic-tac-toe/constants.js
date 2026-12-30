/**
 * @fileoverview Constants and typedefs specific to the Tic-Tac-Toe game module.
 */

import { DEFAULT_PLATFORM_PREFERENCES, PLATFORM_STORAGE_PREFIX } from '../../core/constants.js';

/** @typedef {'X' | 'O'} PlayerMark */
/** @typedef {PlayerMark | null} CellValue */
/** @typedef {'pvp' | 'bot' | 'online'} GameMode */
/** @typedef {'casual' | 'tactical' | 'unbeatable'} BotDifficulty */
/** @typedef {'X' | 'O' | 'alt'} OpeningRule */
/** @typedef {'playing' | 'won' | 'draw'} MatchStatus */

/**
 * @typedef {Object} WinCombo
 * @property {readonly [number, number, number]} cells - Indices of the three winning cells.
 * @property {readonly [number, number, number, number]} coords - SVG overlay coordinates `[x1, y1, x2, y2]`.
 */

/**
 * @typedef {Object} PlayerNames
 * @property {string} X
 * @property {string} O
 */

/** Game ID matching `<body data-game="tic-tac-toe">` and `GameRegistry`. */
export const GAME_ID = 'tic-tac-toe';

export const GRID_DIM = 3;
export const GRID_SIZE = 9;
export const CENTER_INDEX = 4;
export const MAX_NAME_LENGTH = 16;
export const BOT_MOVE_DELAY_MS = 380;

/** Preserves existing preference key for backwards compatibility. */
export const STORAGE_KEY = `${PLATFORM_STORAGE_PREFIX}_settings_v1`;

export const ROOM_CODE_PREFIX = 'SG-';
export const DEFAULT_ONLINE_MESSAGE =
  'Create a room and share the code or link with another tab.';

/**
 * Winning line triplets paired with SVG strike-through overlay coordinates (`300×300`).
 * @type {readonly WinCombo[]}
 */
export const WIN_COMBOS = Object.freeze([
  Object.freeze({ cells: Object.freeze([0, 1, 2]), coords: Object.freeze([24, 48, 276, 48]) }),
  Object.freeze({ cells: Object.freeze([3, 4, 5]), coords: Object.freeze([24, 150, 276, 150]) }),
  Object.freeze({ cells: Object.freeze([6, 7, 8]), coords: Object.freeze([24, 252, 276, 252]) }),
  Object.freeze({ cells: Object.freeze([0, 3, 6]), coords: Object.freeze([48, 24, 48, 276]) }),
  Object.freeze({ cells: Object.freeze([1, 4, 7]), coords: Object.freeze([150, 24, 150, 276]) }),
  Object.freeze({ cells: Object.freeze([2, 5, 8]), coords: Object.freeze([252, 24, 252, 276]) }),
  Object.freeze({ cells: Object.freeze([0, 4, 8]), coords: Object.freeze([28, 28, 272, 272]) }),
  Object.freeze({ cells: Object.freeze([2, 4, 6]), coords: Object.freeze([272, 28, 28, 272]) }),
]);

export const VALID_PERSISTED_MODES = Object.freeze(['pvp', 'bot']);
export const VALID_ALL_MODES = Object.freeze(['pvp', 'bot', 'online']);
export const VALID_DIFFICULTIES = Object.freeze(['casual', 'tactical', 'unbeatable']);
export const VALID_OPENING_RULES = Object.freeze(['X', 'alt', 'O']);

/** @type {Readonly<PlayerNames>} */
export const DEFAULT_PLAYER_NAMES = Object.freeze({
  X: 'Player X',
  O: 'Player O',
});

export const DEFAULT_SETTINGS = Object.freeze({
  mode: /** @type {'pvp' | 'bot'} */ ('pvp'),
  botDifficulty: /** @type {BotDifficulty} */ ('tactical'),
  openingRule: /** @type {OpeningRule} */ ('X'),
  ...DEFAULT_PLATFORM_PREFERENCES,
  playerNames: DEFAULT_PLAYER_NAMES,
});

export const DIFFICULTY_LABELS = Object.freeze({
  casual: 'Casual',
  tactical: 'Tactical',
  unbeatable: 'Unbeatable',
});

export const STARTER_LABELS = Object.freeze({
  X: 'Player X',
  alt: 'Alternate',
  O: 'Player O',
});

export const AUDIO_TRACKS = Object.freeze({
  X: './assets/audio/move-x.wav',
  O: './assets/audio/move-o.wav',
  win: './assets/audio/win.wav',
  draw: './assets/audio/draw.wav',
});

export const ALLOWED_ONLINE_MESSAGE_TYPES = Object.freeze([
  'hello',
  'move',
  'new_round',
  'reset_scores',
  'leave',
]);
