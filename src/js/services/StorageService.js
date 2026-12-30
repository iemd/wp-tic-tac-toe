/**
 * @fileoverview Generic, fault-tolerant `localStorage` persistence service class.
 * Scoped by key so multiple games can persist independent settings alongside
 * shared platform preferences without colliding.
 */

/**
 * @template {Record<string, any>} T
 */
export class StorageService {
  /** @type {string} */
  #key;

  /** @type {(raw: unknown) => T} */
  #normalizer;

  /**
   * @param {string} key - `localStorage` key.
   * @param {(raw: unknown) => T} [normalizer] - Optional sanitizer returning validated defaults.
   */
  constructor(key, normalizer = (raw) => /** @type {T} */ (raw && typeof raw === 'object' ? raw : {})) {
    if (typeof key !== 'string' || !key.trim()) {
      throw new TypeError('StorageService requires a non-empty string key.');
    }
    if (typeof normalizer !== 'function') {
      throw new TypeError('StorageService normalizer must be a function.');
    }
    this.#key = key.trim();
    this.#normalizer = normalizer;
  }

  /**
   * Probes whether `localStorage` is available and writable in the current context.
   * @returns {Storage | null}
   */
  #getStorage() {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return null;
      const probeKey = `${this.#key}__probe`;
      window.localStorage.setItem(probeKey, '1');
      window.localStorage.removeItem(probeKey);
      return window.localStorage;
    } catch {
      return null;
    }
  }

  /**
   * Returns the configured storage key.
   * @returns {string}
   */
  get key() {
    return this.#key;
  }

  /**
   * Reads and normalizes stored settings, returning defaults when unavailable or corrupt.
   * @returns {T}
   */
  load() {
    const storage = this.#getStorage();
    if (!storage) return this.#normalizer(null);

    try {
      const raw = storage.getItem(this.#key);
      if (!raw) return this.#normalizer(null);
      return this.#normalizer(JSON.parse(raw));
    } catch {
      return this.#normalizer(null);
    }
  }

  /**
   * Merges and saves a partial update through the normalizer.
   * @param {Partial<T>} patch - Settings patch to persist.
   * @returns {boolean} True when persisted successfully.
   */
  save(patch) {
    if (!patch || typeof patch !== 'object' || Array.isArray(patch)) return false;
    const storage = this.#getStorage();
    if (!storage) return false;

    const merged = this.#normalizer({ ...this.load(), ...patch });
    try {
      storage.setItem(this.#key, JSON.stringify(merged));
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Removes the stored entry safely.
   * @returns {boolean} True when cleared cleanly.
   */
  clear() {
    const storage = this.#getStorage();
    if (!storage) return false;

    try {
      storage.removeItem(this.#key);
      return true;
    } catch {
      return false;
    }
  }
}
