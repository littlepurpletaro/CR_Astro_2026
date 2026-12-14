const SYNODIC_DAYS = 29.53;
const PERIGEE_KM = 356500;
const APOGEE_KM = 406700;
const MEAN_DIST_KM = 384400;
const MID_DIST_KM = (PERIGEE_KM + APOGEE_KM) / 2; // 381,600 กม.
const AMP_DIST_KM = (APOGEE_KM - PERIGEE_KM) / 2; // 25,100 กม.
const MEAN_ANG_ARCMIN = 31.1; // ขนาดปรากฏเฉลี่ย ~31.1 ลิปดา (arcminutes)

// ปุ่มลัดดิถีจันทร์สำคัญ
const MOON_PRESETS = [
  { label: 'ขึ้น 4 ค่ำ',  sub: 'เสี้ยว',      age: 3.8 },
  { label: 'ขึ้น 8 ค่ำ',  sub: 'ครึ่งดวง',    age: 7.4 },
  { label: 'ขึ้น 15 ค่ำ', sub: 'เต็มดวง',    age: 14.8 },
  { label: 'แรม 8 ค่ำ',  sub: 'ครึ่งดวงแรม', age: 22.1 },
];

// ตาราง Bayer 4x4 สำหรับไล่เฉด Dithering สไตล์ 64-Bit
const BAYER4 = [
  [ 0,  8,  2, 10],
  [12,  4, 14,  6],
  [ 3, 11,  1,  9],
  [15,  7, 13,  5],
];

let cleanupFns = [];
let rafId = null;
let ctxRef = null;

function getThaiLunarPhase(ageDays) {
  const age = ((ageDays % SYNODIC_DAYS) + SYNODIC_DAYS) % SYNODIC_DAYS;
  const phaseRad = (age / SYNODIC_DAYS) * Math.PI * 2;
  const illumPct = Math.round(((1 - Math.cos(phaseRad)) / 2) * 100);

  let lunarText = '';
  let phaseName = '';
  if (age < 0.7 || age > 28.8) {
    lunarText = 'แรม 15 ค่ำ (จันทร์ดับ)';
    phaseName = 'เดือนมืด (New Moon)';
  } else if (age < 14.3) {
    const khuen = Math.max(1, Math.min(14, Math.round(age)));
    lunarText = `ขึ้น ${khuen} ค่ำ`;
    phaseName = khuen < 7 ? 'จันทร์เสี้ยวข้างขึ้น' : khuen <= 8 ? 'จันทร์ครึ่งดวงแรก' : 'จันทร์ค่อนดวงข้างขึ้น';
  } else if (age <= 15.3) {
    lunarText = 'ขึ้น 15 ค่ำ';
    phaseName = 'จันทร์เพ็ญเต็มดวง (Full Moon)';
  } else {
    const raem = Math.max(1, Math.min(14, Math.round(age - 14.76)));
    lunarText = `แรม ${raem} ค่ำ`;
    phaseName = raem < 7 ? 'จันทร์ค่อนดวงข้างแรม' : raem <= 8 ? 'จันทร์ครึ่งดวงหลัง' : 'จันทร์เสี้ยวข้างแรม';
  }

  return { age, phaseRad, illumPct, lunarText, phaseName };
}

function getAngularArcmin(distKm) {
  return MEAN_ANG_ARCMIN * (MEAN_DIST_KM / distKm);
}

// วาดดวงจันทร์พิกเซล 64-Bit Cel-Shaded + Dithering ตามมุมเฟสจริง
function renderPixelMoon(canvas, phaseRad) {
  const size = canvas.width;
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, size, size);

  const half = size / 2;
  const r = half - 1.5;

  // ข้างขึ้นสว่างฝั่งขวา (+X), ข้างแรมสว่างฝั่งซ้าย (-X)
  const sx = Math.sin(phaseRad);
  const sz = -Math.cos(phaseRad);

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const nx = (px + 0.5 - half) / r;
      const ny = -(py + 0.5 - half) / r;
      const rr = nx * nx + ny * ny;
      if (rr > 1) continue;
      const nz = Math.sqrt(1 - rr);

      // ลายทะเลบนดวงจันทร์ (Maria)
      const m1 = Math.hypot(nx + 0.25, ny - 0.22) < 0.34;
      const m2 = Math.hypot(nx - 0.18, ny - 0.26) < 0.22;
      const m3 = Math.hypot(nx - 0.32, ny + 0.05) < 0.19;
      const m4 = Math.hypot(nx + 0.05, ny - 0.02) < 0.20;
      const isMare = m1 || m2 || m3 || m4;

      const dot = nx * sx + nz * sz;
      const bayer = (BAYER4[py & 3][px & 3] / 16) - 0.5;
      const lit = dot + bayer * 0.22;

      let col;
      if (lit < -0.05) {
        col = isMare ? '#162038' : '#1e293b';
      } else if (lit < 0.14) {
        col = isMare ? '#475569' : '#94a3b8';
      } else {
        if (isMare) col = lit > 0.55 ? '#94a3b8' : '#64748b';
        else col = lit > 0.62 ? '#ffffff' : '#e2e8f0';
      }

      g.fillStyle = col;
      g.fillRect(px, py, 1, 1);
    }
  }
}

