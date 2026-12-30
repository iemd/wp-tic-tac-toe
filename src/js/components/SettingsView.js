/**
 * @fileoverview Reusable slide-over Settings drawer component class.
 * Shared controls (Sound, Dark Mode, Animations, Theme Colour, Reset Defaults)
 * work across every game page. Optional game-specific controls (Player Names,
 * Bot Difficulty, Opening Move) bind gracefully when present in the page HTML.
 */

import { ACCENT_LABELS } from '../core/constants.js';
import { BaseComponent } from './BaseComponent.js';
import { DomHelper } from './DomHelper.js';

/**
 * @typedef {Object} SettingsViewCallbacks
 * @property {(open: boolean) => void} onSetOpen
 * @property {() => void} onToggleSound
 * @property {() => void} onToggleTheme
 * @property {() => void} onToggleAnim
 * @property {(accent: string) => void} onAccentChange
 * @property {() => void} onResetDefaults
 * @property {(player: 'X' | 'O', value: string) => void} [onPlayerNameChange]
 * @property {(difficulty: string) => void} [onDifficultyChange]
 * @property {(rule: string) => void} [onStarterChange]
 */

/**
 * Manages the Settings dialog, root theme/accent attributes, and focus restoration.
 */
export class SettingsView extends BaseComponent {
  /** @type {HTMLElement} */
  #rootEl;

  /** @type {HTMLButtonElement} */
  #settingsToggle;

  /** @type {HTMLElement} */
  #settingsBackdrop;

  /** @type {HTMLElement} */
  #settingsPanel;

  /** @type {HTMLButtonElement} */
  #settingsClose;

  /** @type {HTMLButtonElement} */
  #volumeToggle;

  /** @type {HTMLElement | null} */
  #volumeIconOn;

  /** @type {HTMLElement | null} */
  #volumeIconOff;

  /** @type {HTMLElement | null} */
  #volumeStatusLabel;

  /** @type {HTMLButtonElement} */
  #themeToggle;

  /** @type {HTMLElement | null} */
  #themeIconDark;

  /** @type {HTMLElement | null} */
  #themeIconLight;

  /** @type {HTMLElement | null} */
  #themeStatusLabel;

  /** @type {HTMLButtonElement} */
  #animToggle;

  /** @type {HTMLElement | null} */
  #animStatusLabel;

  /** @type {HTMLButtonElement[]} */
  #accentBtns;

  /** @type {HTMLElement | null} */
  #accentStatusLabel;

  /** @type {HTMLButtonElement | null} */
  #resetDefaultsBtn;

  // Optional game-specific fields (present on Tic-Tac-Toe page)
  /** @type {HTMLInputElement | null} */
  #playerXInput;

  /** @type {HTMLInputElement | null} */
  #playerOInput;

  /** @type {HTMLButtonElement[]} */
  #difficultyBtns;

  /** @type {HTMLElement | null} */
  #difficultyStatusLabel;

  /** @type {HTMLButtonElement[]} */
  #starterBtns;

  /** @type {HTMLElement | null} */
  #starterStatusLabel;

  /** @type {Record<string, string>} */
  #difficultyLabels;

  /** @type {Record<string, string>} */
  #starterLabels;

  /** @type {{ X: string, O: string }} */
  #defaultNames;

  /** @type {SettingsViewCallbacks} */
  #callbacks;

  /** @type {boolean} */
  #wasOpen = false;

