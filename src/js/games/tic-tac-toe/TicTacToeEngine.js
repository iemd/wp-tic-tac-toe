/**
 * @fileoverview Pure Tic-Tac-Toe rules engine class with zero DOM or IO side effects.
 */

import {
  DEFAULT_PLAYER_NAMES,
  GRID_SIZE,
  MAX_NAME_LENGTH,
  WIN_COMBOS,
} from './constants.js';

/**
 * @typedef {Object} MatchResult
 * @property {'X' | 'O' | 'draw'} winner
 * @property {import('./constants.js').WinCombo | null} combo
 */

/**
 * Encapsulates board validation, immutable moves, win/draw evaluation,
 * starter alternation, and safe player-name normalization.
 */
export class TicTacToeEngine {
  /** @type {number} */
  #gridSize;

  /** @type {readonly import('./constants.js').WinCombo[]} */
  #winCombos;

  /**
   * @param {Object} [options={}]
   * @param {number} [options.gridSize=GRID_SIZE]
   * @param {readonly import('./constants.js').WinCombo[]} [options.winCombos=WIN_COMBOS]
   */
  constructor(options = {}) {
    this.#gridSize = Number.isInteger(options.gridSize) && options.gridSize > 0
      ? options.gridSize
      : GRID_SIZE;
    this.#winCombos = Array.isArray(options.winCombos) ? options.winCombos : WIN_COMBOS;
  }

  /** @returns {number} */
  get gridSize() {
    return this.#gridSize;
  }

  /**
   * Creates an empty board snapshot filled with `null`.
   * @returns {import('./constants.js').CellValue[]}
   */
  createEmptyBoard() {
    return Array(this.#gridSize).fill(null);
  }

  /**
   * Returns true if `value` is `'X'` or `'O'`.
   * @param {unknown} value
   * @returns {value is import('./constants.js').PlayerMark}
   */
  isPlayerMark(value) {
    return value === 'X' || value === 'O';
  }

  /**
   * Returns the opposing player mark.
   * @param {import('./constants.js').PlayerMark} player
   * @returns {import('./constants.js').PlayerMark}
   */
  getOpponent(player) {
    if (!this.isPlayerMark(player)) {
      throw new TypeError(`Expected 'X' or 'O', received: ${String(player)}`);
    }
    return player === 'X' ? 'O' : 'X';
  }

  /**
   * Validates whether `index` is an integer within board bounds.
   * @param {unknown} index
   * @returns {index is number}
   */
  isValidIndex(index) {
    return Number.isInteger(index) && index >= 0 && index < this.#gridSize;
  }

  /**
   * Checks whether `index` is legally playable on `board`.
   * @param {readonly import('./constants.js').CellValue[]} board
   * @param {number} index
   * @returns {boolean}
   */
  isValidMove(board, index) {
    if (!Array.isArray(board) || board.length !== this.#gridSize) return false;
    if (!this.isValidIndex(index)) return false;
    return board[index] === null;
  }

  /**
   * Places `player` at `index` on a cloned board snapshot without mutating input.
   * @param {readonly import('./constants.js').CellValue[]} board
   * @param {number} index
   * @param {import('./constants.js').PlayerMark} player
   * @returns {import('./constants.js').CellValue[]}
   */
  applyMove(board, index, player) {
    if (!this.isPlayerMark(player)) {
      throw new TypeError(`Invalid player mark: ${String(player)}`);
    }
    if (!this.isValidMove(board, index)) {
      throw new RangeError(`Illegal move at index ${String(index)}`);
    }
    const next = board.slice();
    next[index] = player;
    return next;
  }

  /**
   * Returns all available cell indices.
   * @param {readonly import('./constants.js').CellValue[]} board
   * @returns {number[]}
   */
  getEmptyIndices(board) {
    if (!Array.isArray(board) || board.length !== this.#gridSize) return [];
    const empty = [];
    for (let i = 0; i < this.#gridSize; i += 1) {
      if (board[i] === null) empty.push(i);
    }
    return empty;
  }

  /**
   * Evaluates whether a win or draw has occurred.
   * @param {readonly import('./constants.js').CellValue[]} board
   * @returns {MatchResult | null}
   */
  checkResult(board) {
    if (!Array.isArray(board) || board.length !== this.#gridSize) return null;

    for (const combo of this.#winCombos) {
      const [a, b, c] = combo.cells;
      const mark = board[a];
      if (this.isPlayerMark(mark) && mark === board[b] && mark === board[c]) {
        return { winner: mark, combo };
      }
    }

    if (board.every((cell) => cell !== null)) {
      return { winner: 'draw', combo: null };
    }

    return null;
  }

  /**
   * Computes which mark opens the next round based on the active opening rule.
   * @param {import('./constants.js').OpeningRule} openingRule
   * @param {import('./constants.js').PlayerMark} previousStarter
   * @param {boolean} [isInitial=false]
   * @returns {import('./constants.js').PlayerMark}
   */
  getNextRoundStarter(openingRule, previousStarter, isInitial = false) {
    if (openingRule === 'O') return 'O';
    if (openingRule === 'alt') {
      if (isInitial) return 'X';
      return this.isPlayerMark(previousStarter) ? this.getOpponent(previousStarter) : 'X';
    }
    return 'X';
  }

  /**
   * Trims, clamps, and falls back untrusted player name strings.
   * @param {unknown} raw
   * @param {import('./constants.js').PlayerMark} player
   * @returns {string}
   */
  sanitizePlayerName(raw, player) {
    const fallback = this.isPlayerMark(player) ? DEFAULT_PLAYER_NAMES[player] : 'Player';
    if (typeof raw !== 'string') return fallback;
    const trimmed = raw.trim().slice(0, MAX_NAME_LENGTH);
    return trimmed.length > 0 ? trimmed : fallback;
  }

  /**
   * Resolves the display label for a player in the given game mode.
   * @param {import('./constants.js').PlayerMark} player
   * @param {import('./constants.js').GameMode} mode
   * @param {Readonly<import('./constants.js').PlayerNames>} playerNames
   * @returns {string}
   */
  getPlayerDisplayName(player, mode, playerNames) {
    if (!this.isPlayerMark(player)) return 'Player';
    if (player === 'O' && mode === 'bot') return 'Bot (O)';
    return this.sanitizePlayerName(playerNames?.[player], player);
  }
}
