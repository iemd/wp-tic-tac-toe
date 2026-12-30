/**
 * @fileoverview Zero-dependency multi-tab multiplayer transport class using native
 * `BroadcastChannel`. Configurable per game via `channelPrefix`, `roomPrefix`,
 * and custom message validator so future games can share the same room sync logic.
 */

/**
 * @typedef {Object} OnlineSnapshot
 * @property {boolean} connected
 * @property {string | null} role
 * @property {string} roomCode
 * @property {string} statusMessage
 */

/**
 * @typedef {Object} OnlineServiceOptions
 * @property {string} [channelPrefix='slategrid'] - BroadcastChannel namespace prefix.
 * @property {string} [roomPrefix='SG-'] - Human-readable room code prefix.
 * @property {number} [codeLength=4] - Random room suffix length.
 * @property {string} [defaultMessage='Create a room and share the code or link with another tab.']
 * @property {(data: unknown) => boolean} [validateMessage] - Game-specific payload validator.
 * @property {(patch: OnlineSnapshot) => void} onStateChange
 * @property {(message: Record<string, any>) => void} onMessage
 */

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/**
 * Multi-tab room synchronization service backed by native `BroadcastChannel`.
 */
export class OnlineService {
  /** @type {string} */
  #channelPrefix;

  /** @type {string} */
  #roomPrefix;

  /** @type {number} */
  #codeLength;

  /** @type {string} */
  #defaultMessage;

  /** @type {(data: unknown) => boolean} */
  #validateMessage;

  /** @type {(patch: OnlineSnapshot) => void} */
  #onStateChange;

  /** @type {(message: Record<string, any>) => void} */
  #onMessage;

  /** @type {string} */
  #clientId;

  /** @type {boolean} */
  #supportsBroadcast;

  /** @type {BroadcastChannel | null} */
  #channel = null;

  /** @type {string | null} */
  #role = null;

  /** @type {string} */
  #roomCode = '';

  /** @type {boolean} */
  #connected = false;

  /**
   * @param {OnlineServiceOptions} options
   */
  constructor(options) {
    if (!options || typeof options.onStateChange !== 'function' || typeof options.onMessage !== 'function') {
      throw new TypeError('OnlineService requires onStateChange and onMessage callbacks.');
    }

    this.#channelPrefix = options.channelPrefix || 'slategrid';
    this.#roomPrefix = (options.roomPrefix || 'SG-').toUpperCase();
    this.#codeLength = Number.isInteger(options.codeLength) && options.codeLength >= 3
      ? options.codeLength
      : 4;
    this.#defaultMessage =
      options.defaultMessage || 'Create a room and share the code or link with another tab.';
    this.#validateMessage =
      typeof options.validateMessage === 'function'
        ? options.validateMessage
        : (data) => Boolean(data && typeof data === 'object' && typeof data.type === 'string');
    this.#onStateChange = options.onStateChange;
    this.#onMessage = options.onMessage;
    this.#clientId = OnlineService.#createClientId();
    this.#supportsBroadcast = typeof BroadcastChannel === 'function';
  }

  /**
   * Generates a unique per-tab sender identifier to suppress self-echoed messages.
   * @returns {string}
   */
  static #createClientId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return `tab-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }

  /**
   * Generates a short room code using the configured prefix and unambiguous alphabet.
   * @returns {string}
   */
  generateRoomCode() {
    let code = this.#roomPrefix;
    for (let i = 0; i < this.#codeLength; i += 1) {
      code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    }
    return code;
  }

