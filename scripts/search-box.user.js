// ==UserScript==
// @name        Search boxes
// @description Tries to make all search boxes behave themselves, and adds a "/" hotkey.
// @author      Ed Britton
// @homepage    https://edbritton.com/userscripts
// @downloadURL https://edbritton.com/userscripts/scripts/search-box.user.js
// @updateURL   https://edbritton.com/userscripts/scripts/search-box.user.js
// @supportURL  https://github.com/edbritton/userscripts/issues
// @version     1.1.0
// @match       *://*/*
// @run-at      document-start
// ==/UserScript==

const search_boxes = [
	"input[placeholder*='Search']",
	"input[type='search']",
	"[role='searchbox']",
	"input[name='q']",
	"input[name='search']",
	"input[aria-label='Search']",
].join(", ");

document.querySelectorAll(search_boxes).forEach((element) => {
	element.setAttribute("type","search");
	element.setAttribute("role","searchbox");
	element.setAttribute("results","5");
	element.setAttribute("placeholder","Press ' / ' to search");
});

document.addEventListener("keyup", e => {
  if (e.key === "/") {
    e.preventDefault();
    document.querySelectorAll("input[type='search']")[0].focus();
  }
});
