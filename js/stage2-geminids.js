const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;

const MONTHS_TH = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

const ZODIAC_RING = [
  { name: 'คนคู่',        sym: '♊', angleDeg: 0 },
  { name: 'ปู',          sym: '♋', angleDeg: 30 },
  { name: 'สิงโต',       sym: '♌', angleDeg: 60 },
  { name: 'หญิงสาว',     sym: '♍', angleDeg: 90 },
  { name: 'คันชั่ง',      sym: '♎', angleDeg: 120 },
  { name: 'แมงป่อง',     sym: '♏', angleDeg: 150 },
  { name: 'คนยิงธนู',     sym: '♐', angleDeg: 180 },
  { name: 'แพะทะเล',    sym: '♑', angleDeg: 210 },
  { name: 'คนแบกหม้อน้ำ', sym: '♒', angleDeg: 240 },
  { name: 'ปลา',         sym: '♓', angleDeg: 270 },
  { name: 'แกะ',         sym: '♈', angleDeg: 300 },
  { name: 'วัว',         sym: '♉', angleDeg: 330 },
];

const SHOWERS = {
  geminids: {
    id: 'geminids',
    name: 'ฝนดาวตกเจมินิดส์',
    day: 347,
    orbitAngle: 0,
    radiantAngle: 12 * DEG,
    constellation: 'กลุ่มดาวคนคู่ (Gemini)',
    color: '#34d399',
    zhr: 120,
    radiantUV: { u: 0.48, v: 0.36 },
    stars: [
      { u: 0.44, v: 0.31, r: 3.6, label: 'แคสเตอร์' },
      { u: 0.56, v: 0.35, r: 4.0, label: 'พอลลักซ์' },
      { u: 0.39, v: 0.49, r: 2.5 },
      { u: 0.52, v: 0.53, r: 2.6 },
      { u: 0.33, v: 0.68, r: 2.8 },
      { u: 0.46, v: 0.72, r: 2.5 },
      { u: 0.61, v: 0.67, r: 2.5 },
      { u: 0.29, v: 0.43, r: 2.2 },
    ],
    lines: [[0, 1], [0, 2], [2, 4], [2, 7], [1, 3], [3, 5], [3, 6]],
  },
  perseids: {
    id: 'perseids',
    name: 'ฝนดาวตกเพอร์เซอิดส์',
    day: 223,
    orbitAngle: ((223 - 347) / 365) * Math.PI * 2,
    radiantAngle: 330 * DEG,
    constellation: 'กลุ่มดาวเพอร์ซีอุส (Perseus)',
    color: '#38bdf8',
    zhr: 100,
    radiantUV: { u: 0.48, v: 0.33 },
    stars: [
      { u: 0.48, v: 0.33, r: 3.2, label: 'จุดกระจาย' },
      { u: 0.52, v: 0.47, r: 3.8, label: 'เมอร์แฟก' },
      { u: 0.40, v: 0.55, r: 3.4, label: 'อัลกอล' },
      { u: 0.61, v: 0.60, r: 2.6 },
      { u: 0.67, v: 0.73, r: 2.4 },
      { u: 0.34, v: 0.69, r: 2.3 },
    ],
    lines: [[0, 1], [1, 2], [2, 5], [1, 3], [3, 4]],
  },
  leonids: {
    id: 'leonids',
    name: 'ฝนดาวตกลีโอนิดส์',
    day: 320,
    orbitAngle: ((320 - 347) / 365) * Math.PI * 2,
    radiantAngle: 60 * DEG,
    constellation: 'กลุ่มดาวสิงโต (Leo)',
    color: '#fbbf24',
    zhr: 20,
    radiantUV: { u: 0.42, v: 0.42 },
    stars: [
      { u: 0.35, v: 0.33, r: 2.6 },
      { u: 0.43, v: 0.28, r: 2.7 },
      { u: 0.48, v: 0.37, r: 3.1, label: 'อัลจีบา' },
      { u: 0.44, v: 0.49, r: 2.6 },
      { u: 0.45, v: 0.64, r: 4.0, label: 'เรกูลัส' },
      { u: 0.67, v: 0.52, r: 2.8 },
      { u: 0.76, v: 0.61, r: 3.3, label: 'เดเนโบลา' },
    ],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6], [4, 6]],
  },
};

// รหัสผ่าน 4 หลักสำหรับปลดล็อกแต่ละตา
const GAME_ROUNDS = {
  '1412': {
    code: '1412',
    title: 'ตาที่ 1 : อุ่นเครื่องสายลับ',
    targetCatch: 2,
    waveTotal: 4,
    waveImpostors: 1,
    waveSec: 10.0,
    maxTraces: 3,
    showConstLines: true,
    showRadiantHint: true,
    minMissNorm: 0.17,
    maxMissNorm: 0.34,
    practice: false,
  },
  '3200': {
    code: '3200',
    title: 'ตาที่ 2 : สายลับเต็มตัว',
    targetCatch: 3,
    waveTotal: 5,
    waveImpostors: 1,
    waveSec: 8.5,
    maxTraces: 3,
    showConstLines: true,
    showRadiantHint: false,
    minMissNorm: 0.13,
    maxMissNorm: 0.27,
    practice: false,
  },
  '0999': {
    code: '0999',
    title: 'ตาที่ 3 : รอบชิงแชมป์ (ปิดเส้นกลุ่มดาว)',
    targetCatch: 3,
    waveTotal: 5,
    waveImpostors: 1,
    waveSec: 7.5,
    maxTraces: 3,
    showConstLines: false,
    showRadiantHint: false,
    minMissNorm: 0.12,
    maxMissNorm: 0.25,
    practice: false,
  },
  '0000': {
    code: '0000',
    title: 'โหมดฝึกซ้อมอิสระ',
    targetCatch: 2,
    waveTotal: 4,
    waveImpostors: 1,
    waveSec: 10.0,
    maxTraces: 3,
    showConstLines: true,
    showRadiantHint: true,
    minMissNorm: 0.16,
    maxMissNorm: 0.32,
    practice: true,
  },
};

const BAYER4 = [
  [ 0,  8,  2, 10],
  [12,  4, 14,  6],
  [ 3, 11,  1,  9],
  [15,  7, 13,  5],
];

let cleanupFns = [];
let rafId = null;
let ctxRef = null;

