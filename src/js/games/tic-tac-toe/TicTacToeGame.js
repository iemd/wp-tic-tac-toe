/**
 * @fileoverview Main Tic-Tac-Toe game controller extending `BaseGame`.
 * Composes pure core classes (`TicTacToeEngine`, `TicTacToeBot`, `Store`),
 * reusable services (`StorageService`, `AudioPlayer`, `OnlineService`, `KeyboardService`),
 * and UI view classes (`BoardView`, `OnlinePanelView`, `SettingsView`, `NavView`).
 */

import { BaseGame } from '../../core/BaseGame.js';
import { Store } from '../../core/Store.js';
import { VALID_ACCENT_THEMES } from '../../core/constants.js';
import { StorageService } from '../../services/StorageService.js';
import { AudioPlayer } from '../../services/AudioPlayer.js';
import { OnlineService } from '../../services/OnlineService.js';
import { KeyboardService } from '../../services/KeyboardService.js';
import { SettingsView } from '../../components/SettingsView.js';
import { NavView } from '../../components/NavView.js';
import {
  ALLOWED_ONLINE_MESSAGE_TYPES,
  AUDIO_TRACKS,
  BOT_MOVE_DELAY_MS,
  DEFAULT_ONLINE_MESSAGE,
  DEFAULT_PLAYER_NAMES,
  DEFAULT_SETTINGS,
  DIFFICULTY_LABELS,
  GAME_ID,
  GRID_DIM,
  ROOM_CODE_PREFIX,
  STARTER_LABELS,
  STORAGE_KEY,
  VALID_ALL_MODES,
  VALID_DIFFICULTIES,
  VALID_OPENING_RULES,
  VALID_PERSISTED_MODES,
} from './constants.js';
import { TicTacToeEngine } from './TicTacToeEngine.js';
import { TicTacToeBot } from './TicTacToeBot.js';
import { BoardView } from './views/BoardView.js';
import { OnlinePanelView } from './views/OnlinePanelView.js';

/**
 * Full-featured Tic-Tac-Toe game controller implementing the `BaseGame` contract.
 */
export class TicTacToeGame extends BaseGame {
  /** @type {Document} */
  #root;

  /** @type {TicTacToeEngine} */
  #engine;

  /** @type {TicTacToeBot} */
  #bot;

  /** @type {StorageService<any>} */
  #storage;

  /** @type {Store<any>} */
  #store;

  /** @type {AudioPlayer} */
  #audio;

  /** @type {OnlineService} */
  #online;

  /** @type {KeyboardService} */
  #keyboard;

  /** @type {BoardView} */
  #boardView;

  /** @type {OnlinePanelView} */
  #onlineView;

  /** @type {SettingsView} */
  #settingsView;

  /** @type {NavView} */
  #navView;

  /** @type {ReturnType<typeof setTimeout> | null} */
  #botTimer = null;

  /** @type {(() => void) | null} */
  #unsubscribe = null;

