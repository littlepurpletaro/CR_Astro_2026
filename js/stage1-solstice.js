const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;
const OBLIQUITY = 23.44 * DEG;

const MONTHS_TH = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

const MILESTONES = [
  { id: 'vernal',  name: 'วสันตวิษุวัต', short: '20 มี.ค.', day: 79 },
  { id: 'summer',  name: 'ครีษมายัน',   short: '21 มิ.ย.', day: 172 },
  { id: 'autumn',  name: 'ศารทวิษุวัต',  short: '22 ก.ย.', day: 265 },
  { id: 'winter',  name: 'เหมายัน',     short: '21 ธ.ค.', day: 355 },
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

function dayToThaiDate(dayIndex) {
  let d = ((Math.round(dayIndex) % 365) + 365) % 365;
  for (let m = 0; m < 12; m++) {
    if (d < MONTH_DAYS[m]) return `${d + 1} ${MONTHS_TH[m]}`;
    d -= MONTH_DAYS[m];
  }
  return '31 ธ.ค.';
}

function getSolarParams(dayOfYear) {
  // ลองจิจูดสุริยวิถี (0° ที่วสันตวิษุวัต ~วันที่ 79)
  const lambda = ((dayOfYear - 79) / 365.2422) * Math.PI * 2;
  const sinDec = Math.sin(OBLIQUITY) * Math.sin(lambda);
  const dec = Math.asin(Math.max(-1, Math.min(1, sinDec)));
  const ra = Math.atan2(Math.cos(OBLIQUITY) * Math.sin(lambda), Math.cos(lambda));
  // ระยะทางจริงโลก-ดวงอาทิตย์ (ใกล้สุด ~3 ม.ค. 147.1 ล้าน กม., ไกลสุด ~4 ก.ค. 152.1 ล้าน กม.)
  const distMkm = 149.6 - 2.5 * Math.cos(((dayOfYear - 2) / 365.2422) * Math.PI * 2);
  return { lambda, dec, ra, distMkm };
}

function getDaylightHours(latDeg, decRad) {
  const safeLat = Math.max(-89.9, Math.min(89.9, latDeg)) * DEG;
  const cosH0 = -Math.tan(safeLat) * Math.tan(decRad);
  if (cosH0 <= -1) return 24;
  if (cosH0 >= 1) return 0;
  return (2 * Math.acos(cosH0) * 12) / Math.PI;
}

function formatHours(h) {
  if (h >= 23.98) return '24 ชม. 0 น.';
  if (h <= 0.02) return '0 ชม. 0 น.';
  let hrs = Math.floor(h);
  let mins = Math.round((h - hrs) * 60);
  if (mins === 60) { hrs += 1; mins = 0; }
  return `${hrs} ชม. ${mins} น.`;
}

function formatClock(hourFloat) {
  const totalMin = Math.round((((hourFloat % 24) + 24) % 24) * 60) % 1440;
  const hh = String(Math.floor(totalMin / 60)).padStart(2, '0');
  const mm = String(totalMin % 60).padStart(2, '0');
  return `${hh}:${mm} น.`;
}

function getSeasonInfo(dayOfYear, latDeg) {
  const isNorth = latDeg >= 0;
  const hemiText = isNorth ? 'ซีกโลกเหนือ' : 'ซีกโลกใต้';
  const d = ((Math.round(dayOfYear) % 365) + 365) % 365;

  // เช็กใกล้ 4 วันสำคัญ (±3 วัน)
  const near = (target) => {
    const diff = Math.abs(d - target);
    return Math.min(diff, 365 - diff) <= 3;
  };

  if (near(355)) {
    return isNorth
      ? { label: `❄️ เหมายัน • ฤดูหนาว (${hemiText})`, cls: 'winter' }
      : { label: `☀️ เหมายัน • ฤดูร้อน (${hemiText})`, cls: 'summer' };
  }
  if (near(172)) {
    return isNorth
      ? { label: `☀️ ครีษมายัน • ฤดูร้อน (${hemiText})`, cls: 'summer' }
      : { label: `❄️ ครีษมายัน • ฤดูหนาว (${hemiText})`, cls: 'winter' };
  }
  if (near(79))  return { label: `🌱 วสันตวิษุวัต • กลางวันเท่ากลางคืน`, cls: 'equinox' };
  if (near(265)) return { label: `🍂 ศารทวิษุวัต • กลางวันเท่ากลางคืน`, cls: 'equinox' };

  // ฤดูกาลทั่วไปตามช่วงวัน
  const winterNorth = d >= 320 || d < 45;
  const summerNorth = d >= 135 && d < 230;
  if (winterNorth) {
    return isNorth
      ? { label: `❄️ ฤดูหนาว (${hemiText})`, cls: 'winter' }
      : { label: `☀️ ฤดูร้อน (${hemiText})`, cls: 'summer' };
  }
  if (summerNorth) {
    return isNorth
      ? { label: `☀️ ฤดูร้อน (${hemiText})`, cls: 'summer' }
      : { label: `❄️ ฤดูหนาว (${hemiText})`, cls: 'winter' };
  }
  return { label: `🌤️ ช่วงเปลี่ยนฤดู (${hemiText})`, cls: 'equinox' };
}

// แปลงพิกัดศูนย์สูตร (H, dec) ที่ละติจูด phi → เวกเตอร์ขอบฟ้า 3D (x=ตะวันออก, y=เหนือหัว, z=เหนือ)
function eqToHorizon(H, dec, phi) {
  const sinD = Math.sin(dec), cosD = Math.cos(dec);
  const sinP = Math.sin(phi), cosP = Math.cos(phi);
  const x = -cosD * Math.sin(H);
  const y = sinD * sinP + cosD * Math.cos(H) * cosP;
  const z = sinD * cosP - cosD * Math.cos(H) * sinP;
  return { x, y, z };
}

// หมุนจุด 3D ด้วยมุมกล้อง yaw (รอบแกน Y) และ pitch (ก้ม-เงย)
function project3D(p, yaw, pitch, scale, cx, cy) {
  const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
  const x1 = p.x * cyaw - p.z * syaw;
  const z1 = p.x * syaw + p.z * cyaw;
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const y2 = p.y * cp - z1 * sp;
  const z2 = p.y * sp + z1 * cp;
  const persp = 4.2 / (4.2 - z2 * 0.65);
  return {
    sx: cx + x1 * scale * persp,
    sy: cy - y2 * scale * persp,
    depth: z2,
    persp,
  };
}

// สร้างภาพดวงอาทิตย์ 64-Bit Cel-Shaded + Dithering ลง Offscreen Canvas
function createPixelSunSprite(size = 38) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d');
  const half = size / 2;
  const r = half - 3;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x + 0.5 - half) / r;
      const dy = (y + 0.5 - half) / r;
      const d = Math.hypot(dx, dy);
      if (d > 1.15) continue;
      const bayer = BAYER4[y & 3][x & 3] / 16;

      if (d > 1.0) {
        if (d + bayer * 0.2 < 1.12) {
          g.fillStyle = '#f97316';
          g.fillRect(x, y, 1, 1);
        }
        continue;
      }

      const swirl = Math.sin(dx * 5 + dy * 4) * 0.08 + Math.cos(dy * 6 - dx * 3) * 0.06;
      const shade = d + swirl + (bayer - 0.5) * 0.16;
      if (shade < 0.38) g.fillStyle = '#fffbeb';
      else if (shade < 0.68) g.fillStyle = '#fde047';
      else if (shade < 0.88) g.fillStyle = '#f59e0b';
      else g.fillStyle = '#ea580c';
      g.fillRect(x, y, 1, 1);
    }
  }
  return c;
}