function ensureStage2Styles() {
  if (document.getElementById('s2-module-styles')) return;
  const style = document.createElement('style');
  style.id = 's2-module-styles';
  style.textContent = `
    .s2-wrap {
      display: flex;
      flex-direction: column;
      gap: 8px;
      width: 100%;
      height: 100%;
      min-height: 0;
    }
    .s2-topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      flex-shrink: 0;
    }
    .s2-wrap.focus-mobile .s2-topbar {
      display: none;
    }
    .s2-tabgroup {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .s2-tabbtn {
      background: var(--panel-soft);
      color: var(--text-dim);
      border: 1.5px solid var(--border);
      border-radius: 8px;
      padding: 6px 13px;
      font: inherit;
      font-size: 0.9em;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.14s ease;
    }
    .s2-tabbtn:hover { border-color: var(--emerald); color: #fff; }
    .s2-tabbtn.active {
      background: rgba(52, 211, 153, 0.22);
      border-color: var(--emerald);
      color: #a7f3d0;
      box-shadow: 0 0 12px rgba(52, 211, 153, 0.24);
    }
    .s2-tabbtn.game-active {
      background: rgba(251, 113, 133, 0.24);
      border-color: var(--coral);
      color: #fecdd3;
      box-shadow: 0 0 12px rgba(251, 113, 133, 0.28);
    }
    .s2-body {
      flex: 1;
      min-height: 0;
      display: flex;
    }
    .s2-t1-grid {
      display: grid;
      grid-template-columns: minmax(320px, 46%) 1fr;
      grid-template-rows: 1fr auto;
      gap: 10px;
      width: 100%;
      height: 100%;
      min-height: 0;
    }
    .s2-orbit-panel { grid-column: 1; grid-row: 1; }
    .s2-sky-panel   { grid-column: 2; grid-row: 1; }
    .s2-t1-ctrl     { grid-column: 1 / span 2; grid-row: 2; padding: 9px 12px; gap: 8px; }
    .s2-ctrl-flex {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
    }
    .s2-slider-box {
      flex: 1;
      min-width: 220px;
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .s2-game-shell {
      position: relative;
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 100%;
      min-height: 0;
      background: var(--panel-bg);
      border: 2px solid var(--border);
      border-radius: var(--radius);
      overflow: hidden;
    }
    .s2-game-shell.hud-collapsed .hud-top {
      display: none;
    }
    .s2-wave-track {
      width: 100%;
      height: 5px;
      background: #0f172a;
      flex-shrink: 0;
    }
    .s2-wave-fill {
      height: 100%;
      width: 100%;
      background: linear-gradient(90deg, #fb7185, #fbbf24, #34d399);
      transition: width 0.05s linear;
    }
    .s2-passcode-wrap {
      margin: auto;
      width: min(370px, 92%);
      background: rgba(11, 19, 38, 0.96);
      border: 2px solid var(--border-hi);
      border-radius: 16px;
      padding: 20px 18px;
      text-align: center;
      display: flex;
      flex-direction: column;
      gap: 12px;
      box-shadow: 0 12px 36px rgba(0, 0, 0, 0.55);
    }
    .s2-passcode-wrap h2 { color: var(--sun); font-size: 1.25em; }
    .s2-passcode-wrap p { color: var(--text-dim); font-size: 0.9em; line-height: 1.45; }
    .s2-code-display {
      display: flex;
      justify-content: center;
      gap: 10px;
      margin: 4px 0;
    }
    .s2-code-slot {
      width: 48px;
      height: 54px;
      border-radius: 10px;
      border: 2px solid var(--border-hi);
      background: #060b18;
      color: #ffffff;
      font-size: 1.65em;
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: center;
      font-variant-numeric: tabular-nums;
    }
    .s2-code-slot.filled { border-color: var(--cyan); color: var(--sun); }
    .s2-code-err {
      min-height: 20px;
      color: var(--coral);
      font-weight: 700;
      font-size: 0.88em;
    }
    .s2-keypad {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
    }
    .s2-key {
      background: var(--panel-soft);
      color: #f8fafc;
      border: 1.5px solid var(--border-hi);
      border-radius: 10px;
      padding: 12px 0;
      font: inherit;
      font-size: 1.2em;
      font-weight: 800;
      cursor: pointer;
      transition: transform 0.08s ease, background 0.12s ease;
    }
    .s2-key:active { transform: scale(0.95); background: #1e3a5f; }
    .s2-key.key-del { color: #fca5a5; }
    .s2-key.key-go  {
      background: linear-gradient(180deg, #10b981 0%, #059669 100%);
      border-color: #6ee7b7;
      color: #03150e;
    }

    .s2-game-footer {
      background: rgba(9, 15, 30, 0.96);
      border-top: 2px solid var(--border);
      padding: 8px 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      flex-shrink: 0;
    }
    .s2-catch-btn {
      background: linear-gradient(180deg, #fb7185 0%, #e11d48 100%);
      color: #ffffff;
      border: 2px solid #fda4af;
      border-radius: 10px;
      padding: 8px 18px;
      font: inherit;
      font-size: 1em;
      font-weight: 800;
      cursor: pointer;
      box-shadow: 0 0 16px rgba(244, 63, 94, 0.4);
      transition: all 0.12s ease;
    }
    .s2-catch-btn:disabled {
      opacity: 0.4;
      cursor: not-allowed;
      box-shadow: none;
    }
    .s2-catch-btn:not(:disabled):active { transform: scale(0.96); }

    .s2-victory-overlay {
      position: absolute;
      inset: 0;
      background: rgba(4, 8, 20, 0.78);
      backdrop-filter: blur(4px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 30;
      padding: 14px;
    }
    .s2-victory-card {
      width: min(410px, 100%);
      background: linear-gradient(180deg, #0f1d38 0%, #091124 100%);
      border: 3px solid var(--sun);
      border-radius: 18px;
      padding: 18px 16px;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      box-shadow: 0 0 36px rgba(251, 191, 36, 0.35);
    }
    .s2-victory-title {
      color: var(--emerald);
      font-size: 1.25em;
      font-weight: 800;
      letter-spacing: 0.04em;
    }
    .s2-victory-time {
      font-size: 2.35em;
      font-weight: 800;
      color: var(--sun);
      font-variant-numeric: tabular-nums;
      line-height: 1.1;
      text-shadow: 0 0 18px rgba(251, 191, 36, 0.45);
    }
    .s2-standup-banner {
      width: 100%;
      background: rgba(52, 211, 153, 0.18);
      border: 1.5px solid var(--emerald);
      color: #a7f3d0;
      border-radius: 10px;
      padding: 8px 10px;
      font-weight: 800;
      font-size: 0.96em;
    }
    .badge.coral { border-color: rgba(251, 113, 133, 0.75); color: #fecdd3; }
    .badge.emerald { border-color: rgba(52, 211, 153, 0.75); color: #a7f3d0; }

    @keyframes s2Shake {
      0%, 100% { transform: translateX(0); }
      25% { transform: translateX(-6px); }
      75% { transform: translateX(6px); }
    }
    .s2-shake { animation: s2Shake 0.25s ease; }

    @media (max-width: 640px) {
      .s2-t1-grid {
        grid-template-columns: 1fr;
        grid-template-rows: 270px 290px auto;
      }
      .s2-orbit-panel { grid-column: 1; grid-row: 1; }
      .s2-sky-panel   { grid-column: 1; grid-row: 2; }
      .s2-t1-ctrl     { grid-column: 1; grid-row: 3; }
      .s2-game-shell  { min-height: 460px; }
      .s2-game-shell .canvas-wrap { min-height: 340px; }
    }
  `;
  document.head.appendChild(style);
}

function dayToThaiDate(dayIndex) {
  let d = ((Math.round(dayIndex) % 365) + 365) % 365;
  for (let m = 0; m < 12; m++) {
    if (d < MONTH_DAYS[m]) return `${d + 1} ${MONTHS_TH[m]}`;
    d -= MONTH_DAYS[m];
  }
  return '31 ธ.ค.';
}

function dayDiff(a, b) {
  const diff = Math.abs(((a - b) % 365 + 365) % 365);
  return Math.min(diff, 365 - diff);
}

function createSunSprite(size = 34) {
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  const g = c.getContext('2d');
  const half = size / 2, r = half - 2.5;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x + 0.5 - half) / r, dy = (y + 0.5 - half) / r;
      const d = Math.hypot(dx, dy);
      if (d > 1.1) continue;
      const bayer = BAYER4[y & 3][x & 3] / 16;
      const shade = d + (bayer - 0.5) * 0.16;
      if (d > 1.0) { if (shade < 1.04) { g.fillStyle = '#f97316'; g.fillRect(x, y, 1, 1); } continue; }
      if (shade < 0.38) g.fillStyle = '#fffbeb';
      else if (shade < 0.68) g.fillStyle = '#fde047';
      else if (shade < 0.88) g.fillStyle = '#f59e0b';
      else g.fillStyle = '#ea580c';
      g.fillRect(x, y, 1, 1);
    }
  }
  return c;
}

function renderEarthSprite(canvas, lightX, lightY, spin) {
  const size = canvas.width;
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, size, size);
  const half = size / 2, r = half - 1.2;
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const nx = (px + 0.5 - half) / r;
      const ny = -(py + 0.5 - half) / r;
      const rr = nx * nx + ny * ny;
      if (rr > 1) continue;
      const nz = Math.sqrt(1 - rr);
      const lon = Math.atan2(nx, nz) + spin;
      const lat = Math.asin(ny);
      const cont = Math.sin(lon * 2.2) * Math.cos(lat * 2.2) + 0.5 * Math.cos(lon * 3.6 - lat * 1.8);
      const cloud = Math.sin(lon * 3.1 + Math.sin(lat * 4)) * Math.cos(lat * 2.7);
      const dot = nx * lightX + ny * lightY + nz * 0.22;
      const bayer = (BAYER4[py & 3][px & 3] / 16) - 0.5;
      const lit = dot + bayer * 0.24;
      const isCloud = cloud > 0.65;
      const isLand = cont > 0.22;

      if (lit < -0.05) g.fillStyle = isCloud ? '#334155' : isLand ? '#172554' : '#0b1533';
      else if (lit < 0.14) g.fillStyle = isCloud ? '#94a3b8' : isLand ? '#15803d' : '#1d4ed8';
      else if (isCloud) g.fillStyle = '#f1f5f9';
      else if (isLand) g.fillStyle = cont > 0.7 ? '#84cc16' : '#22c55e';
      else g.fillStyle = lit > 0.6 ? '#38bdf8' : '#0284c7';
      g.fillRect(px, py, 1, 1);
    }
  }
}

