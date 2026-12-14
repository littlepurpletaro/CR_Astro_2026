import * as stage1 from './stage1-solstice.js';
import * as stage2 from './stage2-geminids.js';
import * as stage3 from './stage3-bonus.js';

const STAGES = {
  stage1,
  stage2,
  stage3,
};

const mountEl = document.getElementById('stageMount');
const navButtons = document.querySelectorAll('.nav-btn');
const btnLedMode = document.getElementById('btnLedMode');

let activeStage = null;
let activeKey = null;
let isLedMode = false;

const sharedContext = {
  isLedMode: () => isLedMode,
  switchStage: (key) => loadStage(key),
};

function loadStage(key) {
  const nextModule = STAGES[key];
  if (!nextModule || key === activeKey) return;

  // เคลียร์ Animation / Event ของด่านเดิมก่อนสลับ
  if (activeStage && typeof activeStage.unmount === 'function') {
    activeStage.unmount();
  }

  mountEl.innerHTML = '';
  activeKey = key;
  activeStage = nextModule;

  navButtons.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.stage === key);
  });

  if (typeof activeStage.mount === 'function') {
    activeStage.mount(mountEl, sharedContext);
  }
}

navButtons.forEach((btn) => {
  btn.addEventListener('click', () => loadStage(btn.dataset.stage));
});

btnLedMode.addEventListener('click', () => {
  isLedMode = !isLedMode;
  document.body.classList.toggle('led-mode', isLedMode);
  btnLedMode.textContent = isLedMode ? '📺 โหมดจอ LED : เปิด' : '📺 โหมดจอ LED';
  if (activeStage && typeof activeStage.onLedModeChange === 'function') {
    activeStage.onLedModeChange(isLedMode);
  }
});

// เปิดด่านที่ 1 ทันทีเมื่อเข้าเว็บ
loadStage('stage1');