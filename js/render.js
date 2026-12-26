// 2D 畫面：夜空、校舍剖面（教室、樓板、梯子）、怪物群、武器特效、傷害數字、指路箭頭；小編由 hero.js 的 3D 貼上來
import * as HERO from './hero.js?v=203';

const CORE = window.CORE, D = window.DATA;
const { W, H, T } = D.ROOM;
const IMG = {};
let cv, ctx, dpr = 1, cssW = 0, cssH = 0, scale = 1, zoomK = 1;
export const setZoom = (z) => { zoomK = z; };   // 平面地圖放大一點，人物才看得清楚
const nums = [], parts = [];
let shake = 0, flashA = 0, redA = 0;

export function loadImages(tick) {
  const names = ['items', 'items2', 'skills', 'skills2', 'skillsf', 'skills2f', 'm-pumpkin', 'm-ghost', 'm-bat', 'm-mummy', 'm-boss', 
    'f-m-pumpkin', 'f-m-ghost', 'f-m-bat', 'f-m-mummy', 'f-m-ngdisc', 'f-m-ngwheel', 'm-b1', 'f-m-b1', 'm-b2', 'f-m-b2', 'm-b3', 'm-b4', 'm-screw', 'f-m-screw',
    'flat/floor', 'flat/floor-qc', 'flat/floor-kitchen', 'flat/floor-hall', 'flat/floor-banquet', 'flat/o-bbtable', 'flat/o-bbuffet', 'flat/o-bice', 'flat/o-barch', 'flat/o-blamp', 'flat/o-btower', 'flat/o-bpillar', 'flat/o-bprize', 'flat/floor-vip', 'flat/o-sstage', 'flat/o-swheel', 'flat/o-sspeaker', 'flat/o-svtable', 'flat/o-sscreen', 'flat/o-ssofa', 'flat/o-splant', 'flat/o-sstairs', 'flat/o-sled', 'flat/o-kstove', 'flat/o-ksteel', 'flat/o-kfreezer', 'flat/o-ksoup', 'flat/o-kdish', 'flat/o-kpallet', 'flat/o-kcart', 'flat/o-ksink', 'flat/o-cmm', 'flat/o-vision', 'flat/o-gauge', 'flat/o-insp', 'flat/o-cabinet', 'flat/o-ngbin', 'flat/o-glass', 'flat/o-sample', 'flat/o-cnc', 'flat/o-rack', 'flat/o-crate', 'flat/o-fork', 'flat/o-bench', 'flat/o-belt', 'flat/o-lathe', 'flat/o-press', 'flat/o-furnace', 'flat/o-ladle', 'flat/o-assy', 'flat/o-robot',
    'm-b1-a', 'f-m-b1-a', 'm-b2-a', 'f-m-b2-a', 'm-b3-a', 'm-b4-a', 'm-boss-a', 'flat/wall-factory', 'flat/wall-kitchen', 'flat/wall-stage', 'flat/wall-banquet', 'flat/o-bflower'];
  STEPS = names.length;
  return Promise.all(names.map((n) => new Promise((res) => {
    const im = new Image(); im.onload = () => { IMG[n] = im; tick(); res(); }; im.onerror = () => { tick(); res(); };
    im.src = `art/${n}.webp?v=101`;
  }))).then(() => {
    // 怪物的白色、藍色、橘色剪影（被打閃白、被冰變藍、被燙變橘）
    for (const k of ['m-pumpkin', 'm-ghost', 'm-bat', 'm-mummy', 'm-boss', 'm-ghostboss', 'f-m-pumpkin', 'f-m-ghost', 'f-m-bat', 'f-m-mummy', 'f-m-ngdisc', 'f-m-ngwheel', 'm-b1', 'f-m-b1', 'm-b2', 'f-m-b2', 'm-b3', 'm-b4', 'm-screw', 'f-m-screw', 'm-b1-a', 'f-m-b1-a', 'm-b2-a', 'f-m-b2-a', 'm-b3-a', 'm-b4-a', 'm-boss-a']) {
      const im = IMG[k]; if (!im) continue;
      for (const [suf, col] of [['w', '#fff'], ['b', '#7fd0ff'], ['o', '#ffb347']]) {
        const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
        const g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height);
        IMG[k + suf] = c;
      }
    }
  });
}
let STEPS = 90;
export const LOAD_STEPS = 90;
export const img = (n) => IMG[n];

export function init(canvas) { cv = canvas; ctx = cv.getContext('2d'); resize(); }
// 直式手機：寬 720 單位剛好塞滿；橫的螢幕看 1000 單位高
export function resize() {
  dpr = Math.min(2, window.devicePixelRatio || 1);
  cssW = cv.clientWidth || innerWidth || 360; cssH = cv.clientHeight || innerHeight || 640;
  cv.width = Math.round(cssW * dpr); cv.height = Math.round(cssH * dpr);
  scale = (cssH / cssW >= 1.45 ? cssW / 600 : cssH / 860) * zoomK;
  return { w: cssW / scale, h: cssH / scale };
}
export const toScreen = (S, x, y) => ({ x: (x - S.cam.x) * scale + cssW / 2, y: (y - S.cam.y) * scale + cssH / 2 });

// 遊戲事件 → 特效
export function events(S, evs) {
  for (const e of evs) {
    if (e.k === 'dmg') {
      if (nums.length > 45) nums.shift();
      nums.push({ x: e.x + (Math.random() - 0.5) * 20, y: e.y, n: e.n, t: 0, big: e.big, src: e.src });
    } else if (e.k === 'die') burst(e.x, e.y, e.t, e.r);
    else if (e.k === 'hurt') { redA = 0.35; shake = Math.max(shake, 6); nums.push({ x: e.x, y: e.y - 40, n: -e.n, t: 0, hurt: true }); }
    else if (e.k === 'heal') nums.push({ x: e.x, y: e.y - 40, n: '+' + e.n, t: 0, heal: true });
    else if (e.k === 'say') nums.push({ x: e.x, y: e.y, n: e.s, t: 0, say: true });
    else if (e.k === 'boom') shake = Math.max(shake, 7);
    else if (e.k === 'stamp') shake = Math.max(shake, 8);
    else if (e.k === 'hammer') { shake = Math.max(shake, 16); flashA = 0.3; }
    else if (e.k === 'flash') flashA = 0.22;
    else if (e.k === 'thunder') shake = Math.max(shake, 4);
    else if (e.k === 'bossDown') { shake = 18; for (let i = 0; i < 6; i++) burst(e.x + (Math.random() - 0.5) * 120, e.y + (Math.random() - 0.5) * 100, 'boss', 60); }
    else if (e.k === 'item' || e.k === 'chest') sparkle(e.it ? e.it.x : e.c.x, (e.it ? e.it.y : e.c.y) - 50);
  }
}
const PCOL = { ghostking: ['#f4f1ea', '#c9b8e8', '#fff'], pumpkin: ['#f08a24', '#ffb347', '#5b8f2e'], bat: ['#5a3d6e', '#2d1f38', '#c43'], ghost: ['#d9281e', '#ffc94a', '#fff3c4'], mummy: ['#e9dfc6', '#c9bc9a', '#fff3c4'], boss: ['#f08a24', '#ffd34d', '#5b8f2e'] };
function burst(x, y, k, r) {
  if (parts.length > 380) parts.splice(0, 40);
  const cols = PCOL[k] || PCOL.pumpkin, n = k === 'boss' ? 18 : 7;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28, s = 120 + Math.random() * 260;
    parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 180, t: 0, dur: 0.5 + Math.random() * 0.4, c: cols[i % cols.length], s: 4 + Math.random() * (r / 4), g: 900 });
  }
  parts.push({ x, y, vx: 0, vy: -20, t: 0, dur: 0.4, c: 'puff', s: r * 1.4, g: 0 });
}
function sparkle(x, y) {
  for (let i = 0; i < 18; i++) { const a = i / 18 * 6.28; parts.push({ x, y, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, t: 0, dur: 0.6, c: '#ffe08a', s: 5, g: 0, star: true }); }
}