function drawAnimatedTrophy(canvas, t) {
  if (!canvas) return;
  const g = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  g.clearRect(0, 0, w, h);

  const bob = Math.round(Math.sin(t * 5.2) * 4);
  const px = 4;
  const ox = Math.floor(w / 2);
  const oy = Math.floor(h / 2) + bob;

  const rect = (gx, gy, gw, gh, col) => {
    g.fillStyle = col;
    g.fillRect(ox + gx * px, oy + gy * px, gw * px, gh * px);
  };

  const pulse = 0.22 + 0.16 * Math.sin(t * 6);
  const glow = g.createRadialGradient(ox, oy, 4, ox, oy, 42);
  glow.addColorStop(0, `rgba(251, 191, 36, ${pulse + 0.25})`);
  glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
  g.fillStyle = glow;
  g.beginPath();
  g.arc(ox, oy, 42, 0, Math.PI * 2);
  g.fill();

  rect(-7, -5, 2, 4, '#f59e0b');
  rect(-6, -1, 2, 1, '#d97706');
  rect(5, -5, 2, 4, '#f59e0b');
  rect(4, -1, 2, 1, '#d97706');

  rect(-5, -6, 10, 6, '#fbbf24');
  rect(-4, 0, 8, 2, '#f59e0b');
  rect(-2, 2, 4, 2, '#d97706');
  const shineX = -4 + Math.floor(((t * 6) % 9));
  rect(-3, -5, 2, 4, '#fef08a');
  if (shineX >= -4 && shineX <= 3) rect(shineX, -5, 1, 5, '#ffffff');

  rect(-1, 4, 2, 3, '#fbbf24');
  rect(-4, 7, 8, 2, '#b45309');
  rect(-5, 9, 10, 2, '#78350f');

  const sparkles = [
    { x: -9, y: -7, p: 0 },
    { x: 8,  y: -8, p: 1.5 },
    { x: -8, y: 4,  p: 3.1 },
    { x: 9,  y: 3,  p: 4.5 },
  ];
  for (const sp of sparkles) {
    if (Math.sin(t * 7 + sp.p) > 0) {
      rect(sp.x, sp.y, 1, 1, '#ffffff');
      rect(sp.x - 1, sp.y, 1, 1, '#fde047');
      rect(sp.x + 1, sp.y, 1, 1, '#fde047');
      rect(sp.x, sp.y - 1, 1, 1, '#fde047');
      rect(sp.x, sp.y + 1, 1, 1, '#fde047');
    }
  }
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1;
  const lenSq = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function generateWaveMeteors(roundCfg) {
  const radU = SHOWERS.geminids.radiantUV.u;
  const radV = SHOWERS.geminids.radiantUV.v;
  const meteors = [];
  const usedAngles = [];

  const pickSeparatedAngle = () => {
    for (let tries = 0; tries < 40; tries++) {
      const a = Math.random() * Math.PI * 2;
      if (usedAngles.every((ua) => Math.abs(Math.atan2(Math.sin(a - ua), Math.cos(a - ua))) > 0.55)) {
        usedAngles.push(a);
        return a;
      }
    }
    const a = Math.random() * Math.PI * 2;
    usedAngles.push(a);
    return a;
  };

  const numTrue = roundCfg.waveTotal - roundCfg.waveImpostors;

  for (let i = 0; i < numTrue; i++) {
    const ang = pickSeparatedAngle();
    const ux = Math.cos(ang);
    const uy = Math.sin(ang);
    const dist = 0.14 + Math.random() * 0.16;
    const len = 0.10 + Math.random() * 0.05;

    let maxK = dist + len;
    if (ux > 0) maxK = Math.min(maxK, (0.94 - radU) / ux);
    if (ux < 0) maxK = Math.min(maxK, (0.06 - radU) / ux);
    if (uy > 0) maxK = Math.min(maxK, (0.86 - radV) / uy);
    if (uy < 0) maxK = Math.min(maxK, (0.12 - radV) / uy);
    const safeHeadDist = Math.max(0.18, maxK);
    const safeTailDist = Math.max(0.08, safeHeadDist - len);

    meteors.push({
      id: 0,
      isImpostor: false,
      tailU: radU + ux * safeTailDist,
      tailV: radV + uy * safeTailDist,
      headU: radU + ux * safeHeadDist,
      headV: radV + uy * safeHeadDist,
      traced: false,
      traceLen: 0,
      status: 'active',
    });
  }

  for (let i = 0; i < roundCfg.waveImpostors; i++) {
    const ang = pickSeparatedAngle();
    const dist = 0.17 + Math.random() * 0.18;
    const midU = Math.max(0.16, Math.min(0.84, radU + Math.cos(ang) * dist));
    const midV = Math.max(0.18, Math.min(0.78, radV + Math.sin(ang) * dist));

    const missDist = roundCfg.minMissNorm + Math.random() * (roundCfg.maxMissNorm - roundCfg.minMissNorm);
    const side = Math.random() < 0.5 ? 1 : -1;
    const perpAng = ang + side * (Math.PI / 2);
    const fakeRadU = radU + Math.cos(perpAng) * missDist;
    const fakeRadV = radV + Math.sin(perpAng) * missDist;

    let dx = midU - fakeRadU;
    let dy = midV - fakeRadV;
    const mag = Math.hypot(dx, dy) || 1;
    dx /= mag; dy /= mag;

    const len = 0.11 + Math.random() * 0.05;
    const tailU = midU - dx * len * 0.45;
    const tailV = midV - dy * len * 0.45;
    const headU = tailU + dx * len;
    const headV = tailV + dy * len;

    meteors.push({
      id: 0,
      isImpostor: true,
      tailU, tailV,
      headU, headV,
      traced: false,
      traceLen: 0,
      status: 'active',
    });
  }

  for (let i = meteors.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [meteors[i], meteors[j]] = [meteors[j], meteors[i]];
  }
  meteors.forEach((m, idx) => { m.id = idx + 1; });
  return meteors;
}

export function mount(container, ctx) {
  ctxRef = ctx;
  cleanupFns = [];
  ensureStage2Styles();

  const state = {
    mode: 'teach',
    dayOfYear: 347,
    cleanT1: false,
    t1Opts: {
      zodiac: true,
      phaethon: false,
      others: false,
      constLines: true,
      radiantLines: true,
    },
    skyMeteors: [],

    // โหมดเกมสายลับจับแกะ
    passInput: '',
    passError: '',
    activeRound: null,
    gameMeteors: [],
    selectedId: null,
    startTimeMs: 0,
    waveTimerSec: 10.0,
    caughtTotal: 0,
    tracesLeft: 3,
    penaltySec: 0,
    wrongCount: 0,
    finished: false,
    finalTimeSec: 0,
    finishClockStr: '',
    floatFeedback: null,
    victoryMeteors: [],
    hudCollapsed: false,
    focusMobile: false,
  };

  const sunSprite = createSunSprite(34);
  const earthSprite = document.createElement('canvas');
  earthSprite.width = 28;
  earthSprite.height = 28;

  const ambientStars = Array.from({ length: 65 }, (_, i) => ({
    x: Math.abs((Math.sin(i * 127.1 + 1.3) * 43758.5453) % 1),
    y: Math.abs((Math.sin(i * 269.5 + 2.7) * 19432.1234) % 1),
    cross: i % 6 === 0,
    phase: i * 0.8,
  }));

  const dustParticles = Array.from({ length: 70 }, (_, i) => ({
    t: i / 70,
    spread: (Math.sin(i * 91.7) * 0.5) * 0.08,
    size: i % 3 === 0 ? 2.4 : 1.6,
  }));

  function resizeCanvas(canvas) {
    if (!canvas) return false;
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(rect.width * dpr);
    const h = Math.round(rect.height * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    return true;
  }

  function clearLocalCleanups() {
    cleanupFns.forEach((fn) => fn());
    cleanupFns = [];
  }

  function addEv(el, type, fn) {
    el.addEventListener(type, fn);
    cleanupFns.push(() => el.removeEventListener(type, fn));
  }

  function getActiveShower() {
    if (dayDiff(state.dayOfYear, SHOWERS.geminids.day) <= 10) return SHOWERS.geminids;
    if (state.t1Opts.others) {
      if (dayDiff(state.dayOfYear, SHOWERS.perseids.day) <= 10) return SHOWERS.perseids;
      if (dayDiff(state.dayOfYear, SHOWERS.leonids.day) <= 10) return SHOWERS.leonids;
    }
    return null;
  }

  function drawStarfield(g, w, h, t) {
    for (const s of ambientStars) {
      const sx = Math.floor(s.x * w);
      const sy = Math.floor(s.y * h);
      const a = 0.4 + 0.45 * Math.sin(t * 2.1 + s.phase);
      if (s.cross) {
        g.fillStyle = `rgba(224, 242, 254, ${a})`;
        g.fillRect(sx, sy, 2, 2);
        g.fillStyle = `rgba(125, 211, 252, ${a * 0.5})`;
        g.fillRect(sx - 2, sy, 2, 2); g.fillRect(sx + 2, sy, 2, 2);
        g.fillRect(sx, sy - 2, 2, 2); g.fillRect(sx, sy + 2, 2, 2);
      } else {
        g.fillStyle = `rgba(203, 213, 225, ${a * 0.65})`;
        g.fillRect(sx, sy, 2, 2);
      }
    }
  }

  function renderLayout() {
    clearLocalCleanups();

    container.innerHTML = `
      <div class="s2-wrap ${state.focusMobile ? 'focus-mobile' : ''}">
        <div class="s2-topbar">
          <div class="s2-tabgroup">
            <button class="s2-tabbtn ${state.mode === 'teach' ? 'active' : ''}" data-mode="teach" type="button">
              ☄️ 1. วงโคจร &amp; จุดกระจาย (โหมดบรรยาย)
            </button>
            <button class="s2-tabbtn ${state.mode === 'game' ? 'game-active' : ''}" data-mode="game" type="button">
              🕵️ 2. สนามแข่ง : สายลับจับแกะ (ใส่รหัส)
            </button>
          </div>
          <span id="s2StatusPill" class="badge emerald">14 ธ.ค. • ฝนดาวตกเจมินิดส์</span>
        </div>
        <div id="s2Body" class="s2-body"></div>
      </div>
    `;

    container.querySelectorAll('.s2-tabbtn').forEach((btn) => {
      addEv(btn, 'click', () => {
        if (state.mode === btn.dataset.mode) return;
        state.mode = btn.dataset.mode;
        if (state.mode === 'teach') state.focusMobile = false;
        renderLayout();
      });
    });

    if (state.mode === 'teach') setupTeachMode();
    else setupGameMode();
  }

  // ===================== MODE 1: TEACH =====================
  let t1Dom = null;

  function setupTeachMode() {
    const body = container.querySelector('#s2Body');
    body.innerHTML = `
      <div class="s2-t1-grid">
        <section class="panel s2-orbit-panel">
          <div class="canvas-wrap">
            <canvas id="s2OrbitCanvas" class="sim-canvas"></canvas>
            <div class="hud-top">
              <span class="badge cyan">วงโคจรโลก &amp; สายธารฝุ่น 3200 ฟีทอน</span>
              <span id="s2NightZodiac" class="badge sun">กลางคืนหันไปฝั่ง: ♊ คนคู่</span>
            </div>
          </div>
        </section>

        <section class="panel s2-sky-panel">
          <div class="canvas-wrap">
            <canvas id="s2SkyCanvas" class="sim-canvas"></canvas>
            <div class="hud-top">
              <span id="s2SkyTitle" class="badge emerald">จุดกระจาย: กลุ่มดาวคนคู่ (Gemini)</span>
              <span id="s2ZhrBadge" class="badge sun">อัตราตก ~120 ดวง/ชม.</span>
            </div>
          </div>
        </section>

        <section class="panel s2-t1-ctrl">
          <div class="s2-ctrl-flex">
            <div class="s2-slider-box">
              <div class="slider-label">
                <span>📅 แตะ/ลากบนวงโคจร หรือเลื่อนแถบวันที่</span>
                <span id="s2DateVal" class="slider-val">14 ธ.ค.</span>
              </div>
              <input id="s2DaySlider" type="range" min="0" max="364" step="1" value="${state.dayOfYear}" />
            </div>

            <div class="hud-group">
              <button class="mini-btn s2-jump" data-day="347" type="button">⭐ 14 ธ.ค. เจมินิดส์</button>
              <button class="mini-btn s2-jump" data-day="223" data-other="1" type="button">12 ส.ค. เพอร์เซอิดส์</button>
              <button class="mini-btn s2-jump" data-day="320" data-other="1" type="button">17 พ.ย. ลีโอนิดส์</button>
            </div>

            <div class="hud-group">
              <button id="s2CleanT1" class="mini-btn" type="button">✨ โหมดคลีน</button>
              <button class="mini-btn s2-opt" data-opt="zodiac" type="button">วงแหวน 12 ราศี</button>
              <button class="mini-btn s2-opt" data-opt="phaethon" type="button">3200 ฟีทอน</button>
              <button class="mini-btn s2-opt" data-opt="others" type="button">สายธารเดือนอื่น</button>
              <button class="mini-btn s2-opt" data-opt="constLines" type="button">เส้นกลุ่มดาว</button>
              <button class="mini-btn s2-opt" data-opt="radiantLines" type="button">เส้นย้อนจุดกระจาย</button>
            </div>
          </div>
        </section>
      </div>
    `;

    t1Dom = {
      orbitCanvas: body.querySelector('#s2OrbitCanvas'),
      skyCanvas: body.querySelector('#s2SkyCanvas'),
      daySlider: body.querySelector('#s2DaySlider'),
      dateVal: body.querySelector('#s2DateVal'),
      nightZodiac: body.querySelector('#s2NightZodiac'),
      skyTitle: body.querySelector('#s2SkyTitle'),
      zhrBadge: body.querySelector('#s2ZhrBadge'),
      cleanBtn: body.querySelector('#s2CleanT1'),
      optBtns: body.querySelectorAll('.s2-opt'),
      statusPill: container.querySelector('#s2StatusPill'),
    };
    t1Dom.octx = t1Dom.orbitCanvas.getContext('2d');
    t1Dom.sctx = t1Dom.skyCanvas.getContext('2d');

    const ro = new ResizeObserver(() => {
      resizeCanvas(t1Dom.orbitCanvas);
      resizeCanvas(t1Dom.skyCanvas);
    });
    ro.observe(t1Dom.orbitCanvas);
    ro.observe(t1Dom.skyCanvas);
    cleanupFns.push(() => ro.disconnect());

    function syncT1UI() {
      t1Dom.dateVal.textContent = dayToThaiDate(state.dayOfYear);
      t1Dom.daySlider.value = String(Math.round(state.dayOfYear));

      const orbitAngleDeg = ((((state.dayOfYear - 347) / 365) * 360) % 360 + 360) % 360;
      const zIdx = Math.round(orbitAngleDeg / 30) % 12;
      const z = ZODIAC_RING[zIdx];
      t1Dom.nightZodiac.textContent = `กลางคืนหันไปฝั่ง: ${z.sym} ${z.name}`;

      const shower = getActiveShower();
      if (shower) {
        const proximity = Math.max(0.25, 1 - dayDiff(state.dayOfYear, shower.day) / 11);
        const estZhr = Math.round(shower.zhr * proximity);
        t1Dom.skyTitle.textContent = `จุดกระจาย: ${shower.constellation}`;
        t1Dom.zhrBadge.textContent = `อัตราตก ~${estZhr} ดวง/ชม.`;
        t1Dom.statusPill.textContent = `${dayToThaiDate(state.dayOfYear)} • ชนสายธาร${shower.name}`;
        t1Dom.statusPill.className = 'badge emerald';
      } else {
        t1Dom.skyTitle.textContent = `ท้องฟ้ากลางคืนฝั่ง ${z.sym} ${z.name}`;
        t1Dom.zhrBadge.textContent = 'ดาวตกประปราย (นอกสายธารฝุ่น)';
        t1Dom.statusPill.textContent = `${dayToThaiDate(state.dayOfYear)} • อยู่นอกสายธารฝุ่นหลัก`;
        t1Dom.statusPill.className = 'badge cyan';
      }

      t1Dom.cleanBtn.classList.toggle('clean-active', state.cleanT1);
      t1Dom.optBtns.forEach((btn) => {
        const k = btn.dataset.opt;
        btn.classList.toggle('active', !state.cleanT1 && state.t1Opts[k]);
      });
    }

    addEv(t1Dom.daySlider, 'input', () => {
      state.dayOfYear = Number(t1Dom.daySlider.value);
      syncT1UI();
    });

    body.querySelectorAll('.s2-jump').forEach((btn) => {
      addEv(btn, 'click', () => {
        state.dayOfYear = Number(btn.dataset.day);
        if (btn.dataset.other) {
          state.cleanT1 = false;
          state.t1Opts.others = true;
        }
        syncT1UI();
      });
    });

    addEv(t1Dom.cleanBtn, 'click', () => {
      state.cleanT1 = !state.cleanT1;
      syncT1UI();
    });

    t1Dom.optBtns.forEach((btn) => {
      addEv(btn, 'click', () => {
        const k = btn.dataset.opt;
        if (state.cleanT1) state.cleanT1 = false;
        state.t1Opts[k] = !state.t1Opts[k];
        syncT1UI();
      });
    });

    let draggingEarth = false;
    const updateEarthAngle = (e) => {
      const rect = t1Dom.orbitCanvas.getBoundingClientRect();
      const dx = e.clientX - rect.left - rect.width * 0.5;
      const dy = e.clientY - rect.top - rect.height * 0.52;
      let ang = Math.atan2(-dy, dx);
      if (ang < 0) ang += Math.PI * 2;
      state.dayOfYear = (347 + (ang / (Math.PI * 2)) * 365) % 365;
      syncT1UI();
    };
    addEv(t1Dom.orbitCanvas, 'pointerdown', (e) => {
      draggingEarth = true;
      t1Dom.orbitCanvas.setPointerCapture(e.pointerId);
      updateEarthAngle(e);
    });
    addEv(t1Dom.orbitCanvas, 'pointermove', (e) => {
      if (!draggingEarth) return;
      updateEarthAngle(e);
    });
    addEv(t1Dom.orbitCanvas, 'pointerup', () => { draggingEarth = false; });
    addEv(t1Dom.orbitCanvas, 'pointercancel', () => { draggingEarth = false; });

    syncT1UI();
  }

  function drawTeachMode(t, dt) {
    if (!t1Dom) return;
    const ledBoost = ctxRef.isLedMode() ? 1.3 : 1;
    const show = (k) => !state.cleanT1 && state.t1Opts[k];
    const shower = getActiveShower();

    if (resizeCanvas(t1Dom.orbitCanvas)) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = t1Dom.orbitCanvas.width / dpr;
      const h = t1Dom.orbitCanvas.height / dpr;
      const g = t1Dom.octx;
      g.save();
      g.scale(dpr, dpr);
      g.clearRect(0, 0, w, h);
      drawStarfield(g, w, h, t);

      const cx = w * 0.5;
      const cy = h * 0.52;
      const R = Math.min(w, h) * 0.27;
      const outerR = Math.min(w, h) * 0.42;

      const earthTheta = ((state.dayOfYear - 347) / 365) * Math.PI * 2;
      const activeZodiacIdx = (Math.round((((earthTheta * RAD) % 360 + 360) % 360) / 30)) % 12;

      if (show('zodiac')) {
        g.save();
        g.strokeStyle = 'rgba(148, 163, 184, 0.16)';
        g.lineWidth = 1;
        g.setLineDash([3, 5]);
        g.beginPath();
        g.arc(cx, cy, outerR, 0, Math.PI * 2);
        g.stroke();
        g.setLineDash([]);

        ZODIAC_RING.forEach((z, idx) => {
          const ang = z.angleDeg * DEG;
          const zx = cx + Math.cos(ang) * outerR;
          const zy = cy - Math.sin(ang) * outerR;
          const isActive = idx === activeZodiacIdx;

          if (isActive) {
            const glow = g.createRadialGradient(zx, zy, 2, zx, zy, 26);
            glow.addColorStop(0, 'rgba(52, 211, 153, 0.35)');
            glow.addColorStop(1, 'rgba(52, 211, 153, 0)');
            g.fillStyle = glow;
            g.beginPath();
            g.arc(zx, zy, 26, 0, Math.PI * 2);
            g.fill();
          }

          g.font = `${isActive ? '800' : '600'} ${Math.round((isActive ? 12 : 10) * ledBoost)}px Sarabun, sans-serif`;
          g.textAlign = 'center';
          g.fillStyle = isActive ? '#6ee7b7' : 'rgba(148, 163, 184, 0.45)';
          g.fillText(`${z.sym} ${z.name}`, Math.max(36, Math.min(w - 36, zx)), Math.max(44, Math.min(h - 10, zy + 4)));
        });
        g.restore();
      }

      const drawDustEllipse = (crossAngle, ecc, tilt, color, label, showBody) => {
        const a = R * 0.92;
        const b = a * Math.sqrt(1 - ecc * ecc);
        const shiftX = Math.cos(crossAngle + tilt) * a * ecc;
        const shiftY = -Math.sin(crossAngle + tilt) * a * ecc;
        const hitX = cx + R * Math.cos(crossAngle);
        const hitY = cy - R * Math.sin(crossAngle);
        const ecx = cx + (hitX - cx) * 0.35 - shiftX * 0.25;
        const ecy = cy + (hitY - cy) * 0.35 - shiftY * 0.25;

        g.save();
        g.translate(ecx, ecy);
        g.rotate(-(crossAngle + tilt));

        g.strokeStyle = color;
        g.lineWidth = 7 * ledBoost;
        g.globalAlpha = 0.22;
        g.beginPath();
        g.ellipse(0, 0, a, b, 0, 0, Math.PI * 2);
        g.stroke();

        g.globalAlpha = 0.78;
        g.lineWidth = 1.6 * ledBoost;
        g.setLineDash([4, 4]);
        g.stroke();
        g.setLineDash([]);

        g.fillStyle = color;
        for (const p of dustParticles) {
          const u = (p.t + t * 0.08) % 1;
          const ang = u * Math.PI * 2;
          const px = (a + p.spread * R) * Math.cos(ang);
          const py = (b + p.spread * R) * Math.sin(ang);
          g.fillRect(px, py, p.size, p.size);
        }

        if (showBody) {
          const bodyAng = t * 0.55;
          const bx = a * Math.cos(bodyAng);
          const by = b * Math.sin(bodyAng);
          g.fillStyle = '#fef08a';
          g.fillRect(bx - 3, by - 3, 6, 6);
          g.fillStyle = '#f59e0b';
          g.fillRect(bx - 2, by - 2, 4, 4);
        }
        g.restore();

        g.fillStyle = color;
        g.beginPath();
        g.arc(hitX, hitY, 4.5, 0, Math.PI * 2);
        g.fill();
        g.font = `700 ${Math.round(10 * ledBoost)}px Sarabun, sans-serif`;
        g.textAlign = 'left';
        g.fillText(label, hitX + 7, hitY - 6);
      };

      drawDustEllipse(0, 0.72, 0.35, '#34d399', '14 ธ.ค. เจมินิดส์', show('phaethon'));

      if (show('others')) {
        drawDustEllipse(SHOWERS.perseids.orbitAngle, 0.65, 0.25, '#38bdf8', '12 ส.ค. เพอร์เซอิดส์', false);
        drawDustEllipse(SHOWERS.leonids.orbitAngle, 0.68, -0.2, '#fbbf24', '17 พ.ย. ลีโอนิดส์', false);
      }

      g.strokeStyle = 'rgba(56, 189, 248, 0.5)';
      g.lineWidth = 2 * ledBoost;
      g.beginPath();
      g.arc(cx, cy, R, 0, Math.PI * 2);
      g.stroke();

      const sr = Math.max(18, R * 0.28);
      const sg = g.createRadialGradient(cx, cy, sr * 0.2, cx, cy, sr * 1.5);
      sg.addColorStop(0, 'rgba(251, 191, 36, 0.55)');
      sg.addColorStop(1, 'rgba(251, 191, 36, 0)');
      g.fillStyle = sg;
      g.beginPath();
      g.arc(cx, cy, sr * 1.5, 0, Math.PI * 2);
      g.fill();
      g.imageSmoothingEnabled = false;
      g.drawImage(sunSprite, cx - sr, cy - sr, sr * 2, sr * 2);

      const ex = cx + R * Math.cos(earthTheta);
      const ey = cy - R * Math.sin(earthTheta);
      const er = Math.max(13, R * 0.19);

      const vx = -Math.sin(earthTheta);
      const vy = -Math.cos(earthTheta);
      const vLen = er + 22;
      g.strokeStyle = '#fde047';
      g.lineWidth = 2.2 * ledBoost;
      g.beginPath();
      g.moveTo(ex + vx * (er + 3), ey + vy * (er + 3));
      g.lineTo(ex + vx * vLen, ey + vy * vLen);
      g.stroke();

      const ah = 6;
      const vang = Math.atan2(vy, vx);
      g.fillStyle = '#fde047';
      g.beginPath();
      g.moveTo(ex + vx * (vLen + 4), ey + vy * (vLen + 4));
      g.lineTo(ex + vx * vLen - Math.cos(vang - 0.5) * ah, ey + vy * vLen - Math.sin(vang - 0.5) * ah);
      g.lineTo(ex + vx * vLen - Math.cos(vang + 0.5) * ah, ey + vy * vLen - Math.sin(vang + 0.5) * ah);
      g.closePath();
      g.fill();

      if (shower) {
        const rx = cx + Math.cos(shower.radiantAngle) * (outerR * 0.92);
        const ry = cy - Math.sin(shower.radiantAngle) * (outerR * 0.92);
        g.save();
        g.setLineDash([5, 4]);
        g.strokeStyle = shower.color;
        g.lineWidth = 2.2 * ledBoost;
        g.beginPath();
        g.moveTo(ex, ey);
        g.lineTo(rx, ry);
        g.stroke();
        g.restore();
      }

      renderEarthSprite(earthSprite, -Math.cos(earthTheta), -Math.sin(earthTheta), t * 0.6);
      g.imageSmoothingEnabled = false;
      g.drawImage(earthSprite, ex - er, ey - er, er * 2, er * 2);
      g.restore();
    }

    if (resizeCanvas(t1Dom.skyCanvas)) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = t1Dom.skyCanvas.width / dpr;
      const h = t1Dom.skyCanvas.height / dpr;
      const g = t1Dom.sctx;

      g.save();
      g.scale(dpr, dpr);
      g.clearRect(0, 0, w, h);

      const bg = g.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#050a18');
      bg.addColorStop(0.82, '#0c1a36');
      bg.addColorStop(1, '#152847');
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
      drawStarfield(g, w, h, t);

      g.fillStyle = '#040812';
      g.fillRect(0, h - 22, w, 22);
      for (let x = 0; x < w; x += 14) {
        const th = 8 + ((x * 17) % 14);
        g.fillRect(x, h - 22 - th, 10, th);
      }

      const displayShower = shower || SHOWERS.geminids;
      const radX = displayShower.radiantUV.u * w;
      const radY = displayShower.radiantUV.v * h;

      if (shower || dayDiff(state.dayOfYear, 347) <= 25) {
        if (show('constLines')) {
          g.strokeStyle = 'rgba(125, 211, 252, 0.45)';
          g.lineWidth = 1.6 * ledBoost;
          for (const [i, j] of displayShower.lines) {
            const a = displayShower.stars[i];
            const b = displayShower.stars[j];
            g.beginPath();
            g.moveTo(a.u * w, a.v * h);
            g.lineTo(b.u * w, b.v * h);
            g.stroke();
          }
        }

        g.font = `700 ${Math.round(11 * ledBoost)}px Sarabun, sans-serif`;
        g.textAlign = 'left';
        for (const st of displayShower.stars) {
          const sx = st.u * w, sy = st.v * h;
          g.fillStyle = '#ffffff';
          g.fillRect(sx - st.r * 0.5, sy - st.r * 0.5, st.r, st.r);
          if (st.label && show('constLines')) {
            g.fillStyle = '#bae6fd';
            g.fillText(st.label, sx + 6, sy + 4);
          }
        }
      }

      const spawnRate = shower ? (shower.zhr / 28) * Math.max(0.3, 1 - dayDiff(state.dayOfYear, shower.day) / 11) : 0.35;
      if (Math.random() < spawnRate * dt) {
        const ang = Math.random() * Math.PI * 2;
        const startDist = 14 + Math.random() * 48;
        state.skyMeteors.push({
          x: shower ? radX + Math.cos(ang) * startDist : Math.random() * w,
          y: shower ? radY + Math.sin(ang) * startDist : Math.random() * h * 0.6,
          vx: Math.cos(ang) * (170 + Math.random() * 140),
          vy: Math.sin(ang) * (170 + Math.random() * 140),
          life: 0,
          maxLife: 0.48 + Math.random() * 0.35,
          color: shower ? shower.color : '#e2e8f0',
          fromRadiant: Boolean(shower),
        });
      }

      if (shower && show('radiantLines')) {
        g.save();
        g.strokeStyle = shower.color;
        g.lineWidth = 1.6 * ledBoost;
        g.beginPath();
        g.arc(radX, radY, 10, 0, Math.PI * 2);
        g.stroke();
        g.beginPath();
        g.moveTo(radX - 15, radY); g.lineTo(radX + 15, radY);
        g.moveTo(radX, radY - 15); g.lineTo(radX, radY + 15);
        g.stroke();
        g.fillStyle = shower.color;
        g.font = `800 ${Math.round(11 * ledBoost)}px Sarabun, sans-serif`;
        g.textAlign = 'center';
        g.fillText('จุดกระจาย (Radiant)', radX, radY + 26);
        g.restore();
      }

      for (let i = state.skyMeteors.length - 1; i >= 0; i--) {
        const m = state.skyMeteors[i];
        m.life += dt;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.life >= m.maxLife) {
          state.skyMeteors.splice(i, 1);
          continue;
        }
        const alpha = Math.sin((m.life / m.maxLife) * Math.PI);
        const tailX = m.x - m.vx * 0.14;
        const tailY = m.y - m.vy * 0.14;

        if (m.fromRadiant && show('radiantLines')) {
          g.save();
          g.setLineDash([3, 5]);
          g.strokeStyle = `rgba(52, 211, 153, ${alpha * 0.35})`;
          g.lineWidth = 1.1;
          g.beginPath();
          g.moveTo(radX, radY);
          g.lineTo(tailX, tailY);
          g.stroke();
          g.restore();
        }

        const grad = g.createLinearGradient(tailX, tailY, m.x, m.y);
        grad.addColorStop(0, 'rgba(52, 211, 153, 0)');
        grad.addColorStop(0.7, m.color);
        grad.addColorStop(1, '#ffffff');
        g.strokeStyle = grad;
        g.globalAlpha = alpha;
        g.lineWidth = 2.6 * ledBoost;
        g.beginPath();
        g.moveTo(tailX, tailY);
        g.lineTo(m.x, m.y);
        g.stroke();
        g.fillStyle = '#ffffff';
        g.fillRect(m.x - 1.5, m.y - 1.5, 3, 3);
        g.globalAlpha = 1;
      }
      g.restore();
    }
  }

  // ===================== MODE 2: GAME =====================
  let gDom = null;

  function spawnNextWave() {
    if (!state.activeRound) return;
    state.gameMeteors = generateWaveMeteors(state.activeRound);
    state.selectedId = null;
    state.waveTimerSec = state.activeRound.waveSec;
  }

  function startGameRound(roundCfg) {
    state.activeRound = roundCfg;
    state.startTimeMs = performance.now();
    state.caughtTotal = 0;
    state.tracesLeft = roundCfg.maxTraces;
    state.penaltySec = 0;
    state.wrongCount = 0;
    state.finished = false;
    state.finalTimeSec = 0;
    state.finishClockStr = '';
    state.floatFeedback = null;
    state.victoryMeteors = [];
    spawnNextWave();
    setupGameMode();
  }

  function setupGameMode() {
    clearLocalCleanups();
    const body = container.querySelector('#s2Body');
    const wrapEl = container.querySelector('.s2-wrap');
    const statusPill = container.querySelector('#s2StatusPill');

    container.querySelectorAll('.s2-tabbtn').forEach((btn) => {
      addEv(btn, 'click', () => {
        if (state.mode === btn.dataset.mode) return;
        state.mode = btn.dataset.mode;
        if (state.mode === 'teach') state.focusMobile = false;
        renderLayout();
      });
    });

    if (!state.activeRound) {
      gDom = null;
      statusPill.textContent = '🔐 กรุณารอรหัส 4 หลักจากคุณครู';
      statusPill.className = 'badge sun';

      body.innerHTML = `
        <div class="s2-game-shell">
          <div class="s2-passcode-wrap" id="s2PassCard">
            <h2>🕵️ สายลับจับแกะ : เจมินิดส์</h2>
            <p>
              ป้อนรหัส <strong>4 หลัก</strong> ที่คุณครูแจ้งหน้าห้อง<br />
              • ดาวตกจะเปลี่ยนชุดใหม่ทุก <strong>7–10 วินาที</strong><br />
              • ใช้เส้นประเช็กได้จำกัด <strong>3 ครั้ง</strong> ต่อตา!
            </p>
            <div class="s2-code-display">
              ${[0, 1, 2, 3].map((i) => `
                <div class="s2-code-slot ${state.passInput[i] ? 'filled' : ''}">${state.passInput[i] || '•'}</div>
              `).join('')}
            </div>
            <div class="s2-code-err" id="s2CodeErr">${state.passError}</div>
            <div class="s2-keypad">
              ${['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', 'เริ่ม'].map((k) => {
                const cls = k === '⌫' ? 's2-key key-del' : k === 'เริ่ม' ? 's2-key key-go' : 's2-key';
                return `<button class="${cls}" data-k="${k}" type="button">${k}</button>`;
              }).join('')}
            </div>
          </div>
        </div>
      `;

      const tryUnlock = () => {
        const cfg = GAME_ROUNDS[state.passInput];
        if (cfg) {
          state.passInput = '';
          state.passError = '';
          startGameRound(cfg);
        } else {
          state.passError = 'รหัสไม่ถูกต้อง กรุณารอรหัส 4 หลักจากคุณครู';
          state.passInput = '';
          const card = body.querySelector('#s2PassCard');
          if (card) {
            card.classList.remove('s2-shake');
            void card.offsetWidth;
            card.classList.add('s2-shake');
          }
          setupGameMode();
        }
      };

      body.querySelectorAll('.s2-key').forEach((btn) => {
        addEv(btn, 'click', () => {
          const k = btn.dataset.k;
          state.passError = '';
          if (k === '⌫') {
            state.passInput = state.passInput.slice(0, -1);
            setupGameMode();
          } else if (k === 'เริ่ม') {
            if (state.passInput.length === 4) tryUnlock();
            else {
              state.passError = 'กรุณากรอกรหัสให้ครบ 4 หลัก';
              setupGameMode();
            }
          } else if (state.passInput.length < 4) {
            state.passInput += k;
            if (state.passInput.length === 4) tryUnlock();
            else setupGameMode();
          }
        });
      });

      addEv(window, 'keydown', (e) => {
        if (state.mode !== 'game' || state.activeRound) return;
        if (/^[0-9]$/.test(e.key) && state.passInput.length < 4) {
          state.passError = '';
          state.passInput += e.key;
          if (state.passInput.length === 4) tryUnlock();
          else setupGameMode();
        } else if (e.key === 'Backspace') {
          state.passInput = state.passInput.slice(0, -1);
          setupGameMode();
        }
      });
      return;
    }

    const rc = state.activeRound;
    statusPill.textContent = `🕵️ ${rc.title}`;
    statusPill.className = 'badge coral';

    body.innerHTML = `
      <div class="s2-game-shell ${state.hudCollapsed ? 'hud-collapsed' : ''}" id="s2GameShell">
        <div class="s2-wave-track"><div id="s2WaveFill" class="s2-wave-fill"></div></div>
        <div class="canvas-wrap">
          <canvas id="s2GameCanvas" class="sim-canvas"></canvas>
          <div class="hud-top">
            <div class="hud-group">
              <span id="s2CaughtBadge" class="badge emerald">จับแล้ว: 0/${rc.targetCatch}</span>
              <span id="s2TraceBadge" class="badge sun">📏 เส้น: ${state.tracesLeft}/${rc.maxTraces}</span>
            </div>
            <div class="hud-group">
              <span id="s2WaveBadge" class="badge coral" style="font-variant-numeric:tabular-nums;">⚡ ${rc.waveSec.toFixed(1)}s</span>
              <span id="s2TimerBadge" class="badge cyan" style="font-variant-numeric:tabular-nums;">⏱️ 0.00s</span>
              <button id="s2ToggleHudBtn" class="mini-btn" type="button">${state.hudCollapsed ? '👁️ แสดงป้าย' : '👁️ ซ่อนป้าย'}</button>
              <button id="s2ChangeCodeBtn" class="mini-btn" type="button">🔐 รหัส</button>
            </div>
          </div>
        </div>

        <div class="s2-game-footer">
          <span id="s2HintText" class="badge dim">👆 แตะดาวตกที่สงสัย แล้วกดจับตัวปลอม!</span>
          <div class="hud-group">
            <button id="s2FocusMobileBtn" class="mini-btn ${state.focusMobile ? 'active' : ''}" type="button">
              ${state.focusMobile ? '↙ ออกโหมดเต็มจอ' : '📱 ขยายเต็มจอเกม'}
            </button>
            ${rc.practice ? '<button id="s2PracticeReset" class="mini-btn" type="button">🎲 ซ้อมใหม่</button>' : ''}
            <button id="s2CatchBtn" class="s2-catch-btn" type="button" disabled>🚨 จับตัวปลอม!</button>
          </div>
        </div>

        <div id="s2VictorySlot"></div>
      </div>
    `;

    gDom = {
      shell: body.querySelector('#s2GameShell'),
      canvas: body.querySelector('#s2GameCanvas'),
      waveFill: body.querySelector('#s2WaveFill'),
      caughtBadge: body.querySelector('#s2CaughtBadge'),
      traceBadge: body.querySelector('#s2TraceBadge'),
      waveBadge: body.querySelector('#s2WaveBadge'),
      timerBadge: body.querySelector('#s2TimerBadge'),
      hintText: body.querySelector('#s2HintText'),
      catchBtn: body.querySelector('#s2CatchBtn'),
      victorySlot: body.querySelector('#s2VictorySlot'),
      trophyCanvas: null,
    };
    gDom.gctx = gDom.canvas.getContext('2d');

    const ro = new ResizeObserver(() => resizeCanvas(gDom.canvas));
    ro.observe(gDom.canvas);
    cleanupFns.push(() => ro.disconnect());

    addEv(body.querySelector('#s2ToggleHudBtn'), 'click', (e) => {
      state.hudCollapsed = !state.hudCollapsed;
      gDom.shell.classList.toggle('hud-collapsed', state.hudCollapsed);
      e.currentTarget.textContent = state.hudCollapsed ? '👁️ แสดงป้าย' : '👁️ ซ่อนป้าย';
      resizeCanvas(gDom.canvas);
    });

    addEv(body.querySelector('#s2FocusMobileBtn'), 'click', (e) => {
      state.focusMobile = !state.focusMobile;
      if (wrapEl) wrapEl.classList.toggle('focus-mobile', state.focusMobile);
      e.currentTarget.classList.toggle('active', state.focusMobile);
      e.currentTarget.textContent = state.focusMobile ? '↙ ออกโหมดเต็มจอ' : '📱 ขยายเต็มจอเกม';
      resizeCanvas(gDom.canvas);
    });

    function syncGameUI() {
      gDom.caughtBadge.textContent = `จับแล้ว: ${state.caughtTotal}/${rc.targetCatch}`;
      gDom.traceBadge.textContent = `📏 เส้น: ${state.tracesLeft}/${rc.maxTraces}`;
      gDom.traceBadge.className = state.tracesLeft > 0 ? 'badge sun' : 'badge coral';

      const sel = state.gameMeteors.find((m) => m.id === state.selectedId);
      if (!sel || sel.status !== 'active' || state.finished) {
        gDom.catchBtn.disabled = true;
        if (!state.finished) {
          gDom.hintText.textContent = state.tracesLeft > 0
            ? '👆 แตะดาวตกเพื่อส่องเส้นประ แล้วกดจับตัวปลอม!'
            : '👀 เส้นประครบ 3 เส้นแล้ว! เล็งด้วยสายตาแล้วกดจับได้เลย';
        }
      } else {
        gDom.catchBtn.disabled = false;
        gDom.hintText.textContent = `เลือก #${sel.id} อยู่ — ไม่ได้ชี้ไปกลุ่มดาวคนคู่ กดจับเลย!`;
      }
    }

    function showVictoryCard() {
      const penaltyNote = state.wrongCount > 0
        ? `จับพลาด ${state.wrongCount} ครั้ง (รวมเวลาโทษ +${state.penaltySec} วินาที)`
        : 'แม่นยำ 100% (ไม่จับพลาดเลย!)';

      gDom.victorySlot.innerHTML = `
        <div class="s2-victory-overlay">
          <div class="s2-victory-card">
            <canvas id="s2TrophyCanvas" width="110" height="96" style="image-rendering:pixelated;"></canvas>
            <div class="s2-victory-title">🏆 จับตัวปลอมครบแล้ว! (MISSION CLEAR)</div>
            <div class="badge cyan">${rc.title}</div>
            <div class="s2-victory-time">${state.finalTimeSec.toFixed(2)} วินาที</div>
            <div style="font-size:0.86em;color:#cbd5e1;">${penaltyNote}</div>
            <div style="font-size:0.84em;color:#94a3b8;">เวลาที่เสร็จ: ${state.finishClockStr} น.</div>
            <div class="s2-standup-banner">🙌 ลุกขึ้นยืนชูหน้าจอค้างไว้ให้คุณครูดู! (ห้ามวิ่ง)</div>
            <div class="hud-group" style="margin-top:4px;">
              ${rc.practice ? '<button id="s2WinAgain" class="mini-btn active" type="button">🎲 ซ้อมอีกรอบ</button>' : ''}
              <button id="s2WinNext" class="mini-btn" type="button">🔐 ใส่รหัสตาถัดไป</button>
            </div>
          </div>
        </div>
      `;
      gDom.trophyCanvas = gDom.victorySlot.querySelector('#s2TrophyCanvas');

      const btnNext = gDom.victorySlot.querySelector('#s2WinNext');
      if (btnNext) {
        addEv(btnNext, 'click', () => {
          state.focusMobile = false;
          state.activeRound = null;
          state.passInput = '';
          setupGameMode();
        });
      }
      const btnAgain = gDom.victorySlot.querySelector('#s2WinAgain');
      if (btnAgain) {
        addEv(btnAgain, 'click', () => startGameRound(rc));
      }
    }

    addEv(body.querySelector('#s2ChangeCodeBtn'), 'click', () => {
      state.focusMobile = false;
      state.activeRound = null;
      state.passInput = '';
      setupGameMode();
    });

    const pReset = body.querySelector('#s2PracticeReset');
    if (pReset) {
      addEv(pReset, 'click', () => startGameRound(rc));
    }

    addEv(gDom.catchBtn, 'click', () => {
      if (state.finished) return;
      const sel = state.gameMeteors.find((m) => m.id === state.selectedId);
      if (!sel || sel.status !== 'active') return;

      if (sel.isImpostor) {
        sel.status = 'caught';
        sel.traceLen = 1;
        state.caughtTotal += 1;
        state.selectedId = null;

        if (state.caughtTotal >= rc.targetCatch) {
          state.finished = true;
          state.finalTimeSec = (performance.now() - state.startTimeMs) / 1000 + state.penaltySec;
          state.finishClockStr = new Date().toTimeString().slice(0, 8);
          state.gameMeteors.forEach((m) => {
            if (!m.isImpostor) {
              m.status = 'verified-true';
              m.traceLen = 1;
            }
          });
          showVictoryCard();
        } else {
          state.floatFeedback = { text: `🚨 จับสำเร็จ! (${state.caughtTotal}/${rc.targetCatch}) ชุดใหม่มาแล้ว!`, color: '#34d399', bornAt: performance.now() };
          spawnNextWave();
        }
      } else {
        sel.status = 'verified-true';
        sel.traceLen = 1;
        state.penaltySec += 3;
        state.wrongCount += 1;
        state.selectedId = null;
        state.floatFeedback = { text: `❌ พลาด! #${sel.id} คือเจมินิดส์ตัวจริง (+3.00 วิ)`, color: '#fb7185', bornAt: performance.now() };
      }
      syncGameUI();
    });

    addEv(gDom.canvas, 'pointerdown', (e) => {
      if (state.finished) return;
      const rect = gDom.canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;

      let best = null;
      let bestDist = 46;
      for (const m of state.gameMeteors) {
        if (m.status !== 'active') continue;
        const d = distToSegment(px, py, m.tailU * rect.width, m.tailV * rect.height, m.headU * rect.width, m.headV * rect.height);
        if (d < bestDist) {
          bestDist = d;
          best = m;
        }
      }

      if (best) {
        state.selectedId = best.id;
        if (!best.traced) {
          if (state.tracesLeft > 0) {
            best.traced = true;
            best.traceLen = 1;
            state.tracesLeft -= 1;
          } else {
            state.floatFeedback = { text: '📏 เส้นประครบ 3 เส้นแล้ว! เล็งด้วยสายตาได้เลย', color: '#fbbf24', bornAt: performance.now() };
          }
        }
        syncGameUI();
      }
    });

    gDom.syncGameUI = syncGameUI;
    syncGameUI();
  }

  function drawGameMode(t, dt) {
    if (!gDom || !state.activeRound) return;
    const rc = state.activeRound;

    if (!state.finished) {
      const elapsed = (performance.now() - state.startTimeMs) / 1000 + state.penaltySec;
      gDom.timerBadge.textContent = `⏱️ ${elapsed.toFixed(2)}s`;

      state.waveTimerSec -= dt;
      if (state.waveTimerSec <= 0) {
        spawnNextWave();
        state.floatFeedback = { text: '⚡ หมดเวลา! ดาวตกชุดใหม่พุ่งมาแล้ว', color: '#38bdf8', bornAt: performance.now() };
        if (gDom.syncGameUI) gDom.syncGameUI();
      }
      gDom.waveBadge.textContent = `⚡ ${Math.max(0, state.waveTimerSec).toFixed(1)}s`;
      gDom.waveFill.style.width = `${Math.max(0, (state.waveTimerSec / rc.waveSec) * 100)}%`;
    } else if (gDom.trophyCanvas) {
      drawAnimatedTrophy(gDom.trophyCanvas, t);
    }

    if (!resizeCanvas(gDom.canvas)) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = gDom.canvas.width / dpr;
    const h = gDom.canvas.height / dpr;
    const g = gDom.gctx;
    const ledBoost = ctxRef.isLedMode() ? 1.3 : 1;

    g.save();
    g.scale(dpr, dpr);
    g.clearRect(0, 0, w, h);

    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#040814');
    bg.addColorStop(0.84, '#0c1934');
    bg.addColorStop(1, '#15294a');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    drawStarfield(g, w, h, t);

    g.fillStyle = '#040812';
    g.fillRect(0, h - 18, w, 18);
    for (let x = 0; x < w; x += 14) {
      const th = 6 + ((x * 19) % 12);
      g.fillRect(x, h - 18 - th, 10, th);
    }

    const gem = SHOWERS.geminids;
    const radX = gem.radiantUV.u * w;
    const radY = gem.radiantUV.v * h;

    if (rc.showConstLines || state.finished) {
      g.strokeStyle = 'rgba(125, 211, 252, 0.42)';
      g.lineWidth = 1.6 * ledBoost;
      for (const [i, j] of gem.lines) {
        const a = gem.stars[i], b = gem.stars[j];
        g.beginPath();
        g.moveTo(a.u * w, a.v * h);
        g.lineTo(b.u * w, b.v * h);
        g.stroke();
      }
    }

    g.font = `700 ${Math.round(11 * ledBoost)}px Sarabun, sans-serif`;
    g.textAlign = 'left';
    for (const st of gem.stars) {
      const sx = st.u * w, sy = st.v * h;
      g.fillStyle = '#ffffff';
      g.fillRect(sx - st.r * 0.5, sy - st.r * 0.5, st.r, st.r);
      if (st.label) {
        g.fillStyle = '#bae6fd';
        g.fillText(st.label, sx + 6, sy + 4);
      }
    }

    if (rc.showRadiantHint || state.finished) {
      g.save();
      g.strokeStyle = state.finished ? '#34d399' : 'rgba(52, 211, 153, 0.55)';
      g.lineWidth = (state.finished ? 2.4 : 1.5) * ledBoost;
      g.setLineDash(state.finished ? [] : [4, 4]);
      g.beginPath();
      g.arc(radX, radY, state.finished ? 15 : 12, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = state.finished ? '#6ee7b7' : 'rgba(110, 231, 183, 0.85)';
      g.font = `800 ${Math.round(11 * ledBoost)}px Sarabun, sans-serif`;
      g.textAlign = 'center';
      g.fillText('จุดกระจายเจมินิดส์', radX, radY + 26);
      g.restore();
    }

    const fadeAlpha = !state.finished && state.waveTimerSec < 0.8
      ? Math.max(0.25, state.waveTimerSec / 0.8)
      : 1;

    const maxTracePx = Math.hypot(w, h) * 1.1;

    for (const m of state.gameMeteors) {
      const tx = m.tailU * w, ty = m.tailV * h;
      const hx = m.headU * w, hy = m.headV * h;
      const isSelected = m.id === state.selectedId;

      const dxPx = hx - tx;
      const dyPx = hy - ty;
      const lenPxMag = Math.hypot(dxPx, dyPx) || 1;
      const uxPx = dxPx / lenPxMag;
      const uyPx = dyPx / lenPxMag;

      g.save();
      g.globalAlpha = fadeAlpha;

      if (m.traceLen > 0) {
        const bx = tx - uxPx * maxTracePx * m.traceLen;
        const by = ty - uyPx * maxTracePx * m.traceLen;

        g.save();
        g.setLineDash([6, 5]);
        g.lineWidth = (isSelected ? 2.4 : 1.6) * ledBoost;
        g.strokeStyle =
          m.status === 'caught' ? 'rgba(251, 113, 133, 0.7)' :
          m.status === 'verified-true' ? 'rgba(52, 211, 153, 0.7)' :
          isSelected ? '#fde047' : 'rgba(253, 224, 71, 0.45)';
        g.beginPath();
        g.moveTo(tx, ty);
        g.lineTo(bx, by);
        g.stroke();
        g.restore();
      }

      const mainColor =
        m.status === 'caught' ? '#fb7185' :
        m.status === 'verified-true' ? '#34d399' :
        isSelected ? '#fde047' : '#7dd3fc';

      if (isSelected) {
        g.strokeStyle = 'rgba(253, 224, 71, 0.28)';
        g.lineWidth = 10 * ledBoost;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(tx, ty);
        g.lineTo(hx, hy);
        g.stroke();
      }

      const grad = g.createLinearGradient(tx, ty, hx, hy);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.15)');
      grad.addColorStop(0.65, mainColor);
      grad.addColorStop(1, '#ffffff');
      g.strokeStyle = grad;
      g.lineWidth = (isSelected ? 4.2 : 3.2) * ledBoost;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(tx, ty);
      g.lineTo(hx, hy);
      g.stroke();

      const ang = Math.atan2(dyPx, dxPx);
      const ah = 8 * ledBoost;
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.moveTo(hx + Math.cos(ang) * 3, hy + Math.sin(ang) * 3);
      g.lineTo(hx - Math.cos(ang - 0.5) * ah, hy - Math.sin(ang - 0.5) * ah);
      g.lineTo(hx - Math.cos(ang + 0.5) * ah, hy - Math.sin(ang + 0.5) * ah);
      g.closePath();
      g.fill();

      const mx = (tx + hx) * 0.5;
      const my = (ty + hy) * 0.5;
      g.fillStyle = m.status === 'caught' ? '#e11d48' : m.status === 'verified-true' ? '#059669' : isSelected ? '#ca8a04' : '#1e293b';
      g.strokeStyle = mainColor;
      g.lineWidth = 1.5;
      g.beginPath();
      g.arc(mx, my, 11, 0, Math.PI * 2);
      g.fill();
      g.stroke();

      g.font = `800 ${Math.round(10 * ledBoost)}px Sarabun, sans-serif`;
      g.fillStyle = '#ffffff';
      g.textAlign = 'center';
      const badgeTxt = m.status === 'caught' ? '✕' : m.status === 'verified-true' ? '✓' : String(m.id);
      g.fillText(badgeTxt, mx, my + 3.5);
      g.restore();
    }

    if (state.floatFeedback) {
      const age = (performance.now() - state.floatFeedback.bornAt) / 1000;
      if (age < 1.8) {
        const alpha = age > 1.3 ? (1.8 - age) / 0.5 : 1;
        g.save();
        g.globalAlpha = alpha;
        g.font = `800 ${Math.round(15 * ledBoost)}px Sarabun, sans-serif`;
        g.textAlign = 'center';
        g.fillStyle = 'rgba(6, 10, 22, 0.88)';
        const bw = Math.min(w - 24, 340), bh = 34;
        g.fillRect(w / 2 - bw / 2, h * 0.16 - bh / 2, bw, bh);
        g.strokeStyle = state.floatFeedback.color;
        g.lineWidth = 2;
        g.strokeRect(w / 2 - bw / 2, h * 0.16 - bh / 2, bw, bh);
        g.fillStyle = state.floatFeedback.color;
        g.fillText(state.floatFeedback.text, w / 2, h * 0.16 + 5);
        g.restore();
      } else {
        state.floatFeedback = null;
      }
    }

    if (state.finished) {
      if (Math.random() < 5 * dt) {
        const ang = Math.random() * Math.PI * 2;
        state.victoryMeteors.push({
          x: radX + Math.cos(ang) * 16,
          y: radY + Math.sin(ang) * 16,
          vx: Math.cos(ang) * (200 + Math.random() * 140),
          vy: Math.sin(ang) * (200 + Math.random() * 140),
          life: 0,
          maxLife: 0.55,
        });
      }
      for (let i = state.victoryMeteors.length - 1; i >= 0; i--) {
        const vm = state.victoryMeteors[i];
        vm.life += dt;
        vm.x += vm.vx * dt;
        vm.y += vm.vy * dt;
        if (vm.life >= vm.maxLife) { state.victoryMeteors.splice(i, 1); continue; }
        g.strokeStyle = '#34d399';
        g.globalAlpha = Math.sin((vm.life / vm.maxLife) * Math.PI);
        g.lineWidth = 2.5;
        g.beginPath();
        g.moveTo(vm.x - vm.vx * 0.1, vm.y - vm.vy * 0.1);
        g.lineTo(vm.x, vm.y);
        g.stroke();
        g.globalAlpha = 1;
      }
    }

    g.restore();
  }

  let lastTime = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const t = now * 0.001;

    if (state.mode === 'teach') drawTeachMode(t, dt);
    else drawGameMode(t, dt);

    rafId = requestAnimationFrame(frame);
  }

  renderLayout();
  rafId = requestAnimationFrame(frame);
}

export function unmount() {
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  cleanupFns.forEach((fn) => fn());
  cleanupFns = [];
}

export function onLedModeChange() {}
