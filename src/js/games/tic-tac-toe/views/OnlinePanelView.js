/**
 * @fileoverview Online Room Panel component class for Tic-Tac-Toe multi-tab play.
 */

import { BaseComponent } from '../../../components/BaseComponent.js';
import { DomHelper } from '../../../components/DomHelper.js';
import { COPY_FEEDBACK_MS } from '../../../core/constants.js';

/**
 * Renders the online lobby, room code host card, join form, and connected bar.
 */
export class OnlinePanelView extends BaseComponent {
  /** @type {HTMLElement} */
  #panel;

  /** @type {HTMLElement} */
  #lobbyView;

  /** @type {HTMLElement} */
  #connectedView;

  /** @type {HTMLButtonElement} */
  #createBtn;

  /** @type {HTMLElement} */
  #hostBox;

  /** @type {HTMLElement} */
  #roomCodeDisplay;

  /** @type {HTMLButtonElement} */
  #copyBtn;

  /** @type {HTMLFormElement} */
  #joinForm;

  /** @type {HTMLInputElement} */
  #joinInput;

  /** @type {HTMLElement} */
  #statusMsg;

  /** @type {HTMLElement} */
  #connectedLabel;

  /** @type {HTMLButtonElement} */
  #leaveBtn;

  /** @type {ReturnType<typeof setTimeout> | null} */
  #copyTimer = null;

  /** @type {string} */
  #activeCode = '';

  /** @type {{ onCreateRoom: () => void, onJoinRoom: (code: string) => void, onLeaveRoom: () => void }} */
  #actions;

  /**
   * @param {Object} options
   * @param {Document} [options.root=document]
   * @param {{ onCreateRoom: () => void, onJoinRoom: (code: string) => void, onLeaveRoom: () => void }} options.actions
   */
  constructor({ root = document, actions }) {
    super();
    this.#actions = actions;

    this.#panel = DomHelper.requireById('online-room-panel', root);
    this.#lobbyView = DomHelper.requireById('online-lobby-view', root);
    this.#connectedView = DomHelper.requireById('online-connected-view', root);
    this.#createBtn = /** @type {HTMLButtonElement} */ (DomHelper.requireById('online-create-btn', root));
    this.#hostBox = DomHelper.requireById('online-host-box', root);
    this.#roomCodeDisplay = DomHelper.requireById('online-room-code-display', root);
    this.#copyBtn = /** @type {HTMLButtonElement} */ (DomHelper.requireById('online-copy-btn', root));
    this.#joinForm = /** @type {HTMLFormElement} */ (DomHelper.requireById('online-join-form', root));
    this.#joinInput = /** @type {HTMLInputElement} */ (DomHelper.requireById('online-join-input', root));
    this.#statusMsg = DomHelper.requireById('online-status-msg', root);
    this.#connectedLabel = DomHelper.requireById('online-connected-label', root);
    this.#leaveBtn = /** @type {HTMLButtonElement} */ (DomHelper.requireById('online-leave-btn', root));
  }

  /**
   * Pre-fills the join room input (e.g. when auto-joining from `?room=` URL param).
   * @param {string} code
   */
  setJoinInputValue(code) {
    if (typeof code === 'string') {
      this.#joinInput.value = code.toUpperCase();
    }
  }

  /**
   * Builds a shareable invite URL on HTTP(S) origins or falls back to the raw code.
   * @param {string} code
   * @returns {string}
   */
  static #buildShareText(code) {
    if (!code) return '';
    if (window.location.protocol.startsWith('http')) {
      const base = window.location.href.split('?')[0].split('#')[0];
      return `${base}?room=${encodeURIComponent(code)}`;
    }
    return code;
  }

  /** @override */
  onBind() {
    this.listen(this.#createBtn, 'click', () => this.#actions.onCreateRoom());
    this.listen(this.#joinForm, 'submit', (event) => {
      event.preventDefault();
      this.#actions.onJoinRoom(this.#joinInput.value);
    });
    this.listen(this.#leaveBtn, 'click', () => this.#actions.onLeaveRoom());
    this.listen(this.#copyBtn, 'click', async () => {
      if (!this.#activeCode) return;
      const ok = await DomHelper.copyText(OnlinePanelView.#buildShareText(this.#activeCode));
      if (!ok) return;
      this.#copyBtn.textContent = 'Copied!';
      if (this.#copyTimer !== null) clearTimeout(this.#copyTimer);
      this.#copyTimer = setTimeout(() => {
        this.#copyBtn.textContent = 'Copy Link';
        this.#copyTimer = null;
      }, COPY_FEEDBACK_MS);
    });

    this.onDestroy(() => {
      if (this.#copyTimer !== null) {
        clearTimeout(this.#copyTimer);
        this.#copyTimer = null;
      }
    });
  }

  /**
   * Updates lobby vs. connected view state.
   * @override
   * @param {Readonly<Record<string, any>>} state
   */
  render(state) {
    const isOnline = state.mode === 'online';
    this.#panel.hidden = !isOnline;
    if (!isOnline) return;

    const { connected, role, roomCode, statusMessage } = state.online;
    this.#activeCode = roomCode || '';

    this.#lobbyView.hidden = connected;
    this.#connectedView.hidden = !connected;

    const showHostBox = !connected && role === 'X' && Boolean(roomCode);
    this.#hostBox.hidden = !showHostBox;
    if (showHostBox) {
      this.#roomCodeDisplay.textContent = roomCode;
    }

    this.#statusMsg.textContent = statusMessage;
    if (connected) {
      this.#connectedLabel.textContent = `Connected · You are ${role} (${roomCode})`;
    }
  }
}
