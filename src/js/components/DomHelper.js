/**
 * @fileoverview Static DOM utility class providing guarded element lookup,
 * safe SVG element creation (no `innerHTML`), and resilient clipboard copy.
 */

export const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Stateless utility helper class for DOM and SVG operations.
 */
export class DomHelper {
  constructor() {
    throw new TypeError('DomHelper is a static utility class and cannot be instantiated.');
  }

  /**
   * Looks up a required element by ID, throwing a clear error if absent.
   * @param {string} id
   * @param {Document | HTMLElement} [root=document]
   * @returns {HTMLElement}
   */
  static requireById(id, root = document) {
    const el =
      typeof root.getElementById === 'function'
        ? root.getElementById(id)
        : root.querySelector(`#${id}`);
    if (!el) {
      throw new Error(`[DomHelper] Required element "#${id}" not found.`);
    }
    return /** @type {HTMLElement} */ (el);
  }

  /**
   * Looks up an optional element by ID, returning `null` when absent.
   * @param {string} id
   * @param {Document | HTMLElement} [root=document]
   * @returns {HTMLElement | null}
   */
  static queryOptionalById(id, root = document) {
    const el =
      typeof root.getElementById === 'function'
        ? root.getElementById(id)
        : root.querySelector(`#${id}`);
    return el ? /** @type {HTMLElement} */ (el) : null;
  }

  /**
   * Queries all elements matching a selector as a typed array.
   * @param {string} selector
   * @param {Document | HTMLElement} [root=document]
   * @returns {HTMLElement[]}
   */
  static queryAll(selector, root = document) {
    return /** @type {HTMLElement[]} */ (Array.from(root.querySelectorAll(selector)));
  }

  /**
   * Creates an SVG-namespaced element with optional attributes.
   * @param {string} tagName - SVG tag such as `'svg'`, `'line'`, or `'circle'`.
   * @param {Record<string, string | number>} [attrs={}]
   * @returns {SVGElement}
   */
  static createSvgElement(tagName, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tagName);
    for (const [key, value] of Object.entries(attrs)) {
      el.setAttribute(key, String(value));
    }
    return el;
  }

  /**
   * Copies text to clipboard using the Clipboard API with a legacy fallback.
   * @param {string} text
   * @returns {Promise<boolean>}
   */
  static async copyText(text) {
    if (!text) return false;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fall through to legacy copy path.
      }
    }

    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.append(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      textarea.remove();
      return ok;
    } catch {
      return false;
    }
  }
}
