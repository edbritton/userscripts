// ==UserScript==
// @name         Home Assistant Fira Code
// @description  Use Fira Code font in Home Assistant's YAML editor.
// @author       Ed Britton
// @homepage     https://edbritton.com/userscripts
// @downloadURL  https://edbritton.com/userscripts/scripts/homeassistant-fira-code.user.js
// @updateURL    https://edbritton.com/userscripts/scripts/homeassistant-fira-code.user.js
// @supportURL   https://github.com/edbritton/userscripts/issues
// @version      1.0.1
// @match        *://*/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(() => {
  "use strict";
  const MARK = "data-fira-code-font";
  const FONT = '@import url("https://cdn.jsdelivr.net/gh/tonsky/FiraCode@1.207/distr/fira_code.css");';
  const CSS = `.cm-scroller, .cm-content { font-family: "Fira Code", "FiraCode Nerd Font", ui-monospace, monospace !important; font-variant-ligatures: contextual; }`;

  const addFont = () => {
    if (document.getElementById("fira-code-font")) return;
    const s = document.createElement("style"); s.id = "fira-code-font"; s.textContent = FONT;
    (document.head || document.documentElement).append(s);
  };

  const inject = (root) => {
    if (!root || root.querySelector(`style[${MARK}]`)) return;
    const s = document.createElement("style"); s.setAttribute(MARK, ""); s.textContent = CSS; root.append(s);
  };
  
  const walk = (root) => {
    if (!root) return;
    if (root.host?.tagName === "HA-CODE-EDITOR") inject(root);
    for (const el of root.querySelectorAll("*")) if (el.shadowRoot) walk(el.shadowRoot);
  };
  
  const run = () => {
    if (!document.querySelector("home-assistant")) return;
    addFont();
    walk(document);
  };
  
  run();
  
  new MutationObserver(run).observe(document.documentElement, { childList: true, subtree: true });
  
  setInterval(run, 1000);
})();
