/**
 * @fileoverview Multi-game registry enabling Slate Grid to host multiple games
 * across separate HTML pages (e.g. `index.html`, `connect4.html`, `chess.html`)
 * while sharing core services and UI components.
 */

/**
 * @typedef {Object} GameDefinition
 * @property {string} id - Unique identifier (matches `<body data-game="...">`).
 * @property {string} title - Display name for navigation/hub pages.
 * @property {string} pageUrl - Relative path to the game's HTML entry page.
 * @property {string} [description] - Optional summary for future game-selector hubs.
 * @property {(context?: Record<string, any>) => import('./BaseGame.js').BaseGame} factory - Instantiates the game controller.
 */

/**
 * Registry storing game descriptors and factory callbacks.
 */
export class GameRegistry {
  /** @type {Map<string, GameDefinition>} */
  #games = new Map();

  /**
   * Registers a game definition. Rejects duplicates and malformed entries.
   * @param {GameDefinition} definition
   * @returns {this} Enables fluent chaining.
   */
  register(definition) {
    if (!definition || typeof definition !== 'object') {
      throw new TypeError('GameRegistry.register requires a definition object.');
    }

    const { id, title, pageUrl, factory } = definition;
    if (typeof id !== 'string' || !id.trim()) {
      throw new TypeError('Game definition requires a non-empty string "id".');
    }
    if (typeof title !== 'string' || !title.trim()) {
      throw new TypeError(`Game "${id}" requires a non-empty string "title".`);
    }
    if (typeof pageUrl !== 'string' || !pageUrl.trim()) {
      throw new TypeError(`Game "${id}" requires a non-empty string "pageUrl".`);
    }
    if (typeof factory !== 'function') {
      throw new TypeError(`Game "${id}" requires a factory function.`);
    }

    const normalizedId = id.trim();
    if (this.#games.has(normalizedId)) {
      throw new Error(`Game "${normalizedId}" is already registered.`);
    }

    this.#games.set(normalizedId, Object.freeze({ ...definition, id: normalizedId }));
    return this;
  }

  /**
   * Checks whether a game ID is registered.
   * @param {string} id
   * @returns {boolean}
   */
  has(id) {
    return typeof id === 'string' && this.#games.has(id.trim());
  }

  /**
   * Retrieves metadata for a registered game.
   * @param {string} id
   * @returns {GameDefinition | null}
   */
  get(id) {
    if (typeof id !== 'string') return null;
    return this.#games.get(id.trim()) ?? null;
  }

  /**
   * Lists all registered game definitions (useful for hub/launcher pages).
   * @returns {GameDefinition[]}
   */
  list() {
    return Array.from(this.#games.values());
  }

  /**
   * Instantiates a registered game by ID using its factory callback.
   * @param {string} id - Registered game ID.
   * @param {Record<string, any>} [context={}] - Shared services/root passed to factory.
   * @returns {import('./BaseGame.js').BaseGame}
   */
  create(id, context = {}) {
    const def = this.get(id);
    if (!def) {
      throw new Error(`Game "${String(id)}" is not registered in GameRegistry.`);
    }
    return def.factory(context);
  }
}