// ---------- 主畫面 ----------
export function draw(S, o) {
  const t = o.t, dt = o.dt;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawSky(S);
  shake *= Math.pow(0.02, dt); if (shake < 0.3) shake = 0;
  const sx = shake ? (Math.random() - 0.5) * shake : 0, sy = shake ? (Math.random() - 0.5) * shake : 0;
  const k = dpr * scale;
  ctx.setTransform(k, 0, 0, k, dpr * (cssW / 2 - S.cam.x * scale + sx), dpr * (cssH / 2 - S.cam.y * scale + sy));
  const vw = cssW / scale, vh = cssH / scale;
  const view = { x0: S.cam.x - vw / 2 - 80, x1: S.cam.x + vw / 2 + 80, y0: S.cam.y - vh / 2 - 80, y1: S.cam.y + vh / 2 + 80 };
  if (S.flat) {
    drawFlatFloor(S, view, t);
    drawProps(S, t, o); drawPools(S, t); drawGems(S, t);
    drawFlatEntities(S, t, o, view);
    drawShots(S, t);
  } else {
  drawBuilding(S, view, t);
  drawProps(S, t, o);
  drawPools(S, t);
  drawGems(S, t);
  for (const m of S.mons) if (!m.d.fly) drawMon(S, m, t, view);
  drawPlayer(S, t, o);
  for (const m of S.mons) if (m.d.fly) drawMon(S, m, t, view);
  drawShots(S, t);
  }
  // 夜晚的暗角（小編身邊亮一點）
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const pcS = toScreen(S, S.p.x, CORE.pc(S));
  if (!isFinite(pcS.x) || !isFinite(pcS.y)) return;
  const rg = ctx.createRadialGradient(pcS.x, pcS.y, 120 * scale, pcS.x, pcS.y, Math.max(cssW, cssH) * 0.75);
  rg.addColorStop(0, 'rgba(6,8,22,0)'); rg.addColorStop(1, S.flat ? 'rgba(6,8,22,0.34)' : 'rgba(6,8,22,0.55)');
  ctx.fillStyle = rg; ctx.fillRect(0, 0, cssW, cssH);
  ctx.setTransform(k, 0, 0, k, dpr * (cssW / 2 - S.cam.x * scale + sx), dpr * (cssH / 2 - S.cam.y * scale + sy));
  drawBossZones(S, t); drawHRAura(S, t); drawBeams(S); drawExtras(S, t); drawGlow(S, t); drawJob(S, t); drawBossHz(S, t); drawHelper(S, t, o); drawNurse(S, t, o); drawWk(S, t, o); drawHrp(S, t, o);
  ctx.globalCompositeOperation = 'lighter';
  drawFx(S);
  ctx.globalCompositeOperation = 'source-over';
  drawBolts(S, t);
  drawParts(dt);
  drawNums(dt);
  if (!o.story) drawHpBar(S);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (S.flat) drawAir(S, t);
  if (!o.story) drawPointer(S, t);
  flashA *= Math.pow(0.004, dt); redA *= Math.pow(0.01, dt);
  if (flashA > 0.01) { ctx.fillStyle = `rgba(255,255,240,${flashA})`; ctx.fillRect(0, 0, cssW, cssH); }
  const low = S.p.hp / S.p.max < 0.3 && S.state === 'play' ? 0.18 + 0.1 * Math.sin(t * 6) : 0;
  const ra = Math.max(redA, low);
  if (ra > 0.01) {
    const g = ctx.createRadialGradient(cssW / 2, cssH / 2, Math.min(cssW, cssH) * 0.3, cssW / 2, cssH / 2, Math.max(cssW, cssH) * 0.7);
    g.addColorStop(0, 'rgba(180,0,0,0)'); g.addColorStop(1, `rgba(200,10,10,${ra * 1.6})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cssW, cssH);
  }
  if (o.joy) drawJoy(o.joy);
  if (S.boss && !S.boss.dead) drawBossBar(S, o);
}

// 空氣裡的粉塵（工廠、廚房）或金色彩帶（舞台、宴會廳）
function drawAir(S, t) {
  const TH = themeOf(S), party = TH === THEME.stage || TH === THEME.banquet, n = party ? 34 : 22;
  for (let i = 0; i < n; i++) {
    const s1 = (i * 0.6180339) % 1, s2 = (i * 0.7548776) % 1, sp = party ? 26 + s1 * 30 : -(6 + s1 * 12);
    const x = ((s1 * cssW * 1.2 + Math.sin(t * 0.6 + i) * 30 - S.cam.x * scale * 0.6) % (cssW + 40) + cssW + 40) % (cssW + 40) - 20, y = ((s2 * cssH + t * sp - S.cam.y * scale * 0.6) % (cssH + 40) + cssH + 40) % (cssH + 40) - 20;
    if (party) { ctx.save(); ctx.translate(x, y); ctx.rotate(t * (1 + s2) + i); ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(t * (2 + s1 * 2) + i))); ctx.globalAlpha = 0.7; ctx.fillStyle = TH.bits[i % TH.bits.length]; ctx.fillRect(-4, -2.5, 8, 5); ctx.restore(); }
    else { ctx.fillStyle = `rgba(${TH.air},${0.16 + 0.2 * Math.abs(Math.sin(t * 0.8 + i * 2))})`; ctx.beginPath(); ctx.arc(x, y, 1.2 + s2 * 1.8, 0, 6.29); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
}
// ---------- 平面（俯視）地圖 ----------
// 每一關的場景主題：牆面、地板貼圖大小、燈光顏色
const WALL_H = 300;
const THEME = {
  factory: { wall: 'wall-factory', tile: 900, light: '255,158,66', glow: 0.5, mul: '#7898ae', side: '#26323d', cap: '#4b5d6b', trim: '#e0a92c', line: 'rgba(255,196,48,.85)', ink: 'rgba(255,220,120,.42)', bits: ['#c9d6dc', '#8fa3ad', '#e6eef0'], air: '255,214,140' },
  kitchen: { wall: 'wall-kitchen', tile: 620, light: '255,186,100', glow: 0.44, mul: '#bdb6b8', side: '#3a2c28', cap: '#6d5a50', trim: '#c9d2d4', line: 'rgba(24,60,66,.45)', ink: 'rgba(20,52,58,.55)', bits: ['#7fae4e', '#e8dcc0', '#d8542e'], air: '255,240,220' },
  stage: { wall: 'wall-stage', tile: 640, light: '255,176,100', glow: 0.5, mul: '#a58db0', side: '#2b1734', cap: '#5b3568', trim: '#d9a545', line: 'rgba(230,178,84,.6)', ink: 'rgba(255,220,150,.4)', bits: ['#ffd24a', '#ff6a5a', '#c58aff', '#fff3c4'], air: '255,214,110' },
  banquet: { wall: 'wall-banquet', tile: 700, light: '255,186,96', glow: 0.52, mul: '#7d86a8', side: '#4a1210', cap: '#8c2a1e', trim: '#e0ae4a', line: 'rgba(232,182,90,.6)', ink: 'rgba(255,222,150,.42)', bits: ['#ffd24a', '#ffe9a8', '#ff6a5a', '#f5b63c'], air: '255,214,110' },
};
const themeOf = (S) => THEME[{ 'floor-kitchen': 'kitchen', 'floor-hall': 'stage', 'floor-banquet': 'banquet' }[S.L.flat.floor] || 'factory'];
// 障礙物的圖照自己的比例畫，寬度貼合碰撞框，太高的縮一點；底部對齊腳下
function obBox(ob) { const im = IMG['flat/o-' + ob.k]; if (!im) return [ob.x - ob.w / 2, ob.y - ob.h, ob.w, ob.h]; let w = ob.w * 1.08, h = w * im.height / im.width; const mh = ob.h * 1.22; if (h > mh) { w *= mh / h; h = mh; } return [ob.x - w / 2, ob.y + 8 - h, w, h]; }
// 整片地板只畫一次存起來（貼圖＋走道線＋燈光＋接地陰影），之後每格直接貼，手機也不吃力
let floorCv = null, floorKey = '';
const FS = 1.15;
function buildFloor(S) {
  const F = S.L.flat, TH = themeOf(S), Wd = S.Wt, Hd = S.Ht; if (!floorCv) floorCv = document.createElement('canvas');
  floorCv.width = Math.round(Wd * FS); floorCv.height = Math.round(Hd * FS);
  const g = floorCv.getContext('2d'); g.setTransform(FS, 0, 0, FS, 0, 0);
  const tile = (key, x, y, w, h, size) => { const im = IMG['flat/' + key]; if (!im) { g.fillStyle = '#5a6a70'; g.fillRect(x, y, w, h); return; } g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); for (let yy = y; yy < y + h; yy += size) for (let xx = x; xx < x + w; xx += size) g.drawImage(im, xx, yy, size + 1, size + 1); g.restore(); };
  tile(F.floor || 'floor', 0, 0, Wd, Hd, TH.tile);
  for (const [key, fx, fy, fw, fh] of F.floors || []) {
    if (key === 'floor-aisle') {   // 紅毯：深紅底、金邊
      const lg = g.createLinearGradient(fx, 0, fx + fw, 0); lg.addColorStop(0, '#7d1016'); lg.addColorStop(0.5, '#b01c20'); lg.addColorStop(1, '#7d1016'); g.fillStyle = lg; g.fillRect(fx, fy, fw, fh);
      g.fillStyle = 'rgba(255,190,120,.05)'; for (let y = fy; y < fy + fh; y += 12) g.fillRect(fx, y, fw, 5);
      g.strokeStyle = '#e2b04e'; g.lineWidth = 7; g.strokeRect(fx + 14, fy + 4, fw - 28, fh - 8); g.lineWidth = 2; g.strokeRect(fx + 28, fy + 18, fw - 56, fh - 36); continue;
    }
    tile(key, fx, fy, fw, fh, 560); g.strokeStyle = TH.trim; g.lineWidth = 12; g.strokeRect(fx, fy, fw, fh); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; g.strokeRect(fx + 8, fy + 8, fw - 16, fh - 16);
  }
  if (TH === THEME.banquet) { g.fillStyle = 'rgba(16,30,62,.45)'; g.fillRect(0, 0, Wd, Hd); const a = (F.floors || [])[0]; if (a) { g.globalAlpha = 0.5; g.fillStyle = '#c0242a'; g.fillRect(a[1] + 30, a[2] + 20, a[3] - 60, a[4] - 40); g.globalAlpha = 1; } }
  // 分區：地上的漆線走道＋噴漆字（磨損感），不再用彩色虛線框
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const fac = TH === THEME.factory;
  for (const [name, x, y, w, h] of F.zones || []) {
    g.strokeStyle = TH.line; g.lineWidth = fac ? 11 : 6; rr(x + 12, y + 12, w - 24, h - 24, fac ? 26 : 44); g.stroke();
    if (!fac) { g.lineWidth = 2; rr(x + 24, y + 24, w - 48, h - 48, 36); g.stroke(); }
    g.font = '700 38px "LXGW WenKai TC", sans-serif'; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillStyle = TH.ink; g.fillText(name, x + 44, y + 36);
  }
  if (fac) {
    g.strokeStyle = 'rgba(20,60,66,.16)'; g.lineWidth = 2; for (let i = 0; i < 260; i++) { const x = rnd() * Wd, y = rnd() * Hd, a = rnd() * 6.3, l = 10 + rnd() * 50; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    for (let i = 0; i < 9; i++) {   // 堆高機胎痕
      const x = rnd() * Wd, y = 200 + rnd() * (Hd - 300), r = 170 + rnd() * 260, a = rnd() * 6.3, e = 0.7 + rnd() * 0.9; g.setLineDash([9, 6]); g.strokeStyle = 'rgba(10,26,32,.20)'; g.lineWidth = 17; for (const d of [0, 62]) { g.beginPath(); g.ellipse(x, y, r + d, (r + d) * 0.7, 0, a, a + e); g.stroke(); } g.setLineDash([]);
    }
    for (const ob of S.obs) if (/cnc|press|robot|lathe|furnace|ladle|assy|cmm|vision/.test(ob.k)) {   // 機台底下的黃黑警示框
      const w = ob.w * 1.22, h = ob.h * 0.62, x = ob.x - w / 2, y = ob.y - h * 0.82; g.save(); rr(x, y, w, h, 14); g.fillStyle = 'rgba(10,34,42,.30)'; g.fill(); g.lineWidth = 13; g.strokeStyle = 'rgba(24,26,30,.75)'; g.stroke(); g.setLineDash([22, 20]); g.strokeStyle = 'rgba(248,190,40,.85)'; g.stroke(); g.setLineDash([]); g.restore();
    }
  }
  for (let i = 0; i < 26; i++) { const x = rnd() * Wd, y = rnd() * Hd, r = 14 + rnd() * 46, s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, 'rgba(10,14,20,.20)'); s.addColorStop(0.7, 'rgba(10,14,20,.12)'); s.addColorStop(1, 'rgba(10,14,20,0)'); g.fillStyle = s; g.save(); g.translate(x, y); g.scale(1, 0.6); g.translate(-x, -y); g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
  // 整體壓暗（保留顏色），再用燈光打亮：亮暗交錯才有氣氛
  g.globalCompositeOperation = 'multiply'; g.fillStyle = TH.mul; g.fillRect(0, 0, Wd, Hd); g.globalCompositeOperation = 'source-over';
  const pool = (x, y, r, a, col = TH.light) => { g.save(); g.translate(x, y); g.scale(1, 0.7); const rg = g.createRadialGradient(0, 0, 0, 0, 0, r); rg.addColorStop(0, `rgba(${col},${a})`); rg.addColorStop(0.4, `rgba(${col},${a * 0.5})`); rg.addColorStop(1, `rgba(${col},0)`); g.fillStyle = rg; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); };
  const lamps = []; for (let y = 130, j = 0; y < Hd; y += 420, j++) for (let x = (j % 2 ? 560 : 260); x < Wd; x += 610) lamps.push([x, y]);
  g.globalCompositeOperation = 'overlay'; for (const [x, y] of lamps) pool(x, y, 400, fac ? 0.55 : 0.85, fac ? '255,214,170' : TH.light);
  g.globalCompositeOperation = 'screen'; for (const [x, y] of lamps) { pool(x, y, fac ? 290 : 330, TH.glow * (fac ? 0.56 : 0.62)); if (fac || TH === THEME.stage) { g.save(); g.translate(x, y); g.scale(0.15, 0.9); const s = g.createRadialGradient(0, 0, 0, 0, 0, 150); s.addColorStop(0, `rgba(255,206,130,${TH.glow * 1.1})`); s.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = s; g.fillRect(-150, -150, 300, 300); g.restore(); } }   // 光潔地面上的燈倒影
  if (TH === THEME.stage) { const cs = ['200,70,255', '255,70,140', '70,140,255']; lamps.forEach(([x, y], i) => pool(x + 290, y + 60, 260, 0.3, cs[i % 3])); }
  for (const ob of S.obs) { const c = { furnace: '255,110,30', ladle: '255,120,30', kstove: '255,120,40', robot: '80,150,255', vision: '70,140,255', sstage: '255,170,70', blamp: '255,110,50', sled: '220,110,255', bice: '120,170,255', barch: '255,170,70', cnc: '90,140,255' }[ob.k]; if (c) pool(ob.x, ob.y + 10, ob.w * (ob.w < 120 ? 2.6 : 1.05), 0.5, c); }
  g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < (fac ? 150 : 260); i++) { const x = rnd() * Wd, y = rnd() * Hd, a = rnd() * 6.3, z = (fac ? 2 : 3) + rnd() * (fac ? 3 : 5); g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = 0.55; g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(1, 2, z * 1.7, z * 0.8); g.fillStyle = TH.bits[i % TH.bits.length]; g.fillRect(0, 0, z * 1.7, z * 0.8); g.restore(); }
  g.globalAlpha = 1;
  // 牆腳暗部
  const edge = (x0, y0, x1, y1, d, a) => { const lg = g.createLinearGradient(x0, y0, x1, y1); lg.addColorStop(0, `rgba(4,6,14,${a})`); lg.addColorStop(1, 'rgba(4,6,14,0)'); g.fillStyle = lg; g.fillRect(0, 0, Wd, Hd); };
  edge(0, 0, 0, 170, 0, 0.62); edge(0, Hd, 0, Hd - 150, 0, 0.5); edge(0, 0, 150, 0, 0, 0.5); edge(Wd, 0, Wd - 150, 0, 0, 0.5);
  // 接地陰影：貼著底部的暗影＋往右下拖的柔影
  for (const ob of S.obs) {
    const [bx, , bw] = obBox(ob), cx = bx + bw / 2, d = Math.min(ob.h * 0.42, bw * 0.5), cy = ob.y - d * 0.42;
    g.save(); g.shadowColor = 'rgba(0,4,12,.62)'; g.shadowBlur = 26 * FS; g.shadowOffsetX = (6000 + 20) * FS; g.shadowOffsetY = 12 * FS; g.fillStyle = '#000';
    g.beginPath(); if (/glass|sscreen/.test(ob.k)) g.ellipse(cx - 6000, ob.y - 8, bw * 0.5, 20, 0, 0, 6.29); else if (/table|bice|btower|bprize|blamp|splant|bpillar|sstage|furnace/.test(ob.k)) g.ellipse(cx - 6000, cy, bw * 0.47, d * 0.6, 0, 0, 6.29); else { g.moveTo(cx - 6000 - bw * 0.5, cy); g.lineTo(cx - 6000, cy - d * 0.55); g.lineTo(cx - 6000 + bw * 0.5, cy); g.lineTo(cx - 6000, cy + d * 0.62); g.closePath(); } g.fill(); g.restore();
  }
  for (const [dk, dx, dy, dw] of F.decor || []) { const di = IMG['flat/o-' + dk]; if (di) { const h = dw * di.height / di.width; g.drawImage(di, dx - dw / 2, dy - h, dw, h); } }
}
function drawFlatFloor(S, v, t) {
  const TH = themeOf(S), key = S.L.name + '|' + (IMG['flat/floor'] ? 1 : 0) + '|' + (document.fonts && document.fonts.status);
  if (floorKey !== key) { buildFloor(S); floorKey = key; }
  ctx.fillStyle = '#07090e'; ctx.fillRect(v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0);
  const x0 = Math.max(0, v.x0), y0 = Math.max(0, v.y0), x1 = Math.min(S.Wt, v.x1), y1 = Math.min(S.Ht, v.y1);
  if (x1 > x0 && y1 > y0) ctx.drawImage(floorCv, x0 * FS, y0 * FS, (x1 - x0) * FS, (y1 - y0) * FS, x0, y0, x1 - x0, y1 - y0);
  // 後牆：立面圖，左右鏡射接續
  const im = IMG['flat/' + TH.wall];
  if (v.y0 < 0 && im) {
    const w = WALL_H * im.width / im.height, n = Math.ceil(S.Wt / w), ww = S.Wt / n;
    for (let i = 0; i < n; i++) { const x = i * ww; if (x > v.x1 || x + ww < v.x0) continue; if (i % 2) { ctx.save(); ctx.translate(x + ww, 0); ctx.scale(-1, 1); ctx.drawImage(im, 0, -WALL_H, ww + 1, WALL_H); ctx.restore(); } else ctx.drawImage(im, x, -WALL_H, ww + 1, WALL_H); }
    ctx.fillStyle = TH.trim; ctx.fillRect(0, -7, S.Wt, 5); ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, -2, S.Wt, 4);
    ctx.fillStyle = TH.cap; ctx.fillRect(-60, -WALL_H - 26, S.Wt + 120, 28);
  }
  // 左右與前方矮牆
  const side = (x, y, w, h) => { ctx.fillStyle = TH.side; ctx.fillRect(x, y, w, h); };
  if (v.x0 < 0) { side(-60, -WALL_H - 26, 60, S.Ht + WALL_H + 90); ctx.fillStyle = TH.cap; ctx.fillRect(-60, -WALL_H - 26, 44, S.Ht + WALL_H + 90); ctx.fillStyle = TH.trim; ctx.fillRect(-5, 0, 5, S.Ht); }
  if (v.x1 > S.Wt) { side(S.Wt, -WALL_H - 26, 60, S.Ht + WALL_H + 90); ctx.fillStyle = TH.cap; ctx.fillRect(S.Wt + 16, -WALL_H - 26, 44, S.Ht + WALL_H + 90); ctx.fillStyle = TH.trim; ctx.fillRect(S.Wt, 0, 5, S.Ht); }
  if (v.y1 > S.Ht) { side(-60, S.Ht, S.Wt + 120, 64); ctx.fillStyle = TH.cap; ctx.fillRect(-60, S.Ht + 5, S.Wt + 120, 34); ctx.fillStyle = TH.trim; ctx.fillRect(0, S.Ht, S.Wt, 5); }
}
// 障礙物、怪物、主角一起依「腳下的 y」排序（站在機台後面會被擋住，站在前面會擋住它）
// 會發光的擺設：[x, y, 半徑（占圖寬）, 顏色, 強度, 閃動速度（9＝電焊火花）]
const OB_LIGHT = {
  furnace: [[0.62, 0.42, 0.4, '255,130,30', 0.4, 5]], ladle: [[0.4, 0.6, 0.5, '255,140,30', 0.4, 6]], robot: [[0.36, 0.5, 0.34, '110,170,255', 0.6, 9]], kstove: [[0.5, 0.48, 0.45, '255,140,40', 0.4, 11]], ksoup: [[0.5, 0.76, 0.3, '80,130,255', 0.25, 8]],
  cnc: [[0.52, 0.5, 0.24, '90,150,255', 0.35, 3]], vision: [[0.42, 0.42, 0.4, '80,150,255', 0.3, 2]], insp: [[0.35, 0.12, 0.35, '255,225,160', 0.3, 1]], blamp: [[0.5, 0.26, 1.5, '255,130,50', 0.42, 2]], sled: [[0.5, 0.08, 1.6, '255,220,150', 0.4, 4], [0.5, 0.5, 1.3, '220,100,255', 0.25, 3]],
  sstage: [[0.5, 0.35, 0.34, '255,190,90', 0.3, 2], [0.22, 0.4, 0.14, '255,210,120', 0.3, 7], [0.78, 0.4, 0.14, '255,210,120', 0.3, 6]], barch: [[0.5, 0.3, 0.5, '255,190,90', 0.28, 3]], bice: [[0.5, 0.35, 0.5, '150,190,255', 0.28, 2]],
};
function drawFlatEntities(S, t, o, v) {
  const list = [];
  for (const m of S.mons) {   // 怪物的影子先畫在地上（飛的影子小而淡、離身體遠一點）
    if (m.dead || m.x < v.x0 || m.x > v.x1 || m.y < v.y0 || m.y > v.y1) continue;
    const r = m.r * (m.d.boss ? 1.35 : 1); ctx.fillStyle = m.d.fly ? 'rgba(0,6,16,.24)' : 'rgba(0,6,16,.38)'; ctx.beginPath(); ctx.ellipse(m.x + r * 0.12, m.y + 2, r * (m.d.fly ? 0.75 : 1), r * (m.d.fly ? 0.26 : 0.36), 0, 0, 6.29); ctx.fill();
  }
  for (const ob of S.obs) if (ob.x + ob.w > v.x0 && ob.x - ob.w < v.x1 && ob.y > v.y0 && ob.y - ob.h * 1.3 < v.y1) list.push({ y: ob.y, d: () => {
    const im = IMG['flat/o-' + ob.k], [bx, by, bw, bh] = obBox(ob), p = S.p;
    const hide = p.y < ob.y && p.y > by + 10 && p.x > bx - 6 && p.x < bx + bw + 6;   // 主角走到後面：機台變半透明，不會找不到自己
    ob.fa = (ob.fa ?? 1) + ((hide ? 0.45 : 1) - (ob.fa ?? 1)) * 0.18; ctx.globalAlpha = ob.fa;
    if (im) ctx.drawImage(im, bx, by, bw, bh); else { ctx.fillStyle = '#546e7a'; ctx.fillRect(bx, by, bw, bh); }
    ctx.globalAlpha = 1;
    const L = OB_LIGHT[ob.k]; if (L) { ctx.globalCompositeOperation = 'lighter'; for (const [lx, ly, lr, col, a, sp] of L) { const k = sp === 9 ? (Math.sin(t * 23 + ob.x) + Math.sin(t * 37) > 0.1 ? 1 : 0.25) : 0.8 + 0.2 * Math.sin(t * sp + ob.x); glowDisk(bx + bw * lx, by + bh * ly, bw * lr, `rgba(${col},${a * k})`); } ctx.globalCompositeOperation = 'source-over'; }
  } });
  for (const m of S.mons) { if (m.dead) continue; const off = m.d.fly ? m.r * 1.9 : m.r * 0.95; list.push({ y: m.y, d: () => { ctx.save(); ctx.translate(0, -off); drawMon(S, m, t, v); ctx.restore(); } }); }
  list.push({ y: S.p.y, d: () => drawPlayer(S, t, o) });
  list.sort((a, b) => a.y - b.y);
  for (const e of list) e.d();
}
function drawSky(S) {
  if (S.flat) { ctx.fillStyle = '#10141c'; ctx.fillRect(0, 0, cssW, cssH); return; }
  const im = IMG.sky;
  ctx.fillStyle = '#0d1626'; ctx.fillRect(0, 0, cssW, cssH);
  if (!im) return;
  const s = Math.max(cssW / im.width, cssH / im.height) * 1.15;
  const w = im.width * s, h = im.height * s;
  const px = -(S.cam.x / Math.max(1, S.Wt)) * (w - cssW) * 0.5, py = (S.cam.y / 3000) * (h - cssH) * 0.4;
  ctx.drawImage(im, (cssW - w) / 2 + px * 0.5, (cssH - h) / 2 - py, w, h);
}

const FY = CORE.floorY;
let slabPat = null, wallPat = null;
function pattern(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return ctx.createPattern(c, 'repeat'); }
function drawBuilding(S, v, t) {
  const top = FY(S.F), roofTop = S.rooms[S.F - 1].every((r) => r === 'roof');
  if (!slabPat) {
    slabPat = pattern(64, 40, (g, w, h) => { g.fillStyle = '#4f4b45'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(0,0,0,.18)' : 'rgba(255,255,255,.07)'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
    wallPat = pattern(40, 24, (g, w, h) => { g.fillStyle = '#b9b2a2'; g.fillRect(0, 0, w, h); g.fillStyle = '#8f8878'; g.fillRect(0, h - 2, w, 2); g.fillRect(w - 2, 0, 2, h); });
  }
  // 校舍前的操場：草地、紅土跑道、圍籬
  drawYard(v, t);
  ctx.fillStyle = wallPat;
  const wTop = roofTop ? FY(S.F - 1) : top;
  ctx.fillRect(-34, wTop, 34, T - wTop); ctx.fillRect(S.Wt, wTop, 34, T - wTop);
  if (!roofTop) { ctx.fillRect(-34, top - 14, S.Wt + 68, 14); }
  // 教室
  for (let f = 0; f < S.F; f++) {
    const fy = FY(f), y0 = fy - H;
    if (fy < v.y0 || y0 > v.y1) continue;
    for (let c = 0; c < S.C; c++) {
      const x0 = c * W; if (x0 > v.x1 || x0 + W < v.x0) continue;
      const im = IMG['room-' + (S.L.skin ? S.L.skin + '-' : '') + S.rooms[f][c]];
      if (im) ctx.drawImage(im, x0, y0, W, H); else { ctx.fillStyle = '#33463c'; ctx.fillRect(x0, y0, W, H); }
      ctx.fillStyle = 'rgba(12,18,40,.28)'; ctx.fillRect(x0, y0, W, H);   // 夜晚
      // 教室之間的牆（門框）
      if (c > 0) {
        ctx.fillStyle = '#2d2a26'; ctx.fillRect(x0 - 9, y0, 18, H - 200);
        ctx.fillStyle = '#4a453e'; ctx.fillRect(x0 - 9, y0 + H - 200, 4, 200); ctx.fillRect(x0 + 5, y0 + H - 200, 4, 200);
      }
    }
  }
  // 樓板（含一樓地基）；梯子的洞
  for (let f = 0; f <= S.F; f++) {
    if (f === S.F && roofTop) continue;
    const y = FY(f); if (y > v.y1 || y + T < v.y0) continue;
    ctx.fillStyle = slabPat; ctx.fillRect(-34, y, S.Wt + 68, T);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(-34, y, S.Wt + 68, 3);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-34, y + T - 6, S.Wt + 68, 6);
  }
  for (const l of S.ladders) {
    const yb = FY(l.f), yt = FY(l.f + 1);
    if (yb < v.y0 || yt - 40 > v.y1 || l.x < v.x0 || l.x > v.x1) continue;
    ctx.fillStyle = '#16120e'; ctx.fillRect(l.x - 34, yt, 68, T);   // 樓板挖洞
    ladder(l.x, yb, yt - 34);
  }
}
let yardPat = null;
function drawYard(v, t) {
  if (!yardPat) yardPat = pattern(128, 40, (g, w, h) => {
    g.fillStyle = '#223a26'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { g.strokeStyle = Math.random() < 0.5 ? 'rgba(10,25,12,.6)' : 'rgba(90,130,70,.35)'; g.lineWidth = 2; const x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (Math.random() - 0.5) * 4, y - 6); g.stroke(); }
  });
  const y0 = T;
  if (D.skin === 'f') {   // 工廠：水泥廠區地面＋黃色安全線
    ctx.fillStyle = '#2c3138'; ctx.fillRect(v.x0, y0, v.x1 - v.x0, 90);
    ctx.fillStyle = '#454b53'; ctx.fillRect(v.x0, y0 + 90, v.x1 - v.x0, 70);
    ctx.fillStyle = 'rgba(255,205,50,.75)'; for (let x = Math.floor(v.x0 / 60) * 60; x < v.x1; x += 60) ctx.fillRect(x, y0 + 122, 34, 4);
  } else {
  ctx.fillStyle = yardPat; ctx.fillRect(v.x0, y0, v.x1 - v.x0, 90);
  ctx.fillStyle = '#6b3a2a'; ctx.fillRect(v.x0, y0 + 90, v.x1 - v.x0, 70);   // 跑道
  ctx.fillStyle = 'rgba(240,230,210,.55)'; ctx.fillRect(v.x0, y0 + 122, v.x1 - v.x0, 3);
  }
  ctx.fillStyle = '#1a2a1d'; ctx.fillRect(v.x0, y0 + 160, v.x1 - v.x0, Math.max(0, v.y1 - y0 - 160));
  const g = ctx.createLinearGradient(0, y0, 0, y0 + 40); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(v.x0, y0, v.x1 - v.x0, 40);
  // 草地上的南瓜燈
  for (let x = Math.floor(v.x0 / 260) * 260 + 90; x < v.x1 && D.skin !== 'f'; x += 260) {
    const fl = 0.75 + 0.25 * Math.sin(t * 7 + x);
    ctx.globalCompositeOperation = 'lighter'; glowDisk(x, y0 + 52, 46, `rgba(255,150,40,${0.35 * fl})`); ctx.globalCompositeOperation = 'source-over';
    icon('items', 0, x, y0 + 56, 34);
  }
}
function ladder(x, yb, yt) {
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(x - 24, yt, 52, yb - yt);
  ctx.fillStyle = '#8a6a43';
  for (let y = yb - 22; y > yt + 4; y -= 30) ctx.fillRect(x - 22, y, 44, 6);
  ctx.fillStyle = '#6e5233'; ctx.fillRect(x - 26, yt, 7, yb - yt); ctx.fillRect(x + 19, yt, 7, yb - yt);
  ctx.fillStyle = 'rgba(255,230,190,.25)'; ctx.fillRect(x - 26, yt, 2, yb - yt); ctx.fillRect(x + 19, yt, 2, yb - yt);
}

// 圖示：i 100 以上是第二張技能表 skills2
function icon(sheet, i, x, y, size, rot = 0) {
  if (D.skin === 'f' && (sheet === 'skills' || sheet === 'skills2')) sheet += 'f';
  if (i >= 200) { sheet = 'items2'; i -= 200; } else if (i >= 100) { sheet = D.skin === 'f' ? 'skills2f' : 'skills2'; i -= 100; }
  const im = IMG[sheet]; if (!im) return;
  const sx = (i % 4) * 128, sy = (i >> 2) * 128;
  if (rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(im, sx, sy, 128, 128, -size / 2, -size / 2, size, size); ctx.restore(); }
  else ctx.drawImage(im, sx, sy, 128, 128, x - size / 2, y - size / 2, size, size);
}
export function drawIcon(g, sheet, i, x, y, size) {
  if (D.skin === 'f' && (sheet === 'skills' || sheet === 'skills2')) sheet += 'f';
  if (i >= 200) { sheet = 'items2'; i -= 200; } else if (i >= 100) { sheet = D.skin === 'f' ? 'skills2f' : 'skills2'; i -= 100; }
  const im = IMG[sheet]; if (!im) return;
  g.drawImage(im, (i % 4) * 128, (i >> 2) * 128, 128, 128, x - size / 2, y - size / 2, size, size);
}

function glowDisk(x, y, r, col) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function drawProps(S, t, o) {
  // 任務物品：發光、上下飄；翻找時有進度圈
  for (const it of S.items) {
    if (it.got) continue;
    const y = it.y - 60 + Math.sin(t * 2.4 + it.x) * 6;
    ctx.globalCompositeOperation = 'lighter'; glowDisk(it.x, y, 70, 'rgba(255,200,90,.45)'); ctx.globalCompositeOperation = 'source-over';
    icon('items', D.ITEMS[it.k].icon, it.x, y, 74);
    if (it.prog > 0) {
      ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.beginPath(); ctx.arc(it.x, y, 50, 0, 6.29); ctx.stroke();
      ctx.strokeStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(it.x, y, 50, -1.57, -1.57 + 6.283 * Math.min(1, it.prog / D.PLAYER.search)); ctx.stroke();
    }
  }
  for (const c of S.chests) {
    if (c.open) continue;
    const y = c.y - 36;
    ctx.globalCompositeOperation = 'lighter'; glowDisk(c.x, y, 60 + Math.sin(t * 4) * 6, 'rgba(255,150,40,.4)'); ctx.globalCompositeOperation = 'source-over';
    icon('items', D.skin === 'f' ? D.CHEST_ICON_F : D.CHEST_ICON, c.x, y, 72);
  }
  // 撤離點：老師站在那裡；開了之後地上一圈光
  const ex = S.exit;
  if (S.flat) {   // 平面：撤離點是地上一個大圓圈（沒開時是淡淡的黃線圈）
    const open = ex.open, a = open ? 0.35 + 0.15 * Math.sin(t * 4) : 0.18;
    ctx.strokeStyle = open ? `rgba(120,255,200,${a + 0.3})` : `rgba(255,220,90,${a})`; ctx.lineWidth = 6; ctx.setLineDash([22, 16]); ctx.beginPath(); ctx.ellipse(ex.x, ex.y, 200, 130, 0, 0, 6.29); ctx.stroke(); ctx.setLineDash([]);
    if (open) { ctx.globalCompositeOperation = 'lighter'; glowDisk(ex.x, ex.y, 190, `rgba(120,255,200,${a * 0.5})`); ctx.globalCompositeOperation = 'source-over'; }
  } else if (ex.open) {
    ctx.globalCompositeOperation = 'lighter';
    const x0 = Math.floor(ex.x / W) * W;
    const g = ctx.createLinearGradient(0, ex.y - 220, 0, ex.y);
    g.addColorStop(0, 'rgba(120,255,200,0)'); g.addColorStop(1, `rgba(120,255,200,${0.22 + 0.08 * Math.sin(t * 4)})`);
    ctx.fillStyle = g; ctx.fillRect(x0 + 10, ex.y - 220, W - 20, 220);
    ctx.globalCompositeOperation = 'source-over';
  }
  for (const n of o.npcs || []) HERO.draw(ctx, n.k, n.x, n.y, n.h);
  // 梯子提示：走近梯子時，上面畫往上的箭頭、樓板洞畫往下的箭頭
  const p = S.p;
  if (p.lad == null && !o.story) for (const l of S.ladders) {
    const d = Math.abs(l.x - p.x); if (d > 220) continue;
    const a = (1 - d / 220) * (0.6 + 0.3 * Math.sin(t * 6));
    if (l.f === p.f) chalkArrow(l.x, FY(l.f) - 230 - Math.abs(Math.sin(t * 4)) * 10, -1, a);
    else if (l.f + 1 === p.f) chalkArrow(l.x, FY(p.f) - 60 + Math.abs(Math.sin(t * 4)) * 10, 1, a);
  }
}
function chalkArrow(x, y, dir, a) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, dir);
  ctx.globalAlpha = a; ctx.strokeStyle = '#f4f0e3'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(0, 26); ctx.lineTo(0, -22); ctx.moveTo(-18, -4); ctx.lineTo(0, -24); ctx.lineTo(18, -4); ctx.stroke();
  ctx.restore(); ctx.globalAlpha = 1;
}

function drawPools(S, t) {
  for (const p of S.pools) {
    const a = Math.min(1, (p.dur - p.t) * 2, p.t * 6);
    ctx.globalAlpha = 0.75 * a;
    ctx.fillStyle = D.skin === 'f' ? 'rgba(150,100,25,.82)' : 'rgba(120,190,235,.75)'; ctx.beginPath(); ctx.ellipse(p.x, p.y - 4, p.r, p.r * 0.2, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = D.skin === 'f' ? 'rgba(255,224,150,.85)' : 'rgba(235,250,255,.8)';
    for (let i = 0; i < 3; i++) { const bx = p.x + Math.sin(i * 2.3 + p.x) * p.r * 0.55, sh = 0.5 + 0.5 * Math.sin(t * 3 + i * 2); ctx.globalAlpha = 0.75 * a * sh; ctx.beginPath(); ctx.ellipse(bx, p.y - 6, 14, 3, 0, 0, 6.29); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
}
function drawGems(S, t) {
  for (const g of S.gems) {
    if (g.heart) icon('skills', 15, g.x, g.y, 30);
    else icon('skills', 14, g.x, g.y, g.big ? 30 : 22, Math.sin(t * 3 + g.x) * 0.3);
  }
}
function drawMon(S, m, t, v) {
  if (m.x < v.x0 || m.x > v.x1 || m.y < v.y0 || m.y > v.y1) return;
  let ik = (S.L.skin ? S.L.skin + '-' : '') + m.d.img; if (!IMG[ik]) ik = m.d.img;
  const ai = m.d.boss && m.ai;   // Boss 出招時換成攻擊那一格
  if (ai && (ai.hit > 0 || ['dash', 'open', 'spin', 'stop'].includes(ai.ph)) && IMG[ik + '-a']) ik += '-a';
  const im = IMG[ik];
  const sz = m.r * (m.d.boss ? 3.7 : m.k === 'bat' ? 3.5 : 2.9);
  const spd = m.stun > 0 ? 0 : 1;
  ctx.save();
  ctx.translate(m.x, m.y);
  if (!S.flat && !m.d.fly && !m.cl && m.y > FY(m.f) - m.r - 4) { ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(0, m.r - 2, m.r * 0.9, 6, 0, 0, 6.29); ctx.fill(); }
  let rot = 0, sy = 1, bob = 0;
  if (m.cl) rot = -1.35 * m.face + Math.sin(t * 14 + m.ph) * 0.2;
  else if (m.d.fly) { bob = Math.sin(t * (m.k === 'bat' ? 14 : 3) + m.ph) * (m.k === 'bat' ? 4 : 7); sy = m.k === 'bat' ? 1 + Math.sin(t * 22 + m.ph) * 0.15 : 1; }
  else { rot = Math.sin(t * 9 * spd + m.ph) * 0.14 * spd; sy = 1 + Math.abs(Math.sin(t * 9 * spd + m.ph)) * 0.06; bob = -Math.abs(Math.sin(t * 9 * spd + m.ph)) * 5 * spd; }
  let sxB = 1, shx = 0;
  if (m.d.boss) {
    rot *= 0.4; sy = 1 + Math.sin(t * 3) * 0.03;
    const a = m.ai;   // 攻擊動作：蓄力（拉高、抖）→ 出招（壓扁）
    if (a) {
      if (m.d.ai === 'arm') {
        if (a.ph === 'wind') { const k = 1 - Math.max(0, a.t); sy = 1 + 0.14 * k; sxB = 1 - 0.05 * k; shx = Math.sin(t * 50) * 3 * k; }
        else if (a.hit > 0) { const k = a.hit / 0.35; sy = 1 - 0.16 * k; sxB = 1 + 0.12 * k; }
      } else if (m.d.ai === 'roll') {
        if (a.ph === 'aim') { sxB = 0.9; sy = 1.06; shx = Math.sin(t * 60) * 4; }
        else if (a.ph === 'dash') { rot = 0.1 + Math.sin(t * 26) * 0.07; shx = Math.sin(t * 60) * 3; sy = 1 + Math.sin(t * 22) * 0.05; }
        else if (a.ph === 'rest') { rot = Math.sin(t * 9) * 0.12; sy = 0.94 + Math.sin(t * 5) * 0.03; }
      } else if (m.d.ai === 'lobster') {
        if (a.ph === 'wind') { rot = -0.14 * m.face; sy = 1.1; shx = Math.sin(t * 40) * 3; }
        else if (a.hit > 0) { const k = a.hit / 0.35; rot = 0.12 * m.face * k; sy = 1 - 0.14 * k; sxB = 1 + 0.12 * k; }
        if (a.rage) shx += Math.sin(t * 30) * 2;
      } else if (m.d.ai === 'pot') {
        if (a.ph === 'open') { sy = 1 + Math.sin(t * 14) * 0.05; sxB = 1 - Math.sin(t * 14) * 0.04; }
        if (a.hit > 0) { sy *= 1 - 0.1 * (a.hit / 0.4); }
      } else if (m.d.ai === 'wheel') {
        if (a.ph === 'idle') rot = Math.sin(t * 4) * 0.08 + Math.sin(t * 17) * 0.015;
        else if (a.hit > 0) { sy = 1 + 0.1 * (a.hit / 0.5); shx = Math.sin(t * 50) * 3; }
        else rot = Math.sin(t * 20) * 0.03;
      }
    }
  }
  ctx.translate(shx, bob); ctx.rotate(rot); ctx.scale(m.face * sxB, sy);
  if (im) {
    const w = sz, h = sz * im.height / im.width;
    ctx.drawImage(im, -w / 2, -h / 2 - (m.d.fly ? 0 : h * 0.08), w, h);
    let tintC = null, ta = 0;
    if (m.flash > 0) { tintC = 'w'; ta = m.d.boss ? 0.2 : 0.45; }   // 被打的白閃：不要整隻變全白（在白色地板上會像一塊白斑）
    else if (m.burn > 0) { tintC = 'o'; ta = 0.5; m.burn -= 1 / 60; }
    else if (m.cold > 0 || m.stun > 0) { tintC = 'b'; ta = m.stun > 0 ? 0.35 : 0.3; }
    if (tintC) { ctx.globalAlpha = ta; ctx.drawImage(IMG[ik + tintC] || IMG[m.d.img + tintC], -w / 2, -h / 2 - (m.d.fly ? 0 : h * 0.08), w, h); ctx.globalAlpha = 1; }
  } else { ctx.fillStyle = '#f08a24'; ctx.beginPath(); ctx.arc(0, 0, m.r, 0, 6.29); ctx.fill(); }
  ctx.restore();
  if (m.marked > 0) { ctx.fillStyle = '#ff5a4a'; ctx.font = '900 30px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('★', m.x, m.y - m.r - 14 + Math.sin(t * 6) * 3); }   // 被考績標記
  // 耐打的怪頭上有血條
  if ((m.k === 'mummy' || m.k === 'ghost' || m.k === 'ngwheel') && m.hp < m.max) {
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(m.x - 24, m.y - m.r - 18, 48, 6);
    ctx.fillStyle = '#e8443a'; ctx.fillRect(m.x - 23, m.y - m.r - 17, 46 * Math.max(0, m.hp / m.max), 4);
  }
}

function drawPlayer(S, t, o) {
  const p = S.p;
  if (o.heroHidden) return;
  // 披風護盾：一圈紫光
  if (p.shield > 0) {
    ctx.strokeStyle = `rgba(255,120,90,${0.45 + 0.15 * Math.sin(t * 5)})`; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(p.x, p.y - 56, 52, 66, 0, 0, 6.29); ctx.stroke();
  }
  if (S.flat) { ctx.globalCompositeOperation = 'lighter'; glowDisk(p.x, p.y - 30, 120, 'rgba(255,170,90,.12)'); ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = 'rgba(255,226,120,.75)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(p.x, p.y, 36, 13, 0, 0, 6.29); ctx.stroke(); }   // 腳下金圈：怪多的時候一眼找到自己
  ctx.fillStyle = 'rgba(0,4,12,.45)'; ctx.beginPath(); ctx.ellipse(p.x + 3, p.y, 31, 10, 0, 0, 6.29); ctx.fill();
  drawSaws(S, true);
  HERO.draw(ctx, 'bian', p.x, p.y + 2, D.PLAYER.h, { red: p.hurtT > 0 ? 0.38 : 0 });
  // 冰棒寒氣
  const fr = CORE.sv(S, 'frost');
  if (fr) {   // 電風扇：一圈一圈往外吹的風線
    ctx.strokeStyle = 'rgba(235,245,255,.35)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const a0 = t * 2.4 + i * 0.9, r = fr.r * (0.45 + ((t * 0.8 + i * 0.37) % 1) * 0.55); ctx.beginPath(); ctx.arc(p.x, CORE.pc(S), r, a0, a0 + 0.5); ctx.stroke(); }
  }
  drawDiabolo(S, t);
}
// 圓桌轉盤：拿在手上、拋出去、落地狂轉把怪捲進來（玻璃轉盤上擺著菜）
function drawDiabolo(S, t) {
  const d = S.dia; if (!d) return;
  const x = d.x, y = d.y, sz = d.st === 'spin' ? 1.5 : 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(sz, sz * 0.62);
  if (d.st === 'spin') {   // 狂轉：地上一圈旋風
    ctx.strokeStyle = 'rgba(255,230,180,.45)'; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) { const a0 = d.spin * 0.3 + i * 2.1; ctx.beginPath(); ctx.ellipse(0, 12, 60 + i * 18, 22 + i * 6, 0, a0, a0 + 2.2); ctx.stroke(); }
  }
  ctx.fillStyle = '#7a1d18'; ctx.beginPath(); ctx.arc(0, 4, 31, 0, 6.29); ctx.fill();
  const fac = D.skin === 'f'; ctx.fillStyle = fac ? '#b0bec5' : '#e9f3f2'; ctx.strokeStyle = fac ? '#263238' : '#3a1410'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 30, 0, 6.29); ctx.fill(); ctx.stroke();
  if (fac) { ctx.strokeStyle = '#455a64'; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { const a0 = i * 1.571; ctx.beginPath(); ctx.moveTo(Math.cos(a0) * 8, Math.sin(a0) * 8); ctx.lineTo(Math.cos(a0) * 28, Math.sin(a0) * 28); ctx.stroke(); } }
  const cols = fac ? ['#ffc107', '#607d8b', '#ffc107', '#607d8b', '#ffc107', '#607d8b'] : ['#e53935', '#ffb300', '#43a047', '#ff7043', '#8d6e63', '#fdd835'];
  for (let i = 0; i < 6; i++) { const a = d.spin * 1.4 + i * 1.047; ctx.fillStyle = cols[i]; ctx.beginPath(); ctx.arc(Math.cos(a) * 19, Math.sin(a) * 19, 6, 0, 6.29); ctx.fill(); }
  ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, 6.29); ctx.fill();
  ctx.restore();
  if (d.st !== 'hold') { ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.arc(x, y, 28 + i * 6, d.spin * 0.5 + i, d.spin * 0.5 + i + 1); ctx.stroke(); } }
}
// 籃球、直笛音波、圖釘、粉筆灰、呼拉圈
function drawExtras(S, t) {
  const p = S.p, cx = p.x, cy = CORE.pc(S);
  for (const tk of S.tacks) { const a = Math.min(1, (tk.dur - tk.t) * 2); ctx.globalAlpha = a; icon('skills2', 2, tk.x, tk.y - 8, 26, tk.rot); ctx.globalAlpha = 1; }
  for (const cl of S.clouds) {
    const a = Math.min(1, (cl.dur - cl.t) * 1.5, cl.t * 6);
    for (let i = 0; i < 7; i++) { const an = i * 0.9 + cl.t * 0.6, rr = cl.r * (0.35 + 0.25 * Math.sin(i * 2.1 + cl.t)); ctx.fillStyle = `rgba(245,242,232,${0.22 * a})`; ctx.beginPath(); ctx.arc(cl.x + Math.cos(an) * cl.r * 0.45, cl.y + Math.sin(an) * cl.r * 0.3, rr, 0, 6.29); ctx.fill(); }
  }
  for (const rg of S.rings) {
    const a = 1 - rg.t / rg.dur, cols = D.skin === 'f' ? ['#cfd8dc', '#ffc107', '#90a4ae', '#ffc107'] : ['#e8443a', '#f2d46b', '#3fa0e0', '#7ee04a'];
    ctx.lineWidth = 9; ctx.globalAlpha = 0.4 + 0.6 * a;
    for (let i = 0; i < 8; i++) { ctx.strokeStyle = cols[i % 4]; ctx.beginPath(); ctx.ellipse(cx, cy, rg.r, rg.r * 0.55, 0, i * 0.785 + rg.t * 4, (i + 1) * 0.785 + rg.t * 4); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  for (const w of S.waves) {
    const k = w.t / w.dur, a = 1 - k;
    ctx.strokeStyle = `rgba(255,236,170,${a * 0.8})`; ctx.lineWidth = 5;
    for (let i = 0; i < 3; i++) { const r = (k * w.len) - i * 50; if (r < 20) continue; ctx.beginPath(); ctx.ellipse(w.x, w.y, r, 60 + r * 0.15, 0, w.dir > 0 ? -0.6 : Math.PI - 0.6, w.dir > 0 ? 0.6 : Math.PI + 0.6); ctx.stroke(); }
    ctx.fillStyle = `rgba(255,236,170,${a})`; ctx.font = '700 30px serif'; ctx.textAlign = 'center';
    for (let i = 0; i < 3; i++) ctx.fillText(i % 2 ? '♫' : '♪', w.x + w.dir * (k * w.len * (0.4 + i * 0.25)), w.y - 30 + Math.sin(t * 8 + i) * 14 - i * 10);
  }
  for (const b of S.balls) { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(b.x, b.y + 30, 14, 4, 0, 0, 6.29); ctx.fill(); icon('skills2', 0, b.x, b.y, 40, b.rot); }
}
// 校長（休息時跟在旁邊）／打怪超人（飛來飛去撞怪）
// 維修人員（夥伴）與牠架的自動砲台
function drawTurret(tu, t) {   // 自動砲台：三腳底座＋黃黑警示色機身＋長砲管＋紅色感應燈（不是麥克風！）
  const y = tu.y + 22, blink = tu.life < 2 && Math.floor(t * 8) % 2 ? 0.4 : 1;
  ctx.globalAlpha = blink; ctx.lineWidth = 3; ctx.strokeStyle = '#102027'; ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(tu.x, y + 2, 30, 8, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#37474f'; ctx.beginPath(); ctx.moveTo(tu.x - 28, y + 2); ctx.lineTo(tu.x - 12, y - 16); ctx.lineTo(tu.x + 12, y - 16); ctx.lineTo(tu.x + 28, y + 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffc107'; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(tu.x + sx * 22, y); ctx.lineTo(tu.x + sx * 14, y - 10); ctx.lineTo(tu.x + sx * 8, y - 10); ctx.lineTo(tu.x + sx * 15, y); ctx.closePath(); ctx.fill(); }
  ctx.save(); ctx.translate(tu.x, y - 28); ctx.rotate(tu.ang);
  ctx.fillStyle = '#455a64'; ctx.fillRect(10, -6, 34, 12); ctx.strokeRect(10, -6, 34, 12);   // 砲管
  ctx.fillStyle = '#263238'; ctx.fillRect(42, -9, 9, 18); ctx.strokeRect(42, -9, 9, 18);   // 砲口
  ctx.fillStyle = '#fbc02d'; ctx.beginPath(); ctx.rect(-17, -15, 34, 30); ctx.fill(); ctx.stroke();   // 機身
  ctx.fillStyle = '#212121'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-17 + i * 12, 15); ctx.lineTo(-9 + i * 12, 15); ctx.lineTo(-1 + i * 12, 6); ctx.lineTo(-9 + i * 12, 6); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = Math.floor(t * 6) % 2 ? '#ff1744' : '#b71c1c'; ctx.beginPath(); ctx.arc(-3, -5, 5, 0, 6.29); ctx.fill(); ctx.stroke();   // 感應燈
  ctx.restore(); ctx.globalAlpha = 1;
}
// 人資（夥伴）：跟在旁邊，身邊有加班單的紫色光圈
function drawHrp(S, t, o) {
  const h = S.hrp; if (!h || o.story) return;
  const pt = S.partners.find((x) => x.k === 'hr'), v = D.JOBS.hr.lv[Math.min(3, (pt && pt.tier) || 1)], cy = S.flat ? h.y : h.y - 52;
  if (v.overtime) { ctx.strokeStyle = 'rgba(190,140,255,.4)'; ctx.lineWidth = 4; ctx.setLineDash([14, 12]); ctx.lineDashOffset = -t * 30; ctx.beginPath(); ctx.arc(h.x, cy, v.overtime.r, 0, 6.29); ctx.stroke(); ctx.setLineDash([]); glowDisk(h.x, cy, v.overtime.r, 'rgba(150,100,220,.06)'); }
  ctx.fillStyle = h.climbing ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(h.x + 3, h.y, 28, 9, 0, 0, 6.29); ctx.fill();
  HERO.draw(ctx, 'hrp', h.x, h.y + 2, 112, {});
  if (h.age < 2.4) bubble(h.x, h.y - 160, '考績我來評！');
}
function drawWk(S, t, o) {
  for (const tu of S.pTurrets) drawTurret(tu, t);
  const h = S.wk; if (!h || o.story) return;
  ctx.fillStyle = h.climbing ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(h.x + 3, h.y, 28, 9, 0, 0, 6.29); ctx.fill();
  HERO.draw(ctx, 'mtp', h.x, h.y + 2, 112, {});
  if (h.age < 2.4) bubble(h.x, h.y - 160, '砲台我來架！');
}
// 護士兔（總務夥伴）：平常是總務阿兔，變身後頭戴護士帽、在主角身邊持續回血
// 針筒：從護士兔飛向主角（拋物線），針頭朝前
function drawSyringes(S) {
  const px = S.p.x, py = CORE.pc(S);
  for (const sy of S.syringes) {
    const k = Math.min(1, sy.t / sy.dur), x = sy.x0 + (px - sy.x0) * k, y = sy.y0 + (py - sy.y0) * k - Math.sin(k * Math.PI) * 36;
    const a = Math.atan2((py - sy.y0) - Math.PI * Math.cos(k * Math.PI) * 36, px - sy.x0);
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.fillStyle = 'rgba(200,255,220,.28)'; ctx.beginPath(); ctx.arc(0, 0, 20, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#eef7f2'; ctx.strokeStyle = '#263238'; ctx.lineWidth = 2.5;
    ctx.fillRect(-16, -5, 22, 10); ctx.strokeRect(-16, -5, 22, 10);   // 針筒身
    ctx.fillStyle = '#5ee08a'; ctx.fillRect(-12, -3, 14, 6);           // 藥水
    ctx.fillStyle = '#90a4ae'; ctx.fillRect(-24, -2, 8, 4); ctx.fillRect(-26, -7, 3, 14);   // 推桿
    ctx.fillStyle = '#cfd8dc'; ctx.fillRect(6, -2, 14, 4);              // 針頭
    ctx.restore();
  }
}
function drawNurse(S, t, o) {
  drawSyringes(S);
  const h = S.nurse; if (!h || o.story) return;
  const nurse = h.ph === 'heal' || (h.ph === 'tf' && h.t > 0.3);
  ctx.fillStyle = h.climbing ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(h.x + 3, h.y, 28, 9, 0, 0, 6.29); ctx.fill();
  const white = h.ph === 'tf' ? Math.min(1, h.t * 2.5) : h.ph === 'back' ? 1 - h.t / 0.6 : 0;
  HERO.draw(ctx, nurse ? 'tuN' : 'tu', h.x, h.y + 2, 112, { white: white > 0 ? white * 0.9 : 0 });
  ctx.font = '700 22px "LXGW WenKai TC", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (h.ph === 'tf') { ctx.globalCompositeOperation = 'lighter'; glowDisk(h.x, h.y - 55, 130 * Math.min(1, h.t * 2.5), `rgba(255,230,240,${0.8 - h.t})`); ctx.globalCompositeOperation = 'source-over'; bubble(h.x, h.y - 170, '護士兔變身！'); }
  else if (h.ph === 'heal' && h.t < 1.8) bubble(h.x, h.y - 170, '打針囉，不會痛～');
  else if (h.ph === 'calm' && h.age < 2.4) bubble(h.x, h.y - 170, '我來幫忙～');
  else if (h.ph === 'calm') {   // 頭上的變身倒數
    const y = h.y - 150, f = 1 - h.left / NURSE_CALM;
    ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.beginPath(); ctx.arc(h.x, y, 16, 0, 6.29); ctx.stroke();
    ctx.strokeStyle = '#ff7aa8'; ctx.beginPath(); ctx.arc(h.x, y, 16, -1.57, -1.57 + 6.283 * Math.max(0, Math.min(1, f))); ctx.stroke();
  }
}
const NURSE_CALM = 14;
function drawHelper(S, t, o) {
  const h = S.helper; if (!h || o.story) return;
  const flying = h.ph === 'fight';
  const k = flying ? 'needle' : 'zhang';
  if (!flying) { ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(h.x + 3, h.y, 32, 10, 0, 0, 6.29); ctx.fill(); }
  const white = h.ph === 'tf' ? Math.min(1, h.t * 2) : h.ph === 'back' ? 1 - h.t / 0.6 : 0;
  HERO.draw(ctx, k, h.x, h.y + (flying ? Math.sin(t * 4) * 6 : 2), 120, { white: white > 0 ? white * 0.9 : 0 });
  ctx.font = '700 22px "LXGW WenKai TC", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (h.ph === 'calm') {
    // 頭上的變身倒數（圈圈）
    const y = h.y - 150, f = 1 - h.left / (h.left > 3 ? 20 : 2);
    ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.beginPath(); ctx.arc(h.x, y, 16, 0, 6.29); ctx.stroke();
    ctx.strokeStyle = '#ff5a4a'; ctx.beginPath(); ctx.arc(h.x, y, 16, -1.57, -1.57 + 6.283 * Math.max(0, Math.min(1, f))); ctx.stroke();
    // 剛變回來喊痛；之後偶爾問一句（每 7 秒抽一次、六成會講）
    const L = D.HERO_LINES;
    if (h.ouch && h.t < 2.2) bubble(h.x, h.y - 190, L.back);
    else if (!h.ouch && h.t < 2) bubble(h.x, h.y - 190, '老闆來幫忙了！');
    else {
      const slot = Math.floor(h.t / 7), seed = Math.sin(slot * 12.9 + h.x * 0.001) * 43758.5, r = seed - Math.floor(seed);
      if (slot > 0 && r < 0.6 && h.t % 7 < 2.6) bubble(h.x, h.y - 190, L.calm[Math.floor(r / 0.6 * L.calm.length)]);
    }
  } else if (h.ph === 'back') {
    bubble(h.x, h.y - 190, D.HERO_LINES.back);
  } else if (h.ph === 'tf') {
    ctx.globalCompositeOperation = 'lighter'; glowDisk(h.x, h.y - 60, 150 * Math.min(1, h.t * 2), `rgba(255,240,200,${0.8 - h.t * 0.6})`); ctx.globalCompositeOperation = 'source-over';
    bubble(h.x, h.y - 190, D.HERO_LINES.tf);
  } else if (flying && h.left < 3) bubble(h.x, h.y - 170, '快沒電了…');
}
function bubble(x, y, s) {
  // 固定字型、自動換行（每行最多 9 個字），框依字數撐大；原本沿用別處設的字型，長句會超出框
  ctx.save();
  ctx.font = '700 22px "LXGW WenKai TC", "Noto Sans TC", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const chars = [...s], lines = []; for (let i = 0; i < chars.length; i += 9) lines.push(chars.slice(i, i + 9).join(''));
  const lh = 28, w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 28, h = lines.length * lh + 14, top = y + 20 - h;
  ctx.fillStyle = 'rgba(250,246,236,.96)'; ctx.strokeStyle = '#3a3530'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.rect(x - w / 2, top, w, h); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 9, top + h - 1); ctx.lineTo(x, top + h + 12); ctx.lineTo(x + 9, top + h - 1); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(250,246,236,.96)'; ctx.fillRect(x - 8, top + h - 3, 16, 5);
  ctx.fillStyle = '#3a3530'; lines.forEach((l, i) => ctx.fillText(l, x, top + 7 + lh * (i + 0.5)));
  ctx.restore();
}
// Boss 留在地上的燙傷區、丟出來的米糕砲彈與抽獎球，以及 Boss 頭上的狀態字
function drawBossZones(S, t) {
  for (const z of S.zones) {
    const a = Math.min(1, z.life * 0.8);
    ctx.fillStyle = `rgba(255,120,30,${0.28 * a})`; ctx.beginPath(); ctx.ellipse(z.x, z.y, z.r, z.r * 0.3, 0, 0, 6.29); ctx.fill();
    ctx.strokeStyle = `rgba(255,200,80,${0.6 * a})`; ctx.lineWidth = 3; ctx.stroke();
    for (let i = 0; i < 3; i++) { const q = (t * 1.2 + i / 3) % 1; ctx.fillStyle = `rgba(255,230,160,${(1 - q) * 0.5 * a})`; ctx.beginPath(); ctx.arc(z.x + (i - 1) * z.r * 0.5, z.y - q * 34, 6 * (1 - q) + 2, 0, 6.29); ctx.fill(); }
  }
}
function drawBossHz(S, t) {
  for (const h of S.hz) {
    if (h.k === 'blob') {
      const k = Math.min(1, h.t / h.dur), x = h.x0 + (h.tx - h.x0) * k, y = h.y0 + (h.ty - h.y0) * k - Math.sin(k * Math.PI) * 220;
      ctx.strokeStyle = `rgba(255,80,50,${0.4 + 0.5 * k})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(h.tx, h.ty, h.r, h.r * (S.flat ? 0.8 : 0.3), 0, 0, 6.29); ctx.stroke();   // 落點預告
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * 6);
      ctx.fillStyle = '#f4e8c8'; ctx.strokeStyle = '#4a3a22'; ctx.lineWidth = 3; ctx.fillRect(-16, -12, 32, 24); ctx.strokeRect(-16, -12, 32, 24);
      ctx.fillStyle = '#7a8f3a'; ctx.fillRect(-10, -8, 6, 5); ctx.fillRect(2, 0, 7, 5); ctx.restore();
    } else if (h.k === 'coin') {
      const k = Math.min(1, h.t / h.dur), y = h.ty - 380 * (1 - k * k);
      ctx.strokeStyle = `rgba(255,200,60,${0.35 + 0.5 * k})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(h.tx, h.ty, h.r, h.r * 0.3, 0, 0, 6.29); ctx.stroke();
      ctx.save(); ctx.translate(h.tx, y); ctx.rotate(Math.sin(h.t * 12) * 0.5);
      ctx.fillStyle = '#ffd54f'; ctx.strokeStyle = '#8d6e00'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 18, 0, 6.29); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#8d6e00'; ctx.font = '900 20px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 0, 1); ctx.restore();
    } else if (h.k === 'bubble') {
      ctx.save(); ctx.translate(h.x, h.y); const r = h.r + Math.sin(h.t * 10) * 2;
      ctx.fillStyle = 'rgba(160,220,255,.35)'; ctx.strokeStyle = 'rgba(220,245,255,.95)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.29); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.ellipse(-r * 0.35, -r * 0.4, r * 0.25, r * 0.15, -0.5, 0, 6.29); ctx.fill(); ctx.restore();
    } else if (h.k === 'screw') {   // 螺絲：六角頭＋螺紋，一邊飛一邊轉
      ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(Math.atan2(h.vy, h.vx) + Math.sin(h.t * 14) * 0.25);
      ctx.fillStyle = '#9aa5ad'; ctx.strokeStyle = '#2b3338'; ctx.lineWidth = 3; ctx.beginPath(); ctx.rect(-4, -6, 30, 12); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#59646b'; ctx.lineWidth = 2; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(2 + i * 7, -6); ctx.lineTo(8 + i * 7, 6); ctx.stroke(); }
      ctx.fillStyle = '#cfd8dc'; ctx.strokeStyle = '#2b3338'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-12, -12); ctx.lineTo(-26, -12); ctx.lineTo(-32, 0); ctx.lineTo(-26, 12); ctx.lineTo(-12, 12); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    } else if (h.k === 'ball') {
      ctx.save(); ctx.translate(h.x, h.y);
      ctx.fillStyle = ['#d32f2f', '#1e88e5', '#43a047', '#8e24aa', '#f9a825'][h.n % 5]; ctx.beginPath(); ctx.arc(0, 0, h.r, 0, 6.29); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, h.r * 0.55, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#222'; ctx.font = '700 15px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(h.n), 0, 1); ctx.restore();
    }
  }
  const b = S.boss;
  if (b && !b.dead && b.ai && b.d.ai === 'arm' && b.ai.ph === 'sweep') {   // 掃臂的光束
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.ai.beam);
    const g = ctx.createLinearGradient(0, 0, 520, 0); g.addColorStop(0, 'rgba(255,210,120,.9)'); g.addColorStop(1, 'rgba(255,60,40,.25)');
    ctx.fillStyle = g; ctx.fillRect(30, -16, 490, 32); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(30, -4, 490, 8); ctx.restore();
  }
  if (b && !b.dead && b.ai) {
    let txt = '', col = '#fff';
    if (b.d.ai === 'roll' && b.ai.vuln) { txt = '喘氣中！猛攻！'; col = '#7dffc8'; }
    else if (b.d.ai === 'pot') { txt = b.ai.lid ? '鍋蓋蓋著（很硬）' : '鍋蓋掀開！快打！'; col = b.ai.lid ? '#ffb4a8' : '#7dffc8'; }
    else if (b.d.ai === 'wheel' && b.ai.slot) { txt = { miss: '銘謝惠顧！暈了', jackpot: '特獎！傷害加倍', packet: '紅包～回血了' }[b.ai.slot]; col = b.ai.slot === 'packet' ? '#ffb4a8' : '#ffe27a'; }
    if (txt) {
      ctx.font = '700 26px "LXGW WenKai TC", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(0,0,0,.85)'; ctx.strokeText(txt, b.x, b.y - b.r - 28); ctx.fillStyle = col; ctx.fillText(txt, b.x, b.y - b.r - 28);
    }
  }
}
// 人資：加班單的紫色光圈、調薪時的金色光圈（怪頭上的標記星在 drawMon）
function drawHRAura(S, t) {
  const j = S.job; if (!j || j.id !== 'hr') return;
  const v = D.JOBS.hr.lv[j.tier], cx = S.p.x, cy = CORE.pc(S);
  if (v.overtime) {
    const r = v.overtime.r;
    ctx.strokeStyle = 'rgba(190,140,255,.45)'; ctx.lineWidth = 4; ctx.setLineDash([14, 12]); ctx.lineDashOffset = -t * 30; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.29); ctx.stroke(); ctx.setLineDash([]);
    glowDisk(cx, cy, r, 'rgba(150,100,220,.07)');
  }
  if (S.raiseT > 0) { glowDisk(cx, cy, 110, `rgba(255,215,90,${0.25 + 0.1 * Math.sin(t * 8)})`); }
}
// 機台操作員的旋轉鋸盤（繞著身體轉）
function drawJob(S, t) {
  const j = S.job; if (j && j.id === 'mt') return drawMaint(S, t);
  drawSaws(S, false);
}
// 鋸盤繞身：繞到後面的先畫（在主角身後），前面的後畫，臉才不會被擋住
function drawSaws(S, back) {
  const j = S.job; if (!j || j.id !== 'op' || j.tier < 1) return;
  const v = D.JOBS.op.lv[j.tier].saw, cx = S.p.x, cy = CORE.pc(S);
  for (let i = 0; i < v.n; i++) {
    const a = S.p.sawA + i * Math.PI * 2 / v.n, x = cx + Math.cos(a) * v.r, y = cy + Math.sin(a) * v.r, R0 = 24 + j.tier * 2.5; if ((Math.sin(a) < 0) !== back) continue;
    ctx.lineCap = 'butt';   // 火花拖尾：彎月形，越靠近鋸盤越亮越寬
    for (const [w, col, al] of [[1.15, '255,120,30', 0.34], [0.62, '255,190,70', 0.5], [0.22, '255,244,200', 0.75]]) for (let q = 0; q < 14; q++) { const k = 1 - q / 14, a1 = a - q * 0.085; ctx.strokeStyle = `rgba(${col},${al * k * k})`; ctx.lineWidth = R0 * 1.5 * w * k + 0.5; ctx.beginPath(); ctx.arc(cx, cy, v.r + (1 - k) * 10, a1 - 0.088, a1); ctx.stroke(); }
    ctx.globalCompositeOperation = 'lighter'; glowDisk(x, y, R0 * 1.9, 'rgba(255,150,50,.42)'); ctx.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.translate(x, y); ctx.rotate(S.p.sawA * 5); const d = (R0 + 7) * 2; ctx.drawImage(sawSprite(), -d / 2, -d / 2, d, d); ctx.restore();
  }
}
let sawCv = null;
function sawSprite() {   // 鋸盤：先畫好一張大圖（鋼面反光、斜齒、深色描邊）再縮小貼
  if (sawCv) return sawCv; sawCv = document.createElement('canvas'); sawCv.width = sawCv.height = 192; const g = sawCv.getContext('2d'); g.translate(96, 96);
  g.beginPath(); for (let q = 0; q < 14; q++) { const a = q * Math.PI / 7; g.lineTo(Math.cos(a) * 74, Math.sin(a) * 74); g.lineTo(Math.cos(a + 0.1) * 91, Math.sin(a + 0.1) * 91); g.lineTo(Math.cos(a + 0.22) * 88, Math.sin(a + 0.22) * 88); g.lineTo(Math.cos(a + 0.26) * 72, Math.sin(a + 0.26) * 72); } g.closePath();
  const lg = g.createLinearGradient(-70, -70, 70, 70); lg.addColorStop(0, '#f6f8f8'); lg.addColorStop(0.45, '#9fabb2'); lg.addColorStop(0.55, '#e8eef0'); lg.addColorStop(1, '#6f7d86'); g.fillStyle = lg; g.fill(); g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = '#2b1a12'; g.stroke();
  g.fillStyle = 'rgba(255,255,255,.55)'; for (const a of [-2.5, 0.64]) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 66, a, a + 0.36); g.fill(); }
  g.strokeStyle = 'rgba(43,26,18,.35)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 58, 0, 6.29); g.stroke();
  g.fillStyle = '#e0a22a'; g.beginPath(); g.arc(0, 0, 30, 0, 6.29); g.fill(); g.lineWidth = 6; g.strokeStyle = '#2b1a12'; g.stroke(); g.fillStyle = '#3a2a22'; g.beginPath(); g.arc(0, 0, 11, 0, 6.29); g.fill();
  return sawCv;
}
// 維修員：夾具陷阱（地上的鐵夾）與自動砲台
function drawMaint(S, t) {
  for (const tp of S.traps) {
    const a = Math.min(1, tp.life * 2), y = tp.y + 30;
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(255,196,40,.18)'; ctx.beginPath(); ctx.ellipse(tp.x, y, tp.r, tp.r * 0.32, 0, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#263238'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(tp.x, y, tp.r * 0.55, tp.r * 0.2, 0, 0, 6.29); ctx.stroke();
    ctx.strokeStyle = '#cfd8dc'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#eceff1'; for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4, x = tp.x + Math.cos(an) * tp.r * 0.55, yy = y + Math.sin(an) * tp.r * 0.2; ctx.beginPath(); ctx.moveTo(x - 4, yy + 3); ctx.lineTo(x, yy - 10); ctx.lineTo(x + 4, yy + 3); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  for (const tu of S.turrets) drawTurret(tu, t);
}
function drawHpBar(S) {
  const p = S.p, x = p.x, y = p.y - D.PLAYER.h - (S.flat ? 42 : 24);
  if (p.slowT > 0) { ctx.strokeStyle = 'rgba(200,240,255,.9)'; ctx.fillStyle = 'rgba(160,220,255,.22)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, p.y - 56, 62, 0, 6.29); ctx.fill(); ctx.stroke(); }   // 被泡泡黏住
  if (S.job && S.job.id) {   // 職稱（頭上）
    const JB = D.JOBS[S.job.id], txt = JB.titles[S.job.tier] + ' ' + '★'.repeat(S.job.tier);
    ctx.font = '700 20px sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.85)'; ctx.strokeText(txt, x, y - 16); ctx.fillStyle = ['#ffd24a', '#ffd24a', '#fff', '#ffd24a'][S.job.tier]; ctx.fillText(txt, x, y - 16);
  }
  ctx.fillStyle = 'rgba(10,10,10,.7)'; ctx.fillRect(x - 38, y, 76, 10);
  ctx.fillStyle = p.hp / p.max < 0.3 ? '#ff4b3a' : '#7ee04a'; ctx.fillRect(x - 36, y + 2, 72 * p.hp / p.max, 6);
  for (let i = 0; i < p.shield; i++) { ctx.fillStyle = '#ff8a6a'; ctx.fillRect(x - 36 + i * 14, y - 8, 10, 5); }
}
function drawShots(S, t) {
  for (const s of S.shots) {
    if (s.k === 'candy') icon('skills', 0, s.x, s.y, 28, s.rot);
    else { ctx.fillStyle = 'rgba(210,255,230,.9)'; ctx.beginPath(); ctx.arc(s.x, s.y, 8, 0, 6.29); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x - 2, s.y - 2, 3, 0, 6.29); ctx.fill(); }
  }
  for (const b of S.bombs) {
    const k = Math.min(1, b.t / b.dur), x = b.x0 + (b.x - b.x0) * k, y = b.y0 + (b.y - b.y0) * k - Math.sin(k * Math.PI) * 160;
    icon(b.type === 'eraser' ? 'skills2' : 'skills', b.type === 'eraser' ? 3 : 2, x, y, 38, k * 8);
  }
}
// 紅綢帶：從身體甩出去的紅綢（中間微彎），尾端有金色繡球
function drawGlow(S, t) {
  const v = CORE.sv(S, 'glow'); if (!v) return;
  const cx = S.p.x, cy = CORE.pc(S);
  ctx.lineCap = 'round';
  for (let i = 0; i < v.n; i++) {
    const a = S.p.glowA + i * Math.PI * 2 / v.n, ca = Math.cos(a), sa = Math.sin(a);
    const x0 = cx + ca * 30, y0 = cy + sa * 30, x1 = cx + ca * v.len, y1 = cy + sa * v.len;
    const bend = v.len * 0.18, mx = (x0 + x1) / 2 - sa * bend, my = (y0 + y1) / 2 + ca * bend;   // 往後拖一點（轉的反方向）
    // 殘影
    ctx.strokeStyle = 'rgba(255,240,210,.18)'; ctx.lineWidth = 16;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx - ca * 10, my - sa * 10, x1, y1); ctx.stroke();
    for (const [w, c] of (D.skin === 'f' ? [[11, '#1a1a1a'], [7, '#ffc107']] : [[11, '#5a0f0c'], [7, '#e53935']])) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke(); }
    ctx.save(); ctx.translate(x1, y1); ctx.rotate(a);   // 尾端金色繡球
    ctx.fillStyle = D.skin === 'f' ? '#263238' : '#5a0f0c'; ctx.beginPath(); ctx.arc(8, 0, 14, 0, 6.29); ctx.fill(); ctx.fillStyle = D.skin === 'f' ? '#b0bec5' : '#ffd24a'; ctx.beginPath(); ctx.arc(8, 0, 11, 0, 6.29); ctx.fill(); if (D.skin === 'f') { ctx.strokeStyle = '#263238'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(8, 0, 6, 0.4, 5.6); ctx.stroke(); }
    ctx.restore();
  }
}
// 竹掃把：一支掃把從身體揮出去，後面一片灰塵
function drawBeams(S) {
  const cx = S.p.x, cy = CORE.pc(S);
  for (const b of S.beams) {
    const a = Math.min(1, (b.dur - b.t) * 6, b.t * 10);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(b.a);
    const g = ctx.createLinearGradient(0, 0, b.len, 0);
    g.addColorStop(0, `rgba(230,210,170,${0.05 * a})`); g.addColorStop(0.6, `rgba(220,200,160,${0.4 * a})`); g.addColorStop(1, `rgba(220,200,160,0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(20, -6); ctx.lineTo(b.len, -b.w * 1.2); ctx.lineTo(b.len, b.w * 1.2); ctx.lineTo(20, 6); ctx.fill();
    ctx.globalAlpha = a;
    const L = Math.min(b.len * 0.55, 300);
    ctx.strokeStyle = D.skin === 'f' ? '#263238' : '#3a2614'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(L, 0); ctx.stroke();
    ctx.strokeStyle = D.skin === 'f' ? '#90a4ae' : '#d9b36a'; ctx.lineWidth = 5; ctx.stroke();
    ctx.translate(L + 40, 0); ctx.rotate(Math.PI * 0.75); icon('skills', 4, 0, 0, 130);
    ctx.restore(); ctx.globalAlpha = 1;
  }
}
// 紙飛機：從左上俯衝到怪身上，撞到噴紙屑
function drawBolts(S, t) {
  for (const b of S.bolts) {
    const k = b.t / b.dur;
    if (k < 0.55) {
      const q = k / 0.55, sx = b.x - 320 * (1 - q) * (Math.sin(b.seed) > 0 ? 1 : -1), sy = b.y - 520 * (1 - q);
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(Math.atan2(b.y - sy, b.x - sx) + 0.6); icon('skills', 6, 0, 0, 64); ctx.restore();
    } else {
      const a = 1 - (k - 0.55) / 0.45;
      ctx.fillStyle = D.skin === 'f' ? `rgba(255,196,60,${a})` : `rgba(255,255,255,${a})`;
      for (let i = 0; i < 8; i++) { const an = i * 0.785 + b.seed, r = 20 + (1 - a) * 60; ctx.fillRect(b.x + Math.cos(an) * r - 4, b.y + Math.sin(an) * r - 3, 8, 6); }
    }
  }
}
function drawFx(S) {
  for (const f of S.fx) {
    const k = f.t / f.dur, a = 1 - k;
    if (f.k === 'flash') {
      ctx.strokeStyle = `rgba(255,255,230,${a * 0.8})`; ctx.lineWidth = 14 * a + 2; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.3 + 0.7 * k), 0, 6.29); ctx.stroke();
      glowDisk(f.x, f.y, f.r * 0.8, `rgba(255,255,220,${a * 0.5})`);
    } else if (f.k === 'boom') {   // 躲避球砸地：白色衝擊圈
      glowDisk(f.x, f.y, f.r * (0.6 + k * 0.5), `rgba(255,120,100,${a * 0.6})`);
      ctx.strokeStyle = `rgba(255,245,230,${a})`; ctx.lineWidth = 10 * a + 1; ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r * (0.4 + k * 0.8), f.r * (0.25 + k * 0.45), 0, 0, 6.29); ctx.stroke();
    } else if (f.k === 'stamp') {   // 衝壓機：橘色衝擊圈
      glowDisk(f.x, f.y, f.r * (0.5 + k * 0.5), `rgba(255,150,40,${a * 0.5})`);
      ctx.strokeStyle = `rgba(255,230,160,${a})`; ctx.lineWidth = 12 * a + 2; ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r * (0.3 + k * 0.7), f.r * (0.18 + k * 0.4), 0, 0, 6.29); ctx.stroke();
    } else if (f.k === 'hammer') {   // 油壓錘：全場大震波
      glowDisk(f.x, f.y, f.r * (0.3 + k * 0.6), `rgba(255,90,40,${a * 0.45})`);
      for (let j = 0; j < 3; j++) { const kk = Math.max(0, k - j * 0.12); ctx.strokeStyle = `rgba(255,235,190,${a * (1 - j * 0.28)})`; ctx.lineWidth = 16 * a + 2; ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r * (0.1 + kk * 0.95), f.r * (0.06 + kk * 0.5), 0, 0, 6.29); ctx.stroke(); }
    } else if (f.k === 'heal') {   // 護士兔回血：綠色擴散圈加小十字
      ctx.strokeStyle = `rgba(120,255,160,${a * 0.9})`; ctx.lineWidth = 6 * a + 1; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.3 + 0.7 * k), 0, 6.29); ctx.stroke();
      ctx.fillStyle = `rgba(150,255,180,${a})`; const cy2 = f.y - 30 * k; ctx.fillRect(f.x - 3, cy2 - 11, 6, 22); ctx.fillRect(f.x - 11, cy2 - 3, 22, 6);
    } else if (f.k === 'notice') {   // 公告張貼／請假單：紫色擴散圈加飄出的紙
      ctx.strokeStyle = `rgba(210,150,255,${a * 0.9})`; ctx.lineWidth = 8 * a + 2; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.2 + 0.8 * k), 0, 6.29); ctx.stroke();
      glowDisk(f.x, f.y, f.r * 0.7 * (0.3 + 0.7 * k), `rgba(200,150,255,${a * 0.25})`);
    } else if (f.k === 'sweepWarn') {   // 機械手臂掃臂預告：一條紅色細線
      ctx.strokeStyle = `rgba(255,70,50,${0.35 + 0.55 * k})`; ctx.lineWidth = 10; ctx.setLineDash([26, 16]); ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x + Math.cos(f.a0) * 520, f.y + Math.sin(f.a0) * 520); ctx.stroke(); ctx.setLineDash([]);
    } else if (f.k === 'dashWarn') {   // 輪圈怪衝撞預告：一條紅色箭頭往衝的方向
      ctx.fillStyle = `rgba(255,70,40,${0.25 + 0.4 * k})`; const L = 520 * (0.4 + 0.6 * k);
      if (f.ang != null) { ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.ang); ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(L, -40); ctx.lineTo(L + 40, 0); ctx.lineTo(L, 40); ctx.lineTo(0, 40); ctx.fill(); ctx.restore(); } else {
      ctx.beginPath(); ctx.moveTo(f.x, f.y - 40); ctx.lineTo(f.x + f.dir * L, f.y - 40); ctx.lineTo(f.x + f.dir * (L + 40), f.y); ctx.lineTo(f.x + f.dir * L, f.y + 40); ctx.lineTo(f.x, f.y + 40); ctx.fill(); }
    } else if (f.k === 'slamWarn') {   // Boss 重拳預告：紅圈慢慢填滿
      glowDisk(f.x, f.y, f.r * (0.2 + 0.8 * k), `rgba(255,50,30,${0.18 + 0.2 * k})`);
      ctx.strokeStyle = `rgba(255,90,60,${0.5 + 0.5 * k})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r, f.r * (S.flat ? 0.75 : 0.32), 0, 0, 6.29); ctx.stroke();
    } else if (f.k === 'pop') {
      ctx.strokeStyle = `rgba(255,220,120,${a})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.3 + k), 0, 6.29); ctx.stroke();
    }
  }
}
function drawParts(dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.t += dt;
    if (p.t >= p.dur) { parts.splice(i, 1); continue; }
    p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    const a = 1 - p.t / p.dur;
    if (p.c === 'puff') { ctx.fillStyle = `rgba(230,230,220,${a * 0.35})`; ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(0, p.s * (0.5 + p.t / p.dur)), 0, 6.29); ctx.fill(); continue; }
    ctx.globalAlpha = a; ctx.fillStyle = p.c;
    if (p.star) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.t * 6); ctx.fillRect(-p.s, -1.5, p.s * 2, 3); ctx.fillRect(-1.5, -p.s, 3, p.s * 2); ctx.restore(); }
    else ctx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
    ctx.globalAlpha = 1;
  }
}
function drawNums(dt) {
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  for (let i = nums.length - 1; i >= 0; i--) {
    const n = nums[i]; n.t += dt;
    const dur = n.say ? 1.3 : n.hurt || n.heal ? 0.9 : 0.6;
    if (n.t >= dur) { nums.splice(i, 1); continue; }
    const k = n.t / dur, y = n.y - 50 * k - (n.hurt ? 10 : 0);
    const s = n.big ? 34 : n.hurt ? 34 : 24, pop = k < 0.15 ? 1 + (0.15 - k) * 3 : 1;
    ctx.font = n.say ? '700 28px "LXGW WenKai TC", sans-serif' : `900 ${Math.round(s * pop)}px "Arial Black", "Helvetica Neue", sans-serif`;
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
    ctx.lineWidth = 6; ctx.strokeStyle = '#1a1208'; ctx.strokeText(n.n, n.x, y);
    ctx.fillStyle = n.say ? '#f0d6ff' : n.hurt ? '#ff5a4a' : n.heal ? '#8ef06a' : n.big ? '#ffcf3a' : '#fff6e8';
    ctx.fillText(n.n, n.x, y);
    ctx.globalAlpha = 1;
  }
}