  /**
   * Normalizes and validates user-supplied room codes.
   * @param {unknown} rawCode
   * @returns {string | null}
   */
  normalizeRoomCode(rawCode) {
    if (typeof rawCode !== 'string') return null;
    const cleaned = rawCode.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
    if (!cleaned) return null;

    const suffix = cleaned.startsWith(this.#roomPrefix)
      ? cleaned.slice(this.#roomPrefix.length)
      : cleaned;

    if (suffix.length < 3 || suffix.length > 8) return null;
    return `${this.#roomPrefix}${suffix}`;
  }

  /** @returns {boolean} */
  isSupported() {
    return this.#supportsBroadcast;
  }

  /** @returns {boolean} */
  isConnected() {
    return this.#connected;
  }

  /** @returns {string | null} */
  getRole() {
    return this.#role;
  }

  /** @returns {string} */
  getCode() {
    return this.#roomCode;
  }

  /**
   * Emits the latest normalized connection snapshot to the owning game.
   * @param {string} statusMessage
   */
  #emitState(statusMessage) {
    this.#onStateChange({
      connected: this.#connected,
      role: this.#role,
      roomCode: this.#roomCode,
      statusMessage,
    });
  }

  /**
   * Opens a `BroadcastChannel` for `code` and attaches guarded listeners.
   * @param {string} code
   * @returns {boolean}
   */
  #openChannel(code) {
    if (!this.#supportsBroadcast) {
      this.#emitState('This browser does not support BroadcastChannel tab sync.');
      return false;
    }

    try {
      this.#channel = new BroadcastChannel(`${this.#channelPrefix}-${code}`);
      this.#channel.addEventListener('message', (event) => {
        const data = event?.data;
        if (!this.#validateMessage(data) || data.senderId === this.#clientId) return;

        if (data.type === 'hello' && !this.#connected) {
          this.#connected = true;
          this.#emitState('Connected.');
        } else if (data.type === 'leave') {
          this.#connected = false;
          this.#emitState('Friend left the room.');
        }

        this.#onMessage(data);
      });
      return true;
    } catch {
      this.#emitState('Unable to open room channel in this context.');
      return false;
    }
  }

  /**
   * Posts a validated message tagged with this tab's `senderId`.
   * @param {Record<string, any>} payload
   */
  send(payload) {
    if (!this.#channel || !this.#validateMessage(payload)) return;
    try {
      this.#channel.postMessage({ ...payload, senderId: this.#clientId });
    } catch {
      // Ignore send errors on closed channels.
    }
  }

  /**
   * Hosts a new room using the host role (`'X'` by default).
   * @param {string} [hostRole='X']
   * @returns {string | null}
   */
  createRoom(hostRole = 'X') {
    this.leave(false);
    const code = this.generateRoomCode();
    this.#roomCode = code;
    this.#role = hostRole;

    if (!this.#openChannel(code)) {
      this.#roomCode = '';
      this.#role = null;
      return null;
    }

    this.#emitState('Waiting for another tab to join…');
    return code;
  }

  /**
   * Joins an existing room using the guest role (`'O'` by default).
   * @param {string} rawCode
   * @param {string} localName
   * @param {string} [guestRole='O']
   * @returns {boolean}
   */
  joinRoom(rawCode, localName, guestRole = 'O') {
    const normalized = this.normalizeRoomCode(rawCode);
    if (!normalized) {
      this.#emitState(`Please enter a valid room code (e.g. ${this.#roomPrefix}4821).`);
      return false;
    }

    this.leave(false);
    this.#roomCode = normalized;
    this.#role = guestRole;

    if (!this.#openChannel(normalized)) {
      this.#roomCode = '';
      this.#role = null;
      return false;
    }

    this.#emitState(`Connecting to ${normalized}…`);
    this.send({ type: 'hello', name: localName });
    return true;
  }

  /**
   * Leaves the current room, optionally notifying the connected peer.
   * @param {boolean} [notifyPeer=false]
   * @param {string} [message]
   */
  leave(notifyPeer = false, message = this.#defaultMessage) {
    if (notifyPeer && this.#connected) {
      this.send({ type: 'leave' });
    }
    if (this.#channel) {
      try {
        this.#channel.close();
      } catch {
        // Ignore close errors.
      }
      this.#channel = null;
    }
    this.#connected = false;
    this.#role = null;
    this.#roomCode = '';
    this.#emitState(message);
  }
}
