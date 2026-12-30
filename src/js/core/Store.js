/**
 * @fileoverview Generic observable state Store class implementing unidirectional
 * data flow with frozen snapshots, shallow-equality bailout, and subscriber isolation.
 */

/**
 * @template T
 * @callback StoreListener
 * @param {Readonly<T>} nextState - Newly committed state snapshot.
 * @param {Readonly<T>} prevState - Prior state snapshot.
 */

/**
 * @template {Record<string, any>} T
 */
export class Store {
  /** @type {Readonly<T>} */
  #state;

  /** @type {Set<StoreListener<T>>} */
  #listeners = new Set();

  /**
   * @param {T} initialState - Initial plain state object.
   */
  constructor(initialState) {
    if (!initialState || typeof initialState !== 'object' || Array.isArray(initialState)) {
      throw new TypeError('Store requires a plain initial state object.');
    }
    this.#state = Object.freeze({ ...initialState });
  }

  /**
   * Returns the current frozen state snapshot.
   * @returns {Readonly<T>}
   */
  getState() {
    return this.#state;
  }

  /**
   * Applies a shallow patch (or updater callback) and notifies subscribers
   * only when at least one top-level property changed by `Object.is`.
   * @param {Partial<T> | ((current: Readonly<T>) => Partial<T> | null)} patchOrUpdater
   * @returns {boolean} True if state changed and listeners were notified.
   */
  setState(patchOrUpdater) {
    const patch =
      typeof patchOrUpdater === 'function'
        ? patchOrUpdater(this.#state)
        : patchOrUpdater;

    if (!patch || typeof patch !== 'object' || Array.isArray(patch)) return false;

    const keys = Object.keys(patch);
    if (keys.length === 0) return false;

    const hasChange = keys.some((key) => !Object.is(this.#state[key], patch[key]));
    if (!hasChange) return false;

    const prevState = this.#state;
    this.#state = Object.freeze({ ...this.#state, ...patch });

    for (const listener of Array.from(this.#listeners)) {
      try {
        listener(this.#state, prevState);
      } catch (err) {
        console.error('[Store] Subscriber error:', err);
      }
    }
    return true;
  }

  /**
   * Registers a state change listener.
   * @param {StoreListener<T>} listener - Callback invoked on state updates.
   * @returns {() => void} Unsubscribe callback.
   */
  subscribe(listener) {
    if (typeof listener !== 'function') {
      throw new TypeError('Store.subscribe expects a function.');
    }
    this.#listeners.add(listener);
    return () => {
      this.#listeners.delete(listener);
    };
  }

  /**
   * Removes all registered listeners during teardown.
   */
  clearListeners() {
    this.#listeners.clear();
  }
}