// 指路：畫面外就在邊上畫箭頭＋名字；畫面裡就在目標頭上跳
function target(S) {
  if (S.boss && !S.boss.dead) return { x: S.boss.x, y: S.boss.y - 40, label: S.boss.d.name, boss: true };
  if (!S.items.every((i) => i.got)) {
    const p = S.p, left = S.items.filter((i) => !i.got);
    left.sort((a, b) => (S.flat ? Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y) : (Math.abs(a.x - p.x) + Math.abs(a.f - p.f) * 900) - (Math.abs(b.x - p.x) + Math.abs(b.f - p.f) * 900)));
    const it = left[0]; return { x: it.x, y: it.y - 60, label: D.ITEMS[it.k].name, icon: D.ITEMS[it.k].icon };
  }
  if (S.exit.open) return { x: S.exit.x, y: S.exit.y - 140, label: '撤離點', exit: true };
  return null;
}
function drawPointer(S, t) {
  const tg = target(S); if (!tg) return;
  const s = toScreen(S, tg.x, tg.y);
  const m = 56, top = 120, bot = 100;
  const inside = s.x > m && s.x < cssW - m && s.y > top && s.y < cssH - bot;
  const col = tg.exit ? '#7dffc8' : tg.boss ? '#ff7a4a' : '#ffd34d';
  const big = tg.exit ? 2.5 : tg.boss ? 2.1 : 1.8;
  if (inside) {
    if (tg.exit && S.exit.inRoom) return;
    const bob = Math.abs(Math.sin(t * 4)) * 16, y = s.y - 74 - bob;
    if (tg.exit) {   // 撤離點：往上一道光柱＋地面光圈，遠遠就看得到
      const g = ctx.createLinearGradient(0, s.y + 40, 0, s.y - 360); g.addColorStop(0, 'rgba(125,255,200,.55)'); g.addColorStop(1, 'rgba(125,255,200,0)');
      ctx.fillStyle = g; ctx.fillRect(s.x - 34, s.y - 360, 68, 400);
      ctx.strokeStyle = `rgba(125,255,200,${0.5 + 0.4 * Math.sin(t * 5)})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(s.x, s.y + 38, 70 + Math.sin(t * 5) * 6, 18, 0, 0, 6.29); ctx.stroke();
    }
    ctx.save(); ctx.translate(s.x, y); ctx.scale(big, big); glowArrow(0, 0, Math.PI / 2, col); ctx.restore();
    pill(s.x, y - 24 * big - 14, tg.label, col, tg.icon);
    return;
  }
  const cx = cssW / 2, cy = cssH / 2, dx = s.x - cx, dy = s.y - cy;
  const kx = dx ? ((dx > 0 ? cssW - m : m) - cx) / dx : Infinity, ky = dy ? ((dy > 0 ? cssH - bot : top) - cy) / dy : Infinity;
  const k = Math.min(kx, ky), ax = cx + dx * k, ay = cy + dy * k, a = Math.atan2(dy, dx);
  const pulse = (1 + Math.sin(t * 6) * 0.12) * big;
  ctx.save(); ctx.translate(ax, ay); ctx.scale(pulse, pulse); glowArrow(0, 0, a, col); ctx.restore();
  const lx = ax - Math.cos(a) * 80, ly = ay - Math.sin(a) * 62;
  const up = dy < -cssH * 0.2 ? '↑ ' : dy > cssH * 0.2 ? '↓ ' : '';   // 目標在樓上／樓下時加上上下箭頭文字
  pill(Math.min(cssW - 70, Math.max(70, lx)), Math.min(cssH - bot - 10, Math.max(top + 20, ly)), up + tg.label, col, tg.icon);
}
function glowArrow(x, y, a, col) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.shadowColor = col; ctx.shadowBlur = 22;
  ctx.fillStyle = col; ctx.strokeStyle = '#1a1208'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(-14, -17); ctx.lineTo(-5, 0); ctx.lineTo(-14, 17); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-8, -9); ctx.lineTo(-3, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
}
// 名字標籤：深色圓角底＋彩色框，字比以前大
function pill(x, y, text, col, icon) {
  ctx.font = `700 19px "LXGW WenKai TC", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + 26 + (icon != null ? 34 : 0), h = 32;
  ctx.fillStyle = 'rgba(16,10,6,.82)'; ctx.strokeStyle = col; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - w / 2, y - h / 2, w, h, 16) : ctx.rect(x - w / 2, y - h / 2, w, h); ctx.fill(); ctx.stroke();
  let tx = x; if (icon != null) { drawIcon(ctx, 'items', icon, x - w / 2 + 22, y, 28); tx = x + 14; }
  ctx.fillStyle = col; ctx.fillText(text, tx, y + 1);
}
function label(x, y, s, col) {
  ctx.lineWidth = 4; ctx.strokeStyle = '#1a1208'; ctx.strokeText(s, x, y); ctx.fillStyle = col; ctx.fillText(s, x, y);
}
function drawJoy(j) {
  ctx.strokeStyle = 'rgba(255,240,220,.35)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(j.bx, j.by, 54, 0, 6.29); ctx.stroke();
  ctx.fillStyle = 'rgba(255,240,220,.28)'; ctx.beginPath(); ctx.arc(j.x, j.y, 26, 0, 6.29); ctx.fill();
}
function drawBossBar(S, o) {
  const b = S.boss, w = Math.min(cssW - 60, 420), x = (cssW - w) / 2, y = (o.hudBottom || 120) + 26;   // 放在上方資訊下面（下面是提示）
  ctx.fillStyle = 'rgba(10,8,6,.75)'; ctx.fillRect(x - 3, y - 3, w + 6, 18);
  ctx.fillStyle = '#ff7a2a'; ctx.fillRect(x, y, w * Math.max(0, b.hp / b.max), 12);
  ctx.font = '700 15px "LXGW WenKai TC", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
  label(cssW / 2, y - 6, b.d.name, '#ffd34d');
}