// วาดโลก 64-Bit Cel-Shaded + Dithering ลง Offscreen Canvas ตามทิศแสงอาทิตย์
function renderPixelEarth(offCanvas, lightDir, spinPhase) {
  const size = offCanvas.width;
  const g = offCanvas.getContext('2d');
  g.clearRect(0, 0, size, size);
  const half = size / 2;
  const r = half - 1.5;

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const nx = (px + 0.5 - half) / r;
      const ny = -(py + 0.5 - half) / r;
      const rr = nx * nx + ny * ny;
      if (rr > 1) continue;
      const nz = Math.sqrt(1 - rr);

      // พิกัดทรงกลมสำหรับสร้างลายทวีปและเมฆ
      const lon = Math.atan2(nx, nz) + spinPhase;
      const lat = Math.asin(ny);

      const cont =
        Math.sin(lon * 2.1 + 0.4) * Math.cos(lat * 2.3) +
        0.55 * Math.cos(lon * 3.8 - lat * 1.9);
      const cloud =
        Math.sin(lon * 3.1 - spinPhase * 0.4 + Math.sin(lat * 4)) * Math.cos(lat * 2.8 + 0.5);

      const isIce = Math.abs(lat) > 1.24;
      const isCloud = cloud > 0.62;
      const isLand = cont > 0.22;

      // แสงตกกระทบ + Dithering ตรงเส้นแบ่งกลางวัน-กลางคืน
      const dot = nx * lightDir.x + ny * lightDir.y + nz * lightDir.z;
      const bayer = (BAYER4[py & 3][px & 3] / 16) - 0.5;
      const lit = dot + bayer * 0.24;

      let color;
      if (lit < -0.06) {
        // ด้านกลางคืน (น้ำเงินเข้มอมกรมท่า)
        color = isCloud ? '#334155' : isLand ? '#172554' : '#0b1533';
      } else if (lit < 0.14) {
        // ขอบสนธยา
        color = isCloud ? '#94a3b8' : isIce ? '#cbd5e1' : isLand ? '#15803d' : '#1d4ed8';
      } else {
        // ด้านกลางวัน (Cel-shaded คมชัดสไตล์ 64-bit)
        if (isCloud) color = '#f1f5f9';
        else if (isIce) color = '#e2e8f0';
        else if (isLand) color = cont > 0.72 ? '#84cc16' : '#22c55e';
        else color = lit > 0.65 ? '#38bdf8' : '#0284c7';
      }

      g.fillStyle = color;
      g.fillRect(px, py, 1, 1);
    }
  }
}

// วาดต้นไม้พิกเซล 64-Bit ตรงกลางพื้นโลก
function drawPixelTree(ctx, cx, cy, scale) {
  const px = Math.max(2, Math.round(scale * 0.022));
  const drawBlock = (gx, gy, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(cx + gx * px), Math.round(cy + gy * px), w * px, h * px);
  };

  // ลำต้น
  drawBlock(-1, -5, 2, 5, '#78350f');
  drawBlock(0, -5, 1, 5, '#92400e');

  // ทรงพุ่มพิกเซล 3 ชั้น
  drawBlock(-4, -9, 8, 4, '#15803d');
  drawBlock(-3, -12, 6, 4, '#16a34a');
  drawBlock(-2, -14, 4, 3, '#22c55e');
  // ไฮไลต์ยอดพุ่ม
  drawBlock(-2, -13, 2, 2, '#4ade80');
  drawBlock(-3, -9, 2, 2, '#22c55e');
  drawBlock(2, -8, 2, 3, '#166534');
}

