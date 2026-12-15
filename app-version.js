(function (global) {
  'use strict';

  const APP_VERSION = '4.28.25';
  // Punti in trattini, non tolti: senza separatori 4.31.0 e 4.3.10 davano lo
  // stesso nome (lascuolaamica-v4310).
  const CACHE_NAME = `lascuolaamica-v${APP_VERSION.replace(/\./g, '-') || '1'}`;

  const SA = global.SA = global.SA || {};
  SA.version = APP_VERSION;
  SA.cacheName = CACHE_NAME;

  function getVersionText(node, version) {
    const format = node.getAttribute('data-app-version-format');
    if (format === 'compact') return `v${version}`;
    return version;
  }

  function populateVersionElements(root) {
    if (!root || typeof root.querySelectorAll !== 'function') return;
    if (!SA || !SA.version) return;

    root.querySelectorAll('[data-app-version], .footer-version').forEach((node) => {
      node.textContent = getVersionText(node, SA.version);
      node.setAttribute('data-version', SA.version);
    });
  }

  SA.applyVersionToDom = populateVersionElements;

  if (global.document) {
    if (global.document.readyState === 'loading') {
      global.document.addEventListener('DOMContentLoaded', () => populateVersionElements(global.document), { once: true });
    } else {
      populateVersionElements(global.document);
    }
  }
})(typeof self !== 'undefined' ? self : window);
