// 小遊戲引擎：全螢幕畫布，共用倒數、分數列、連擊、粒子、鏡頭震動；角色用 hero.js 的手繪動作圖
// 一個小遊戲＝{ title, imgs, rules, setup(G), update(G,dt), draw(G), down/move/up/key }，規則見 games.js
import * as HERO from './hero.js?v=203';
import { S } from './msfx.js?v=1';
export { HERO, S };

const VER = 1, FONT = '"LXGW WenKai TC","Microsoft JhengHei",system-ui,sans-serif';
export const TOUCH = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
const IM = {};
export function img(n) {   // n：'car' → art/mini/car.webp；有斜線就是完整路徑
  if (IM[n]) return IM[n];
  const i = new Image(); i.src = (n.includes('/') ? n : 'art/mini/' + n + '.webp') + '?v=' + VER; return (IM[n] = i);
}
export const ok = (i) => i && i.complete && i.naturalWidth > 0;
export const preload = (list) => Promise.all(list.map((n) => { const i = img(n); return ok(i) ? 1 : new Promise((r) => { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); }); }));
export const rnd = (a, b) => a + Math.random() * (b - a);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, p) => a + (b - a) * p;
export const pickOf = (a) => a[Math.floor(Math.random() * a.length)];
const back = (p) => { const c = 1.9; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };   // 衝過頭再回來

