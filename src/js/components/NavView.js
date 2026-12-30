/**
 * @fileoverview Reusable site navigation & mobile hamburger drawer component class.
 * Works on any HTML page sharing the Slate Grid header markup.
 */

import { BaseComponent } from './BaseComponent.js';
import { DomHelper } from './DomHelper.js';

/**
 * Controls header nav active state and mobile navigation drawer toggle.
 */
export class NavView extends BaseComponent {
  /** @type {HTMLAnchorElement[]} */
  #navLinks;

  /** @type {HTMLButtonElement | null} */
  #mobileMenuToggle;

  /** @type {HTMLElement | null} */
  #mobileNav;

  /** @type {HTMLElement | null} */
  #menuIconOpen;

  /** @type {HTMLElement | null} */
  #menuIconClose;

  /** @type {(open: boolean) => void} */
  #onSetMobileOpen;

  /**
   * @param {Object} options
   * @param {Document | HTMLElement} [options.root=document]
   * @param {(open: boolean) => void} options.onSetMobileOpen
   */
  constructor({ root = document, onSetMobileOpen }) {
    super();
    if (typeof onSetMobileOpen !== 'function') {
      throw new TypeError('NavView requires an onSetMobileOpen callback.');
    }

    this.#navLinks = /** @type {HTMLAnchorElement[]} */ (
      DomHelper.queryAll('.nav-link, .mobile-nav__link', root)
    );
    this.#mobileMenuToggle = /** @type {HTMLButtonElement | null} */ (
      DomHelper.queryOptionalById('mobile-menu-toggle', root)
    );
    this.#mobileNav = DomHelper.queryOptionalById('mobile-nav', root);
    this.#menuIconOpen = DomHelper.queryOptionalById('menu-icon-open', root);
    this.#menuIconClose = DomHelper.queryOptionalById('menu-icon-close', root);
    this.#onSetMobileOpen = onSetMobileOpen;
  }

  /**
   * Marks nav links matching `activeHref` with `aria-current="page"`.
   * @param {string} activeHref
   */
  setActiveLink(activeHref) {
    for (const link of this.#navLinks) {
      if (link.getAttribute('href') === activeHref) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    }
  }

  /** @override */
  onBind() {
    this.listen(this.#mobileMenuToggle, 'click', () => {
      const nextOpen = this.#mobileNav ? this.#mobileNav.hidden : false;
      this.#onSetMobileOpen(nextOpen);
    });

    for (const link of this.#navLinks) {
      this.listen(link, 'click', () => {
        const href = link.getAttribute('href');
        if (href && href.startsWith('#')) {
          this.setActiveLink(href);
        }
        if (link.classList.contains('mobile-nav__link')) {
          this.#onSetMobileOpen(false);
        }
      });
    }
  }

  /**
   * Synchronizes mobile navigation visibility and trigger ARIA state.
   * @override
   * @param {Readonly<Record<string, any>>} state
   */
  render(state) {
    if (!this.#mobileNav || !this.#mobileMenuToggle) return;
    const isOpen = Boolean(state.mobileNavOpen);
    this.#mobileNav.hidden = !isOpen;
    this.#mobileMenuToggle.setAttribute('aria-expanded', String(isOpen));
    if (this.#menuIconOpen) this.#menuIconOpen.hidden = isOpen;
    if (this.#menuIconClose) this.#menuIconClose.hidden = !isOpen;
  }
}
