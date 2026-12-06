// ==UserScript==
// @name         Nerd Font Icons on the Web
// @namespace    cx.local
// @version      1.0.0
// @description  Render Nerd Font PUA glyphs (U+E000-F8FF, U+F0000-FFFFD) on web pages using a locally installed Nerd Font. Fixes tofu boxes in GitHub READMEs, code blocks, etc.
// @author       cx
// @homepageURL  https://github.com/cxwx/nerdfont-web-icons
// @supportURL   https://github.com/cxwx/nerdfont-web-icons/issues
// @match        *://*/*
// @run-at       document-idle
// @grant        none
// @license      MIT
// ==/UserScript==

(() => {
  'use strict';
  // Font family names installed locally (verified via the font 'name' table)
  const NF = "'Symbols Nerd Font','Hack Nerd Font'";
  // NF v3 图标码位：BMP PUA + 补充 PUA
  const RE = /[\uE000-\uF8FF\u{F0000}-\u{FFFFD}]/gu;
  const SKIP = 'script,style,noscript,textarea,svg,template,[contenteditable]';
  const MINE = '.nf-web-icon';

  function fix(root) {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        if (!n.nodeValue || !n.nodeValue.match(RE)) return NodeFilter.FILTER_REJECT;
        const el = n.parentElement;
        // skip invisible containers and spans we already wrapped (idempotent)
        if (!el || el.closest(SKIP + ',' + MINE)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    const hits = [];
    while (walker.nextNode()) hits.push(walker.currentNode);
    for (const node of hits) {
      const txt = node.nodeValue;
      const frag = document.createDocumentFragment();
      let last = 0, m;
      RE.lastIndex = 0;
      while ((m = RE.exec(txt))) {
        if (m.index > last) frag.appendChild(document.createTextNode(txt.slice(last, m.index)));
        const s = document.createElement('span');
        s.className = MINE.slice(1); // strip leading '.'
        s.textContent = m[0];
        // NF fonts first, then the parent's own stack as last resort, so glyphs
        // our fonts lack (e.g. legacy icon-font codepoints) still resolve via the site
        s.style.fontFamily = NF + ',' + getComputedStyle(node.parentElement).fontFamily;
        frag.appendChild(s);
        last = m.index + m[0].length;
      }
      if (last < txt.length) frag.appendChild(document.createTextNode(txt.slice(last)));
      node.parentNode.replaceChild(frag, node);
    }
  }

  // Dynamically injected content (GitHub pjax/turbo, SPAs): batch with a short debounce
  const pending = new Set();
  let timer = 0;
  const queue = root => {
    if (root) pending.add(root);
    clearTimeout(timer);
    timer = setTimeout(() => { for (const r of pending) fix(r); pending.clear(); }, 100);
  };

  fix(document.body);
  new MutationObserver(muts => {
    for (const m of muts) {
      if (m.type === 'characterData') queue(m.target.parentElement);
      else for (const n of m.addedNodes) {
        if (n.nodeType === 1) queue(n);
        else if (n.nodeType === 3) queue(n.parentElement);
      }
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
})();
