/**
 * @fileoverview Abstract base class for all DOM view components.
 * Tracks attached event listeners so `destroy()` cleanly removes them with
 * zero boilerplate in subclasses.
 */

/**
 * Abstract UI component providing `listen()`, `bind()`, `render()`, and `destroy()`.
 * @abstract
 */
export class BaseComponent {
  /** @type {Array<() => void>} */
  #cleanups = [];

  /** @type {boolean} */
  #bound = false;

  /** @type {boolean} */
  #destroyed = false;

  constructor() {
    if (new.target === BaseComponent) {
      throw new TypeError('BaseComponent is abstract and cannot be instantiated directly.');
    }
  }

  /** @returns {boolean} */
  get isBound() {
    return this.#bound && !this.#destroyed;
  }

  /** @returns {boolean} */
  get isDestroyed() {
    return this.#destroyed;
  }

  /**
   * Registers a DOM listener and tracks its teardown callback automatically.
   * Safe no-op if `target` is null/undefined.
   * @protected
   * @param {EventTarget | null | undefined} target
   * @param {string} type
   * @param {EventListenerOrEventListenerObject} handler
   * @param {AddEventListenerOptions | boolean} [options]
   */
  listen(target, type, handler, options) {
    if (!target || typeof target.addEventListener !== 'function') return;
    target.addEventListener(type, handler, options);
    this.#cleanups.push(() => {
      target.removeEventListener(type, handler, options);
    });
  }

  /**
   * Registers an arbitrary cleanup callback (e.g. clearing a timeout) on `destroy()`.
   * @protected
   * @param {() => void} fn
   */
  onDestroy(fn) {
    if (typeof fn === 'function') {
      this.#cleanups.push(fn);
    }
  }

  /**
   * Attaches component event listeners (idempotent wrapper around `onBind()`).
   * @returns {this}
   */
  bind() {
    if (this.#destroyed || this.#bound) return this;
    this.onBind();
    this.#bound = true;
    return this;
  }

  /**
   * Subclasses override this hook to wire listeners via `this.listen(...)`.
   * @protected
   * @abstract
   */
  onBind() {
    throw new Error(`Subclass "${this.constructor.name}" must implement onBind().`);
  }

  /**
   * Renders DOM updates derived from immutable store state.
   * @abstract
   * @param {Readonly<Record<string, any>>} state
   * @param {Readonly<Record<string, any>> | null} [prevState]
   */
  render(state, prevState = null) {
    void state;
    void prevState;
    throw new Error(`Subclass "${this.constructor.name}" must implement render().`);
  }

  /**
   * Removes all tracked event listeners and runs custom cleanup callbacks.
   */
  destroy() {
    if (this.#destroyed) return;
    this.#destroyed = true;
    this.#bound = false;
    while (this.#cleanups.length > 0) {
      const cleanup = this.#cleanups.pop();
      try {
        cleanup?.();
      } catch {
        // Ignore teardown errors during unload.
      }
    }
  }
}