  /**
   * @param {Object} [options={}]
   * @param {Document} [options.root=document]
   */
  constructor(options = {}) {
    super(GAME_ID);
    this.#root = options.root ?? document;

    this.#engine = new TicTacToeEngine();
    this.#bot = new TicTacToeBot(this.#engine);
    this.#storage = new StorageService(STORAGE_KEY, (raw) => this.#normalizeSettings(raw));

    const persisted = this.#storage.load();
    const initialStarter = this.#engine.getNextRoundStarter(persisted.openingRule, 'X', true);

    this.#store = new Store({
      board: this.#engine.createEmptyBoard(),
      currentPlayer: initialStarter,
      roundStarter: initialStarter,
      status: 'playing',
      winner: null,
      winningCombo: null,
      scores: { X: 0, O: 0, draw: 0 },

      mode: persisted.mode,
      botDifficulty: persisted.botDifficulty,
      openingRule: persisted.openingRule,
      playerNames: { ...persisted.playerNames },
      isMuted: persisted.isMuted,
      isDark: persisted.isDark,
      animEnabled: persisted.animEnabled,
      accentTheme: persisted.accentTheme,

      settingsOpen: false,
      mobileNavOpen: false,
      online: {
        connected: false,
        role: null,
        roomCode: '',
        statusMessage: DEFAULT_ONLINE_MESSAGE,
      },
    });

    this.#audio = new AudioPlayer({
      tracks: AUDIO_TRACKS,
      muted: persisted.isMuted,
      volume: 1,
    });

    this.#online = new OnlineService({
      channelPrefix: 'slategrid',
      roomPrefix: ROOM_CODE_PREFIX,
      defaultMessage: DEFAULT_ONLINE_MESSAGE,
      validateMessage: (data) => this.#isValidOnlineMessage(data),
      onStateChange: (patch) => {
        this.#store.setState((cur) => ({
          online: { ...cur.online, ...patch },
        }));
      },
      onMessage: (message) => this.#handleOnlineMessage(message),
    });

    this.#boardView = new BoardView({
      root: this.#root,
      engine: this.#engine,
      actions: {
        onCellClick: (idx) => this.playMove(idx),
        onModeChange: (mode) => this.setMode(mode),
        onNewRound: () => this.startNewRound(false),
        onResetScores: () => this.reset(false),
      },
    });

    this.#onlineView = new OnlinePanelView({
      root: this.#root,
      actions: {
        onCreateRoom: () => {
          this.#online.createRoom('X');
        },
        onJoinRoom: (code) => {
          this.#online.joinRoom(code, this.#store.getState().playerNames.O, 'O');
        },
        onLeaveRoom: () => {
          this.#online.leave(true);
        },
      },
    });

    this.#settingsView = new SettingsView({
      root: this.#root,
      difficultyLabels: DIFFICULTY_LABELS,
      starterLabels: STARTER_LABELS,
      defaultNames: DEFAULT_PLAYER_NAMES,
      callbacks: {
        onSetOpen: (open) => this.#store.setState({ settingsOpen: Boolean(open) }),
        onPlayerNameChange: (player, rawValue) => this.#handleNameChange(player, rawValue),
        onDifficultyChange: (difficulty) => this.#handleDifficultyChange(difficulty),
        onStarterChange: (rule) => this.#handleStarterChange(rule),
        onToggleSound: () => this.#handleToggleSound(),
        onToggleTheme: () => {
          this.#store.setState((cur) => ({ isDark: !cur.isDark }));
          this.#persistPreferences();
        },
        onToggleAnim: () => {
          this.#store.setState((cur) => ({ animEnabled: !cur.animEnabled }));
          this.#persistPreferences();
        },
        onAccentChange: (accent) => this.#handleAccentChange(accent),
        onResetDefaults: () => this.resetDefaults(),
      },
    });

    this.#navView = new NavView({
      root: this.#root,
      onSetMobileOpen: (open) => this.#store.setState({ mobileNavOpen: Boolean(open) }),
    });

    this.#keyboard = new KeyboardService({
      getCells: () => this.#boardView.getCells(),
      rows: GRID_DIM,
      cols: GRID_DIM,
      onNumberKey: (idx) => this.playMove(idx),
      onNewRound: () => this.startNewRound(false),
      onEscape: () => {
        const cur = this.#store.getState();
        if (cur.settingsOpen) this.#store.setState({ settingsOpen: false });
        if (cur.mobileNavOpen) this.#store.setState({ mobileNavOpen: false });
      },
    });
  }

  /**
   * Validates and normalizes persisted Tic-Tac-Toe settings.
   * @param {unknown} raw
   */
  #normalizeSettings(raw) {
    const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const rawNames =
      source.playerNames && typeof source.playerNames === 'object' ? source.playerNames : {};

    return {
      mode: VALID_PERSISTED_MODES.includes(source.mode) ? source.mode : DEFAULT_SETTINGS.mode,
      botDifficulty: VALID_DIFFICULTIES.includes(source.botDifficulty)
        ? source.botDifficulty
        : DEFAULT_SETTINGS.botDifficulty,
      openingRule: VALID_OPENING_RULES.includes(source.openingRule)
        ? source.openingRule
        : DEFAULT_SETTINGS.openingRule,
      isMuted: typeof source.isMuted === 'boolean' ? source.isMuted : DEFAULT_SETTINGS.isMuted,
      isDark: typeof source.isDark === 'boolean' ? source.isDark : DEFAULT_SETTINGS.isDark,
      animEnabled:
        typeof source.animEnabled === 'boolean' ? source.animEnabled : DEFAULT_SETTINGS.animEnabled,
      accentTheme: VALID_ACCENT_THEMES.includes(source.accentTheme)
        ? source.accentTheme
        : DEFAULT_SETTINGS.accentTheme,
      playerNames: {
        X: this.#engine.sanitizePlayerName(rawNames.X ?? DEFAULT_PLAYER_NAMES.X, 'X'),
        O: this.#engine.sanitizePlayerName(rawNames.O ?? DEFAULT_PLAYER_NAMES.O, 'O'),
      },
    };
  }

  /**
   * Validates incoming peer messages against the Tic-Tac-Toe protocol.
   * @param {unknown} data
   * @returns {boolean}
   */
  #isValidOnlineMessage(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) return false;
    if (!ALLOWED_ONLINE_MESSAGE_TYPES.includes(data.type)) return false;
    if (data.type === 'move' && !this.#engine.isValidIndex(data.idx)) return false;
    return true;
  }

  /** Persists non-ephemeral preferences via `StorageService`. */
  #persistPreferences() {
    const s = this.#store.getState();
    this.#storage.save({
      mode: s.mode === 'online' ? 'pvp' : s.mode,
      botDifficulty: s.botDifficulty,
      openingRule: s.openingRule,
      isMuted: s.isMuted,
      isDark: s.isDark,
      animEnabled: s.animEnabled,
      accentTheme: s.accentTheme,
      playerNames: s.playerNames,
    });
  }

  /** Cancels any pending bot move timer. */
  #clearBotTimer() {
    if (this.#botTimer !== null) {
      clearTimeout(this.#botTimer);
      this.#botTimer = null;
    }
  }

  /** Schedules a delayed Bot move when Bot's turn is active. */
  #maybeScheduleBotMove() {
    this.#clearBotTimer();
    const s = this.#store.getState();
    if (s.mode !== 'bot' || s.status !== 'playing' || s.currentPlayer !== 'O') return;

    this.#botTimer = setTimeout(() => {
      this.#botTimer = null;
      const latest = this.#store.getState();
      if (latest.mode !== 'bot' || latest.status !== 'playing' || latest.currentPlayer !== 'O') {
        return;
      }
      const chosen = this.#bot.chooseMove(latest.board, latest.botDifficulty, 'O');
      if (chosen !== null) {
        this.playMove(chosen, { fromBot: true });
      }
    }, BOT_MOVE_DELAY_MS);
  }

  /**
   * Handles incoming peer messages from `OnlineService`.
   * @param {Record<string, any>} data
   */
  #handleOnlineMessage(data) {
    if (data.type === 'hello') {
      const myRole = this.#online.getRole();
      if (myRole === 'X' && typeof data.name === 'string') {
        this.#store.setState((cur) => ({
          playerNames: { ...cur.playerNames, O: this.#engine.sanitizePlayerName(data.name, 'O') },
        }));
        this.reset(true);
        this.#online.send({ type: 'hello', name: this.#store.getState().playerNames.X });
      } else if (myRole === 'O' && typeof data.name === 'string') {
        this.#store.setState((cur) => ({
          playerNames: { ...cur.playerNames, X: this.#engine.sanitizePlayerName(data.name, 'X') },
        }));
        this.reset(true);
      }
    } else if (data.type === 'move' && typeof data.idx === 'number') {
      this.playMove(data.idx, { fromRemote: true });
    } else if (data.type === 'new_round') {
      this.startNewRound(true);
    } else if (data.type === 'reset_scores') {
      this.reset(true);
    } else if (data.type === 'leave' && this.#store.getState().mode === 'online') {
      this.startNewRound(true);
    }
  }

  /** @param {'X' | 'O'} player @param {string} rawValue */
  #handleNameChange(player, rawValue) {
    if (!this.#engine.isPlayerMark(player)) return;
    const sanitized = this.#engine.sanitizePlayerName(rawValue, player);
    this.#store.setState((cur) => ({
      playerNames: { ...cur.playerNames, [player]: sanitized },
    }));
    this.#persistPreferences();
  }

  /** @param {string} difficulty */
  #handleDifficultyChange(difficulty) {
    if (!VALID_DIFFICULTIES.includes(/** @type {any} */ (difficulty))) return;
    this.#store.setState({ botDifficulty: difficulty });
    this.#persistPreferences();
  }

  /** @param {string} rule */
  #handleStarterChange(rule) {
    if (!VALID_OPENING_RULES.includes(/** @type {any} */ (rule))) return;
    this.#store.setState({ openingRule: rule });
    this.#persistPreferences();
    this.startNewRound(true);
  }

  #handleToggleSound() {
    const nextMuted = !this.#store.getState().isMuted;
    this.#audio.setMuted(nextMuted);
    this.#store.setState({ isMuted: nextMuted });
    this.#persistPreferences();
  }

  /** @param {string} accent */
  #handleAccentChange(accent) {
    if (!VALID_ACCENT_THEMES.includes(/** @type {any} */ (accent))) return;
    this.#store.setState({ accentTheme: accent });
    this.#persistPreferences();
  }

  /** Renders all attached view components from the current store snapshot. */
  #renderAll(next, prev) {
    this.#boardView.render(next, prev);
    this.#onlineView.render(next);
    this.#settingsView.render(next);
    this.#navView.render(next);
  }

  /**
   * Attempts to place the current player's mark at `index`.
   * @param {number} index
   * @param {{ fromRemote?: boolean, fromBot?: boolean }} [options={}]
   */
  playMove(index, options = {}) {
    if (!this.isMounted) return;
    const s = this.#store.getState();
    if (s.status !== 'playing') return;
    if (!this.#engine.isValidMove(s.board, index)) return;

    if (s.mode === 'bot' && s.currentPlayer === 'O' && !options.fromBot) return;
    if (s.mode === 'online' && !options.fromRemote) {
      if (!s.online.connected || s.currentPlayer !== s.online.role) return;
      this.#online.send({ type: 'move', idx: index });
    }

    const mark = s.currentPlayer;
    const nextBoard = this.#engine.applyMove(s.board, index, mark);
    const result = this.#engine.checkResult(nextBoard);

    if (result) {
      if (result.winner === 'draw') {
        this.#store.setState((cur) => ({
          board: nextBoard,
          status: 'draw',
          winner: 'draw',
          winningCombo: null,
          scores: { ...cur.scores, draw: cur.scores.draw + 1 },
        }));
        void this.#audio.play('draw');
      } else {
        const winner = result.winner;
        this.#store.setState((cur) => ({
          board: nextBoard,
          status: 'won',
          winner,
          winningCombo: result.combo,
          scores: { ...cur.scores, [winner]: cur.scores[winner] + 1 },
        }));
        void this.#audio.play('win');
      }
      return;
    }

    this.#store.setState({
      board: nextBoard,
      currentPlayer: this.#engine.getOpponent(mark),
    });
    void this.#audio.play(mark);

    this.#maybeScheduleBotMove();
  }

  /**
   * Switches between `'pvp'`, `'bot'`, and `'online'` modes safely.
   * @param {import('./constants.js').GameMode} nextMode
   */
  setMode(nextMode) {
    if (!VALID_ALL_MODES.includes(nextMode)) return;
    const current = this.#store.getState();
    if (current.mode === nextMode) return;

    if (current.mode === 'online' && nextMode !== 'online') {
      this.#online.leave(true);
    }

    this.#store.setState({ mode: nextMode });
    if (nextMode !== 'online') {
      this.#persistPreferences();
    }
    this.reset(true);
  }

  /** Restores all settings, theme, audio, mode, and scores to defaults. */
  resetDefaults() {
    this.#clearBotTimer();
    if (this.#store.getState().mode === 'online') {
      this.#online.leave(true);
    }
    this.#audio.setMuted(DEFAULT_SETTINGS.isMuted);
    this.#store.setState({
      mode: DEFAULT_SETTINGS.mode,
      botDifficulty: DEFAULT_SETTINGS.botDifficulty,
      openingRule: DEFAULT_SETTINGS.openingRule,
      isMuted: DEFAULT_SETTINGS.isMuted,
      isDark: DEFAULT_SETTINGS.isDark,
      animEnabled: DEFAULT_SETTINGS.animEnabled,
      accentTheme: DEFAULT_SETTINGS.accentTheme,
      playerNames: { ...DEFAULT_PLAYER_NAMES },
      roundStarter: 'X',
    });
    this.#persistPreferences();
    this.reset(true);
  }

  /** @override */
  mount() {
    if (this.isMounted || this.isDisposed) return;

    this.#audio.preload();
    this.#unsubscribe = this.#store.subscribe((next, prev) => this.#renderAll(next, prev));
    this.#renderAll(this.#store.getState(), null);

    this.#boardView.bind();
    this.#onlineView.bind();
    this.#settingsView.bind();
    this.#navView.bind();
    this.#keyboard.attach();

    this.markMounted();

    // Support direct room invitation links (`?room=SG-XXXX`)
    try {
      const params = new URLSearchParams(window.location.search);
      const roomParam = params.get('room');
      if (roomParam) {
        this.setMode('online');
        this.#onlineView.setJoinInputValue(roomParam);
        this.#online.joinRoom(roomParam, this.#store.getState().playerNames.O, 'O');
      }
    } catch {
      // Ignore malformed query strings.
    }

    this.#maybeScheduleBotMove();
  }

  /**
   * Starts the next round while keeping scores intact.
   * @override
   * @param {boolean} [fromRemote=false]
   */
  startNewRound(fromRemote = false) {
    this.#clearBotTimer();
    const s = this.#store.getState();
    if (s.mode === 'online' && !fromRemote && s.online.connected) {
      this.#online.send({ type: 'new_round' });
    }

    const nextStarter = this.#engine.getNextRoundStarter(s.openingRule, s.roundStarter, false);
    this.#store.setState({
      board: this.#engine.createEmptyBoard(),
      currentPlayer: nextStarter,
      roundStarter: nextStarter,
      status: 'playing',
      winner: null,
      winningCombo: null,
    });

    this.#maybeScheduleBotMove();
  }

  /**
   * Resets win/draw counters and starts a clean round.
   * @override
   * @param {boolean} [fromRemote=false]
   */
  reset(fromRemote = false) {
    const s = this.#store.getState();
    if (s.mode === 'online' && !fromRemote && s.online.connected) {
      this.#online.send({ type: 'reset_scores' });
    }
    this.#store.setState({ scores: { X: 0, O: 0, draw: 0 } });
    this.startNewRound(true);
  }

  /** @override */
  getState() {
    return this.#store.getState();
  }

  /** @override */
  dispose() {
    if (this.isDisposed) return;
    this.#clearBotTimer();
    this.#online.leave(true);
    this.#audio.dispose();
    this.#keyboard.detach();
    this.#unsubscribe?.();
    this.#unsubscribe = null;
    this.#store.clearListeners();
    this.#boardView.destroy();
    this.#onlineView.destroy();
    this.#settingsView.destroy();
    this.#navView.destroy();
    this.markDisposed();
  }
}