export function mount(container, ctx) {
  ctxRef = ctx;
  cleanupFns = [];

  // สถานะเริ่มต้น (21 ธ.ค. เหมายัน, ละติจูด 15°N, เวลา 10:30 น. เห็นเงาชัด)
  const state = {
    dayOfYear: 355,
    latDeg: 15,
    hour: 10.5,
    playing: false,
    // มุมกล้องวงโคจร 360°
    orbitYaw: 0.22,
    orbitPitch: 0.68,
    // มุมกล้องทรงกลมท้องฟ้า 360°
    sphereYaw: -0.78,
    spherePitch: 0.42,
    // สวิตช์เปิด-ปิดเส้นในทรงกลมท้องฟ้า
    lines: {
      equator: true,
      ecliptic: true,
      pole: true,
      diurnal: true,
      ray: true,
    },
    cleanMode: false,
    // พิกัดจอของโลกสำหรับตรวจจับการลากเปลี่ยนวัน
    earthScreen: { x: 0, y: 0, r: 24 },
  };

  container.innerHTML = `
    <div class="s1-grid">
      <!-- ซ้ายบน: วงโคจรรี 360° -->
      <section class="panel s1-orbit-panel">
        <div class="canvas-wrap">
          <canvas id="orbitCanvas" class="sim-canvas"></canvas>
          <div class="hud-top">
            <span class="badge cyan">วงโคจรโลกรอบดวงอาทิตย์ (360°)</span>
            <span id="distBadge" class="badge sun">ระยะห่าง: 147.2 ล้าน กม.</span>
          </div>
        </div>
      </section>

      <!-- ซ้ายล่าง: แผงควบคุมวันที่และละติจูด -->
      <section class="panel s1-ctrl-panel">
        <div class="ctrl-header">
          <strong style="color:#e2e8f0;">ควบคุมวันที่ &amp; ละติจูด</strong>
          <span id="seasonPill" class="season-pill winter">❄️ เหมายัน • ฤดูหนาว</span>
        </div>

        <div class="milestone-row">
          ${MILESTONES.map(
            (m) => `<button class="ms-btn" data-day="${m.day}">${m.name}<small>${m.short}</small></button>`
          ).join('')}
        </div>

        <div class="slider-row">
          <div class="slider-label">
            <span>📅 วันที่บนวงโคจร</span>
            <span id="dateVal" class="slider-val">21 ธ.ค.</span>
          </div>
          <input id="daySlider" type="range" min="0" max="364" step="1" value="${state.dayOfYear}" />
        </div>

        <div class="slider-row">
          <div class="slider-label">
            <span>🧭 ละติจูดผู้สังเกต</span>
            <div style="display:flex;align-items:center;gap:6px;">
              <button id="btnLatThai" class="mini-btn" type="button">15°N ไทย</button>
              <span id="latVal" class="slider-val">15° N</span>
            </div>
          </div>
          <input id="latSlider" type="range" min="-90" max="90" step="1" value="${state.latDeg}" />
        </div>
      </section>

      <!-- ขวา: ทรงกลมท้องฟ้า 360° + พื้นโลกเต็มรัศมี + เงาต้นไม้ -->
      <section class="panel s1-sphere-panel">
        <div class="canvas-wrap">
          <canvas id="sphereCanvas" class="sim-canvas"></canvas>
          <div class="hud-top">
            <div class="hud-group">
              <span id="dayNightBadge" class="badge sun">☀️ กลางวัน 11 ชม. 17 น. | 🌙 กลางคืน 12 ชม. 43 น.</span>
              <span id="altBadge" class="badge cyan">มุมเงยตอนนี้: 44°</span>
            </div>
          </div>
        </div>

        <div class="sphere-footer">
          <div class="time-bar">
            <button id="btnPlay" class="play-btn" type="button">▶ เล่นเวลา</button>
            <input id="hourSlider" type="range" min="0" max="24" step="0.05" value="${state.hour}" />
            <span id="hourVal" class="time-readout">10:30 น.</span>
          </div>

          <div class="toggle-bar">
            <button id="btnClean" class="mini-btn" type="button">✨ โหมดคลีน</button>
            <button class="mini-btn line-btn active" data-line="equator" type="button">เส้นศูนย์สูตรฟ้า</button>
            <button class="mini-btn line-btn active" data-line="ecliptic" type="button">เส้นสุริยวิถี</button>
            <button class="mini-btn line-btn active" data-line="pole" type="button">ขั้วฟ้าเหนือ</button>
            <button class="mini-btn line-btn active" data-line="diurnal" type="button">ทางเดินอาทิตย์</button>
            <button class="mini-btn line-btn active" data-line="ray" type="button">ลำแสง/เงา</button>
          </div>
        </div>
      </section>
    </div>
  `;

  // อ้างอิง DOM Elements
  const orbitCanvas = container.querySelector('#orbitCanvas');
  const sphereCanvas = container.querySelector('#sphereCanvas');
  const octx = orbitCanvas.getContext('2d');
  const sctx = sphereCanvas.getContext('2d');

  const daySlider = container.querySelector('#daySlider');
  const latSlider = container.querySelector('#latSlider');
  const hourSlider = container.querySelector('#hourSlider');
  const dateVal = container.querySelector('#dateVal');
  const latVal = container.querySelector('#latVal');
  const hourVal = container.querySelector('#hourVal');
  const distBadge = container.querySelector('#distBadge');
  const seasonPill = container.querySelector('#seasonPill');
  const dayNightBadge = container.querySelector('#dayNightBadge');
  const altBadge = container.querySelector('#altBadge');
  const btnPlay = container.querySelector('#btnPlay');
  const btnClean = container.querySelector('#btnClean');
  const btnLatThai = container.querySelector('#btnLatThai');
  const msBtns = container.querySelectorAll('.ms-btn');
  const lineBtns = container.querySelectorAll('.line-btn');

  // เตรียม Sprite พิกเซล 64-Bit และกลุ่มดาวพื้นหลัง
  const sunSprite = createPixelSunSprite(40);
  const earthSprite = document.createElement('canvas');
  earthSprite.width = 36;
  earthSprite.height = 36;

  const bgStars = Array.from({ length: 58 }, (_, i) => ({
    x: (Math.sin(i * 127.1) * 43758.5453) % 1,
    y: (Math.sin(i * 269.5) * 19432.1234) % 1,
    cross: i % 5 === 0,
    phase: i * 0.7,
  })).map((s) => ({
    x: Math.abs(s.x),
    y: Math.abs(s.y),
    cross: s.cross,
    phase: s.phase,
  }));

  // ฟังก์ชันอัปเดตตัวเลขและป้าย UI
  function syncUI() {
    const solar = getSolarParams(state.dayOfYear);
    dateVal.textContent = dayToThaiDate(state.dayOfYear);
    daySlider.value = String(Math.round(state.dayOfYear));

    const latAbs = Math.abs(state.latDeg);
    const latSuffix = state.latDeg > 0 ? 'N' : state.latDeg < 0 ? 'S' : '(ศูนย์สูตร)';
    latVal.textContent = `${latAbs}° ${latSuffix}`;
    latSlider.value = String(state.latDeg);

    hourVal.textContent = formatClock(state.hour);
    hourSlider.value = String(state.hour);

    const distTag = solar.distMkm < 148.0 ? ' (ใกล้ดวงอาทิตย์)' : solar.distMkm > 151.2 ? ' (ไกลดวงอาทิตย์)' : '';
    distBadge.textContent = `ระยะจริง: ${solar.distMkm.toFixed(1)} ล้าน กม.${distTag}`;

    const season = getSeasonInfo(state.dayOfYear, state.latDeg);
    seasonPill.textContent = season.label;
    seasonPill.className = `season-pill ${season.cls}`;

    const dayH = getDaylightHours(state.latDeg, solar.dec);
    const nightH = 24 - dayH;
    dayNightBadge.textContent = `☀️ กลางวัน ${formatHours(dayH)} | 🌙 กลางคืน ${formatHours(nightH)}`;

    const Hsun = (state.hour - 12) * 15 * DEG;
    const sunPos = eqToHorizon(Hsun, solar.dec, state.latDeg * DEG);
    const altDeg = Math.round(Math.asin(Math.max(-1, Math.min(1, sunPos.y))) * RAD);
    altBadge.textContent = altDeg >= 0 ? `มุมเงยดวงอาทิตย์: +${altDeg}°` : `ใต้ขอบฟ้า: ${altDeg}°`;

    msBtns.forEach((btn) => {
      const target = Number(btn.dataset.day);
      const diff = Math.abs(state.dayOfYear - target);
      btn.classList.toggle('active', Math.min(diff, 365 - diff) <= 3);
    });

    btnClean.classList.toggle('clean-active', state.cleanMode);
    lineBtns.forEach((btn) => {
      const key = btn.dataset.line;
      btn.classList.toggle('active', !state.cleanMode && state.lines[key]);
    });
  }

  // จัดขนาด Canvas ตาม DPR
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
    resizeCanvas(sphereCanvas);
  });
  ro.observe(orbitCanvas);
  ro.observe(sphereCanvas);
  cleanupFns.push(() => ro.disconnect());

  // ---------- Event Listeners ----------
  const addEv = (el, type, fn) => {
    el.addEventListener(type, fn);
    cleanupFns.push(() => el.removeEventListener(type, fn));
  };

  addEv(daySlider, 'input', () => {
    state.dayOfYear = Number(daySlider.value);
    syncUI();
  });

  addEv(latSlider, 'input', () => {
    state.latDeg = Number(latSlider.value);
    syncUI();
  });

  addEv(btnLatThai, 'click', () => {
    state.latDeg = 15;
    syncUI();
  });

  addEv(hourSlider, 'input', () => {
    state.hour = Number(hourSlider.value);
    syncUI();
  });

  addEv(btnPlay, 'click', () => {
    state.playing = !state.playing;
    btnPlay.textContent = state.playing ? '⏸ หยุด' : '▶ เล่นเวลา';
  });

  msBtns.forEach((btn) => {
    addEv(btn, 'click', () => {
      state.dayOfYear = Number(btn.dataset.day);
      syncUI();
    });
  });

  addEv(btnClean, 'click', () => {
    state.cleanMode = !state.cleanMode;
    syncUI();
  });

  lineBtns.forEach((btn) => {
    addEv(btn, 'click', () => {
      const key = btn.dataset.line;
      if (state.cleanMode) {
        state.cleanMode = false;
        Object.keys(state.lines).forEach((k) => { state.lines[k] = false; });
        state.lines[key] = true;
      } else {
        state.lines[key] = !state.lines[key];
      }
      syncUI();
    });
  });


  // ควบคุมการลากบนจอวงโคจร (ลากโลก = เปลี่ยนวัน / ลากพื้นหลัง = หมุน 360°)
  let orbitDrag = null;
  addEv(orbitCanvas, 'pointerdown', (e) => {
    const rect = orbitCanvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const distToEarth = Math.hypot(px - state.earthScreen.x, py - state.earthScreen.y);
    orbitDrag = {
      mode: distToEarth < Math.max(32, state.earthScreen.r + 14) ? 'earth' : 'cam',
      lastX: e.clientX,
      lastY: e.clientY,
      rect,
    };
    orbitCanvas.setPointerCapture(e.pointerId);
  });

  addEv(orbitCanvas, 'pointermove', (e) => {
    if (!orbitDrag) return;
    if (orbitDrag.mode === 'earth') {
      const rect = orbitCanvas.getBoundingClientRect();
      const cx = rect.width * 0.52;
      const cy = rect.height * 0.52;
      const dx = e.clientX - rect.left - cx;
      const dy = e.clientY - rect.top - cy;
      // แปลงมุมรอบวงโคจร (0 ที่ขวา = 21 ธ.ค., ทวนเข็มนาฬิกา)
      let ang = Math.atan2(-dy, dx);
      if (ang < 0) ang += Math.PI * 2;
      state.dayOfYear = (355 + (ang / (Math.PI * 2)) * 365) % 365;
      syncUI();
    } else {
      const dx = e.clientX - orbitDrag.lastX;
      const dy = e.clientY - orbitDrag.lastY;
      orbitDrag.lastX = e.clientX;
      orbitDrag.lastY = e.clientY;
      state.orbitYaw -= dx * 0.008;
      state.orbitPitch = Math.max(0.12, Math.min(1.48, state.orbitPitch + dy * 0.008));
    }
  });

  addEv(orbitCanvas, 'pointerup', () => { orbitDrag = null; });
  addEv(orbitCanvas, 'pointercancel', () => { orbitDrag = null; });

  // ควบคุมการหมุน 360° บนจอทรงกลมท้องฟ้า
  let sphereDrag = null;
  addEv(sphereCanvas, 'pointerdown', (e) => {
    sphereDrag = { lastX: e.clientX, lastY: e.clientY };
    sphereCanvas.setPointerCapture(e.pointerId);
  });

  addEv(sphereCanvas, 'pointermove', (e) => {
    if (!sphereDrag) return;
    const dx = e.clientX - sphereDrag.lastX;
    const dy = e.clientY - sphereDrag.lastY;
    sphereDrag.lastX = e.clientX;
    sphereDrag.lastY = e.clientY;
    state.sphereYaw -= dx * 0.009;
    state.spherePitch = Math.max(-0.12, Math.min(1.48, state.spherePitch + dy * 0.008));
  });

  addEv(sphereCanvas, 'pointerup', () => { sphereDrag = null; });
  addEv(sphereCanvas, 'pointercancel', () => { sphereDrag = null; });

  // ---------- ฟังก์ชันวาดดาวพื้นหลังพิกเซล ----------
  function drawStarfield(g, w, h, t) {
    for (const s of bgStars) {
      const sx = Math.floor(s.x * w);
      const sy = Math.floor(s.y * h);
      const alpha = 0.45 + 0.45 * Math.sin(t * 2 + s.phase);
      if (s.cross) {
        g.fillStyle = `rgba(224, 242, 254, ${alpha})`;
        g.fillRect(sx, sy, 2, 2);
        g.fillStyle = `rgba(125, 211, 252, ${alpha * 0.55})`;
        g.fillRect(sx - 2, sy, 2, 2);
        g.fillRect(sx + 2, sy, 2, 2);
        g.fillRect(sx, sy - 2, 2, 2);
        g.fillRect(sx, sy + 2, 2, 2);
      } else {
        g.fillStyle = `rgba(203, 213, 225, ${alpha * 0.7})`;
        g.fillRect(sx, sy, 2, 2);
      }
    }
  }

  // ---------- วาดจอซ้ายบน: วงโคจรรี 360° ----------
  function drawOrbit(t) {
    if (!resizeCanvas(orbitCanvas)) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = orbitCanvas.width / dpr;
    const h = orbitCanvas.height / dpr;
    const ledBoost = ctxRef.isLedMode() ? 1.35 : 1;

    octx.save();
    octx.scale(dpr, dpr);
    octx.clearRect(0, 0, w, h);
    drawStarfield(octx, w, h, t);

    const cx = w * 0.52;
    const cy = h * 0.53;
    const scale = Math.min(w * 0.34, h * 0.38);

    // วงโคจรรีแบบขยายความรีชัดเจน (e = 0.46)
    const a = 1.12;
    const e = 0.46;
    const b = a * Math.sqrt(1 - e * e);
    const sunPos3D = { x: a * e, y: 0, z: 0 }; // ดวงอาทิตย์อยู่โฟกัสด้านขวา (ใกล้เดือน ธ.ค.)

    // วาดเส้นวงโคจรวงรี
    octx.beginPath();
    for (let i = 0; i <= 96; i++) {
      const ang = (i / 96) * Math.PI * 2;
      const pt = project3D({ x: a * Math.cos(ang), y: 0, z: -b * Math.sin(ang) }, state.orbitYaw, state.orbitPitch, scale, cx, cy);
      if (i === 0) octx.moveTo(pt.sx, pt.sy);
      else octx.lineTo(pt.sx, pt.sy);
    }
    octx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    octx.lineWidth = 2 * ledBoost;
    octx.stroke();

    // ป้าย 4 ฤดูรอบวงโคจร
    const orbitLabels = [
      { ang: 0,           text: 'ธ.ค. เหมายัน (ใกล้สุด)', color: '#7dd3fc' },
      { ang: Math.PI / 2, text: 'มี.ค. วสันตวิษุวัต',    color: '#6ee7b7' },
      { ang: Math.PI,     text: 'มิ.ย. ครีษมายัน (ไกลสุด)', color: '#fdba74' },
      { ang: 1.5 * Math.PI, text: 'ก.ย. ศารทวิษุวัต',     color: '#6ee7b7' },
    ];
    octx.font = `700 ${Math.round(11 * ledBoost)}px Sarabun, sans-serif`;
    octx.textAlign = 'center';
    for (const lb of orbitLabels) {
      const p = project3D(
        { x: (a + 0.14) * Math.cos(lb.ang), y: 0, z: -(b + 0.14) * Math.sin(lb.ang) },
        state.orbitYaw, state.orbitPitch, scale, cx, cy
      );
      octx.fillStyle = lb.color;
      octx.fillText(lb.text, Math.max(66, Math.min(w - 66, p.sx)), Math.max(46, Math.min(h - 32, p.sy)));
    }

    // ตำแหน่งโลกบนวงโคจร (angle = 0 ที่ 21 ธ.ค.)
    const theta = ((state.dayOfYear - 355) / 365.2422) * Math.PI * 2;
    const earth3D = { x: a * Math.cos(theta), y: 0, z: -b * Math.sin(theta) };

    const sunP = project3D(sunPos3D, state.orbitYaw, state.orbitPitch, scale, cx, cy);
    const earthP = project3D(earth3D, state.orbitYaw, state.orbitPitch, scale, cx, cy);

    // เส้นประแสดงระยะห่างโลก-ดวงอาทิตย์
    octx.save();
    octx.setLineDash([5, 5]);
    octx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
    octx.lineWidth = 1.6 * ledBoost;
    octx.beginPath();
    octx.moveTo(sunP.sx, sunP.sy);
    octx.lineTo(earthP.sx, earthP.sy);
    octx.stroke();
    octx.restore();

    // คำนวณทิศแสงอาทิตย์ที่ตกกระทบโลกในมุมกล้องปัจจุบันเพื่อเรนเดอร์ Dithering
    const toSunWorld = { x: sunPos3D.x - earth3D.x, y: 0, z: sunPos3D.z - earth3D.z };
    const lenTS = Math.hypot(toSunWorld.x, toSunWorld.z) || 1;
    const lx0 = toSunWorld.x / lenTS;
    const lz0 = toSunWorld.z / lenTS;
    const cyaw = Math.cos(state.orbitYaw), syaw = Math.sin(state.orbitYaw);
    const lx1 = lx0 * cyaw - lz0 * syaw;
    const lz1 = lx0 * syaw + lz0 * cyaw;
    const cp = Math.cos(state.orbitPitch), sp = Math.sin(state.orbitPitch);
    const lightCam = { x: lx1, y: -lz1 * sp, z: lz1 * cp };
    renderPixelEarth(earthSprite, lightCam, t * 0.45);

    const drawSunObj = () => {
      const sr = Math.max(24, scale * 0.34) * sunP.persp;
      // แสงฟุ้งรอบดวงอาทิตย์
      const glow = octx.createRadialGradient(sunP.sx, sunP.sy, sr * 0.25, sunP.sx, sunP.sy, sr * 1.45);
      glow.addColorStop(0, 'rgba(251, 191, 36, 0.55)');
      glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
      octx.fillStyle = glow;
      octx.beginPath();
      octx.arc(sunP.sx, sunP.sy, sr * 1.45, 0, Math.PI * 2);
      octx.fill();

      octx.imageSmoothingEnabled = false;
      octx.drawImage(sunSprite, sunP.sx - sr, sunP.sy - sr, sr * 2, sr * 2);
    };

    const drawEarthObj = () => {
      const er = Math.max(16, scale * 0.22) * earthP.persp;
      state.earthScreen = { x: earthP.sx, y: earthP.sy, r: er };

      // แกนโลกเอียง 23.5° ชี้ไปทาง +X (ดาวเหนือ) ตลอดทั้งปี
      const tiltVec = { x: Math.sin(OBLIQUITY) * 0.42, y: Math.cos(OBLIQUITY) * 0.42, z: 0 };
      const poleN = project3D(
        { x: earth3D.x + tiltVec.x, y: tiltVec.y, z: earth3D.z },
        state.orbitYaw, state.orbitPitch, scale, cx, cy
      );
      const poleS = project3D(
        { x: earth3D.x - tiltVec.x, y: -tiltVec.y, z: earth3D.z },
        state.orbitYaw, state.orbitPitch, scale, cx, cy
      );

      // แกนครึ่งล่าง
      octx.strokeStyle = '#38bdf8';
      octx.lineWidth = 2.2 * ledBoost;
      octx.beginPath();
      octx.moveTo(poleS.sx, poleS.sy);
      octx.lineTo(earthP.sx, earthP.sy);
      octx.stroke();

      // ตัวโลกพิกเซล 64-Bit
      octx.imageSmoothingEnabled = false;
      octx.drawImage(earthSprite, earthP.sx - er, earthP.sy - er, er * 2, er * 2);

      // แกนครึ่งบน + ป้ายดาวเหนือ
      octx.strokeStyle = '#7dd3fc';
      octx.lineWidth = 2.4 * ledBoost;
      octx.beginPath();
      octx.moveTo(earthP.sx, earthP.sy);
      octx.lineTo(poleN.sx, poleN.sy);
      octx.stroke();

      octx.fillStyle = '#e0f2fe';
      octx.beginPath();
      octx.arc(poleN.sx, poleN.sy, 3.2, 0, Math.PI * 2);
      octx.fill();
      octx.font = `700 ${Math.round(10 * ledBoost)}px Sarabun, sans-serif`;
      octx.textAlign = 'left';
      octx.fillText('★ ดาวเหนือ (23.5°)', poleN.sx + 6, poleN.sy + 3);
    };

    // จัดลำดับความลึก (วาดวัตถุที่อยู่ไกลกว่าก่อน)
    if (sunP.depth < earthP.depth) {
      drawSunObj();
      drawEarthObj();
    } else {
      drawEarthObj();
      drawSunObj();
    }

    octx.restore();
  }

  // ---------- วาดจอขวา: ทรงกลมท้องฟ้า 360° + พื้นโลกเต็มรัศมี + เงาต้นไม้ ----------
  function drawSphere(t) {
    if (!resizeCanvas(sphereCanvas)) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = sphereCanvas.width / dpr;
    const h = sphereCanvas.height / dpr;
    const ledBoost = ctxRef.isLedMode() ? 1.35 : 1;

    sctx.save();
    sctx.scale(dpr, dpr);
    sctx.clearRect(0, 0, w, h);
    drawStarfield(sctx, w, h, t);

    const cx = w * 0.5;
    const cy = h * 0.52;
    const R = Math.min(w, h) * 0.37;

    const solar = getSolarParams(state.dayOfYear);
    const phi = state.latDeg * DEG;
    const Hsun = (state.hour - 12) * 15 * DEG;
    const LST = solar.ra + Hsun; // หัวใจที่ทำให้เส้นสุริยวิถีติดกับดวงอาทิตย์ตลอด 24 ชม.

    const show = (key) => !state.cleanMode && state.lines[key];
    const proj = (p) => project3D(p, state.sphereYaw, state.spherePitch, R, cx, cy);

    // 1. วงกลมขอบนอกทรงกลมท้องฟ้า
    sctx.save();
    const domeGrad = sctx.createRadialGradient(cx, cy - R * 0.25, R * 0.1, cx, cy, R);
    domeGrad.addColorStop(0, 'rgba(30, 58, 138, 0.12)');
    domeGrad.addColorStop(1, 'rgba(15, 23, 42, 0.35)');
    sctx.fillStyle = domeGrad;
    sctx.beginPath();
    sctx.arc(cx, cy, R, 0, Math.PI * 2);
    sctx.fill();
    sctx.strokeStyle = 'rgba(148, 163, 184, 0.32)';
    sctx.lineWidth = 1.6 * ledBoost;
    sctx.stroke();
    sctx.restore();

    // Helper สำหรับวาดวงกลม 3D บนทรงกลมฟ้าโดยแยกความสว่างหน้า/หลัง
    const drawSkyCurve = (points3D, colorFront, colorBack, width, dashed = false) => {
      sctx.save();
      if (dashed) sctx.setLineDash([5, 5]);
      sctx.lineWidth = width * ledBoost;
      for (let i = 0; i < points3D.length - 1; i++) {
        const a = proj(points3D[i]);
        const b = proj(points3D[i + 1]);
        const avgDepth = (a.depth + b.depth) * 0.5;
        sctx.strokeStyle = avgDepth >= 0 ? colorFront : colorBack;
        sctx.beginPath();
        sctx.moveTo(a.sx, a.sy);
        sctx.lineTo(b.sx, b.sy);
        sctx.stroke();
      }
      sctx.restore();
    };

    // 2. แผ่นพื้นโลกขยายเต็มรัศมีชิดขอบทรงกลมฟ้า (r = 1.0)
    const groundPts = [];
    for (let i = 0; i <= 72; i++) {
      const ang = (i / 72) * Math.PI * 2;
      groundPts.push(proj({ x: Math.cos(ang), y: 0, z: Math.sin(ang) }));
    }

    sctx.save();
    sctx.beginPath();
    groundPts.forEach((p, idx) => (idx === 0 ? sctx.moveTo(p.sx, p.sy) : sctx.lineTo(p.sx, p.sy)));
    sctx.closePath();
    sctx.fillStyle = 'rgba(20, 48, 42, 0.72)';
    sctx.fill();
    sctx.strokeStyle = 'rgba(52, 211, 153, 0.75)';
    sctx.lineWidth = 2 * ledBoost;
    sctx.stroke();

    // วงแหวนระยะจางๆ บนพื้นโลกเพื่อช่วยบอกมิติ
    for (let ring = 1; ring <= 2; ring++) {
      const rr = ring * 0.33;
      sctx.beginPath();
      for (let i = 0; i <= 48; i++) {
        const ang = (i / 48) * Math.PI * 2;
        const p = proj({ x: rr * Math.cos(ang), y: 0, z: rr * Math.sin(ang) });
        if (i === 0) sctx.moveTo(p.sx, p.sy);
        else sctx.lineTo(p.sx, p.sy);
      }
      sctx.strokeStyle = 'rgba(52, 211, 153, 0.16)';
      sctx.lineWidth = 1;
      sctx.stroke();
    }

    // เส้นแกนทิศ N-S และ E-W บนพื้นโลก
    const pN = proj({ x: 0, y: 0, z: 1 });
    const pS = proj({ x: 0, y: 0, z: -1 });
    const pE = proj({ x: 1, y: 0, z: 0 });
    const pW = proj({ x: -1, y: 0, z: 0 });
    sctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
    sctx.lineWidth = 1.2;
    sctx.beginPath();
    sctx.moveTo(pN.sx, pN.sy); sctx.lineTo(pS.sx, pS.sy);
    sctx.moveTo(pE.sx, pE.sy); sctx.lineTo(pW.sx, pW.sy);
    sctx.stroke();
    sctx.restore();

    // ป้าย 4 ทิศบนขอบฟ้า
    const cardinals = [
      { label: 'N (เหนือ)', p: proj({ x: 0, y: 0, z: 1.07 }), col: '#7dd3fc' },
      { label: 'S (ใต้)',   p: proj({ x: 0, y: 0, z: -1.07 }), col: '#fca5a5' },
      { label: 'E (ออก)',   p: proj({ x: 1.07, y: 0, z: 0 }), col: '#fde68a' },
      { label: 'W (ตก)',    p: proj({ x: -1.07, y: 0, z: 0 }), col: '#cbd5e1' },
    ];
    sctx.font = `800 ${Math.round(12 * ledBoost)}px Sarabun, sans-serif`;
    sctx.textAlign = 'center';
    for (const c of cardinals) {
      sctx.fillStyle = c.col;
      sctx.fillText(c.label, c.p.sx, c.p.sy + 4);
    }

    // 3. เส้นศูนย์สูตรฟ้า (Celestial Equator: dec = 0)
    if (show('equator')) {
      const eqPts = [];
      for (let i = 0; i <= 72; i++) {
        const H = (i / 72) * Math.PI * 2;
        eqPts.push(eqToHorizon(H, 0, phi));
      }
      drawSkyCurve(eqPts, 'rgba(56, 189, 248, 0.85)', 'rgba(56, 189, 248, 0.26)', 2);
    }

    // 4. เส้นสุริยวิถี (Ecliptic: ล็อกติดกับดวงอาทิตย์ตลอด 24 ชม. ด้วย LST)
    if (show('ecliptic')) {
      const ecPts = [];
      for (let i = 0; i <= 84; i++) {
        const lam = (i / 84) * Math.PI * 2;
        const decI = Math.asin(Math.sin(OBLIQUITY) * Math.sin(lam));
        const raI = Math.atan2(Math.cos(OBLIQUITY) * Math.sin(lam), Math.cos(lam));
        ecPts.push(eqToHorizon(LST - raI, decI, phi));
      }
      drawSkyCurve(ecPts, 'rgba(232, 121, 249, 0.92)', 'rgba(232, 121, 249, 0.28)', 2.1);
    }

    // 5. แกนขั้วฟ้าเหนือ – ขั้วฟ้าใต้
    if (show('pole')) {
      const ncp3D = { x: 0, y: Math.sin(phi), z: Math.cos(phi) };
      const scp3D = { x: 0, y: -Math.sin(phi), z: -Math.cos(phi) };
      const pNCP = proj(ncp3D);
      const pSCP = proj(scp3D);
      sctx.save();
      sctx.setLineDash([6, 4]);
      sctx.strokeStyle = 'rgba(125, 211, 252, 0.78)';
      sctx.lineWidth = 1.9 * ledBoost;
      sctx.beginPath();
      sctx.moveTo(pSCP.sx, pSCP.sy);
      sctx.lineTo(pNCP.sx, pNCP.sy);
      sctx.stroke();
      sctx.restore();

      sctx.fillStyle = '#38bdf8';
      sctx.beginPath();
      sctx.arc(pNCP.sx, pNCP.sy, 4.5, 0, Math.PI * 2);
      sctx.fill();
      sctx.font = `700 ${Math.round(11 * ledBoost)}px Sarabun, sans-serif`;
      sctx.fillStyle = '#bae6fd';
      sctx.textAlign = 'left';
      sctx.fillText(`★ ขั้วฟ้าเหนือ (${state.latDeg >= 0 ? '+' : ''}${state.latDeg}°)`, pNCP.sx + 7, pNCP.sy + 4);
    }

    // 6. เส้นทางเดินประจำวันของดวงอาทิตย์ (Diurnal Path: กลางวันเส้นทึบสีทอง / กลางคืนเส้นประสีฟ้า)
    if (show('diurnal')) {
      const steps = 96;
      sctx.save();
      for (let i = 0; i < steps; i++) {
        const H1 = (i / steps) * Math.PI * 2;
        const H2 = ((i + 1) / steps) * Math.PI * 2;
        const p1 = eqToHorizon(H1, solar.dec, phi);
        const p2 = eqToHorizon(H2, solar.dec, phi);
        const s1 = proj(p1);
        const s2 = proj(p2);
        const isDay = (p1.y + p2.y) * 0.5 >= 0;

        sctx.beginPath();
        sctx.setLineDash(isDay ? [] : [4, 5]);
        sctx.lineWidth = (isDay ? 3.2 : 1.7) * ledBoost;
        sctx.strokeStyle = isDay
          ? ((s1.depth + s2.depth) >= 0 ? '#fbbf24' : 'rgba(251, 191, 36, 0.45)')
          : 'rgba(96, 165, 250, 0.42)';
        sctx.moveTo(s1.sx, s1.sy);
        sctx.lineTo(s2.sx, s2.sy);
        sctx.stroke();
      }
      sctx.restore();
    }

    // 7. เงาต้นไม้ + ต้นไม้พิกเซล 64-Bit ตรงกลางพื้นโลก
    const sun3D = eqToHorizon(Hsun, solar.dec, phi);
    const sunP = proj(sun3D);
    const centerP = proj({ x: 0, y: 0, z: 0 });
    const treeHeight3D = 0.22;
    const treeTopP = proj({ x: 0, y: treeHeight3D, z: 0 });

    if (sun3D.y > 0.015) {
      const horiz = Math.hypot(sun3D.x, sun3D.z);
      const rawLen = (treeHeight3D * horiz) / sun3D.y;
      const clampedLen = Math.min(0.92, rawLen);
      const ux = horiz > 1e-4 ? -sun3D.x / horiz : 0;
      const uz = horiz > 1e-4 ? -sun3D.z / horiz : 0;

      const tip3D = { x: ux * clampedLen, y: 0, z: uz * clampedLen };
      const tipP = proj(tip3D);

      // เงาลำต้นและพุ่มไม้บนพื้นดิน (แสดงเสมอแม้ในโหมดคลีน)
      sctx.save();
      sctx.strokeStyle = 'rgba(2, 6, 18, 0.72)';
      sctx.lineWidth = Math.max(5, R * 0.045);
      sctx.lineCap = 'round';
      sctx.beginPath();
      sctx.moveTo(centerP.sx, centerP.sy);
      sctx.lineTo(tipP.sx, tipP.sy);
      sctx.stroke();

      sctx.fillStyle = 'rgba(2, 6, 18, 0.65)';
      sctx.beginPath();
      sctx.ellipse(tipP.sx, tipP.sy, R * 0.065, R * 0.038, 0, 0, Math.PI * 2);
      sctx.fill();

      // เส้นลำแสงแดดจากดวงอาทิตย์ผ่านยอดไม้ไปปลายเงา (เปิด-ปิดได้)
      if (show('ray')) {
        sctx.setLineDash([6, 4]);
        sctx.strokeStyle = 'rgba(253, 224, 71, 0.65)';
        sctx.lineWidth = 1.6 * ledBoost;
        sctx.beginPath();
        sctx.moveTo(sunP.sx, sunP.sy);
        sctx.lineTo(treeTopP.sx, treeTopP.sy);
        sctx.lineTo(tipP.sx, tipP.sy);
        sctx.stroke();
      }
      sctx.restore();
    }

    // วาดต้นไม้พิกเซลตรงกลาง
    drawPixelTree(sctx, centerP.sx, centerP.sy, R);

    // 8. วาดตัวดวงอาทิตย์บนทรงกลมท้องฟ้า (ติดอยู่บนเส้นสุริยวิถีและทางเดินอาทิตย์เสมอ)
    const sunRadius = Math.max(11, R * 0.085) * sunP.persp;
    sctx.save();
    sctx.globalAlpha = sun3D.y >= 0 ? 1 : 0.35;
    const sg = sctx.createRadialGradient(sunP.sx, sunP.sy, sunRadius * 0.2, sunP.sx, sunP.sy, sunRadius * 1.9);
    sg.addColorStop(0, 'rgba(253, 224, 71, 0.85)');
    sg.addColorStop(1, 'rgba(251, 191, 36, 0)');
    sctx.fillStyle = sg;
    sctx.beginPath();
    sctx.arc(sunP.sx, sunP.sy, sunRadius * 1.9, 0, Math.PI * 2);
    sctx.fill();

    sctx.imageSmoothingEnabled = false;
    sctx.drawImage(sunSprite, sunP.sx - sunRadius, sunP.sy - sunRadius, sunRadius * 2, sunRadius * 2);
    sctx.restore();

    sctx.restore();
  }

  // ---------- Animation Loop ----------
  let lastTime = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (state.playing) {
      state.hour = (state.hour + dt * 2.4) % 24;
      syncUI();
    }

    const t = now * 0.001;
    drawOrbit(t);
    drawSphere(t);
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

export function onLedModeChange() {
  // loop วาดเฟรมใหม่อัตโนมัติอยู่แล้ว จึงอัปเดตความหนาเส้นและฟอนต์ทันที
}