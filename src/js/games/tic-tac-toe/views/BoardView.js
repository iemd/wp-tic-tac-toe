/**
 * @fileoverview Tic-Tac-Toe BoardView component class.
 * Manages diffed SVG mark rendering, win strike-through overlay, scoreboard pills,
 * mode switcher, status pill, rematch prompt, and icon-only action buttons.
 */

import { BaseComponent } from '../../../components/BaseComponent.js';
import { DomHelper } from '../../../components/DomHelper.js';
import { GRID_DIM, GRID_SIZE } from '../constants.js';
import { TicTacToeEngine } from '../TicTacToeEngine.js';

/**
 * View component owning the Unified Game Card DOM elements.
 */
export class BoardView extends BaseComponent {
  /** @type {TicTacToeEngine} */
  #engine;

  /** @type {HTMLButtonElement[]} */
  #cells;

  /** @type {HTMLElement} */
  #scoreCardX;

  /** @type {HTMLElement} */
  #scoreCardO;

  /** @type {HTMLElement} */
  #scoreX;

  /** @type {HTMLElement} */
  #scoreO;

  /** @type {HTMLElement} */
  #scoreDraw;

  /** @type {HTMLButtonElement} */
  #modePvpBtn;

  /** @type {HTMLButtonElement} */
  #modeBotBtn;

  /** @type {HTMLButtonElement} */
  #modeOnlineBtn;

  /** @type {HTMLElement} */
  #statusDot;

  /** @type {HTMLElement} */
  #statusText;

  /** @type {SVGSVGElement} */
  #winOverlay;

  /** @type {SVGLineElement} */
  #winLine;

  /** @type {HTMLElement} */
  #rematchPrompt;

  /** @type {HTMLElement} */
  #rematchHeadline;

  /** @type {HTMLElement} */
  #rematchSubtext;

  /** @type {HTMLButtonElement} */
  #rematchBtn;

  /** @type {HTMLButtonElement} */
  #newRoundBtn;

  /** @type {HTMLButtonElement} */
  #resetScoresBtn;

  /** @type {Object} */
  #actions;

  /**
   * @param {Object} options
   * @param {Document} [options.root=document]
   * @param {TicTacToeEngine} options.engine
   * @param {Object} options.actions
   * @param {(index: number) => void} options.actions.onCellClick
   * @param {(mode: import('../constants.js').GameMode) => void} options.actions.onModeChange
   * @param {() => void} options.actions.onNewRound
   * @param {() => void} options.actions.onResetScores
   */
  constructor({ root = document, engine, actions }) {
    super();
    this.#engine = engine;
    this.#actions = actions;

    const cells = /** @type {HTMLButtonElement[]} */ (DomHelper.queryAll('.board-cell', root));
    if (cells.length !== GRID_SIZE) {
      throw new Error(`[BoardView] Expected ${GRID_SIZE} .board-cell elements, found ${cells.length}.`);
    }
    this.#cells = cells;

    this.#scoreCardX = DomHelper.requireById('score-card-x', root);
    this.#scoreCardO = DomHelper.requireById('score-card-o', root);
    this.#scoreX = DomHelper.requireById('score-x', root);
    this.#scoreO = DomHelper.requireById('score-o', root);
    this.#scoreDraw = DomHelper.requireById('score-draw', root);

    this.#modePvpBtn = /** @type {HTMLButtonElement} */ (DomHelper.requireById('mode-pvp', root));
    this.#modeBotBtn = /** @type {HTMLButtonElement} */ (DomHelper.requireById('mode-bot', root));
    this.#modeOnlineBtn = /** @type {HTMLButtonElement} */ (DomHelper.requireById('mode-online', root));

    this.#statusDot = DomHelper.requireById('status-dot', root);
    this.#statusText = DomHelper.requireById('status-text', root);
    this.#winOverlay = /** @type {SVGSVGElement} */ (/** @type {unknown} */ (DomHelper.requireById('win-overlay', root)));
    this.#winLine = /** @type {SVGLineElement} */ (/** @type {unknown} */ (DomHelper.requireById('win-line', root)));

    this.#rematchPrompt = DomHelper.requireById('rematch-prompt', root);
    this.#rematchHeadline = DomHelper.requireById('rematch-headline', root);
    this.#rematchSubtext = DomHelper.requireById('rematch-subtext', root);
    this.#rematchBtn = /** @type {HTMLButtonElement} */ (DomHelper.requireById('rematch-btn', root));
    this.#newRoundBtn = /** @type {HTMLButtonElement} */ (DomHelper.requireById('new-round-btn', root));
    this.#resetScoresBtn = /** @type {HTMLButtonElement} */ (DomHelper.requireById('reset-scores-btn', root));
  }

