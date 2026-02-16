// bridge.js – runs in ISOLATED world (default content_scripts world)
// Reads config from chrome.storage.local and:
//   1. Writes it to localStorage so inject.js (MAIN world) can read it on load
//   2. Dispatches a custom event so inject.js can pick up live changes

(function () {
  "use strict";

  var STORAGE_KEY = "gpmConfig";
  var LS_KEY = "__gpm_config";

  function applyConfig(cfg) {
    // Write to localStorage for inject.js to read on next page load
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(cfg));
    } catch (e) {/* ignore */}

    // Dispatch live update event for inject.js already running on the page
    try {
      window.dispatchEvent(new CustomEvent("gpm-config-update", { detail: cfg }));
    } catch (e) {/* ignore */}
  }

  // Default config — must match inject.js defaults
  var DEFAULT_CFG = {
    invertLeftY:  false,
    invertLeftX:  false,
    invertRightY: false,
    invertRightX: false,
    deadzone:     0.0,
    sensitivity:  1.0
  };

  // On script load: fetch saved config and push to page.
  // If nothing is saved yet, push defaults so inject.js never relies on its
  // own hardcoded values and always reflects what the user has set.
  chrome.storage.local.get(STORAGE_KEY, function (result) {
    var cfg = (result && result[STORAGE_KEY]) ? result[STORAGE_KEY] : DEFAULT_CFG;
    applyConfig(cfg);
  });

  // Listen for storage changes (popup changed a setting)
  chrome.storage.onChanged.addListener(function (changes, area) {
    if (area === "local" && changes[STORAGE_KEY]) {
      applyConfig(changes[STORAGE_KEY].newValue);
    }
  });

})();
