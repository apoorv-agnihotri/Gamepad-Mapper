// Gamepad Axis Inverter – inject.js
// Runs in MAIN world. Patches Gamepad.prototype.axes to apply:
//   - per-axis inversion (left/right stick, X/Y independently)
//   - deadzone (rescales range above threshold back to 0–1)
//   - sensitivity multiplier (clamped to [-1, 1])
//
// Config arrives via:
//   1. localStorage "__gpm_config" written by bridge.js on page load
//   2. Custom event "gpm-config-update" dispatched by bridge.js on live change

(function () {
  "use strict";

  // ── Defaults: everything OFF until the user explicitly enables something ──────
  // (bridge.js pushes the real saved config on every page load)
  var cfg = {
    invertLeftY:  false,
    invertLeftX:  false,
    invertRightY: false,
    invertRightX: false,
    deadzone:     0.0,
    sensitivity:  1.0
  };

  // ── Load config persisted by bridge.js into localStorage ────────────────────
  function loadConfig() {
    try {
      var raw = localStorage.getItem("__gpm_config");
      if (!raw) return;
      var p = JSON.parse(raw);
      if (p.invertLeftY  !== undefined) cfg.invertLeftY  = p.invertLeftY;
      if (p.invertLeftX  !== undefined) cfg.invertLeftX  = p.invertLeftX;
      if (p.invertRightY !== undefined) cfg.invertRightY = p.invertRightY;
      if (p.invertRightX !== undefined) cfg.invertRightX = p.invertRightX;
      if (p.deadzone     !== undefined) cfg.deadzone     = p.deadzone;
      if (p.sensitivity  !== undefined) cfg.sensitivity  = p.sensitivity;
    } catch (e) {/* ignore */}
  }
  loadConfig();

  // ── Live updates from bridge.js ──────────────────────────────────────────────
  window.addEventListener("gpm-config-update", function (e) {
    try {
      var d = e.detail || {};
      if (d.invertLeftY  !== undefined) cfg.invertLeftY  = d.invertLeftY;
      if (d.invertLeftX  !== undefined) cfg.invertLeftX  = d.invertLeftX;
      if (d.invertRightY !== undefined) cfg.invertRightY = d.invertRightY;
      if (d.invertRightX !== undefined) cfg.invertRightX = d.invertRightX;
      if (d.deadzone     !== undefined) cfg.deadzone     = d.deadzone;
      if (d.sensitivity  !== undefined) cfg.sensitivity  = d.sensitivity;
    } catch (e2) {/* ignore */}
  });

  // ── Axis transform: deadzone → sensitivity → optional invert ────────────────
  function transform(v, invert) {
    var dz   = cfg.deadzone;
    var sens = cfg.sensitivity;
    var sign = v < 0 ? -1 : 1;
    var abs  = Math.abs(v);
    // Rescale: dead zone zeroed, above threshold linearly mapped back to 0–1
    var out = abs < dz ? 0 : sign * ((abs - dz) / (1 - dz));
    // Apply sensitivity and clamp
    out = Math.max(-1, Math.min(1, out * sens));
    return invert ? -out : out;
  }

  // ── Patch Gamepad.prototype.axes ─────────────────────────────────────────────
  // Standard axis mapping (Gamepad API):
  //   0 = Left Stick X
  //   1 = Left Stick Y
  //   2 = Right Stick X
  //   3 = Right Stick Y
  var axesDesc = Object.getOwnPropertyDescriptor(Gamepad.prototype, "axes");
  if (axesDesc && axesDesc.get) {
    var origGet = axesDesc.get;
    Object.defineProperty(Gamepad.prototype, "axes", {
      get: function () {
        var raw    = origGet.call(this);
        var result = new Array(raw.length);
        for (var i = 0; i < raw.length; i++) {
          switch (i) {
            case 0: result[i] = transform(raw[i], cfg.invertLeftX);  break;
            case 1: result[i] = transform(raw[i], cfg.invertLeftY);  break;
            case 2: result[i] = transform(raw[i], cfg.invertRightX); break;
            case 3: result[i] = transform(raw[i], cfg.invertRightY); break;
            default: result[i] = raw[i]; // pass through any extra axes untouched
          }
        }
        return result;
      },
      configurable: true,
      enumerable:   true
    });
    console.log("[Gamepad Axis Inverter] Active – axes 0-3 patched");
  } else {
    console.warn("[Gamepad Axis Inverter] Could not patch Gamepad.prototype.axes");
  }

})();
