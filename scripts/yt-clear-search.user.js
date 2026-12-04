// ==UserScript==
// @name        YouTube clear search
// @description Clears the search box on results pages and shows the current query as its placeholder.
// @author      Ed Britton
// @homepage    https://edbritton.com/userscripts
// @downloadURL https://edbritton.com/userscripts/scripts/yt-clear-search.user.js
// @updateURL   https://edbritton.com/userscripts/scripts/yt-clear-search.user.js
// @supportURL  https://github.com/edbritton/userscripts/issues
// @match       *://www.youtube.com/*
// @exclude     *://music.youtube.com/*
// @version     1.1.0
// @run-at      document-start
// @grant       none
// ==/UserScript==

(() => {
  "use strict";

  const INPUTS =
    'input#search, input[name="search_query"], input[type="text"], input[type="search"]';

  let activeQuery = null;
  let userTyped = false;
  let frame = 0;

  function currentQuery() {
    if (!location.pathname.startsWith("/results")) return null;
    const raw = new URL(location.href).searchParams.get("search_query");
    const q = raw ? raw.trim() : "";
    return q || null;
  }

  function scopes() {
    const roots = [document];
    const mast =
      document.getElementById("masthead-container") ||
      document.querySelector("ytd-masthead") ||
      document.getElementById("masthead");
    if (mast && mast.shadowRoot) roots.push(mast.shadowRoot);
    document.querySelectorAll("ytd-searchbox").forEach((el) => {
      if (el.shadowRoot) roots.push(el.shadowRoot);
    });
    return roots;
  }

  function searchInputs() {
    const found = new Set();
    for (const root of scopes()) {
      root.querySelectorAll(INPUTS).forEach((el) => {
        // Only consider the masthead's box, not every text field on the page.
        if (root === document && !el.closest("ytd-masthead, #masthead-container, #masthead")) {
          return;
        }
        found.add(el);
      });
    }
    return found;
  }

  function reconcile() {
    const query = currentQuery();
    if (query !== activeQuery) {
      // A new search (or leaving results) resets the "user is typing" guard.
      activeQuery = query;
      userTyped = false;
    }
    if (!query || userTyped) return;

    for (const input of searchInputs()) {
      if (input.value === query) input.value = "";
      if (!input.value && input.placeholder !== query) input.placeholder = query;
    }
  }

  function scheduleSync() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      reconcile();
    });
  }

  function nudge() {
    scheduleSync();
    [150, 400, 900].forEach((ms) => setTimeout(scheduleSync, ms));
  }

  function onNavigate() {
    userTyped = false;
    nudge();
  }

  document.addEventListener(
    "input",
    (event) => {
      const t = event.target;
      if (t && t.matches && t.matches('input#search, input[name="search_query"]')) {
        userTyped = true;
      }
    },
    true
  );

  ["yt-navigate-finish", "popstate", "pageshow"].forEach((type) =>
    window.addEventListener(type, onNavigate)
  );
  document.addEventListener("yt-page-data-updated", scheduleSync);
  document.addEventListener("DOMContentLoaded", nudge, { once: true });

  setInterval(scheduleSync, 1000);
  scheduleSync();
})();