  /**
   * Returns the 9 board cell buttons for keyboard navigation.
   * @returns {HTMLButtonElement[]}
   */
  getCells() {
    return this.#cells;
  }

  /**
   * Formats an accessible label for a board cell.
   * @param {number} index
   * @param {import('../constants.js').CellValue} value
   * @returns {string}
   */
  static #formatCellLabel(index, value) {
    const row = Math.floor(index / GRID_DIM) + 1;
    const col = (index % GRID_DIM) + 1;
    const markText = value === 'X' || value === 'O' ? value : 'empty';
    return `Row ${row}, Column ${col}, ${markText}`;
  }

  /**
   * Constructs an animated inline SVG mark element (`X` or `O`).
   * @param {import('../constants.js').PlayerMark} player
   * @returns {SVGElement}
   */
  static #createMarkSvg(player) {
    const svg = DomHelper.createSvgElement('svg', {
      viewBox: '0 0 100 100',
      'aria-hidden': 'true',
      class: `board-mark ${player === 'X' ? 'board-mark--x' : 'board-mark--o'}`,
    });

    if (player === 'X') {
      svg.append(
        DomHelper.createSvgElement('line', {
          x1: 24,
          y1: 24,
          x2: 76,
          y2: 76,
          stroke: 'currentColor',
          'stroke-width': 11,
          'stroke-linecap': 'round',
          class: 'mark-x-line-1',
        }),
        DomHelper.createSvgElement('line', {
          x1: 76,
          y1: 24,
          x2: 24,
          y2: 76,
          stroke: 'currentColor',
          'stroke-width': 11,
          'stroke-linecap': 'round',
          class: 'mark-x-line-2',
        })
      );
      return svg;
    }

    svg.append(
      DomHelper.createSvgElement('circle', {
        cx: 50,
        cy: 50,
        r: 28,
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': 11,
        'stroke-linecap': 'round',
        class: 'mark-o-circle',
      })
    );
    return svg;
  }

  /**
   * Computes status pill copy and dot state.
   * @param {Readonly<Record<string, any>>} state
   * @returns {{ text: string, dot: 'x' | 'o' | 'draw' }}
   */
  #resolveStatus(state) {
    const { status, winner, currentPlayer, mode, playerNames, online } = state;

    if (status === 'draw') {
      return { text: 'Draw Game', dot: 'draw' };
    }
    if (status === 'won' && (winner === 'X' || winner === 'O')) {
      const winnerLabel = this.#engine.getPlayerDisplayName(winner, mode, playerNames);
      return { text: `${winnerLabel} Wins`, dot: winner === 'X' ? 'x' : 'o' };
    }

    const dot = currentPlayer === 'X' ? 'x' : 'o';

    if (mode === 'online') {
      if (!online.connected) return { text: 'Waiting for Friend', dot };
      if (currentPlayer === online.role) return { text: `Your Turn (${online.role})`, dot };
      return {
        text: `${this.#engine.getPlayerDisplayName(currentPlayer, mode, playerNames)}'s Turn`,
        dot,
      };
    }

    if (mode === 'bot' && currentPlayer === 'O') {
      return { text: 'Bot (O) Thinking...', dot };
    }

    return {
      text: `${this.#engine.getPlayerDisplayName(currentPlayer, mode, playerNames)}'s Turn`,
      dot,
    };
  }

  /** @override */
  onBind() {
    for (const cell of this.#cells) {
      this.listen(cell, 'click', () => {
        const idx = Number(cell.getAttribute('data-index'));
        if (Number.isInteger(idx)) this.#actions.onCellClick(idx);
      });
    }

    this.listen(this.#modePvpBtn, 'click', () => this.#actions.onModeChange('pvp'));
    this.listen(this.#modeBotBtn, 'click', () => this.#actions.onModeChange('bot'));
    this.listen(this.#modeOnlineBtn, 'click', () => this.#actions.onModeChange('online'));
    this.listen(this.#newRoundBtn, 'click', () => this.#actions.onNewRound());
    this.listen(this.#rematchBtn, 'click', () => this.#actions.onNewRound());
    this.listen(this.#resetScoresBtn, 'click', () => this.#actions.onResetScores());
  }

  /**
   * Renders diffed board state, active score borders, status pill, win line, and rematch banner.
   * @override
   * @param {Readonly<Record<string, any>>} state
   * @param {Readonly<Record<string, any>> | null} [prevState=null]
   */
  render(state, prevState = null) {
    const nameX = this.#engine.getPlayerDisplayName('X', state.mode, state.playerNames);
    const nameO = this.#engine.getPlayerDisplayName('O', state.mode, state.playerNames);

    this.#scoreX.textContent = String(state.scores.X);
    this.#scoreO.textContent = String(state.scores.O);
    this.#scoreDraw.textContent = String(state.scores.draw);

    this.#scoreCardX.setAttribute('aria-label', `${nameX} score`);
    this.#scoreCardX.setAttribute('title', nameX);
    this.#scoreCardO.setAttribute('aria-label', `${nameO} score`);
    this.#scoreCardO.setAttribute('title', nameO);

    const xActive = state.status === 'playing' ? state.currentPlayer === 'X' : state.winner === 'X';
    const oActive = state.status === 'playing' ? state.currentPlayer === 'O' : state.winner === 'O';
    this.#scoreCardX.dataset.active = String(xActive);
    this.#scoreCardO.dataset.active = String(oActive);

    this.#modePvpBtn.setAttribute('aria-pressed', String(state.mode === 'pvp'));
    this.#modeBotBtn.setAttribute('aria-pressed', String(state.mode === 'bot'));
    this.#modeOnlineBtn.setAttribute('aria-pressed', String(state.mode === 'online'));

    const statusInfo = this.#resolveStatus(state);
    this.#statusText.textContent = statusInfo.text;
    this.#statusDot.dataset.state = statusInfo.dot;

    const winCells = state.winningCombo?.cells ?? [];
    for (let i = 0; i < this.#cells.length; i += 1) {
      const cell = this.#cells[i];
      const value = state.board[i];
      const prevValue = prevState ? prevState.board[i] : undefined;

      if (value !== prevValue) {
        cell.replaceChildren();
        if (value === 'X' || value === 'O') {
          cell.append(BoardView.#createMarkSvg(value));
        }
        cell.setAttribute('aria-label', BoardView.#formatCellLabel(i, value));
      }

      const isWinCell = winCells.includes(i);
      cell.classList.toggle('board-cell--win', isWinCell);
      cell.classList.toggle('cell-win-pop', isWinCell);
    }

    const combo = state.winningCombo;
    const prevCombo = prevState?.winningCombo ?? null;
    if (combo && (state.winner === 'X' || state.winner === 'O')) {
      if (combo !== prevCombo) {
        const [x1, y1, x2, y2] = combo.coords;
        this.#winOverlay.dataset.winner = state.winner === 'X' ? 'x' : 'o';
        this.#winLine.setAttribute('x1', String(x1));
        this.#winLine.setAttribute('y1', String(y1));
        this.#winLine.setAttribute('x2', String(x2));
        this.#winLine.setAttribute('y2', String(y2));
        this.#winLine.classList.remove('win-strike-line');
        void this.#winLine.getBoundingClientRect();
        this.#winLine.classList.add('win-strike-line');
      }
      this.#winOverlay.hidden = false;
    } else {
      this.#winOverlay.hidden = true;
    }

    const finished = state.status === 'won' || state.status === 'draw';
    this.#rematchPrompt.hidden = !finished;
    if (state.status === 'won' && (state.winner === 'X' || state.winner === 'O')) {
      const winnerLabel = this.#engine.getPlayerDisplayName(state.winner, state.mode, state.playerNames);
      this.#rematchHeadline.textContent = `${winnerLabel} Wins!`;
      this.#rematchSubtext.textContent =
        state.mode === 'online'
          ? 'Challenge your friend to another round?'
          : 'Ready for another round?';
    } else if (state.status === 'draw') {
      this.#rematchHeadline.textContent = 'Draw Game';
      this.#rematchSubtext.textContent = 'Evenly matched—play again?';
    }
  }
}
