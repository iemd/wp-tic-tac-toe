/**
 * @fileoverview Multi-game, multi-page application entry point.
 * Registers all available games inside `GameRegistry` and boots the game
 * matching `<body data-game="...">` via `AppController`.
 *
 * Adding a new game in the future:
 * 1. Create a folder under `src/js/games/<game-id>/` extending `BaseGame`.
 * 2. Create its HTML page (e.g. `connect4.html`) with `<body data-game="connect4">`
 *    and `<script type="module" src="./src/js/main.js"></script>`.
 * 3. Register it in `createDefaultRegistry()` below.
 */

import { GameRegistry } from './core/GameRegistry.js';
import { GAME_ID as TIC_TAC_TOE_ID } from './games/tic-tac-toe/constants.js';
import { TicTacToeGame } from './games/tic-tac-toe/TicTacToeGame.js';

/**
 * Builds the default multi-game registry.
 * @returns {GameRegistry}
 */
export function createDefaultRegistry() {
  const registry = new GameRegistry();

  registry.register({
    id: TIC_TAC_TOE_ID,
    title: 'Tic Tac Toe',
    pageUrl: './index.html',
    description: 'Classic 3×3 strategy with 2-Player, Bot AI, and multi-tab play.',
    factory: (context) => new TicTacToeGame(context),
  });

  // Example future registration:
  // registry.register({
  //   id: 'connect-four',
  //   title: 'Connect Four',
  //   pageUrl: './connect-four.html',
  //   description: 'Four-in-a-row tactical drop game.',
  //   factory: (context) => new ConnectFourGame(context),
  // });

  return registry;
}

/**
 * Application bootstrapper that selects, mounts, and disposes the active game
 * for the current HTML page.
 */
export class AppController {
  /** @type {GameRegistry} */
  #registry;

  /** @type {Document} */
  #root;

  /** @type {import('./core/BaseGame.js').BaseGame | null} */
  #activeGame = null;

  /** @type {() => void} */
  #unloadHandler;

  /**
   * @param {Object} [options={}]
   * @param {GameRegistry} [options.registry=createDefaultRegistry()]
   * @param {Document} [options.root=document]
   */
  constructor({ registry = createDefaultRegistry(), root = document } = {}) {
    if (!(registry instanceof GameRegistry)) {
      throw new TypeError('AppController requires a GameRegistry instance.');
    }
    this.#registry = registry;
    this.#root = root;
    this.#unloadHandler = () => this.shutdown();
  }

  /**
   * Resolves the game ID from `<body data-game="...">`, falling back to Tic-Tac-Toe.
   * @returns {string}
   */
  #resolveGameId() {
    const raw = this.#root.body?.getAttribute('data-game')?.trim();
    if (raw && this.#registry.has(raw)) return raw;
    return TIC_TAC_TOE_ID;
  }

  /**
   * Instantiates and mounts the active game for this page.
   * @returns {import('./core/BaseGame.js').BaseGame}
   */
  start() {
    if (this.#activeGame) return this.#activeGame;

    const gameId = this.#resolveGameId();
    this.#activeGame = this.#registry.create(gameId, { root: this.#root });
    this.#activeGame.mount();

    window.addEventListener('beforeunload', this.#unloadHandler, { once: true });
    return this.#activeGame;
  }

  /**
   * Returns the currently mounted game instance, if any.
   * @returns {import('./core/BaseGame.js').BaseGame | null}
   */
  getActiveGame() {
    return this.#activeGame;
  }

  /**
   * Disposes the active game and detaches unload handlers.
   */
  shutdown() {
    window.removeEventListener('beforeunload', this.#unloadHandler);
    if (this.#activeGame) {
      this.#activeGame.dispose();
      this.#activeGame = null;
    }
  }
}

const app = new AppController();

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => app.start(), { once: true });
} else {
  app.start();
}
