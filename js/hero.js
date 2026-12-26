// 2D 角色：手繪 Q 版動作圖（art/ch2/*.webp，由 tools/cut_art.py 切好），取代原本的 3D 模型
// 每張圖是一橫條：跑 4 格、站、歡呼、說話、受傷；腳底與頭的中心已對齊，這裡負責換格、彈跳、轉身
const VER = 1;
const NAMES = ['op', 'op1', 'op2', 'op3', 'mt', 'mt2', 'mt3', 'hr', 'hr2', 'hr3', 'tu', 'tuN', 'zhang', 'needle', 'opF'];
const IM = {}, TINT = {}, ST = {};
let META = {}, ready = false, playerArt = 'op', own = 'op';
const BIG = 1.22;   // Q 版頭大身體小，比原本 3D 稍微放大才看得清楚
const RUN = [0, 3, 2, 1];
export const LOAD_STEPS = NAMES.length + 1;
export const isReady = () => ready;
export function setPlayer(g) { own = g === 'f' ? 'opF' : 'op'; playerArt = own; }
// 代號 → 哪一張圖
const art = (k) => (k.startsWith('x:') ? k.split(':')[1] : k === 'bian' ? playerArt : k === 'workerM' ? 'op' : k === 'workerF' ? 'opF' : k === 'hrp' ? 'hr' : k === 'mtp' ? 'mt' : k);
const st = (k) => ST[k] || (ST[k] = { t: Math.random() * 3, ph: 0, speed: 0, dir: 1, face: 1, clip: null, ct: 0, loop: false, mv: 0 });