  /**
   * @param {Object} options
   * @param {Document} [options.root=document]
   * @param {SettingsViewCallbacks} options.callbacks
   * @param {Record<string, string>} [options.difficultyLabels={}]
   * @param {Record<string, string>} [options.starterLabels={}]
   * @param {{ X: string, O: string }} [options.defaultNames={ X: 'Player X', O: 'Player O' }]
   */
  constructor({
    root = document,
    callbacks,
    difficultyLabels = {},
    starterLabels = {},
    defaultNames = { X: 'Player X', O: 'Player O' },
  }) {
    super();
    if (!callbacks || typeof callbacks.onSetOpen !== 'function') {
      throw new TypeError('SettingsView requires a callbacks object.');
    }

    this.#rootEl = root.documentElement;
    this.#callbacks = callbacks;
    this.#difficultyLabels = difficultyLabels;
    this.#starterLabels = starterLabels;
    this.#defaultNames = defaultNames;

    this.#settingsToggle = /** @type {HTMLButtonElement} */ (DomHelper.requireById('settings-toggle', root));
    this.#settingsBackdrop = DomHelper.requireById('settings-backdrop', root);
    this.#settingsPanel = DomHelper.requireById('settings-panel', root);
    this.#settingsClose = /** @type {HTMLButtonElement} */ (DomHelper.requireById('settings-close', root));

    this.#volumeToggle = /** @type {HTMLButtonElement} */ (DomHelper.requireById('volume-toggle', root));
    this.#volumeIconOn = DomHelper.queryOptionalById('volume-icon-on', root);
    this.#volumeIconOff = DomHelper.queryOptionalById('volume-icon-off', root);
    this.#volumeStatusLabel = DomHelper.queryOptionalById('volume-status-label', root);

    this.#themeToggle = /** @type {HTMLButtonElement} */ (DomHelper.requireById('theme-toggle', root));
    this.#themeIconDark = DomHelper.queryOptionalById('theme-icon-dark', root);
    this.#themeIconLight = DomHelper.queryOptionalById('theme-icon-light', root);
    this.#themeStatusLabel = DomHelper.queryOptionalById('theme-status-label', root);

    this.#animToggle = /** @type {HTMLButtonElement} */ (DomHelper.requireById('anim-toggle', root));
    this.#animStatusLabel = DomHelper.queryOptionalById('anim-status-label', root);

    this.#accentBtns = /** @type {HTMLButtonElement[]} */ (DomHelper.queryAll('[data-accent-option]', root));
    this.#accentStatusLabel = DomHelper.queryOptionalById('accent-status-label', root);
    this.#resetDefaultsBtn = /** @type {HTMLButtonElement | null} */ (
      DomHelper.queryOptionalById('reset-defaults-btn', root)
    );

