/**
 * @fileoverview Modular `HTMLAudioElement` pool player class for standard audio files
 * stored in `assets/audio/` (`.wav`, `.mp3`, `.ogg`). Reusable across all future games.
 */

/**
 * @typedef {Object} AudioPlayerOptions
 * @property {Record<string, string>} [tracks={}] - Map of track IDs to file URLs.
 * @property {boolean} [muted=false] - Initial mute flag.
 * @property {number} [volume=1] - Initial volume clamped to `[0, 1]`.
 * @property {number} [maxPoolSize=3] - Maximum concurrent voices per track.
 */

/**
 * Pooled audio playback controller with autoplay-policy, missing-asset,
 * mute, volume, and disposal guards.
 */
export class AudioPlayer {
  /** @type {boolean} */
  #supportsAudio;

  /** @type {number} */
  #maxPoolSize;

  /** @type {boolean} */
  #muted;

  /** @type {number} */
  #volume;

  /** @type {boolean} */
  #disposed = false;

  /** @type {Map<string, string>} */
  #trackSources = new Map();

  /** @type {Map<string, HTMLAudioElement[]>} */
  #trackPools = new Map();

  /** @type {Set<string>} */
  #failedTracks = new Set();

  /**
   * @param {AudioPlayerOptions} [options={}]
   */
  constructor(options = {}) {
    this.#supportsAudio = typeof Audio === 'function';
    this.#maxPoolSize =
      Number.isInteger(options.maxPoolSize) && options.maxPoolSize > 0
        ? options.maxPoolSize
        : 3;
    this.#muted = Boolean(options.muted);
    this.#volume = AudioPlayer.#clampVolume(options.volume, 1);

    if (options.tracks && typeof options.tracks === 'object') {
      for (const [id, src] of Object.entries(options.tracks)) {
        this.registerTrack(id, src);
      }
    }
  }

  /**
   * Clamps a candidate volume level to `[0, 1]`.
   * @param {unknown} value
   * @param {number} fallback
   * @returns {number}
   */
  static #clampVolume(value, fallback = 1) {
    if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
    return Math.max(0, Math.min(1, value));
  }

  /**
   * Creates a single configured `HTMLAudioElement` for a registered track.
   * @param {string} trackId
   * @param {string} src
   * @returns {HTMLAudioElement | null}
   */
  #createElement(trackId, src) {
    if (!this.#supportsAudio || this.#disposed) return null;
    try {
      const audio = new Audio(src);
      audio.preload = 'auto';
      audio.volume = this.#volume;
      audio.muted = this.#muted;
      audio.addEventListener(
        'error',
        () => {
          this.#failedTracks.add(trackId);
        },
        { once: true }
      );
      return audio;
    } catch {
      this.#failedTracks.add(trackId);
      return null;
    }
  }

  /**
   * Acquires an idle voice from the track pool, allocates within `maxPoolSize`,
   * or recycles the oldest element.
   * @param {string} trackId
   * @returns {HTMLAudioElement | null}
   */
  #acquireVoice(trackId) {
    const src = this.#trackSources.get(trackId);
    if (!src || this.#failedTracks.has(trackId) || !this.#supportsAudio || this.#disposed) {
      return null;
    }

    let pool = this.#trackPools.get(trackId);
    if (!pool) {
      pool = [];
      this.#trackPools.set(trackId, pool);
    }

    const idle = pool.find((el) => el.paused || el.ended);
    if (idle) return idle;

    if (pool.length < this.#maxPoolSize) {
      const fresh = this.#createElement(trackId, src);
      if (fresh) {
        pool.push(fresh);
        return fresh;
      }
    }

    return pool[0] ?? null;
  }

  /**
   * Registers or replaces an audio track source URL.
   * @param {string} trackId - Non-empty track key.
   * @param {string} src - Audio file path/URL.
   */
  registerTrack(trackId, src) {
    if (this.#disposed) return;
    if (typeof trackId !== 'string' || !trackId.trim()) return;
    if (typeof src !== 'string' || !src.trim()) return;

    const cleanId = trackId.trim();
    const cleanSrc = src.trim();
    this.#trackSources.set(cleanId, cleanSrc);
    this.#failedTracks.delete(cleanId);

    const existing = this.#trackPools.get(cleanId);
    if (existing) {
      for (const el of existing) {
        el.pause();
        el.src = '';
      }
      this.#trackPools.delete(cleanId);
    }
  }

  /**
   * Preloads all registered tracks so first playback is instant.
   */
  preload() {
    if (!this.#supportsAudio || this.#disposed) return;
    for (const [trackId, src] of this.#trackSources.entries()) {
      if (this.#trackPools.has(trackId) || this.#failedTracks.has(trackId)) continue;
      const el = this.#createElement(trackId, src);
      if (el) {
        this.#trackPools.set(trackId, [el]);
        try {
          el.load();
        } catch {
          // Ignore deferred loads before user gesture.
        }
      }
    }
  }

  /**
   * Plays a registered track safely. Resolves `false` instead of rejecting when
   * muted, unknown, missing, disposed, or blocked by autoplay policy.
   * @param {string} trackId
   * @returns {Promise<boolean>}
   */
  async play(trackId) {
    if (this.#disposed || this.#muted || this.#volume === 0) return false;
    if (typeof trackId !== 'string' || !this.#trackSources.has(trackId)) return false;

    const voice = this.#acquireVoice(trackId);
    if (!voice) return false;

    try {
      voice.muted = this.#muted;
      voice.volume = this.#volume;
      voice.currentTime = 0;
      const maybePromise = voice.play();
      if (maybePromise && typeof maybePromise.then === 'function') {
        await maybePromise;
      }
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Pauses and rewinds all active audio elements.
   */
  stopAll() {
    for (const pool of this.#trackPools.values()) {
      for (const el of pool) {
        try {
          el.pause();
          el.currentTime = 0;
        } catch {
          // Ignore uninitialized media errors.
        }
      }
    }
  }

  /**
   * Updates mute state across all active voices.
   * @param {boolean} nextMuted
   */
  setMuted(nextMuted) {
    this.#muted = Boolean(nextMuted);
    for (const pool of this.#trackPools.values()) {
      for (const el of pool) {
        el.muted = this.#muted;
      }
    }
    if (this.#muted) this.stopAll();
  }

  /**
   * Current mute state.
   * @returns {boolean}
   */
  isMuted() {
    return this.#muted;
  }

  /**
   * Sets linear master volume clamped to `[0, 1]`.
   * @param {number} nextVolume
   */
  setVolume(nextVolume) {
    this.#volume = AudioPlayer.#clampVolume(nextVolume, this.#volume);
    for (const pool of this.#trackPools.values()) {
      for (const el of pool) {
        el.volume = this.#volume;
      }
    }
  }

  /**
   * Current linear volume in `[0, 1]`.
   * @returns {number}
   */
  getVolume() {
    return this.#volume;
  }

  /**
   * Releases all audio elements and clears track registries.
   */
  dispose() {
    if (this.#disposed) return;
    this.stopAll();
    this.#disposed = true;
    for (const pool of this.#trackPools.values()) {
      for (const el of pool) {
        el.src = '';
      }
    }
    this.#trackPools.clear();
    this.#trackSources.clear();
    this.#failedTracks.clear();
  }
}
