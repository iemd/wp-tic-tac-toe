/**
 * @fileoverview Abstract base class defining the lifecycle contract for every game
 * mounted inside Slate Grid's multi-game, multi-page architecture.
 */

/**
 * Abstract game controller. Subclasses (e.g. `TicTacToeGame`, future `ConnectFourGame`)
 * must implement `mount()`, `startNewRound()`, `reset()`, and `dispose()`.
 *
 * @abstract
 */
export class BaseGame {
  /** @type {string} */
  #id;

  /** @type {boolean} */
  #mounted = false;

  /** @type {boolean} */
  #disposed = false;

  /**
   * @param {string} id - Unique game identifier matching `GameRegistry` and `<body data-game>`.
   */
  constructor(id) {
    if (new.target === BaseGame) {
      throw new TypeError('BaseGame is abstract and cannot be instantiated directly.');
    }
    if (typeof id !== 'string' || !id.trim()) {
      throw new TypeError('BaseGame requires a non-empty string id.');
    }
    this.#id = id.trim();
  }

  /**
   * Unique registered identifier for this game instance.
   * @returns {string}
   */
  get id() {
    return this.#id;
  }

  /**
   * Whether `mount()` has completed without subsequent `dispose()`.
   * @returns {boolean}
   */
  get isMounted() {
    return this.#mounted && !this.#disposed;
  }

  /**
   * Whether `dispose()` has already been called.
   * @returns {boolean}
   */
  get isDisposed() {
    return this.#disposed;
  }

  /**
   * Marks the game as mounted after subclasses attach DOM/service bindings.
   * @protected
   */
  markMounted() {
    if (this.#disposed) {
      throw new Error(`Cannot mount disposed game "${this.#id}".`);
    }
    this.#mounted = true;
  }

  /**
   * Marks the game as disposed so repeat cleanup calls become safe no-ops.
   * @protected
   */
  markDisposed() {
    this.#mounted = false;
    this.#disposed = true;
  }

  /**
   * Binds DOM components, starts services, and renders initial UI.
   * @abstract
   * @returns {void}
   */
  mount() {
    throw new Error(`Subclass "${this.constructor.name}" must implement mount().`);
  }

  /**
   * Starts a fresh round while preserving session scores.
   * @abstract
   * @returns {void}
   */
  startNewRound() {
    throw new Error(`Subclass "${this.constructor.name}" must implement startNewRound().`);
  }

  /**
   * Resets scores and board state for a clean session.
   * @abstract
   * @returns {void}
   */
  reset() {
    throw new Error(`Subclass "${this.constructor.name}" must implement reset().`);
  }

  /**
   * Returns a read-only snapshot of the game's current state.
   * @abstract
   * @returns {Readonly<Record<string, any>>}
   */
  getState() {
    throw new Error(`Subclass "${this.constructor.name}" must implement getState().`);
  }

  /**
   * Releases all event listeners, timers, channels, and media resources.
   * @abstract
   * @returns {void}
   */
  dispose() {
    throw new Error(`Subclass "${this.constructor.name}" must implement dispose().`);
  }
}
