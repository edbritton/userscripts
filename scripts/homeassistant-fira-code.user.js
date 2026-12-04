// ==UserScript==
// @name         Home Assistant Fira Code
// @description  Use Fira Code font in Home Assistant's YAML editor.
// @author       Ed Britton
// @homepage     https://edbritton.com/userscripts
// @downloadURL  https://edbritton.com/userscripts/scripts/homeassistant-fira-code.user.js
// @updateURL    https://edbritton.com/userscripts/scripts/homeassistant-fira-code.user.js
// @supportURL   https://github.com/edbritton/userscripts/issues
// @version      1.0.0
// @match        *://*/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(() => {
  "use strict";

  if (!document.querySelector("home-assistant")) return;

  const EDITOR_TAG = "HA-CODE-EDITOR";
  const STYLE_ATTRIBUTE = "data-fira-code-font";
  const EDITOR_CSS = `
    .cm-scroller {
      font-family: "Fira Code", "FiraCode Nerd Font", ui-monospace, monospace !important;
      font-variant-ligatures: contextual;
    }
  `;

  const fontStyle = document.createElement("style");
  fontStyle.textContent =
    '@import url("https://cdn.jsdelivr.net/gh/tonsky/FiraCode@1.207/distr/fira_code.css");';
  (document.head || document.documentElement).append(fontStyle);

  const styleEditor = (root) => {
    if (!root || root.querySelector(`style[${STYLE_ATTRIBUTE}]`)) return;
    const style = document.createElement("style");
    style.setAttribute(STYLE_ATTRIBUTE, "");
    style.textContent = EDITOR_CSS;
    root.append(style);
  };

  const observed = new WeakSet();

  const observe = (root) => {
    if (observed.has(root)) return;
    observed.add(root);
    new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          scanNode(node);
        }
      }
    }).observe(root, { childList: true, subtree: true });
  };

  const scanElement = (element) => {
    if (element.tagName === EDITOR_TAG) {
      styleEditor(element.shadowRoot);
    }
    if (!element.shadowRoot) return;
    observe(element.shadowRoot);
    scanRoot(element.shadowRoot);
  };

  const scanRoot = (root) => {
    root.querySelectorAll("*").forEach(scanElement);
  };

  const scanNode = (node) => {
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    scanElement(node);
    scanRoot(node);
  };

  observe(document);
  scanRoot(document);
})();
