/**
 * @fileoverview AI opponent class for Tic-Tac-Toe supporting Casual, Tactical,
 * and Unbeatable (depth-weighted minimax) strategies.
 */

import { CENTER_INDEX } from './constants.js';
import { TicTacToeEngine } from './TicTacToeEngine.js';

const CASUAL_SMART_CHANCE = 0.45;

/**
 * Pure AI move selector injected with a `TicTacToeEngine` instance.
 */
export class TicTacToeBot {
  /** @type {TicTacToeEngine} */
  #engine;

  /** @type {() => number} */
  #rng;

  /**
   * @param {TicTacToeEngine} [engine=new TicTacToeEngine()]
   * @param {() => number} [rng=Math.random]
   */
  constructor(engine = new TicTacToeEngine(), rng = Math.random) {
    if (!(engine instanceof TicTacToeEngine)) {
      throw new TypeError('TicTacToeBot requires a TicTacToeEngine instance.');
    }
    this.#engine = engine;
    this.#rng = typeof rng === 'function' ? rng : Math.random;
  }

  /**
   * Searches for an immediate 1-move win for `mark`.
   * @param {import('./constants.js').CellValue[]} board
   * @param {number[]} empty
   * @param {import('./constants.js').PlayerMark} mark
   * @returns {number | null}
   */
  #findWinningMove(board, empty, mark) {
    for (const idx of empty) {
      board[idx] = mark;
      const result = this.#engine.checkResult(board);
      board[idx] = null;
      if (result?.winner === mark) return idx;
    }
    return null;
  }

  /**
   * Depth-weighted minimax evaluator favoring faster wins and slower losses.
   * @param {import('./constants.js').CellValue[]} board
   * @param {number} depth
   * @param {boolean} isMaximizing
   * @param {import('./constants.js').PlayerMark} botMark
   * @param {import('./constants.js').PlayerMark} humanMark
   * @returns {number}
   */
  #minimax(board, depth, isMaximizing, botMark, humanMark) {
    const result = this.#engine.checkResult(board);
    if (result) {
      if (result.winner === botMark) return 10 - depth;
      if (result.winner === humanMark) return depth - 10;
      return 0;
    }

    let bestScore = isMaximizing ? -Infinity : Infinity;
    const activeMark = isMaximizing ? botMark : humanMark;

    for (let i = 0; i < board.length; i += 1) {
      if (board[i] !== null) continue;
      board[i] = activeMark;
      const score = this.#minimax(board, depth + 1, !isMaximizing, botMark, humanMark);
      board[i] = null;
      bestScore = isMaximizing ? Math.max(bestScore, score) : Math.min(bestScore, score);
    }

    return bestScore;
  }

  /**
   * Selects the next cell index for `botMark` without mutating `board`.
   * @param {readonly import('./constants.js').CellValue[]} board
   * @param {import('./constants.js').BotDifficulty} difficulty
   * @param {import('./constants.js').PlayerMark} [botMark='O']
   * @returns {number | null}
   */
  chooseMove(board, difficulty, botMark = 'O') {
    const empty = this.#engine.getEmptyIndices(board);
    if (empty.length === 0) return null;
    if (!this.#engine.isPlayerMark(botMark)) return empty[0];

    const humanMark = this.#engine.getOpponent(botMark);
    const working = board.slice();

    if (difficulty === 'unbeatable') {
      if (empty.length === this.#engine.gridSize) return CENTER_INDEX;

      let bestScore = -Infinity;
      let bestIdx = empty[0];
      for (const idx of empty) {
        working[idx] = botMark;
        const score = this.#minimax(working, 0, false, botMark, humanMark);
        working[idx] = null;
        if (score > bestScore) {
          bestScore = score;
          bestIdx = idx;
        }
      }
      return bestIdx;
    }

    const shouldPlaySmart = difficulty === 'tactical' || this.#rng() < CASUAL_SMART_CHANCE;
    if (shouldPlaySmart) {
      const winIdx = this.#findWinningMove(working, empty, botMark);
      if (winIdx !== null) return winIdx;

      const blockIdx = this.#findWinningMove(working, empty, humanMark);
      if (blockIdx !== null) return blockIdx;
    }

    if (difficulty === 'tactical' && working[CENTER_INDEX] === null) {
      return CENTER_INDEX;
    }

    const pick = Math.floor(this.#rng() * empty.length);
    return empty[Math.max(0, Math.min(empty.length - 1, pick))];
  }
}
