// 結尾：大合照。全員站好 → 對白（老闆變身打怪超人）→ 倒數、快門 → 相片與成績單
import { HERO, S, Fx, cover, text, shadow, spr, vignette, clamp, img, ok, preload } from './mini.js?v=4';
const $ = (id) => document.getElementById(id), BG = 'art/ch/bg-banquet.webp', TB = 'art/flat/o-bbtable.webp';
let raf = 0, timer = 0, run = 0;
export function stopEnding() { run++; cancelAnimationFrame(raf); clearInterval(timer); }

// opt：{ gender, names, stats（成績表 html）, snd, music }
export async function playEnding(opt) {
  stopEnding(); const me = run, root = $('ending'), cv = $('endCv'), box = $('endBox'), panel = $('endPanel'), c = cv.getContext('2d');
  panel.style.display = 'none'; box.style.display = 'none'; $('endTitle').style.display = 'none';
  await preload([BG, TB]); if (me !== run) return;
  const hero = HERO.outfit(), pal = opt.gender === 'f' ? 'x:op:e' : 'x:opF:e', mt = hero.startsWith('mt') ? 'x:op1:e' : 'x:mt:e', hr = hero.startsWith('hr') ? 'x:op2:e' : 'x:hr:e';
  let boss = 'x:zhang:e', T = 0, last = performance.now(), fx = new Fx(), phase = 'talk', pt = 0, flash = 0, conf = 0, count = 0, talker = '';
  const keys = [pal, mt, 'x:zhang:e', 'x:needle:e', 'bian', 'x:tu:e', hr]; for (const k of keys) { HERO.stopAct(k); HERO.pose(k, 1); }
  const ACT = { zhang: () => boss, bian: () => 'bian', tu: () => 'x:tu:e' };
  // 站位：橫式六人一排（中間三人往前）；直式前後兩排，臉都不會被擋、左右不出界
  const group = (g, W, H, floor, top, dt, tight) => {
    const wide = !tight && W > H * 1.05, h = tight ? H * 0.42 : wide ? Math.min((floor - top) / 1.5, W / 5.3) : Math.min((floor - top) / 2.35, W / 2.75), P = tight ? [[mt, -1, 1], [hr, 1, 1], [pal, -1.5, 0], ['x:tu:e', 1.5, 0], [boss, 0.5, 0], ['bian', -0.5, 0]] : wide ? [[pal, -2.5, 1], [mt, -1.5, 1], [hr, 2.5, 1], [boss, -0.52, 0], ['x:tu:e', 1.5, 0], ['bian', 0.5, 0]] : [[mt, -1, 1], [boss, 0, 1], [hr, 1, 1], [pal, -1, 0], ['x:tu:e', 1, 0], ['bian', 0, 0]], step = tight ? h * 0.8 : wide ? h * 0.84 : Math.min(h * 0.86, W * 0.315);
    for (const [k, col, b] of P) { const x = W / 2 + col * step, y = floor - (b ? h * (tight ? 0.62 : wide ? 0.1 : 0.78) : 0), hh = h * (b ? 0.95 : 1); shadow(g, x, y, hh * 0.32, 0.45); if (dt != null) HERO.update(k, dt, T, { speed: 0, face: 1 }); HERO.draw(g, k, x, y, hh); }
    return { h, step, wide };
  };
  const frame = (now) => {
    if (me !== run) return; raf = requestAnimationFrame(frame); const dt = clamp((now - last) / 1000, 0, 0.05); last = now; T += dt; pt += dt; if (flash > 0) flash -= dt; conf -= dt; fx.step(dt);
    const W = root.clientWidth, H = root.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
    const u = Math.min(H / 720, W / (W < H ? 420 : 860)); c.setTransform(d, 0, 0, d, 0, 0); cover(c, BG, W, H, 0.5, 0.35, 1 + Math.min(0.06, T * 0.004));
    const gl = c.createRadialGradient(W / 2, H * 0.55, 0, W / 2, H * 0.55, Math.max(W, H) * 0.55); gl.addColorStop(0, 'rgba(255,190,90,.28)'); gl.addColorStop(1, 'rgba(10,2,8,.45)'); c.fillStyle = gl; c.fillRect(0, 0, W, H);
    if (conf <= 0 && phase !== 'card') { conf = 0.9; fx.confetti(W, u, 26); }
    const boxH = box.style.display === 'none' ? 0 : box.offsetHeight + H * 0.04, floor = phase === 'talk' ? H - Math.max(boxH, 130 * u) - 26 * u : H * (W < H ? 0.8 : 0.9), top = H * (W < H ? 0.16 : 0.2);
    group(c, W, H, floor + (phase === 'card' ? H * 2 : 0), top, dt); fx.draw(c);
    if (phase === 'talk') { const q = clamp(T / 0.5, 0, 1), s = q < 1 ? 0.4 + 0.6 * (1 + 2.7 * Math.pow(q - 1, 3) + 1.7 * Math.pow(q - 1, 2)) : 1 + Math.sin(T * 2.4) * 0.015; c.save(); c.translate(W / 2, H * (W < H ? 0.09 : 0.11)); c.scale(s, s); text(c, '尾牙開席！', 0, 0, 74 * u, { gold: 1 }); c.restore(); }
    if (phase === 'photo') {
      const n = 3 - Math.floor(pt / 0.75); if (n !== count && n > 0) { count = n; S.count(); } const m = 22 * u, l = 54 * u; c.strokeStyle = '#fff'; c.lineWidth = 5 * u; for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const x = sx ? W - m : m, y = sy ? H - m : m; c.beginPath(); c.moveTo(x + (sx ? -l : l), y); c.lineTo(x, y); c.lineTo(x, y + (sy ? -l : l)); c.stroke(); }
      if (n > 0) { const q = (pt / 0.75) % 1; text(c, '大合照！看這邊～', W / 2, H * 0.075, 36 * u); c.save(); c.globalAlpha = 1 - q * 0.6; text(c, String(n), W / 2, H * (W < H ? 0.17 : 0.21), (96 - q * 22) * u, { gold: 1 }); c.restore(); }
      else { S.shutter(); flash = 0.5; phase = 'card'; showCard(); }
    }
    if (phase === 'card') vignette(c, W, H, 0.6);
    if (flash > 0) { c.fillStyle = `rgba(255,255,255,${Math.min(1, flash * 2.4)})`; c.fillRect(0, 0, W, H); }
  };
  // 相片：另外用固定比例拍一張，任何螢幕看到的構圖都一樣
  const photo = () => {
    const p = document.createElement('canvas'), W = (p.width = 1080), H = (p.height = 720), g = p.getContext('2d'); cover(g, BG, W, H, 0.5, 0.2); const gl = g.createRadialGradient(W / 2, H * 0.55, 60, W / 2, H * 0.55, 700); gl.addColorStop(0, 'rgba(255,200,110,.3)'); gl.addColorStop(1, 'rgba(10,2,8,.5)'); g.fillStyle = gl; g.fillRect(0, 0, W, H);
    const f = new Fx(); f.confetti(W, 1.4, 90, 420); f.step(0.4); f.p.forEach((q) => { q.life = 20; }); f.draw(g); group(g, W, H, H * 0.955, H * 0.2, null, true); spr(g, TB, 40, H + 90, 330, { foot: true }); spr(g, TB, W - 40, H + 90, 330, { foot: true });
    text(g, '六和尾牙大合照', W / 2, 62, 70, { gold: 1 }); return p.toDataURL('image/jpeg', 0.9);
  };
  const showCard = () => { $('endPhoto').src = photo(); $('endStats').innerHTML = opt.stats; panel.style.display = 'flex'; setTimeout(() => { if (me === run) S.fanfare(); }, 350); };
  const LINES = [['zhang', '各位同仁，今年大家辛苦了。老闆說幾句話就好——'], ['bian', '老闆，我可以吃尾牙了嗎？'], ['zhang', '開動！'], ['tu', '現在是晚上九點啦！快來吃飯～'], ['bian', '終於可以吃尾牙了！']];
  let i = -1, typing = false; const cheer = () => { for (const k of [pal, mt, hr, boss, 'bian', 'x:tu:e']) HERO.act(k, 'sig_bian', true); };
  const next = () => {
    if (me !== run || phase !== 'talk') return; if (typing) { clearInterval(timer); $('endText').textContent = LINES[i][1]; typing = false; return; }
    if (++i >= LINES.length) { box.style.display = 'none'; phase = 'photo'; pt = 0; cheer(); return; }
    const [who, s] = LINES[i]; $('endWho').textContent = opt.names[who]; $('endText').textContent = '';
    if (i === 2) { boss = 'x:needle:e'; flash = 0.35; S.boost(); cheer(); fx.confetti(root.clientWidth, 1, 60); } else { if (talker) HERO.stopAct(talker); talker = ACT[who](); HERO.act(talker, i === 4 ? 'sig_bian' : 'talk', true); if (i > 2) for (const k of [pal, mt, hr, boss]) HERO.act(k, 'sig_bian', true); }
    typing = true; let n = 0; clearInterval(timer); timer = setInterval(() => { n++; $('endText').textContent = s.slice(0, n); opt.snd.play('talk'); if (n >= s.length) { clearInterval(timer); typing = false; } }, 38); opt.snd.play('tap');
  };
  box.style.display = 'block'; box.onclick = next; cv.onclick = next; raf = requestAnimationFrame((n) => { last = n; frame(n); }); next();
}