export async function init(tick = () => {}) {
  META = await (await fetch(`art/ch2/meta.json?v=${VER}`)).json(); tick();
  await Promise.all(NAMES.map((n) => new Promise((res, rej) => { const im = new Image(); im.onload = () => { IM[n] = im; tick(); res(); }; im.onerror = () => rej(new Error('角色圖讀不到：' + n)); im.src = `art/ch2/${n}.webp?v=${VER}`; })));
  ready = true;
}
// 主角換裝：職業與階級各有一套顏色（作業員、機台、維修、人資）
export function setOutfit(job, tier, k = 'bian') {
  if (k !== 'bian') return false;
  const base = job === 'hr' ? 'hr' : job === 'mt' ? 'mt' : own;
  const n = base + (job === 'op' && tier ? tier : tier > 1 ? tier : '');
  playerArt = IM[n] ? n : base; return true;
}
// 升級卡用的站姿圖
export function snapshot(k) {
  const n = art(k), im = IM[n], m = META[n]; if (!im) return '';
  const c = document.createElement('canvas'); c.width = c.height = 340; const g = c.getContext('2d'), i = m.f.indexOf('idle'), s = 326 / m.foot;
  g.drawImage(im, i * m.w, 0, m.w, m.h, 170 - m.w * s / 2, 4, m.w * s, m.h * s); return c.toDataURL('image/png');
}
// 播一段動作（loop：一直播，像勝利歡呼；不然播一次就回站／跑）
const CLIP = { sig_bian: 'cheer', sig_tu: 'cheer', sig_zhang: 'cheer' };
const DUR = { cheer: 1.5, handsup: 1.3, hop: 0.9, talk: 1.6, stumble: 3 };
export function act(k, clip, loop = false) { const a = st(k); a.clip = CLIP[clip] || clip; a.ct = 0; a.loop = loop; }
export const outfit = () => playerArt;   // 主角現在是哪一張圖（合照、小遊戲避免撞臉）
export function pose(k, face) { const a = st(k); a.dir = a.face = face; a.mv = 0; a.speed = 0; }   // 直接就定位，不播轉身
export function stopAct(k) { const a = st(k); a.clip = null; a.loop = false; }
// 每格：speed 每秒幾個身高、face 1 右 -1 左；fly＝打怪超人飛行出拳
export function update(k, dt, t, o) {
  const a = st(k); a.t += dt; a.speed = o.speed || 0; a.fly = !!o.fly; a.hurt = !!o.hurt; a.face = o.face || a.face;
  a.dir += (a.face - a.dir) * Math.min(1, dt * 16);   // 轉身：像紙片一樣翻過去，不會瞬間跳
  a.mv += ((a.speed > 0.12 ? 1 : 0) - a.mv) * Math.min(1, dt * 14);
  if (a.speed > 0.12) a.ph += dt * Math.min(13, 4.5 + a.speed * 3.4);
  if (a.clip) { a.ct += dt; if (!a.loop && (a.ct > (DUR[a.clip] || 1) || (a.speed > 0.3 && a.clip !== 'handsup'))) a.clip = null; }
}
function tinted(n, col) {
  const key = n + col; if (TINT[key]) return TINT[key];
  const im = IM[n], c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d');
  g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return (TINT[key] = c);
}
// 畫到 2D 主畫面：x、y 是腳底的世界座標，h 是角色高（世界 px）
export function draw(ctx, k, x, y, h, o = {}) {
  const n = art(k), im = IM[n], m = META[n]; if (!im) return;
  const a = st(k), F = (f) => { const i = m.f.indexOf(f); return i >= 0 ? i : Math.max(0, m.f.indexOf('idle')); }; let f = F('idle'), up = 0, rot = 0, sx = 1, sy = 1, face = a.dir;
  if (a.clip === 'cheer') {
    const p = (a.ct / 0.62 + (k.charCodeAt(0) % 7) * (a.loop ? 0.14 : 0)) % 1, air = p > 0.22, q = (p - 0.22) / 0.78;
    if (air) { f = F('cheer'); up = Math.sin(q * Math.PI) * 0.2; sy = 1 + Math.sin(q * Math.PI) * 0.03; } else { f = F('idle'); const u = Math.sin(p / 0.22 * Math.PI); sy = 1 - 0.09 * u; sx = 1 + 0.06 * u; }
  } else if (a.clip === 'handsup') { f = F('cheer'); up = 0.04 + Math.abs(Math.sin(a.ct * 9)) * 0.03; rot = Math.sin(a.ct * 34) * 0.02; }
  else if (a.clip === 'hop') { up = Math.abs(Math.sin(a.ct * 7)) * 0.1; f = F('talk'); }
  else if (a.clip === 'talk') { f = Math.floor(a.ct * 6) % 3 ? F('talk') : F('idle'); sy = 1 + Math.sin(a.ct * 12) * 0.012; }
  else if (a.clip === 'stumble') { f = F('hurt'); const u = Math.min(1, a.ct / 0.35); up = Math.sin(u * Math.PI) * 0.16; rot = -0.12 * u + Math.sin(a.ct * 5) * 0.03; }
  else if (a.fly) { f = F('hurt'); rot = Math.sin(a.t * 5) * 0.05; }
  else if (a.speed > 0.12 && m.f.includes('run0')) {
    const i = Math.floor(a.ph) % 4, q = a.ph % 1; f = m.f.includes('run3') ? F('run' + RUN[i]) : F('run0');
    up = Math.sin(((a.ph % 2) / 2) * Math.PI) * 0.055; sy = 1 + (q - 0.5) * 0.03; rot = 0.045 * a.mv;
  } else { sy = 1 + Math.sin(a.t * 3.1) * 0.013; sx = 1 - Math.sin(a.t * 3.1) * 0.007; }
  if (Math.abs(face) < 0.3) face = face < 0 ? -0.3 : 0.3;
  const s = h * BIG / m.H, w = m.w * s, hh = m.h * s;
  ctx.save(); ctx.translate(x, y - up * h); ctx.scale(face * sx, sy); if (rot) ctx.rotate(rot);
  ctx.drawImage(im, f * m.w, 0, m.w, m.h, -w / 2, -m.foot * s, w, hh);
  if (o.red || o.white) { const al = ctx.globalAlpha; ctx.globalAlpha = al * (o.red || o.white); ctx.drawImage(tinted(n, o.red ? '#ff2a1e' : '#ffffff'), f * m.w, 0, m.w, m.h, -w / 2, -m.foot * s, w, hh); ctx.globalAlpha = al; }
  ctx.restore();
}