// ---------- 畫圖小工具（G.c 是 2D context）----------
export function text(c, s, x, y, size, o = {}) {
  c.save(); c.font = `${o.w || 700} ${size}px ${FONT}`; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  if (o.line !== 0) { c.lineWidth = size * (o.line || 0.24); c.strokeStyle = o.stroke || '#3a1208'; c.strokeText(s, x, y); }
  if (o.gold) { const g = c.createLinearGradient(0, y - size / 2, 0, y + size / 2); g.addColorStop(0, '#fff6c8'); g.addColorStop(0.5, '#ffd24a'); g.addColorStop(1, '#f39a1c'); c.fillStyle = g; } else c.fillStyle = o.fill || '#fff';
  c.fillText(s, x, y); c.restore();
}
export const measure = (c, s, size) => { c.save(); c.font = `700 ${size}px ${FONT}`; const w = c.measureText(s).width; c.restore(); return w; };
export function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, Math.min(r, h / 2, w / 2)); }
export function plate(c, x, y, w, h, r) {   // 深紅漆＋金邊的底板
  c.save(); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(74,14,16,.93)'); g.addColorStop(1, 'rgba(34,6,10,.93)');
  c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 10; c.shadowOffsetY = 3; rr(c, x, y, w, h, r); c.fillStyle = g; c.fill(); c.shadowColor = 'transparent';
  c.lineWidth = Math.max(2, h * 0.055); c.strokeStyle = '#e8b13c'; c.stroke(); rr(c, x + h * 0.09, y + h * 0.09, w - h * 0.18, h * 0.82, r - h * 0.09); c.lineWidth = 1; c.strokeStyle = 'rgba(255,226,150,.35)'; c.stroke(); c.restore();
}
export function bubble(c, s, x, y, u, side = 0) {   // 對話泡泡，尾巴朝下
  const fs = 20 * u, w = measure(c, s, fs) + 28 * u, h = 40 * u; c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 8; c.shadowOffsetY = 3; c.fillStyle = '#fffaf0'; rr(c, x - w / 2, y - h, w, h, 14 * u); c.fill();
  c.beginPath(); c.moveTo(x - 9 * u + side * u, y - 2); c.lineTo(x + side * 1.4 * u, y + 13 * u); c.lineTo(x + 9 * u + side * u, y - 2); c.fill(); c.restore(); text(c, s, x, y - h / 2 + 1, fs, { fill: '#4a2412', line: 0.001, stroke: 'transparent' });
}
export function spr(c, n, x, y, w, o = {}) {   // 以中心畫圖；w 是寬
  const i = img(n); if (!ok(i)) return 0; const h = w * i.naturalHeight / i.naturalWidth;
  c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); c.scale((o.flip ? -1 : 1) * (o.sx ?? 1), o.sy ?? 1); if (o.a != null) c.globalAlpha *= o.a; c.drawImage(i, -w / 2, o.foot ? -h : -h / 2, w, h); c.restore(); return h;
}
export function shadow(c, x, y, rx, a = 0.35) { c.save(); c.fillStyle = `rgba(10,2,6,${a})`; c.beginPath(); c.ellipse(x, y, rx, rx * 0.26, 0, 0, 6.29); c.fill(); c.restore(); }
// 背景鋪滿畫面；回傳把圖上位置（0..1）換成螢幕座標的函式
export function cover(c, n, W, H, fx = 0.5, fy = 0.5, zoom = 1) {
  const i = img(n); if (!ok(i)) { c.fillStyle = '#2a0a0c'; c.fillRect(0, 0, W, H); return { X: (v) => v * W, Y: (v) => v * H, s: 1, h: H }; }
  const s = Math.max(W / i.naturalWidth, H / i.naturalHeight) * zoom, w = i.naturalWidth * s, h = i.naturalHeight * s, x = (W - w) * fx, y = (H - h) * fy;
  c.drawImage(i, x, y, w, h); return { X: (v) => x + v * w, Y: (v) => y + v * h, s, w, h };
}
export function vignette(c, W, H, a = 0.5) { const g = c.createRadialGradient(W / 2, H * 0.5, Math.min(W, H) * 0.45, W / 2, H * 0.5, Math.hypot(W, H) * 0.6); g.addColorStop(0, 'rgba(10,2,8,0)'); g.addColorStop(1, `rgba(10,2,8,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }

// 投影、大螢幕：卡片和對話框跟著放大（CSS 用 --mz）
const fitUi = () => document.documentElement.style.setProperty('--mz', clamp(Math.min(innerHeight / 740, innerWidth / 1000), 1, 2.2).toFixed(3)); fitUi(); addEventListener('resize', fitUi);

// ---------- 粒子 ----------
const COLS = ['#ffd24a', '#ff5a4a', '#7dffc8', '#69b7ff', '#ff8ad8', '#fff'];
export class Fx {
  constructor() { this.p = []; }
  add(o) { if (this.p.length < 420) this.p.push({ t: 0, vx: 0, vy: 0, g: 0, rot: 0, vr: 0, life: 0.8, size: 8, ...o }); }
  burst(x, y, u, o = {}) { const n = o.n || 12; for (let i = 0; i < n; i++) { const a = o.up ? rnd(-2.6, -0.5) : (6.283 * i) / n + rnd(-0.2, 0.2), v = rnd(0.45, 1) * (o.v || 260) * u; this.add({ k: o.k || 'star', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: (o.g ?? 420) * u, size: rnd(0.6, 1) * (o.size || 12) * u, col: o.col || '#ffd24a', life: rnd(0.45, 0.85) * (o.life || 1), rot: rnd(0, 6), vr: rnd(-9, 9), im: o.im }); } }
  ring(x, y, u, col = '#ffe27a', r = 90) { this.add({ k: 'ring', x, y, size: r * u, col, life: 0.45 }); }
  text(x, y, u, s, col = '#fff', size = 30) { this.add({ k: 'text', x, y, vy: -70 * u, s, col, size: size * u, life: 0.95 }); }
  smoke(x, y, u, n = 8) { for (let i = 0; i < n; i++) this.add({ k: 'smoke', x: x + rnd(-14, 14) * u, y, vx: rnd(-70, 70) * u, vy: rnd(-120, -30) * u, size: rnd(16, 34) * u, life: rnd(0.5, 0.95) }); }
  confetti(W, u, n = 50, y = -20) { for (let i = 0; i < n; i++) this.add({ k: 'conf', x: rnd(0, W), y: y - rnd(0, 260) * u, vx: rnd(-40, 40) * u, vy: rnd(120, 300) * u, g: 40 * u, size: rnd(8, 14) * u, col: pickOf(COLS), life: 4.2, rot: rnd(0, 6), vr: rnd(-8, 8), sw: rnd(0, 6) }); }
  step(dt) { for (const p of this.p) { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; if (p.k === 'conf') p.x += Math.sin(p.t * 3 + p.sw) * 40 * dt; } this.p = this.p.filter((p) => p.t < p.life); }
  draw(c) {
    for (const p of this.p) {
      const q = p.t / p.life; c.save(); c.globalAlpha = p.k === 'conf' ? Math.min(1, (1 - q) * 4) : Math.min(1, (1 - q) * 1.8); c.translate(p.x, p.y);
      if (p.k === 'ring') { c.lineWidth = p.size * 0.12 * (1 - q); c.strokeStyle = p.col; c.beginPath(); c.arc(0, 0, p.size * (0.3 + 0.7 * (1 - Math.pow(1 - q, 3))), 0, 6.29); c.stroke(); }
      else if (p.k === 'text') { const s = q < 0.18 ? back(q / 0.18) : 1; c.scale(s, s); text(c, p.s, 0, 0, p.size, { fill: p.col }); }
      else if (p.k === 'smoke') { c.globalAlpha *= 0.6; c.fillStyle = '#d9d4d8'; c.beginPath(); c.arc(0, 0, p.size * (0.5 + q), 0, 6.29); c.fill(); }
      else if (p.k === 'im') { c.rotate(p.rot); spr(c, p.im, 0, 0, p.size); }
      else if (p.k === 'conf') { c.rotate(p.rot); c.scale(1, Math.cos(p.t * 7 + p.sw)); c.fillStyle = p.col; c.fillRect(-p.size / 2, -p.size * 0.75, p.size, p.size * 1.5); }
      else if (p.k === 'drop') { c.fillStyle = p.col; c.beginPath(); c.arc(0, 0, p.size * 0.6 * (1 - q * 0.5), 0, 6.29); c.fill(); }
      else { c.rotate(p.rot); const r = p.size * (1 - q * 0.7); c.fillStyle = p.col; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * 0.785, d = i % 2 ? r * 0.38 : r; c.lineTo(Math.cos(a) * d, Math.sin(a) * d); } c.fill(); }
      c.restore();
    }
  }
}

// ---------- 一場小遊戲 ----------
// phase：intro（說明卡後面的活背景）→ count → live → over → result
export function createStage(host, game, hard) {
  const cv = document.createElement('canvas'); cv.className = 'mcv'; host.appendChild(cv); const c = cv.getContext('2d');
  const G = { c, cv, hard, W: 0, H: 0, u: 1, port: false, t: 0, live: false, phase: 'intro', pt: 0, fx: new Fx(), keys: new Set(), ptr: { x: 0, y: 0, down: false }, combo: 0, best: 0, S, HERO };
  let raf = 0, last = 0, dead = false, shakeT = 0, shakeA = 0, flashT = 0, flashC = '#fff', slow = 0, cb = null, res = null, cnt = 9, used = new Set();
  const fit = () => {
    const w = host.clientWidth || innerWidth, h = host.clientHeight || innerHeight; if (w === G.W && h === G.H) return;
    const d = Math.min(2, devicePixelRatio || 1, Math.sqrt(3.4e6 / (w * h))); cv.width = Math.round(w * d); cv.height = Math.round(h * d); G.W = w; G.H = h; G.d = d; G.port = w < h; G.u = Math.min(h / 720, w / (G.port ? 420 : 860)); G.top = 74 * G.u;
  };
  G.shake = (a = 10) => { shakeT = 0.32; shakeA = a * G.u; };
  G.flash = (col = '#fff', t = 0.18) => { flashC = col; flashT = t; };
  G.hitstop = (t = 0.07) => { slow = t; };
  G.hit = (x, y, s, col) => { G.combo++; G.best = Math.max(G.best, G.combo); G.cT = 1.6; G.fx.text(x, y, G.u, s, col || '#fff', 32); S.combo(G.combo); };
  // 角色：自動更新動作、畫影子；h 是角色高，y 是腳底
  G.ch = (k, x, y, h, o = {}) => { used.add(k); HERO.update(k, G.dt, G.t, { speed: o.speed || 0, face: o.face || 1, hurt: false }); if (o.shadow !== 0) shadow(c, x, y, h * 0.3, 0.4); if (o.clipY) { c.save(); c.beginPath(); c.rect(0, 0, G.W, o.clipY); c.clip(); } HERO.draw(c, k, x, y, h, { white: o.white }); if (o.clipY) c.restore(); };
  G.act = (k, clip, loop) => { used.add(k); HERO.act(k, clip, loop); };
  // 上方資訊列：左邊進度、右邊愛心或時間
  G.hud = (L, R) => {
    const u = G.u, h = 46 * u, y = 12 * u, pad = 14 * u, w = Math.min(G.port ? (G.W - pad * 3) / 2 : 300 * u, 300 * u), mid = y + h / 2;
    plate(c, pad, y, w, h, 14 * u); if (L.im) spr(c, L.im, pad + 25 * u, mid, 34 * u, { rot: Math.sin(G.t * 3) * 0.06 });
    const bx = pad + 48 * u, bw = w - 62 * u, bh = 18 * u; rr(c, bx, mid - bh / 2, bw, bh, bh / 2); c.fillStyle = '#1c0508'; c.fill(); const p = clamp(L.v / L.max, 0, 1);
    if (p > 0) { rr(c, bx + 2 * u, mid - bh / 2 + 2 * u, Math.max(bh - 4 * u, (bw - 4 * u) * p), bh - 4 * u, bh / 2); const g = c.createLinearGradient(bx, 0, bx + bw, 0); g.addColorStop(0, '#ff8a2a'); g.addColorStop(1, '#ffe05a'); c.fillStyle = g; c.fill(); }
    text(c, L.s || `${Math.min(L.v, L.max)} / ${L.max}`, bx + bw / 2, mid + 1, 21 * u, { line: 0.34 });
    const rx = G.W - pad - w; plate(c, rx, y, w, h, 14 * u);
    if (R.hearts) { const n = R.max, s = Math.min(32 * u, (w - 20 * u) / n); for (let i = 0; i < n; i++) heart(c, rx + w / 2 + (i - (n - 1) / 2) * s, mid, s * 0.4, i < R.v); }
    else { const p2 = clamp(R.v / R.max, 0, 1), low = R.v <= 5; text(c, '⏱', rx + 24 * u, mid, 22 * u, { line: 0.01 }); const x2 = rx + 44 * u, w2 = w - 106 * u; rr(c, x2, mid - 7 * u, w2, 14 * u, 7 * u); c.fillStyle = '#1c0508'; c.fill(); if (p2 > 0) { rr(c, x2 + 2, mid - 7 * u + 2, Math.max(10 * u, (w2 - 4) * p2), 14 * u - 4, 6 * u); c.fillStyle = low ? '#ff5a4a' : '#7ddcff'; c.fill(); } const k = low && G.live ? 1 + Math.max(0, Math.sin(G.t * 9)) * 0.18 : 1; text(c, String(Math.max(0, Math.ceil(R.v))), rx + w - 32 * u, mid + 1, 25 * u * k, { fill: low ? '#ff9a8a' : '#fff' }); }
    if (!G.port) text(c, game.title, G.W / 2, mid + 2 * u, 34 * u, { gold: 1 });
  };
  // 結束：成功或失敗，先在場上演 1.3 秒再出成績卡
  G.end = (win, msg, stars = 1, stats = []) => {
    if (res) return; res = { ok: win, msg, stars, stats }; G.live = false; G.phase = 'over'; G.pt = 0; G.win = win; if (game.over) game.over(G, win);
    if (win) { S.fanfare(); G.fx.confetti(G.W, G.u, 90); G.flash('#fff6d0', 0.3); } else { S.sad(); G.shake(16); }
  };
  const step = (dt) => {
    if (slow > 0) { slow -= dt; dt *= 0.12; }
    G.dt = dt; G.t += dt; G.pt += dt; G.fx.step(dt);
    if (G.phase === 'count') { const n = 3 - Math.floor(G.pt / 0.62); if (n !== cnt) { cnt = n; if (n > 0) S.count(); else { S.go(); G.phase = 'live'; G.live = true; G.pt = 0; } } }
    if (G.live || G.phase !== 'live') game.update(G, dt);
    if (G.phase === 'over' && G.pt > 1.5) { G.phase = 'result'; if (G.win) G.fx.confetti(G.W, G.u, 60); cb && cb(res); }
    if (G.phase === 'result' && G.win && Math.floor(G.t * 1.2) !== Math.floor((G.t - dt) * 1.2)) G.fx.confetti(G.W, G.u, 14);
  };
  const draw = () => {
    const { W, H, u } = G; c.setTransform(G.d, 0, 0, G.d, 0, 0); c.globalAlpha = 1; c.save();
    if (shakeT > 0) { const a = shakeA * shakeT / 0.32; c.translate(rnd(-a, a), rnd(-a, a)); }
    game.draw(G); G.fx.draw(c); c.restore();
    if (G.live && G.combo >= 3 && G.cT > 0) { G.cT -= G.dt; const k = 1 + Math.max(0, G.cT - 1.4) * 2.2; c.save(); c.globalAlpha = Math.min(1, G.cT * 3); c.translate(22 * u, G.top + 64 * u); c.rotate(-0.05); c.scale(k, k); text(c, `連擊 ×${G.combo}`, 0, 0, 40 * u, { gold: 1, al: 'left' }); c.restore(); }
    if (flashT > 0) { c.globalAlpha = Math.min(0.75, flashT * 4); c.fillStyle = flashC; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    if (G.phase === 'count') { const q = (G.pt / 0.62) % 1, s = q < 0.3 ? back(q / 0.3) : 1; c.fillStyle = 'rgba(12,2,6,.38)'; c.fillRect(0, 0, W, H); c.save(); c.globalAlpha = 1 - Math.max(0, q - 0.7) / 0.3; c.translate(W / 2, H * 0.44); c.scale(s, s); text(c, String(cnt), 0, 0, 170 * u, { gold: 1, line: 0.16 }); c.restore(); if (game.tip) text(c, game.tip, W / 2, H * 0.44 + 130 * u, 26 * u); }
    if (G.phase === 'live' && G.pt < 0.7) { const q = G.pt / 0.7, s = q < 0.3 ? back(q / 0.3) : 1 + (q - 0.3) * 0.5; c.save(); c.globalAlpha = 1 - Math.max(0, q - 0.5) * 2; c.translate(W / 2, H * 0.44); c.scale(s, s); text(c, '開始！', 0, 0, 110 * u, { gold: 1, line: 0.16 }); c.restore(); }
    if (G.phase === 'over') { const q = clamp(G.pt / 0.35, 0, 1), s = back(q); c.save(); c.translate(W / 2, H * 0.4); c.scale(s, s); c.rotate(G.win ? -0.04 : 0.03); text(c, G.win ? '過關！' : '可惜…', 0, 0, 124 * u, { gold: G.win, fill: '#dfe6f2', line: 0.16 }); c.restore(); }
  };
  const frame = (now) => {
    if (dead) return; raf = requestAnimationFrame(frame); fit(); const dt = clamp((now - last) / 1000, 0, 0.05); last = now;   // 切到別的分頁時不會偷跑時間
    if (shakeT > 0) shakeT -= dt; if (flashT > 0) flashT -= dt; step(dt); draw();
  };
  const at = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * G.W / r.width, y: (e.clientY - r.top) * G.H / r.height }; };
  cv.addEventListener('pointerdown', (e) => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} Object.assign(G.ptr, at(e), { down: true, px: at(e).x, py: at(e).y }); if (G.live && game.down) game.down(G, G.ptr); });
  cv.addEventListener('pointermove', (e) => { const p = at(e); G.ptr.px = G.ptr.x; G.ptr.py = G.ptr.y; Object.assign(G.ptr, p, { seen: true }); if (G.live && game.move) game.move(G, G.ptr); });
  const up = () => { G.ptr.down = false; if (G.live && game.up) game.up(G); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  const USE = ['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' ', 'enter', 'a', 's', 'd', 'w', '1', '2', '3'];
  const kd = (e) => { const k = e.key.toLowerCase(); if (!USE.includes(k) || !['count', 'live'].includes(G.phase)) return; e.preventDefault(); if (!e.repeat) { G.keys.add(k); if (G.live && game.key) game.key(G, k); } };
  const ku = (e) => G.keys.delete(e.key.toLowerCase()), bl = () => { G.keys.clear(); G.ptr.down = false; };
  addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('blur', bl);
  G.dir = () => ({ x: (G.keys.has('arrowright') || G.keys.has('d') ? 1 : 0) - (G.keys.has('arrowleft') || G.keys.has('a') ? 1 : 0), y: (G.keys.has('arrowdown') || G.keys.has('s') ? 1 : 0) - (G.keys.has('arrowup') || G.keys.has('w') ? 1 : 0) });
  fit(); G.dt = 0; game.setup(G); raf = requestAnimationFrame((n) => { last = n; frame(n); });
  return {
    G, step: (s) => { for (let i = 0; i < s * 60; i++) step(1 / 60); draw(); },   // step：測試時手動快轉
    start() { res = null; G.t = 0; G.combo = G.best = 0; G.fx = new Fx(); game.setup(G); G.phase = 'count'; G.pt = 0; cnt = 9; },
    onEnd(f) { cb = f; },
    destroy() { dead = true; cancelAnimationFrame(raf); removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('blur', bl); if (game.stop) game.stop(G); for (const k of used) HERO.stopAct(k); cv.remove(); },
  };
}
function heart(c, x, y, r, on) {
  c.save(); c.translate(x, y); c.beginPath(); c.moveTo(0, r * 0.95); c.bezierCurveTo(-r * 1.5, -r * 0.1, -r * 0.85, -r * 1.15, 0, -r * 0.42); c.bezierCurveTo(r * 0.85, -r * 1.15, r * 1.5, -r * 0.1, 0, r * 0.95);
  c.fillStyle = on ? '#ff4d4d' : 'rgba(255,255,255,.13)'; c.fill(); c.lineWidth = r * 0.18; c.strokeStyle = on ? '#5a0a0c' : 'rgba(255,255,255,.2)'; c.stroke();
  if (on) { c.fillStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.ellipse(-r * 0.4, -r * 0.35, r * 0.2, r * 0.13, -0.6, 0, 6.29); c.fill(); } c.restore();
}
