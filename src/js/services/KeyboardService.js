/**
 * @fileoverview Reusable global keyboard shortcut & grid-navigation service class.
 * Configurable grid dimensions allow reuse across future board games (e.g. 4×4, 7×6).
 */

/**
 * @typedef {Object} KeyboardServiceOptions
 * @property {() => HTMLElement[]} [getCells] - Returns grid focus targets in row-major order.
 * @property {number} [rows=3] - Number of rows for wrap-around arrow navigation.
 * @property {number} [cols=3] - Number of columns for wrap-around arrow navigation.
 * @property {(index: number) => void} [onNumberKey] - Called when keys `1`–`9` are pressed.
 * @property {() => void} [onNewRound] - Called when `R`/`r` is pressed.
 * @property {() => void} [onEscape] - Called when `Escape` is pressed.
 */

/**
 * Manages global keyboard listeners safely, ignoring editable fields and modifiers.
 */
export class KeyboardService {
  /** @type {() => HTMLElement[]} */
  #getCells;

  /** @type {number} */
  #rows;

  /** @type {number} */
  #cols;

  /** @type {((index: number) => void) | null} */
  #onNumberKey;

  /** @type {(() => void) | null} */
  #onNewRound;

  /** @type {(() => void) | null} */
  #onEscape;

  /** @type {boolean} */
  #attached = false;

  /** @type {(event: KeyboardEvent) => void} */
  #boundHandler;

  /**
   * @param {KeyboardServiceOptions} [options={}]
   */
  constructor(options = {}) {
    this.#getCells = typeof options.getCells === 'function' ? options.getCells : () => [];
    this.#rows = Number.isInteger(options.rows) && options.rows > 0 ? options.rows : 3;
    this.#cols = Number.isInteger(options.cols) && options.cols > 0 ? options.cols : 3;
    this.#onNumberKey = typeof options.onNumberKey === 'function' ? options.onNumberKey : null;
    this.#onNewRound = typeof options.onNewRound === 'function' ? options.onNewRound : null;
    this.#onEscape = typeof options.onEscape === 'function' ? options.onEscape : null;
    this.#boundHandler = (event) => this.#handleKeyDown(event);
  }

  /**
   * Checks whether focus is inside an editable form element.
   * @param {Element | null} target
   * @returns {boolean}
   */
  static #isTypingContext(target) {
    if (!target || !(target instanceof HTMLElement)) return false;
    const tag = target.tagName;
    return (
      tag === 'INPUT' ||
      tag === 'TEXTAREA' ||
      tag === 'SELECT' ||
      target.isContentEditable
    );
  }

  /**
   * Handles global `keydown` events with guard clauses.
   * @param {KeyboardEvent} event
   */
  #handleKeyDown(event) {
    if (event.key === 'Escape') {
      this.#onEscape?.();
      return;
    }

    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (KeyboardService.#isTypingContext(document.activeElement)) return;

    if (event.key >= '1' && event.key <= '9' && this.#onNumberKey) {
      this.#onNumberKey(Number(event.key) - 1);
      return;
    }

    if ((event.key === 'r' || event.key === 'R') && this.#onNewRound) {
      this.#onNewRound();
      return;
    }

    const cells = this.#getCells();
    if (!Array.isArray(cells) || cells.length !== this.#rows * this.#cols) return;

    const currentIdx = cells.indexOf(/** @type {HTMLElement} */ (document.activeElement));
    if (currentIdx === -1) return;

    const row = Math.floor(currentIdx / this.#cols);
    const col = currentIdx % this.#cols;
    let nextRow = row;
    let nextCol = col;

    switch (event.key) {
      case 'ArrowUp':
        nextRow = (row + this.#rows - 1) % this.#rows;
        break;
      case 'ArrowDown':
        nextRow = (row + 1) % this.#rows;
        break;
      case 'ArrowLeft':
        nextCol = (col + this.#cols - 1) % this.#cols;
        break;
      case 'ArrowRight':
        nextCol = (col + 1) % this.#cols;
        break;
      default:
        return;
    }

    event.preventDefault();
    cells[nextRow * this.#cols + nextCol]?.focus();
  }

  /**
   * Attaches the global listener (idempotent).
   */
  attach() {
    if (this.#attached) return;
    document.addEventListener('keydown', this.#boundHandler);
    this.#attached = true;
  }

  /**
   * Detaches the global listener (idempotent).
   */
  detach() {
    if (!this.#attached) return;
    document.removeEventListener('keydown', this.#boundHandler);
    this.#attached = false;
  }
}