    // Optional game-specific settings controls
    this.#playerXInput = /** @type {HTMLInputElement | null} */ (
      DomHelper.queryOptionalById('player-x-input', root)
    );
    this.#playerOInput = /** @type {HTMLInputElement | null} */ (
      DomHelper.queryOptionalById('player-o-input', root)
    );
    this.#difficultyBtns = /** @type {HTMLButtonElement[]} */ (DomHelper.queryAll('[data-difficulty]', root));
    this.#difficultyStatusLabel = DomHelper.queryOptionalById('difficulty-status-label', root);
    this.#starterBtns = /** @type {HTMLButtonElement[]} */ (DomHelper.queryAll('[data-starter]', root));
    this.#starterStatusLabel = DomHelper.queryOptionalById('starter-status-label', root);
  }

  /** @override */
  onBind() {
    this.listen(this.#settingsToggle, 'click', () => this.#callbacks.onSetOpen(true));
    this.listen(this.#settingsClose, 'click', () => this.#callbacks.onSetOpen(false));
    this.listen(this.#settingsBackdrop, 'click', () => this.#callbacks.onSetOpen(false));

    this.listen(this.#volumeToggle, 'click', () => this.#callbacks.onToggleSound());
    this.listen(this.#themeToggle, 'click', () => this.#callbacks.onToggleTheme());
    this.listen(this.#animToggle, 'click', () => this.#callbacks.onToggleAnim());
    this.listen(this.#resetDefaultsBtn, 'click', () => this.#callbacks.onResetDefaults());

    for (const btn of this.#accentBtns) {
      this.listen(btn, 'click', () => {
        const value = btn.getAttribute('data-accent-option');
        if (value) this.#callbacks.onAccentChange(value);
      });
    }

    if (this.#callbacks.onPlayerNameChange) {
      this.listen(this.#playerXInput, 'input', () => {
        this.#callbacks.onPlayerNameChange?.('X', this.#playerXInput?.value ?? '');
      });
      this.listen(this.#playerOInput, 'input', () => {
        this.#callbacks.onPlayerNameChange?.('O', this.#playerOInput?.value ?? '');
      });
    }

    if (this.#callbacks.onDifficultyChange) {
      for (const btn of this.#difficultyBtns) {
        this.listen(btn, 'click', () => {
          const value = btn.getAttribute('data-difficulty');
          if (value) this.#callbacks.onDifficultyChange?.(value);
        });
      }
    }

    if (this.#callbacks.onStarterChange) {
      for (const btn of this.#starterBtns) {
        this.listen(btn, 'click', () => {
          const value = btn.getAttribute('data-starter');
          if (value) this.#callbacks.onStarterChange?.(value);
        });
      }
    }

    this.onDestroy(() => {
      this.#rootEl.removeAttribute('data-settings-open');
    });
  }

  /**
   * Applies root theme attributes and reflects all drawer control states.
   * @override
   * @param {Readonly<Record<string, any>>} state
   */
  render(state) {
    // Shared root theme / accent / motion attributes
    if (state.isDark) {
      this.#rootEl.setAttribute('data-theme', 'dark');
    } else {
      this.#rootEl.removeAttribute('data-theme');
    }

    if (state.accentTheme === 'slate') {
      this.#rootEl.removeAttribute('data-accent');
    } else {
      this.#rootEl.setAttribute('data-accent', state.accentTheme);
    }

    this.#rootEl.classList.toggle('no-animations', !state.animEnabled);

    // Drawer visibility, push-layout root flag & accessible focus restoration
    const isOpen = Boolean(state.settingsOpen);
    this.#settingsPanel.dataset.open = String(isOpen);
    this.#settingsPanel.setAttribute('aria-hidden', String(!isOpen));
    this.#settingsPanel.inert = !isOpen;
    this.#settingsBackdrop.dataset.open = String(isOpen);
    this.#settingsToggle.setAttribute('aria-expanded', String(isOpen));
    if (isOpen) {
      this.#rootEl.setAttribute('data-settings-open', 'true');
    } else {
      this.#rootEl.removeAttribute('data-settings-open');
    }

    if (isOpen && !this.#wasOpen) {
      this.#settingsClose.focus();
    } else if (!isOpen && this.#wasOpen) {
      this.#settingsToggle.focus();
    }
    this.#wasOpen = isOpen;

    // Sound switch
    const soundOn = !state.isMuted;
    this.#volumeToggle.setAttribute('aria-checked', String(soundOn));
    if (this.#volumeIconOn) this.#volumeIconOn.hidden = !soundOn;
    if (this.#volumeIconOff) this.#volumeIconOff.hidden = soundOn;
    if (this.#volumeStatusLabel) this.#volumeStatusLabel.textContent = soundOn ? 'On' : 'Muted';

    // Dark mode button (supports header `aria-pressed` icon button or switch)
    const isDark = Boolean(state.isDark);
    if (this.#themeToggle.getAttribute('role') === 'switch') {
      this.#themeToggle.setAttribute('aria-checked', String(isDark));
    } else {
      this.#themeToggle.setAttribute('aria-pressed', String(isDark));
      this.#themeToggle.setAttribute(
        'aria-label',
        isDark ? 'Switch to light mode' : 'Switch to dark mode'
      );
      this.#themeToggle.setAttribute(
        'title',
        isDark ? 'Switch to light mode' : 'Switch to dark mode'
      );
    }
    if (this.#themeIconDark) this.#themeIconDark.hidden = isDark;
    if (this.#themeIconLight) this.#themeIconLight.hidden = !isDark;
    if (this.#themeStatusLabel) this.#themeStatusLabel.textContent = isDark ? 'On' : 'Off';

    // Animations switch
    this.#animToggle.setAttribute('aria-checked', String(Boolean(state.animEnabled)));
    if (this.#animStatusLabel) this.#animStatusLabel.textContent = state.animEnabled ? 'On' : 'Off';

    // Accent swatches
    if (this.#accentStatusLabel) {
      this.#accentStatusLabel.textContent = ACCENT_LABELS[state.accentTheme] ?? ACCENT_LABELS.slate;
    }
    for (const btn of this.#accentBtns) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-accent-option') === state.accentTheme));
    }

    // Optional game-specific player names
    if (state.playerNames && this.#playerXInput && document.activeElement !== this.#playerXInput) {
      const desiredX = state.playerNames.X === this.#defaultNames.X ? '' : state.playerNames.X;
      if (this.#playerXInput.value !== desiredX) this.#playerXInput.value = desiredX;
    }
    if (state.playerNames && this.#playerOInput && document.activeElement !== this.#playerOInput) {
      const desiredO = state.playerNames.O === this.#defaultNames.O ? '' : state.playerNames.O;
      if (this.#playerOInput.value !== desiredO) this.#playerOInput.value = desiredO;
    }

    // Optional bot difficulty controls
    if (this.#difficultyStatusLabel && state.botDifficulty) {
      this.#difficultyStatusLabel.textContent =
        this.#difficultyLabels[state.botDifficulty] ?? state.botDifficulty;
    }
    for (const btn of this.#difficultyBtns) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-difficulty') === state.botDifficulty));
    }

    // Optional opening rule controls
    if (this.#starterStatusLabel && state.openingRule) {
      this.#starterStatusLabel.textContent =
        this.#starterLabels[state.openingRule] ?? state.openingRule;
    }
    for (const btn of this.#starterBtns) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-starter') === state.openingRule));
    }
  }
}