export function mount(container, ctx) {
  ctxRef = ctx;
  cleanupFns = [];

  // เริ่มต้นที่ ขึ้น 15 ค่ำ เต็มดวง และวางแกนวงรีให้จุดใกล้สุด (Perigee) อยู่ฝั่งขวาตรงกับดวงจันทร์พอดี
  const initInfo = getThaiLunarPhase(14.8);
  const initMoonAngle = Math.PI + initInfo.phaseRad;

  const state = {
    moonAge: 14.8,
    perigeeAngle: initMoonAngle, // มุมของจุดใกล้สุด (Perigee) เทียบกับโลก (จุดโฟกัส)
    distKm: PERIGEE_KM,
    altitudeDeg: 2, // 0° = ขอบฟ้า, 90° = กลางศีรษะ (Zenith)
    cleanMode: false,
    opts: {
      caliper: true,    // วงแหวนวัดขนาดปรากฏ
      ghostLock: false, // ล็อกวงเงาอ้างอิงเทียบขนาด
      orbitGuide: true, // เส้นแกนเอกวงรี & ป้ายจุดใกล้-ไกลสุด
    },
    lockedGhostRadius: null,
    lockedGhostLabel: '',
  };

  function getMoonOrbitAngle() {
    const info = getThaiLunarPhase(state.moonAge);
    return Math.PI + info.phaseRad;
  }

  function recalcDistFromOrbit() {
    const theta = getMoonOrbitAngle();
    const raw = MID_DIST_KM - AMP_DIST_KM * Math.cos(theta - state.perigeeAngle);
    state.distKm = Math.round(Math.max(PERIGEE_KM, Math.min(APOGEE_KM, raw)));
  }

  function setPerigeeFromTargetDist(targetDistKm) {
    const clamped = Math.max(PERIGEE_KM, Math.min(APOGEE_KM, targetDistKm));
    state.distKm = Math.round(clamped);
    const cosDiff = Math.max(-1, Math.min(1, (MID_DIST_KM - clamped) / AMP_DIST_KM));
    const theta = getMoonOrbitAngle();
    state.perigeeAngle = theta - Math.acos(cosDiff);
  }

  recalcDistFromOrbit();

  container.innerHTML = `
    <div class="s1-grid">
      <!-- ซ้ายบน: วงโคจรรีของดวงจันทร์รอบโลก (โลกอยู่ที่จุดโฟกัส) -->
      <section class="panel s1-orbit-panel">
        <div class="canvas-wrap">
          <canvas id="s3OrbitCanvas" class="sim-canvas"></canvas>
          <div class="hud-top">
            <span class="badge cyan">วงโคจรรีของดวงจันทร์ (โลกอยู่ที่จุดโฟกัส)</span>
            <span id="s3DistBadge" class="badge sun">ระยะห่าง: 356,500 กม. (ใกล้สุด)</span>
          </div>
        </div>
      </section>

      <!-- ซ้ายล่าง: แผงควบคุมดิถีจันทร์ ระยะห่าง และมุมเงย -->
      <section class="panel s1-ctrl-panel" style="gap:6px;padding:8px 11px;">
        <div class="ctrl-header">
          <strong style="color:#e2e8f0;">ดิถีจันทร์ • วงโคจรรี • ขอบฟ้า–กลางหัว</strong>
          <span id="s3StatusPill" class="season-pill summer">🌕 ใกล้โลกสุด (ซูเปอร์มูน)</span>
        </div>

        <div class="milestone-row">
          ${MOON_PRESETS.map(
            (m) => `<button class="ms-btn s3-moon-btn" data-age="${m.age}">${m.label}<small>${m.sub}</small></button>`
          ).join('')}
        </div>

        <div class="slider-row">
          <div class="slider-label">
            <span>🌙 ดิถีดวงจันทร์ (วิ่งตามวงโคจรรี 29.5 วัน)</span>
            <span id="s3MoonVal" class="slider-val">ขึ้น 15 ค่ำ (สว่าง 100%)</span>
          </div>
          <input id="s3MoonSlider" type="range" min="0" max="29.5" step="0.1" value="${state.moonAge}" />
        </div>

        <div class="slider-row">
          <div class="slider-label">
            <span>📏 ระยะห่างจากโลก (หมุนแกนวงรีเทียบจุดใกล้–ไกล)</span>
            <div style="display:flex;align-items:center;gap:4px;">
              <button id="s3BtnPerigee" class="mini-btn" type="button">ใกล้สุด</button>
              <button id="s3BtnApogee" class="mini-btn" type="button">ไกลสุด</button>
              <span id="s3DistVal" class="slider-val">356,500 กม.</span>
            </div>
          </div>
          <input id="s3DistSlider" type="range" min="${PERIGEE_KM}" max="${APOGEE_KM}" step="200" value="${state.distKm}" />
        </div>

        <div class="slider-row">
          <div class="slider-label">
            <span>🔭 ตำแหน่งบนท้องฟ้า (ขอบฟ้า ↔ กลางหัว)</span>
            <div style="display:flex;align-items:center;gap:4px;">
              <button id="s3BtnHorizon" class="mini-btn" type="button">ตรงขอบฟ้า (0°)</button>
              <button id="s3BtnZenith" class="mini-btn" type="button">กลางศีรษะ (90°)</button>
              <span id="s3AltVal" class="slider-val">2°</span>
            </div>
          </div>
          <input id="s3AltSlider" type="range" min="0" max="90" step="1" value="${state.altitudeDeg}" />
        </div>
      </section>

      <!-- ขวา: มุมมองท้องฟ้าจากพื้นโลก (ขอบฟ้าถึงกลางศีรษะ + วงแหวนวัดขนาด) -->
      <section class="panel s1-sphere-panel">
        <div class="canvas-wrap">
          <canvas id="s3SkyCanvas" class="sim-canvas"></canvas>
          <div class="hud-top">
            <div class="hud-group">
              <span id="s3SkyPhaseBadge" class="badge sun">ขึ้น 15 ค่ำ • จันทร์เพ็ญเต็มดวง</span>
              <span id="s3SizeBadge" class="badge cyan">ขนาดปรากฏ: 33.5 ลิปดา</span>
            </div>
          </div>
        </div>

        <div class="sphere-footer">
          <div class="toggle-bar">
            <button id="s3CleanBtn" class="mini-btn" type="button">✨ โหมดคลีน (ซ่อนตัววัด)</button>
            <button class="mini-btn s3-opt active" data-opt="caliper" type="button">📏 วงแหวนวัดขนาด</button>
            <button id="s3GhostBtn" class="mini-btn" type="button">👻 ล็อกเงาเทียบขนาด</button>
            <button class="mini-btn s3-opt active" data-opt="orbitGuide" type="button">แกนวงรี &amp; จุดใกล้–ไกล</button>
          </div>
        </div>
      </section>
    </div>
  `;

  // DOM References
  const orbitCanvas = container.querySelector('#s3OrbitCanvas');
  const skyCanvas = container.querySelector('#s3SkyCanvas');
  const octx = orbitCanvas.getContext('2d');
  const sctx = skyCanvas.getContext('2d');

  const moonSlider = container.querySelector('#s3MoonSlider');
  const distSlider = container.querySelector('#s3DistSlider');
  const altSlider = container.querySelector('#s3AltSlider');
  const moonVal = container.querySelector('#s3MoonVal');
  const distVal = container.querySelector('#s3DistVal');
  const altVal = container.querySelector('#s3AltVal');
  const distBadge = container.querySelector('#s3DistBadge');
  const statusPill = container.querySelector('#s3StatusPill');
  const skyPhaseBadge = container.querySelector('#s3SkyPhaseBadge');
  const sizeBadge = container.querySelector('#s3SizeBadge');
  const cleanBtn = container.querySelector('#s3CleanBtn');
  const ghostBtn = container.querySelector('#s3GhostBtn');
  const moonBtns = container.querySelectorAll('.s3-moon-btn');
  const optBtns = container.querySelectorAll('.s3-opt');

  const moonSprite = document.createElement('canvas');
  moonSprite.width = 64;
  moonSprite.height = 64;

  const bgStars = Array.from({ length: 65 }, (_, i) => ({
    x: Math.abs((Math.sin(i * 131.7 + 0.9) * 43758.5453) % 1),
    y: Math.abs((Math.sin(i * 271.3 + 1.8) * 19432.1234) % 1),
    cross: i % 6 === 0,
    phase: i * 0.75,
  }));

  function getMoonScreenRadius(baseScale) {
    return baseScale * (MEAN_DIST_KM / state.distKm);
  }

  function syncUI() {
    const info = getThaiLunarPhase(state.moonAge);
    const arcmin = getAngularArcmin(state.distKm);
    const pctVsMean = Math.round(((arcmin / MEAN_ANG_ARCMIN) - 1) * 100);

    moonSlider.value = String(state.moonAge);
    moonVal.textContent = `${info.lunarText} (สว่าง ${info.illumPct}%)`;

    distSlider.value = String(state.distKm);
    distVal.textContent = `${state.distKm.toLocaleString()} กม.`;

    altSlider.value = String(state.altitudeDeg);
    const altLabel =
      state.altitudeDeg <= 5 ? `${state.altitudeDeg}° (ตรงขอบฟ้า)` :
      state.altitudeDeg >= 85 ? `${state.altitudeDeg}° (ตรงกลางศีรษะ)` :
      `${state.altitudeDeg}°`;
    altVal.textContent = altLabel;

    const distTag =
      state.distKm <= 362000 ? ' (ใกล้โลกสุด)' :
      state.distKm >= 401000 ? ' (ไกลโลกสุด)' : ' (ระยะปานกลาง)';
    distBadge.textContent = `ระยะห่าง: ${state.distKm.toLocaleString()} กม.${distTag}`;

    if (state.distKm <= 362000) {
      statusPill.textContent = `🌕 ใกล้โลกสุด • ใหญ่กว่าค่าเฉลี่ย +${Math.max(1, pctVsMean)}%`;
      statusPill.className = 'season-pill summer';
    } else if (state.distKm >= 401000) {
      statusPill.textContent = `🌑 ไกลโลกสุด • เล็กกว่าค่าเฉลี่ย ${pctVsMean}%`;
      statusPill.className = 'season-pill winter';
    } else {
      statusPill.textContent = `🌙 ระยะปานกลาง • ขนาดปรากฏ ${arcmin.toFixed(1)} ลิปดา`;
      statusPill.className = 'season-pill equinox';
    }

    skyPhaseBadge.textContent = `${info.lunarText} • ${info.phaseName}`;
    sizeBadge.textContent = `ขนาดปรากฏ: ${arcmin.toFixed(1)} ลิปดา (เท่ากันทุกมุมเงย)`;
    sizeBadge.style.display = !state.cleanMode && state.opts.caliper ? '' : 'none';

    moonBtns.forEach((btn) => {
      const target = Number(btn.dataset.age);
      btn.classList.toggle('active', Math.abs(state.moonAge - target) <= 0.7);
    });

    cleanBtn.classList.toggle('clean-active', state.cleanMode);
    ghostBtn.classList.toggle('active', !state.cleanMode && state.opts.ghostLock);
    ghostBtn.textContent = state.opts.ghostLock ? '👻 ปลดล็อกเงาเทียบ' : '👻 ล็อกเงาเทียบขนาด';

    optBtns.forEach((btn) => {
      const k = btn.dataset.opt;
      btn.classList.toggle('active', !state.cleanMode && state.opts[k]);
    });
  }

  function resizeCanvas(canvas) {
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

  const ro = new ResizeObserver(() => {
    resizeCanvas(orbitCanvas);
    resizeCanvas(skyCanvas);
  });
  ro.observe(orbitCanvas);
  ro.observe(skyCanvas);
  cleanupFns.push(() => ro.disconnect());

  const addEv = (el, type, fn) => {
    el.addEventListener(type, fn);
    cleanupFns.push(() => el.removeEventListener(type, fn));
  };

  addEv(moonSlider, 'input', () => {
    state.moonAge = Number(moonSlider.value);
    recalcDistFromOrbit();
    syncUI();
  });

  addEv(distSlider, 'input', () => {
    setPerigeeFromTargetDist(Number(distSlider.value));
    syncUI();
  });

  addEv(altSlider, 'input', () => {
    state.altitudeDeg = Number(altSlider.value);
    syncUI();
  });

  moonBtns.forEach((btn) => {
    addEv(btn, 'click', () => {
      state.moonAge = Number(btn.dataset.age);
      recalcDistFromOrbit();
      syncUI();
    });
  });

  addEv(container.querySelector('#s3BtnPerigee'), 'click', () => {
    setPerigeeFromTargetDist(PERIGEE_KM);
    syncUI();
  });

  addEv(container.querySelector('#s3BtnApogee'), 'click', () => {
    setPerigeeFromTargetDist(APOGEE_KM);
    syncUI();
  });

  addEv(container.querySelector('#s3BtnHorizon'), 'click', () => {
    state.altitudeDeg = 2;
    syncUI();
  });

  addEv(container.querySelector('#s3BtnZenith'), 'click', () => {
    state.altitudeDeg = 90;
    syncUI();
  });

  addEv(cleanBtn, 'click', () => {
    state.cleanMode = !state.cleanMode;
    syncUI();
  });

  addEv(ghostBtn, 'click', () => {
    if (state.cleanMode) state.cleanMode = false;
    state.opts.ghostLock = !state.opts.ghostLock;
    if (state.opts.ghostLock) {
      const rect = skyCanvas.getBoundingClientRect();
      const baseScale = Math.min(rect.width, rect.height) * 0.115;
      state.lockedGhostRadius = getMoonScreenRadius(baseScale);
      const posText = state.altitudeDeg <= 10 ? 'ขอบฟ้า' : state.altitudeDeg >= 80 ? 'กลางศีรษะ' : `${state.altitudeDeg}°`;
      const distText = state.distKm <= 362000 ? 'ใกล้สุด' : state.distKm >= 401000 ? 'ไกลสุด' : `${(state.distKm / 1000).toFixed(0)}k กม.`;
      state.lockedGhostLabel = `ขนาดอ้างอิง (${posText} • ${distText})`;
    } else {
      state.lockedGhostRadius = null;
    }
    syncUI();
  });

  optBtns.forEach((btn) => {
    addEv(btn, 'click', () => {
      const k = btn.dataset.opt;
      if (state.cleanMode) state.cleanMode = false;
      state.opts[k] = !state.opts[k];
      syncUI();
    });
  });

  // แตะ/ลากบนจอวงโคจรซ้ายเพื่อหมุนดวงจันทร์ไปตามวงรีได้โดยตรง
  let draggingOrbit = false;
  const updateMoonOrbitPointer = (e) => {
    const rect = orbitCanvas.getBoundingClientRect();
    const cx = rect.width * 0.56;
    const cy = rect.height * 0.53;
    const dx = e.clientX - rect.left - cx;
    const dy = e.clientY - rect.top - cy;
    const geoAngle = Math.atan2(-dy, dx);
    let phaseRad = (geoAngle - Math.PI) % (Math.PI * 2);
    if (phaseRad < 0) phaseRad += Math.PI * 2;
    state.moonAge = Number(((phaseRad / (Math.PI * 2)) * SYNODIC_DAYS).toFixed(1));
    recalcDistFromOrbit();
    syncUI();
  };

  addEv(orbitCanvas, 'pointerdown', (e) => {
    draggingOrbit = true;
    orbitCanvas.setPointerCapture(e.pointerId);
    updateMoonOrbitPointer(e);
  });
  addEv(orbitCanvas, 'pointermove', (e) => {
    if (!draggingOrbit) return;
    updateMoonOrbitPointer(e);
  });
  addEv(orbitCanvas, 'pointerup', () => { draggingOrbit = false; });
  addEv(orbitCanvas, 'pointercancel', () => { draggingOrbit = false; });

  // ลากดวงจันทร์ขึ้น-ลงบนจอท้องฟ้าฝั่งขวาได้โดยตรง (ขอบฟ้า 0° ↔ กลางศีรษะ 90°)
  let draggingSky = false;
  const updateAltitudeFromPointer = (e) => {
    const rect = skyCanvas.getBoundingClientRect();
    const topY = rect.height * 0.17;
    const botY = rect.height * 0.78;
    const py = e.clientY - rect.top;
    const ratio = 1 - (py - topY) / Math.max(1, botY - topY);
    state.altitudeDeg = Math.round(Math.max(0, Math.min(90, ratio * 90)));
    syncUI();
  };

  addEv(skyCanvas, 'pointerdown', (e) => {
    draggingSky = true;
    skyCanvas.setPointerCapture(e.pointerId);
    updateAltitudeFromPointer(e);
  });
  addEv(skyCanvas, 'pointermove', (e) => {
    if (!draggingSky) return;
    updateAltitudeFromPointer(e);
  });
  addEv(skyCanvas, 'pointerup', () => { draggingSky = false; });
  addEv(skyCanvas, 'pointercancel', () => { draggingSky = false; });

  function drawStarfield(g, w, h, t) {
    for (const s of bgStars) {
      const sx = Math.floor(s.x * w);
      const sy = Math.floor(s.y * h);
      const a = 0.4 + 0.45 * Math.sin(t * 2 + s.phase);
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

  // ---------- วาดจอซ้ายบน: วงโคจรรีวงเดียว (โลกอยู่ที่จุดโฟกัส) ----------
  function drawOrbitView(t) {
    if (!resizeCanvas(orbitCanvas)) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = orbitCanvas.width / dpr;
    const h = orbitCanvas.height / dpr;
    const ledBoost = ctxRef.isLedMode() ? 1.3 : 1;
    const show = (k) => !state.cleanMode && state.opts[k];

    octx.save();
    octx.scale(dpr, dpr);
    octx.clearRect(0, 0, w, h);
    drawStarfield(octx, w, h, t);

    // โลกอยู่ที่จุดโฟกัส (cx, cy)
    const cx = w * 0.56;
    const cy = h * 0.53;
    const maxR = Math.min(w * 0.40, h * 0.40);

    // 1. ลำแสงอาทิตย์ส่องมาจากซ้าย (-X)
    const sunGrad = octx.createLinearGradient(0, 0, w * 0.24, 0);
    sunGrad.addColorStop(0, 'rgba(251, 191, 36, 0.28)');
    sunGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
    octx.fillStyle = sunGrad;
    octx.fillRect(0, 0, w * 0.24, h);

    octx.strokeStyle = 'rgba(253, 224, 71, 0.45)';
    octx.lineWidth = 1.5 * ledBoost;
    for (let i = -2; i <= 2; i++) {
      const ry = cy + i * (maxR * 0.34);
      octx.beginPath();
      octx.moveTo(8, ry);
      octx.lineTo(34, ry);
      octx.stroke();
      octx.fillStyle = '#fde047';
      octx.beginPath();
      octx.moveTo(39, ry);
      octx.lineTo(32, ry - 3.5);
      octx.lineTo(32, ry + 3.5);
      octx.closePath();
      octx.fill();
    }
    octx.font = `700 ${Math.round(10 * ledBoost)}px Sarabun, sans-serif`;
    octx.fillStyle = '#fde68a';
    octx.textAlign = 'left';
    octx.fillText('☀️ แสงอาทิตย์', 8, cy - maxR * 0.84);

    // 2. สมการวงรีในพิกัดเชิงขั้วจากจุดโฟกัส (โลก): r(θ) = a(1 - e²) / (1 + e cos(θ - ω))
    const ecc = 0.28; // ขยายความรีให้เห็นจุดใกล้สุดกับไกลสุดชัดเจน
    const semiMajorA = (maxR * 0.90) / (1 + ecc);
    const orbitRadiusAt = (ang) => (semiMajorA * (1 - ecc * ecc)) / (1 + ecc * Math.cos(ang - state.perigeeAngle));

    const periAngle = state.perigeeAngle;
    const apoAngle = state.perigeeAngle + Math.PI;
    const rPeri = orbitRadiusAt(periAngle);
    const rApo = orbitRadiusAt(apoAngle);

    const periX = cx + Math.cos(periAngle) * rPeri;
    const periY = cy - Math.sin(periAngle) * rPeri;
    const apoX = cx + Math.cos(apoAngle) * rApo;
    const apoY = cy - Math.sin(apoAngle) * rApo;

    // วาดเส้นวงโคจรรีวงเดียว
    octx.strokeStyle = 'rgba(226, 232, 240, 0.58)';
    octx.lineWidth = 2 * ledBoost;
    octx.beginPath();
    for (let i = 0; i <= 96; i++) {
      const ang = (i / 96) * Math.PI * 2;
      const r = orbitRadiusAt(ang);
      const px = cx + Math.cos(ang) * r;
      const py = cy - Math.sin(ang) * r;
      if (i === 0) octx.moveTo(px, py);
      else octx.lineTo(px, py);
    }
    octx.closePath();
    octx.stroke();

    // เส้นแกนเอกวงรี + จุดมาร์ก Perigee & Apogee (เปิด-ปิดได้)
    if (show('orbitGuide')) {
      octx.save();
      octx.setLineDash([4, 5]);
      octx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      octx.lineWidth = 1.3;
      octx.beginPath();
      octx.moveTo(periX, periY);
      octx.lineTo(apoX, apoY);
      octx.stroke();
      octx.restore();

      // จุดใกล้สุด (Perigee)
      octx.fillStyle = '#fb923c';
      octx.beginPath();
      octx.arc(periX, periY, 4, 0, Math.PI * 2);
      octx.fill();

      // จุดไกลสุด (Apogee)
      octx.fillStyle = '#38bdf8';
      octx.beginPath();
      octx.arc(apoX, apoY, 4, 0, Math.PI * 2);
      octx.fill();

      // ป้ายกำกับด้านนอกจุดใกล้สุดและไกลสุด
      octx.font = `700 ${Math.round(10 * ledBoost)}px Sarabun, sans-serif`;
      octx.textAlign = 'center';

      const periLx = Math.max(66, Math.min(w - 66, cx + Math.cos(periAngle) * (rPeri + 16)));
      const periLy = Math.max(46, Math.min(h - 10, cy - Math.sin(periAngle) * (rPeri + 16) + 4));
      octx.fillStyle = '#fdba74';
      octx.fillText('จุดใกล้สุด (356,500 กม.)', periLx, periLy);

      const apoLx = Math.max(66, Math.min(w - 66, cx + Math.cos(apoAngle) * (rApo + 16)));
      const apoLy = Math.max(46, Math.min(h - 10, cy - Math.sin(apoAngle) * (rApo + 16) + 4));
      octx.fillStyle = '#7dd3fc';
      octx.fillText('จุดไกลสุด (406,700 กม.)', apoLx, apoLy);
    }

    // 3. ตำแหน่งดวงจันทร์บนเส้นวงโคจรรี
    const moonAngle = getMoonOrbitAngle();
    const curOrbitR = orbitRadiusAt(moonAngle);
    const mx = cx + Math.cos(moonAngle) * curOrbitR;
    const my = cy - Math.sin(moonAngle) * curOrbitR;

    // เส้นวัดระยะจากโลก (จุดโฟกัส) ถึงดวงจันทร์
    octx.save();
    octx.setLineDash([4, 4]);
    octx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
    octx.lineWidth = 1.6 * ledBoost;
    octx.beginPath();
    octx.moveTo(cx, cy);
    octx.lineTo(mx, my);
    octx.stroke();
    octx.restore();

    // 4. วาดโลกตรงจุดโฟกัส (ซีกซ้ายสว่าง ซีกขวามืด)
    const er = Math.max(13, maxR * 0.14);
    octx.fillStyle = '#0f172a';
    octx.beginPath();
    octx.arc(cx, cy, er, 0, Math.PI * 2);
    octx.fill();
    octx.fillStyle = '#0284c7';
    octx.beginPath();
    octx.arc(cx, cy, er, Math.PI * 0.5, Math.PI * 1.5);
    octx.fill();
    octx.fillStyle = '#22c55e';
    octx.fillRect(cx - er * 0.65, cy - er * 0.35, er * 0.45, er * 0.55);
    octx.strokeStyle = '#7dd3fc';
    octx.lineWidth = 1.6;
    octx.beginPath();
    octx.arc(cx, cy, er, 0, Math.PI * 2);
    octx.stroke();

    // 5. วาดดวงจันทร์บนวงโคจรรี (ซีกซ้ายรับแสงอาทิตย์เสมอ)
    const mr = Math.max(8, maxR * 0.085);
    octx.fillStyle = '#1e293b';
    octx.beginPath();
    octx.arc(mx, my, mr, 0, Math.PI * 2);
    octx.fill();
    octx.fillStyle = '#f8fafc';
    octx.beginPath();
    octx.arc(mx, my, mr, Math.PI * 0.5, Math.PI * 1.5);
    octx.fill();
    octx.strokeStyle = '#cbd5e1';
    octx.lineWidth = 1.2;
    octx.beginPath();
    octx.arc(mx, my, mr, 0, Math.PI * 2);
    octx.stroke();

    octx.restore();
  }

  // ---------- วาดจอขวา: ท้องฟ้าจากขอบฟ้า (0°) ถึงกลางศีรษะ (90°) + วงแหวนวัดขนาด ----------
  function drawSkyView(t) {
    if (!resizeCanvas(skyCanvas)) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = skyCanvas.width / dpr;
    const h = skyCanvas.height / dpr;
    const ledBoost = ctxRef.isLedMode() ? 1.3 : 1;
    const show = (k) => !state.cleanMode && state.opts[k];

    sctx.save();
    sctx.scale(dpr, dpr);
    sctx.clearRect(0, 0, w, h);

    const bg = sctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#040814');
    bg.addColorStop(0.76, '#0c1a36');
    bg.addColorStop(1, '#162b4d');
    sctx.fillStyle = bg;
    sctx.fillRect(0, 0, w, h);
    drawStarfield(sctx, w, h, t);

    const topY = h * 0.17;
    const botY = h * 0.78;
    const altToY = (deg) => botY - (deg / 90) * (botY - topY);

    sctx.save();
    sctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
    sctx.setLineDash([4, 5]);
    sctx.lineWidth = 1;
    sctx.font = `700 ${Math.round(10 * ledBoost)}px Sarabun, sans-serif`;
    sctx.fillStyle = 'rgba(148, 163, 184, 0.75)';
    sctx.textAlign = 'left';

    [
      { deg: 90, label: '90° กลางศีรษะ (Zenith)' },
      { deg: 45, label: '45° กลางฟ้า' },
      { deg: 0,  label: '0° เส้นขอบฟ้า (Horizon)' },
    ].forEach((lv) => {
      const py = altToY(lv.deg);
      sctx.beginPath();
      sctx.moveTo(12, py);
      sctx.lineTo(w - 12, py);
      sctx.stroke();
      sctx.fillText(lv.label, 14, py - 5);
    });
    sctx.restore();

    const horizonY = botY;
    sctx.fillStyle = '#071122';
    sctx.beginPath();
    sctx.moveTo(0, horizonY + 18);
    sctx.lineTo(w * 0.18, horizonY - 12);
    sctx.lineTo(w * 0.36, horizonY + 8);
    sctx.lineTo(w * 0.68, horizonY - 10);
    sctx.lineTo(w * 0.88, horizonY + 4);
    sctx.lineTo(w, horizonY - 8);
    sctx.lineTo(w, h);
    sctx.lineTo(0, h);
    sctx.closePath();
    sctx.fill();

    sctx.fillStyle = '#040812';
    sctx.fillRect(0, horizonY + 10, w, h - (horizonY + 10));
    for (let x = 10; x < w; x += 22) {
      const th = 10 + ((x * 19) % 16);
      sctx.fillRect(x, horizonY + 10 - th, 12, th);
      if (x % 66 === 10) {
        sctx.fillRect(x + 14, horizonY + 2, 16, 8);
      }
    }

    const info = getThaiLunarPhase(state.moonAge);
    const arcmin = getAngularArcmin(state.distKm);
    const baseScale = Math.min(w, h) * 0.115;
    const moonR = getMoonScreenRadius(baseScale);
    const moonX = w * 0.54;
    const moonY = altToY(state.altitudeDeg);

    renderPixelMoon(moonSprite, info.phaseRad);

    const halo = sctx.createRadialGradient(moonX, moonY, moonR * 0.85, moonX, moonY, moonR * 2.1);
    halo.addColorStop(0, `rgba(226, 232, 240, ${0.08 + (info.illumPct / 100) * 0.22})`);
    halo.addColorStop(1, 'rgba(226, 232, 240, 0)');
    sctx.fillStyle = halo;
    sctx.beginPath();
    sctx.arc(moonX, moonY, moonR * 2.1, 0, Math.PI * 2);
    sctx.fill();

    sctx.imageSmoothingEnabled = false;
    sctx.drawImage(moonSprite, moonX - moonR, moonY - moonR, moonR * 2, moonR * 2);

    if (!state.cleanMode && state.opts.ghostLock && state.lockedGhostRadius) {
      sctx.save();
      sctx.setLineDash([5, 4]);
      sctx.strokeStyle = '#fb7185';
      sctx.lineWidth = 2.2 * ledBoost;
      sctx.beginPath();
      sctx.arc(moonX, moonY, state.lockedGhostRadius, 0, Math.PI * 2);
      sctx.stroke();
      sctx.font = `700 ${Math.round(10 * ledBoost)}px Sarabun, sans-serif`;
      sctx.fillStyle = '#fecdd3';
      sctx.textAlign = 'left';
      sctx.fillText(`⭕ ${state.lockedGhostLabel}`, moonX + Math.max(moonR, state.lockedGhostRadius) + 10, moonY - 6);
      sctx.restore();
    }

    if (show('caliper')) {
      sctx.save();
      sctx.strokeStyle = '#38bdf8';
      sctx.lineWidth = 1.8 * ledBoost;
      sctx.beginPath();
      sctx.arc(moonX, moonY, moonR + 3, 0, Math.PI * 2);
      sctx.stroke();

      const tickX = moonR + 8;
      sctx.beginPath();
      sctx.moveTo(moonX - tickX, moonY - 8); sctx.lineTo(moonX - tickX, moonY + 8);
      sctx.moveTo(moonX + tickX, moonY - 8); sctx.lineTo(moonX + tickX, moonY + 8);
      sctx.stroke();

      sctx.font = `800 ${Math.round(11 * ledBoost)}px Sarabun, sans-serif`;
      sctx.fillStyle = '#7dd3fc';
      sctx.textAlign = 'left';
      sctx.fillText(`ขนาด ${arcmin.toFixed(1)}'`, moonX + tickX + 6, moonY + 8);
      sctx.restore();
    }

    sctx.font = `700 ${Math.round(11 * ledBoost)}px Sarabun, sans-serif`;
    sctx.fillStyle = '#e2e8f0';
    sctx.textAlign = 'center';
    sctx.fillText(`${info.lunarText} • มุมเงย ${state.altitudeDeg}°`, moonX, moonY + moonR + 18);

    sctx.restore();
  }

  function frame(now) {
    const t = now * 0.001;
    drawOrbitView(t);
    drawSkyView(t);
    rafId = requestAnimationFrame(frame);
  }

  syncUI();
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