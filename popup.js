const STORAGE_KEY = 'gpmConfig';

// Default: everything off — user explicitly turns on what they need
let cfg = {
  invertLeftY:  false,
  invertLeftX:  false,
  invertRightY: false,
  invertRightX: false,
  deadzone:     0,
  sensitivity:  10    // integer 1–20, display as /10
};

// Element refs
const badge     = document.getElementById('badge');
const stickL    = document.getElementById('stickL');
const stickR    = document.getElementById('stickR');
const footer    = document.getElementById('footer');
const togLY     = document.getElementById('togLY');
const togLX     = document.getElementById('togLX');
const togRY     = document.getElementById('togRY');
const togRX     = document.getElementById('togRX');
const dotLY     = document.getElementById('dotLY');
const dotLX     = document.getElementById('dotLX');
const dotRY     = document.getElementById('dotRY');
const dotRX     = document.getElementById('dotRX');
const dzVal     = document.getElementById('dzVal');
const sensVal   = document.getElementById('sensVal');
const dzSlider  = document.getElementById('dzSlider');
const sensSlider= document.getElementById('sensSlider');

function applyToUI() {
  togLY.classList.toggle('on', cfg.invertLeftY);
  togLX.classList.toggle('on', cfg.invertLeftX);
  togRY.classList.toggle('on', cfg.invertRightY);
  togRX.classList.toggle('on', cfg.invertRightX);
  dotLY.classList.toggle('on', cfg.invertLeftY);
  dotLX.classList.toggle('on', cfg.invertLeftX);
  dotRY.classList.toggle('on', cfg.invertRightY);
  dotRX.classList.toggle('on', cfg.invertRightX);

  dzSlider.value  = cfg.deadzone;
  dzVal.textContent = cfg.deadzone + '%';
  sensSlider.value  = cfg.sensitivity;
  sensVal.textContent = (cfg.sensitivity / 10).toFixed(1) + '\xd7';

  const anyOn = cfg.invertLeftY || cfg.invertLeftX || cfg.invertRightY || cfg.invertRightX;
  footer.textContent = anyOn ? 'AXIS INVERT ACTIVE' : 'ALL AXES NORMAL';
  footer.classList.toggle('off', !anyOn);
}

function saveConfig() {
  if (typeof chrome !== 'undefined' && chrome.storage) {
    // inject.js expects deadzone as 0–1 fraction and sensitivity as multiplier
    const forInject = {
      invertLeftY:  cfg.invertLeftY,
      invertLeftX:  cfg.invertLeftX,
      invertRightY: cfg.invertRightY,
      invertRightX: cfg.invertRightX,
      deadzone:     cfg.deadzone / 100,
      sensitivity:  cfg.sensitivity / 10
    };
    chrome.storage.local.set({ [STORAGE_KEY]: forInject });
  }
}

// Load on open
if (typeof chrome !== 'undefined' && chrome.storage) {
  chrome.storage.local.get(STORAGE_KEY, (res) => {
    if (res && res[STORAGE_KEY]) {
      const s = res[STORAGE_KEY];
      // Convert back from inject format to UI format
      if (s.invertLeftY  !== undefined) cfg.invertLeftY  = s.invertLeftY;
      if (s.invertLeftX  !== undefined) cfg.invertLeftX  = s.invertLeftX;
      if (s.invertRightY !== undefined) cfg.invertRightY = s.invertRightY;
      if (s.invertRightX !== undefined) cfg.invertRightX = s.invertRightX;
      if (s.deadzone     !== undefined) cfg.deadzone     = Math.round(s.deadzone * 100);
      if (s.sensitivity  !== undefined) cfg.sensitivity  = Math.round(s.sensitivity * 10);
    }
    applyToUI();
  });
} else {
  applyToUI();
}

function toggleAxis(axis) {
  if (axis === 'leftY')  cfg.invertLeftY  = !cfg.invertLeftY;
  if (axis === 'leftX')  cfg.invertLeftX  = !cfg.invertLeftX;
  if (axis === 'rightY') cfg.invertRightY = !cfg.invertRightY;
  if (axis === 'rightX') cfg.invertRightX = !cfg.invertRightX;
  applyToUI();
  saveConfig();
}

// Wire up toggles via addEventListener (inline onclick blocked by extension CSP)
togLY.addEventListener('click', () => toggleAxis('leftY'));
togLX.addEventListener('click', () => toggleAxis('leftX'));
togRY.addEventListener('click', () => toggleAxis('rightY'));
togRX.addEventListener('click', () => toggleAxis('rightX'));

dzSlider.addEventListener('input', () => {
  cfg.deadzone = +dzSlider.value;
  dzVal.textContent = cfg.deadzone + '%';
  saveConfig();
});
sensSlider.addEventListener('input', () => {
  cfg.sensitivity = +sensSlider.value;
  sensVal.textContent = (cfg.sensitivity / 10).toFixed(1) + '\xd7';
  saveConfig();
});

// Button → element map (standard Gamepad API button indices)
// 0=A 1=B 2=X 3=Y  12=DUp 13=DDown 14=DLeft 15=DRight
const btnMap = {
  0:  document.getElementById('btnA'),
  1:  document.getElementById('btnB'),
  2:  document.getElementById('btnX'),
  3:  document.getElementById('btnY'),
  12: document.getElementById('dpUp'),
  13: document.getElementById('dpDown'),
  14: document.getElementById('dpLeft'),
  15: document.getElementById('dpRight'),
};

// Gamepad polling
function poll() {
  const gps = navigator.getGamepads ? navigator.getGamepads() : [];
  let gp = null;
  for (const g of gps) { if (g) { gp = g; break; } }

  if (gp) {
    badge.textContent = '● CONNECTED';
    badge.classList.add('on');

    // Sticks
    stickL.style.transform = `translate(${(gp.axes[0]||0)*7}px,${(gp.axes[1]||0)*7}px)`;
    stickR.style.transform = `translate(${(gp.axes[2]||0)*7}px,${(gp.axes[3]||0)*7}px)`;

    // Buttons
    for (const [idx, el] of Object.entries(btnMap)) {
      if (!el) continue;
      const btn = gp.buttons[idx];
      const pressed = btn && (btn.pressed || btn.value > 0.5);
      el.classList.toggle('pressed', pressed);
    }
  } else {
    badge.textContent = '● NO CONTROLLER';
    badge.classList.remove('on');
    stickL.style.transform = '';
    stickR.style.transform = '';
    // Clear all pressed states
    for (const el of Object.values(btnMap)) {
      if (el) el.classList.remove('pressed');
    }
  }
  requestAnimationFrame(poll);
}
poll();
