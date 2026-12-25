// ==UserScript==
// @name         Kittens Auto (loader)
// @namespace    kittens-auto
// @version      2.0.0
// @description  Loads the latest Kittens Auto v2 script from GitHub on every page load
// @homepageURL  https://github.com/paulohsandrade/kittens-auto-v2
// @match        https://kittensgame.com/web/*
// @match        https://kittensgame.com/beta/*
// @match        https://kittensgame.com/alpha/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';

  const OWNER = 'paulohsandrade';
  const REPO = 'kittens-auto-v2';
  const FILE = 'kittens-auto.js';
  const BRANCH = 'main';

  // 1st choice: GitHub API (always the newest commit, no CDN cache).
  // 2nd choice: raw.githubusercontent.com with a cache-busting query.
  const SOURCES = [
    {
      url: `https://api.github.com/repos/${OWNER}/${REPO}/contents/${FILE}?ref=${BRANCH}`,
      headers: { Accept: 'application/vnd.github.raw' },
    },
    {
      url: `https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}/${FILE}?t=${Date.now()}`,
      headers: {},
    },
  ];

  async function fetchCode() {
    for (const src of SOURCES) {
      try {
        const r = await fetch(src.url, { headers: src.headers, cache: 'no-store' });
        if (r.ok) return await r.text();
        console.warn('[KG Auto loader]', src.url, 'returned', r.status);
      } catch (e) {
        console.warn('[KG Auto loader] fetch failed', src.url, e);
      }
    }
    return null;
  }

  function run(code) {
    const tagged = code + '\n//# sourceURL=kittens-auto.js';
    try {
      const s = document.createElement('script');
      s.textContent = tagged;
      document.body.appendChild(s);
      if (window.__kgAutoLoaded) return true;
    } catch (e) { /* try eval below */ }
    try {
      (0, eval)(tagged);
      return true;
    } catch (e) {
      console.error('[KG Auto loader] could not run the script', e);
      return false;
    }
  }

  fetchCode().then((code) => {
    if (!code) {
      console.error('[KG Auto loader] could not download kittens-auto.js from GitHub');
      return;
    }
    if (run(code)) console.log('[KG Auto loader] started version', window.__kgAutoLoaded);
  });
})();
