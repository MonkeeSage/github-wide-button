// ==UserScript==
// @name        Wide GitHub Toggle Button
// @namespace   https://github.com/MonkeeSage/github-wide-button
// @description Adds a button to the GitHub header that toggles the Wide GitHub userscript on and off.
// @author      MonkeeSage
// @license     MIT; https://raw.githubusercontent.com/MonkeeSage/github-wide-button/main/LICENSE
// @version     1.0.2
// @icon        https://raw.githubusercontent.com/MonkeeSage/github-wide-button/main/icons/icon.png
// @homepageURL https://github.com/MonkeeSage/github-wide-button
// @supportURL  https://github.com/MonkeeSage/github-wide-button/issues
// @updateURL   https://raw.githubusercontent.com/MonkeeSage/github-wide-button/main/github-wide-button.user.js
// @downloadURL https://raw.githubusercontent.com/MonkeeSage/github-wide-button/main/github-wide-button.user.js
// @match       https://github.com/*
// @match       https://gist.github.com/*
// @grant       none
// @run-at      document-start
// ==/UserScript==

(function () {
  "use strict";

  const BUTTON_ID = "wgh-toggle";
  const DISABLED_CLASS = "wgh-disabled"; // checked by every Wide GitHub rule
  const STORAGE_KEY = "wgh-toggle-disabled";

  // Octicon "arrow-both"
  const ICON_PATH =
    "M3.72 3.72a.751.751 0 0 1 1.042.018.751.751 0 0 1 .018 1.042L2.56 7h10.88l-2.22-2.22a.751.751 0 0 1 " +
    ".018-1.042.751.751 0 0 1 1.042-.018l3.5 3.5a.75.75 0 0 1 0 1.06l-3.5 3.5a.749.749 0 0 1-1.275-.326.749.749 " +
    "0 0 1 .215-.734l2.22-2.22H2.56l2.22 2.22a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215l-3.5-3.5a.75.75 " +
    "0 0 1 0-1.06Z";

  const NAV_BAR = 'react-partial[partial-name="global-nav-bar"]';
  const TABS = 'nav[class*="LocalNavigation"]';

  const CSS = `
    #${BUTTON_ID} {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: none;
      width: 32px;
      height: 32px;
      padding: 0;
      border: 0;
      border-radius: 6px;
      background: transparent;
      color: var(--fgColor-muted);
      cursor: pointer;
    }
    #${BUTTON_ID}:hover { background: var(--control-transparent-bgColor-hover); }
    #${BUTTON_ID}[aria-pressed="true"] { color: var(--fgColor-accent); }

    /* Two-row header: at the end of the tab row, directly below the avatar. */
    ${NAV_BAR} { display: block; position: relative; }
    ${NAV_BAR} > #${BUTTON_ID} { position: absolute; right: 16px; bottom: 8px; }
    .GlobalNav ${TABS} { padding-inline-end: 56px !important; }

    /* One-row header (no tabs, e.g. the dashboard): to the right of the avatar. */
    ${NAV_BAR}:not(:has(${TABS})) > #${BUTTON_ID} { bottom: 16px; }
    .GlobalNav:not(:has(${TABS})) [data-testid="top-nav-right"] { padding-inline-end: 56px !important; }

    ${NAV_BAR}:not(:has(.GlobalNav)) > #${BUTTON_ID} { display: none; }

    /* Newer pages (e.g. the Code tab): positionInBody() sets top and right. */
    body > #${BUTTON_ID} { position: absolute; }

    /* Gists still use the old, always dark header. */
    .Header > #${BUTTON_ID} { margin-left: 8px; color: #fff; opacity: 0.6; }
    .Header > #${BUTTON_ID}[aria-pressed="true"] { color: #fff; opacity: 1; }
  `;

  let disabled = localStorage.getItem(STORAGE_KEY) === "1";

  function createButton() {
    const svgNS = "http://www.w3.org/2000/svg";
    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("d", ICON_PATH);
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 16 16");
    svg.setAttribute("width", "16");
    svg.setAttribute("height", "16");
    svg.setAttribute("fill", "currentColor");
    svg.setAttribute("aria-hidden", "true");
    svg.append(path);

    const el = document.createElement("button");
    el.id = BUTTON_ID;
    el.type = "button";
    el.title = "Toggle wide layout";
    el.setAttribute("aria-label", "Wide layout");
    el.append(svg);
    el.addEventListener("click", () => {
      disabled = !disabled;
      localStorage.setItem(STORAGE_KEY, disabled ? "1" : "0");
      applyState();
    });
    return el;
  }

  const button = createButton();

  function applyState() {
    document.body?.classList.toggle(DISABLED_CLASS, disabled);
    button.setAttribute("aria-pressed", String(!disabled));
  }

  // Newer pages render the header as part of one big React app, with no wrapper
  // to put the button in. There it goes in <body>, positioned over the header.
  let trackedHeader = null;
  const resizeObserver = new ResizeObserver(positionInBody);

  function positionInBody() {
    if (!trackedHeader) return;
    const rect = trackedHeader.getBoundingClientRect();
    const bottomGap = trackedHeader.querySelector(TABS) ? 8 : 16;
    button.style.display = rect.height ? "" : "none";
    button.style.top = `${rect.bottom + window.scrollY - bottomGap - 32}px`;
    button.style.right = `${document.documentElement.clientWidth - rect.right + 16}px`;
  }

  function trackHeader(header) {
    if (header === trackedHeader) return;
    trackedHeader = header;
    resizeObserver.disconnect();
    button.removeAttribute("style");
    if (!header) return;
    // Also calls positionInBody() once right away, before the next paint.
    resizeObserver.observe(header);
    resizeObserver.observe(document.body);
  }

  function placeButton() {
    // Next to React's root rather than inside it, so React neither trips over
    // the button while hydrating nor removes it when re-rendering.
    const wrapper = document.querySelector(`${NAV_BAR}, .Header[role="banner"]`);
    const header = wrapper ? null : document.querySelector("header.GlobalNav");
    const host = wrapper || (header && document.body);

    if (!host) {
      button.remove();
    } else if (button.parentElement !== host) {
      // Pages restored from Turbo's cache contain a dead clone of the button.
      document.querySelectorAll(`#${BUTTON_ID}`).forEach((el) => el.remove());
      host.append(button);
      // Force a reset: the old position is stale and <body> may be a new one.
      trackedHeader = undefined;
    }
    trackHeader(header);
  }

  const style = document.createElement("style");
  style.textContent = CSS;
  (document.head || document.documentElement).append(style);

  // GitHub replaces <body> on in-page navigation, dropping both the class and
  // the button. Observers run before the next paint, so this doesn't flicker.
  function sync() {
    applyState();
    placeButton();
  }
  new MutationObserver(sync).observe(document.documentElement, { childList: true, subtree: true });
  sync();

  // Follow changes made in other tabs.
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;
    disabled = event.newValue === "1";
    applyState();
  });
})();
