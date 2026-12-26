// 尾牙上台挑戰：每一關拿齊三樣東西後，老闆請你上台，五項全過才能開席吃尾牙
// runChallenge(關卡索引, 過關後要做的事)：失敗會讓你再挑戰一次，直到過關

// 廠歌（歌詞由使用者提供）：每句一個節拍
export const SONG = [
  '六和同仁快快奮起 喔！ 六和同仁快快奮起！',
  '放眼全世界 雄懷新台灣 勞動創造放光明',
  '齊開發無窮腦力 共展現無比活力',
  '真誠 團結 熱忱 奮鬥',
  '向前進 同仁們 向前進',
  '六和同仁快快奮起 喔！ 六和同仁快快奮起！',
  '放眼全世界 雄懷新台灣 勞動創造放光明',
  '齊開發無窮腦力 共展現無比活力',
  '真誠 團結 熱忱 奮鬥',
  '向前進 同仁們 向前進',
  '真誠 團結 熱忱 奮鬥',
  '向前進 同仁們 向前進',
];

const CSS = `
#chal{position:fixed;inset:0;z-index:50;display:none;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 30%,#7a1410 0%,#3a0a0c 70%,#1a0506 100%);color:#fff5dc;font-family:inherit;touch-action:none;user-select:none;-webkit-user-select:none}
#chal.on{display:flex}
#chal .cb{width:min(94vw,560px);max-height:96vh;text-align:center;padding:14px 16px;box-sizing:border-box}
#chal h2{margin:0 0 6px;font-size:34px;color:#ffd24a;text-shadow:0 3px 0 #7a1410,0 0 18px rgba(255,200,60,.5)}
#chal .ctag{display:inline-block;font-size:18px;background:#ffd24a;color:#7a1410;border-radius:14px;padding:2px 12px;margin-bottom:6px;font-weight:700}
#chal p{margin:4px 0;font-size:20px;line-height:1.5}
#chal .area{position:relative;height:min(58vh,420px);margin:10px 0;border:3px solid #ffd24a;border-radius:14px;background:rgba(0,0,0,.08);overflow:hidden}
#chal .hud{display:flex;justify-content:space-between;font-size:22px;font-weight:700;color:#ffd24a}
#chal button{font:inherit;font-size:28px;font-weight:700;padding:10px 26px;border:0;border-radius:12px;background:#ffd24a;color:#7a1410;box-shadow:0 5px 0 #b27a10;cursor:pointer;margin:6px}
#chal button:active{transform:translateY(3px);box-shadow:0 2px 0 #b27a10}
#chal .big{font-size:40px;padding:14px 40px}
#chal .env{position:absolute;width:52px;height:70px;cursor:pointer;filter:drop-shadow(0 4px 4px rgba(0,0,0,.55))}
#chal .ball{position:absolute;width:48px;height:48px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#f3e3d0 60%,#d9b99a);border:2px solid #b9916a;touch-action:none;cursor:grab}
#chal .bowl{position:absolute;right:10px;bottom:10px;width:120px;height:80px;border-radius:0 0 70px 70px;background:#fff7e6;border:4px solid #d4a24a;display:flex;align-items:flex-end;justify-content:center;font-size:30px;color:#b71c1c;font-weight:700}
#chal .meter{height:26px;border-radius:13px;background:#2a0708;border:2px solid #ffd24a;overflow:hidden}
#chal .meter i{display:block;height:100%;background:linear-gradient(90deg,#ff7043,#ffd24a);width:100%}
#chal .lyric{font-size:24px;color:#ffd24a;min-height:80px;display:flex;align-items:center;justify-content:center;padding:6px;line-height:1.35}
#chal .ring{position:absolute;left:50%;top:36%;width:110px;height:110px;margin:-55px 0 0 -55px;border:6px solid #ffd24a;border-radius:50%;opacity:0}
#chal .core{position:absolute;left:50%;top:36%;width:110px;height:110px;margin:-55px 0 0 -55px;border:3px dashed #fff;border-radius:50%}
#chal .pop{position:absolute;left:0;right:0;top:14%;font-size:34px;font-weight:700;color:#fff;text-shadow:0 2px 6px #000}
#chal .gauge{position:absolute;left:6%;right:6%;top:40%;height:56px;border-radius:28px;background:#2a0708;border:3px solid #ffd24a}
#chal .zone{position:absolute;top:0;bottom:0;border-radius:24px;background:linear-gradient(#ffe27a,#e0a800);color:#7a1410;font-weight:700;font-size:22px;display:flex;align-items:center;justify-content:center}
#chal .ptr{position:absolute;top:-14px;width:10px;height:84px;margin-left:-5px;border-radius:5px;background:#fff;box-shadow:0 0 10px #fff}
#chal .cb{background:rgba(22,5,8,.58);border:2px solid rgba(255,210,74,.45);border-radius:18px;backdrop-filter:blur(3px);box-shadow:0 10px 40px rgba(0,0,0,.5)}
#chal img{pointer-events:none;user-select:none;-webkit-user-drag:none}
#chal .area{box-shadow:0 0 26px rgba(0,0,0,.55),inset 0 0 40px rgba(0,0,0,.25)}
#chal .chimg{height:116px;margin:-6px 0 2px;filter:drop-shadow(0 6px 8px rgba(0,0,0,.5))}
#chal .chimg.win{animation:chwin .7s ease-in-out infinite alternate}
#chal .chimg.lose{filter:grayscale(.7) drop-shadow(0 6px 8px rgba(0,0,0,.5));transform:rotate(-8deg)}
@keyframes chwin{from{transform:translateY(0)}to{transform:translateY(-12px) rotate(3deg)}}
#chal .fxp{position:absolute;pointer-events:none;z-index:5}
#chal .ft{position:absolute;pointer-events:none;z-index:6;font-weight:700;font-size:22px;text-shadow:0 2px 4px #000,0 0 8px rgba(0,0,0,.6);white-space:nowrap}
#chal .mcv{position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block}
#chal .mload{font-size:26px;color:#ffd24a}
#chal .mcard{zoom:var(--mz,1);position:relative;z-index:2;width:min(92vw,540px);max-height:calc(94vh / var(--mz,1));overflow:auto;scrollbar-width:none;box-sizing:border-box;padding:20px 24px 22px;text-align:center;border-radius:22px;background:linear-gradient(rgba(92,18,20,.94),rgba(38,7,11,.95));border:4px solid #e8b13c;box-shadow:inset 0 0 0 3px rgba(60,8,10,.9),inset 0 0 0 4px rgba(255,226,150,.4),0 18px 60px rgba(0,0,0,.65);animation:mpop .32s cubic-bezier(.2,1.5,.5,1) both}
@keyframes mpop{from{transform:scale(.7);opacity:0}}
#chal .mcard h2{font-size:min(10vw,44px);line-height:1.15;margin:4px 0 10px;letter-spacing:.04em;background:linear-gradient(#fff6c8,#ffd24a 50%,#f39a1c);-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:none;filter:drop-shadow(0 3px 0 #4a0d0c)}
#chal .mcard ul{list-style:none;margin:0 0 10px;padding:0;text-align:left}
#chal .mcard li{display:flex;align-items:center;gap:14px;padding:7px 12px;margin:7px 0;background:rgba(20,3,6,.42);border-radius:12px;font-size:20px;line-height:1.35}
#chal .mcard li img{width:46px;height:46px;object-fit:contain;flex:none}
#chal .mcard li b{color:#ffd24a;font-size:1.1em}
#chal .mcard .ctl{font-size:18px;color:#ffe3ae;margin:10px 0 6px}
#chal .mcard button{white-space:nowrap;background:linear-gradient(#ffe98f,#ffc12e 55%,#f29b16);border:3px solid #7a2a0c;box-shadow:0 5px 0 #7a2a0c,0 10px 18px rgba(0,0,0,.4)}
#chal .mcard button:active{transform:translateY(4px);box-shadow:0 1px 0 #7a2a0c}
#chal .mcard button.sub{background:linear-gradient(#fff8e6,#ead7b0);font-size:21px;padding:10px 16px}
#chal .mrow{display:flex;gap:10px;justify-content:center;align-items:center;flex-wrap:wrap;margin-top:12px}
#chal .mres{align-self:flex-end;margin-bottom:max(3vh,14px);padding:14px 22px 16px}
#chal .mres h2{margin-bottom:2px}
#chal .stars{font-size:52px;line-height:1;letter-spacing:8px}
#chal .stars i{font-style:normal;display:inline-block;color:rgba(255,255,255,.14)}
#chal .stars i.on{color:#ffd24a;text-shadow:0 0 18px rgba(255,190,60,.9),0 3px 0 #8a4a08;animation:star .5s cubic-bezier(.2,1.7,.5,1) both}
@keyframes star{from{transform:scale(3) rotate(-60deg);opacity:0}}
#chal .mst{display:flex;gap:8px;margin-top:8px}
#chal .mst div{flex:1;background:rgba(20,3,6,.45);border-radius:12px;padding:6px 4px}
#chal .mst small{display:block;font-size:15px;color:#ffdca0}
#chal .mst b{font-size:23px;color:#fff}
@media (max-height:560px){#chal .mcard{padding:8px 18px 10px}#chal .mcard .ctag{font-size:14px;margin:0}#chal .mcard h2{font-size:28px;margin:0 0 4px}#chal .mcard p{font-size:16px}#chal .mcard .ctl{font-size:15px;margin:3px 0}#chal .mcard .big{font-size:25px;padding:7px 34px}#chal .mcard button{font-size:21px;padding:7px 20px}#chal .mrow{margin-top:5px}#chal .mst b{font-size:18px}#chal .mst small{font-size:13px}#chal .mcard li{margin:4px 0;padding:4px 10px;font-size:17px}#chal .mcard li img{width:34px;height:34px}#chal .stars{font-size:36px}}
#chal .cb{width:min(94vw,680px)}
`;
const TOUCH = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches) || navigator.maxTouchPoints > 1;   // 手機、平板：提示改說按鈕，不說空白鍵
const KEY = TOUCH ? '按下面按鈕' : '按空白鍵';
let ov = null;
function overlay() {
  if (ov) return ov;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  ov = document.createElement('div'); ov.id = 'chal'; document.body.appendChild(ov);
  return ov;
}
const el = (tag, html = '', cls = '') => { const e = document.createElement(tag); if (html) e.innerHTML = html; if (cls) e.className = cls; return e; };
const rnd = (a, b) => a + Math.random() * (b - a);
const AP = (n) => 'art/ch/' + n + '.webp?v=3';   // 挑戰用的圖片（場景背景、素材、角色）
const IMG = (n, css = '') => '<img src="' + AP(n) + '" style="' + css + '" draggable="false">';

// ---------- 特效：粒子、飄字、晃動、彩帶（用 Web Animations，跑完自動移除）----------
function part(host, css, frames, ms) {
  const d = document.createElement('div'); d.className = 'fxp'; d.style.cssText = css; host.appendChild(d);
  const a = d.animate(frames, { duration: ms, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' }); a.onfinish = () => d.remove(); return d;
}
function fxCoins(area, x, y, n = 6) {
  for (let i = 0; i < n; i++) {
    const dx = rnd(-70, 70), up = rnd(40, 95);
    part(area, `left:${x - 7}px;top:${y - 7}px;width:14px;height:14px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff6c0,#ffc107 60%,#b27a10);box-shadow:0 0 6px #ffd24a`,
      [{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${dx * 0.6}px,${-up}px) scale(1.1)`, opacity: 1, offset: 0.4 }, { transform: `translate(${dx}px,45px) scale(.6)`, opacity: 0 }], rnd(600, 950));
  }
}
function fxPaper(area, x, y, n = 8) {
  for (let i = 0; i < n; i++) {
    const dx = rnd(-60, 60), up = rnd(20, 70), rot = rnd(-240, 240);
    part(area, `left:${x - 6}px;top:${y - 4}px;width:12px;height:8px;background:#fff;border:1px solid #cfc7b8;box-shadow:0 1px 2px rgba(0,0,0,.4)`,
      [{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${dx * 0.6}px,${-up}px) rotate(${rot / 2}deg)`, opacity: 1, offset: 0.4 }, { transform: `translate(${dx}px,60px) rotate(${rot}deg)`, opacity: 0 }], rnd(700, 1100));
  }
}
function fxSplash(area, x, y, n = 10) {
  for (let i = 0; i < n; i++) {
    const a = rnd(-Math.PI, 0), r = rnd(25, 70), s = rnd(5, 11);
    part(area, `left:${x - s / 2}px;top:${y - s / 2}px;width:${s}px;height:${s}px;border-radius:50%;background:#6d4c41`,
      [{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px)`, opacity: 1, offset: 0.5 }, { transform: `translate(${Math.cos(a) * r * 1.2}px,${Math.sin(a) * r + 30}px)`, opacity: 0 }], rnd(500, 800));
  }
}
function fxStars(area, x, y, color = '#ffd24a', n = 8) {
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * 2 * i) / n + rnd(-0.2, 0.2), r = rnd(30, 70), s = rnd(8, 14);
    part(area, `left:${x - s / 2}px;top:${y - s / 2}px;width:${s}px;height:${s}px;background:${color};transform:rotate(45deg);box-shadow:0 0 8px ${color}`,
      [{ transform: 'translate(0,0) rotate(45deg) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) rotate(225deg) scale(.2)`, opacity: 0 }], rnd(450, 750));
  }
}
function fxSmoke(area, x, y, n = 7) {
  for (let i = 0; i < n; i++) {
    const s = rnd(16, 30), dx = rnd(-40, 40), up = rnd(30, 70);
    part(area, `left:${x - s / 2}px;top:${y - s / 2}px;width:${s}px;height:${s}px;border-radius:50%;background:radial-gradient(circle,rgba(210,210,210,.9),rgba(120,120,120,.5))`,
      [{ transform: 'translate(0,0) scale(.5)', opacity: 0.9 }, { transform: `translate(${dx}px,${-up}px) scale(1.8)`, opacity: 0 }], rnd(600, 900));
  }
}
function floatText(area, x, y, text, color = '#fff') {
  const d = document.createElement('div'); d.className = 'ft'; d.style.cssText = `left:${x}px;top:${y}px;color:${color};transform:translateX(-50%)`; d.textContent = text; area.appendChild(d);
  const a = d.animate([{ transform: 'translate(-50%,0)', opacity: 1 }, { transform: 'translate(-50%,-42px)', opacity: 0 }], { duration: 800, easing: 'ease-out', fill: 'forwards' }); a.onfinish = () => d.remove();
}
function shake(el) { el.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-6px,2px)' }, { transform: 'translate(6px,-2px)' }, { transform: 'translate(-4px,1px)' }, { transform: 'translate(0,0)' }], { duration: 320 }); }
function confetti(host) {
  const cols = ['#ffd24a', '#ff5a4a', '#7dffc8', '#69b7ff', '#ff8ad8', '#fff'];
  for (let i = 0; i < 46; i++) {
    const x = rnd(0, 100), w = rnd(7, 13), rot = rnd(-540, 540), dx = rnd(-60, 60);
    part(host, `left:${x}%;top:-20px;width:${w}px;height:${w * 1.6}px;background:${cols[i % cols.length]};border-radius:2px`,
      [{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${dx}px,${innerHeight + 40}px) rotate(${rot}deg)`, opacity: 1 }], rnd(1500, 2600));
  }
}

import { MINI } from './games.js?v=9';
import { createStage, preload, HERO } from './mini.js?v=4';
import { S, tone, noise, ac, muted, engineStart } from './msfx.js?v=1';
// 依目前挑戰把共用的音效名稱（gem、dead、tap…）換成該挑戰專屬的聲音
let CTX = '';
const MAP = {
  bingo: { pick: S.ball, gem: S.stamp, dead: S.buzz },
  result: { clear: S.fanfare, dead: S.sad },
};
const SND = () => ({ play(n) { const f = (MAP[CTX] || {})[n]; if (f) f(); else if (window.SND) window.SND.play(n); } });


// ---------- 挑戰清單：mini＝全螢幕版（games.js）；其他三個是沒排進關卡的備用挑戰 ----------
const GAMES = [
  { mini: MINI.env },
  { mini: MINI.rps },
  { title: '老闆說幾句話就好', bg: 'bg-meeting', ch: 'c-boss', rule: '老闆講話…很長。一直點「鼓掌」撐住精神，別睡著！撐 20 秒就過關。', goal: 20,
    run(area, hud, end) {
      let sp = 100, t = 0; const lines = ['各位同仁，老闆說幾句話就好…', '今年公司辛苦大家了…', '明年訂單會更好…', '我再補充一點…', '最後說一句…', '真的最後一句…', '感謝各位，我說完了！'];
      area.innerHTML = '<div style="position:absolute;left:0;right:0;top:8%;font-size:64px">🎤</div><div class="lyric" id="bossline" style="position:absolute;left:0;right:0;top:34%"></div><div style="position:absolute;left:6%;right:6%;bottom:14%"><div style="font-size:20px;margin-bottom:4px">精神</div><div class="meter"><i id="spbar"></i></div></div>';
      const line = area.querySelector('#bossline'), bar = area.querySelector('#spbar');
      const btn = el('button', '👏 鼓掌！', 'big'); area.parentNode.appendChild(btn);
      btn.addEventListener('pointerdown', (e) => { e.preventDefault(); sp = Math.min(100, sp + 7); SND().play('tap'); });
      const tick = setInterval(() => {
        t += 0.1; sp -= (12 + 0.6 * t) * 0.1; bar.style.width = Math.max(0, sp) + '%';
        line.textContent = lines[Math.min(lines.length - 1, Math.floor(t / (this.goal / lines.length)))];
        hud.innerHTML = `<span>老闆講話中…</span><span>${Math.max(0, Math.ceil(this.goal - t))} 秒</span>`;
        if (sp <= 0) { stop(); end(false, '你睡著了…Zzz'); } else if (t >= this.goal) { stop(); end(true, '全程精神飽滿，老闆很欣慰'); }
      }, 100);
      const stop = () => { clearInterval(tick); btn.remove(); };
      return stop;
    } },
  { title: '唱廠歌', bg: 'bg-stage', ch: 'c-rabbit', rule: (hard) => `上台唱廠歌！用鍵盤 ↑↓（或手指在畫面上下滑）控制音高，讓亮點跟著金色音條走。唱走音，你會聽到自己的聲音變難聽，台下耐受度一直掉，歸零就被請下台。要唱完整首、準的時間超過 ${hard ? 60 : 50}% 才算過關。`, goal: 50,
    run(area, hud, end, hard) {
      // ----- 旋律：把歌詞每句依空格切成幾個音，音高在五聲音階上亂走（固定種子，每次一樣）-----
      const SCALE = [0, 2, 4, 7, 9, 12].map((n) => n / 12);   // 音高 0..1（一個八度，五聲音階）
      let seed = 7; const rng = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const notes = []; const lines = []; let T = 1.6, deg = 2;
      SONG.forEach((txt) => {
        const chunks = txt.split(/\s+/).filter(Boolean); const total = chunks.reduce((a, c) => a + c.length, 0), dur = Math.min(3.6, Math.max(2.2, 1.2 + total * 0.12));
        const t0 = T; let t = T;
        chunks.forEach((c) => {
          const d = Math.max(0.55, (dur - 0.3) * c.length / total); deg = Math.max(0, Math.min(5, deg + [-2, -1, -1, 1, 1, 2][Math.floor(rng() * 6)]));
          notes.push({ t0: t, t1: t + d - 0.08, h: SCALE[deg], txt: c }); t += d;
        });
        lines.push({ t0, t1: t, txt }); T = t + 0.55;
      });
      const END = T + 0.4, TOL1 = hard ? 0.07 : 0.1, TOL2 = hard ? 0.16 : 0.2;
      area.innerHTML = '';
      const cv = document.createElement('canvas'); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none'; area.appendChild(cv);
      const W = area.clientWidth, H = area.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; const g = cv.getContext('2d'); g.scale(dpr, dpr);
      const TOP = 78, BOT = H - 78, NOWX = W * 0.28, PXS = 130; const Y = (h) => BOT - h * (BOT - TOP);
      let dot = 0.5, tol = 100, inTune = 0, singT = 0, stopped = false, raf = 0, t0 = performance.now(), mood = '😄', clap = 0; const trail = []; const keys = {};
      // ----- 聲音：你的音高就是你唱出來的聲音（會聽到走音）-----
      let ac = null, osc = null, vg = null;
      try {
        const C = window.AudioContext || window.webkitAudioContext; ac = new C(); osc = ac.createOscillator(); vg = ac.createGain(); const lfo = ac.createOscillator(), lg = ac.createGain();
        osc.type = 'triangle'; lfo.frequency.value = 5.2; lg.gain.value = 5; lfo.connect(lg); lg.connect(osc.frequency); vg.gain.value = 0; osc.connect(vg); vg.connect(ac.destination); osc.start(); lfo.start();
      } catch (e) { ac = null; }
      const muted = () => { try { return window.SND && window.SND.muted && window.SND.muted(); } catch (e) { return false; } };
      const onKey = (e) => { const k = e.key; if (['ArrowUp', 'ArrowDown', 'w', 'W', 's', 'S'].includes(k)) { e.preventDefault(); keys[k] = e.type === 'keydown'; } };
      window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKey);
      const ptr = (e) => { const r = cv.getBoundingClientRect(); dot = Math.max(0, Math.min(1, 1 - ((e.clientY - r.top) - TOP) / (BOT - TOP))); };
      cv.addEventListener('pointermove', ptr); cv.addEventListener('pointerdown', ptr);
      window.__sing = { notes, get dot() { return dot; }, set dot(v) { dot = v; }, now: () => (performance.now() - t0) / 1000 };   // 測試用
      const stop = () => { stopped = true; cancelAnimationFrame(raf); window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKey); try { osc && osc.stop(); ac && ac.close(); } catch (e) {} };
      const fin = (ok, msg) => { stop(); end(ok, msg); };
      const crowd = () => (tol > 70 ? '😄' : tol > 40 ? '😐' : tol > 15 ? '😣' : '🤮');
      let last = performance.now();
      const frame = (nowMs) => {
        if (stopped) return; const dt = Math.min(0.1, (nowMs - last) / 1000); last = nowMs; const now = (nowMs - t0) / 1000;
        if (keys.ArrowUp || keys.w || keys.W) dot = Math.min(1, dot + 1.5 * dt); if (keys.ArrowDown || keys.s || keys.S) dot = Math.max(0, dot - 1.5 * dt);
        const cur = notes.find((n) => now >= n.t0 && now <= n.t1);
        if (cur) {
          const err = Math.abs(dot - cur.h); singT += dt;
          if (err <= TOL1) { inTune += dt; tol = Math.min(100, tol + 7 * dt); clap = Math.min(1, clap + dt * 3); }
          else if (err <= TOL2) { tol -= 9 * dt; clap = Math.max(0, clap - dt * 2); }
          else { tol -= 24 * dt; clap = 0; }
        }
        // 聲音
        if (ac && vg) { const f = 262 * Math.pow(2, dot); osc.frequency.setTargetAtTime(f, ac.currentTime, 0.03); vg.gain.setTargetAtTime(cur && !muted() ? 0.09 : 0, ac.currentTime, 0.04); }
        // 畫面
        g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, W, H);
        g.strokeStyle = 'rgba(255,255,255,.1)'; g.lineWidth = 1; for (const h of SCALE) { g.beginPath(); g.moveTo(0, Y(h)); g.lineTo(W, Y(h)); g.stroke(); }
        for (const n of notes) {
          const x0 = NOWX + (n.t0 - now) * PXS, x1 = NOWX + (n.t1 - now) * PXS; if (x1 < 0 || x0 > W) continue; const act = n === cur;
          const hh = (TOL1 + 0.03) * (BOT - TOP); g.fillStyle = act ? '#ffe27a' : 'rgba(255,210,74,.55)'; g.beginPath(); g.roundRect ? g.roundRect(x0, Y(n.h) - hh, Math.max(4, x1 - x0), hh * 2, 10) : g.rect(x0, Y(n.h) - hh, Math.max(4, x1 - x0), hh * 2); g.fill();
        }
        g.strokeStyle = 'rgba(255,255,255,.7)'; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(NOWX, TOP - 8); g.lineTo(NOWX, BOT + 8); g.stroke(); g.setLineDash([]);
        trail.push({ x: now, y: dot }); while (trail.length && now - trail[0].x > 1.6) trail.shift();
        g.strokeStyle = cur && Math.abs(dot - cur.h) > TOL2 ? '#ff5a4a' : '#7dffc8'; g.lineWidth = 4; g.lineJoin = 'round'; g.beginPath(); trail.forEach((p, i) => { const x = NOWX + (p.x - now) * PXS, y = Y(p.y); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
        g.fillStyle = cur && Math.abs(dot - cur.h) > TOL2 ? '#ff5a4a' : '#fff'; g.beginPath(); g.arc(NOWX, Y(dot), 9, 0, 6.29); g.fill();
        // 歌詞（卡拉OK：唱到哪、哪裡變金色）
        const ln = lines.find((l) => now >= l.t0 - 0.3 && now <= l.t1 + 0.4) || lines.find((l) => l.t0 > now);
        if (ln) {
          g.font = '700 22px "LXGW WenKai TC",system-ui,sans-serif'; g.textAlign = 'left'; const w = g.measureText(ln.txt).width, x = Math.max(6, (W - w) / 2), y = 34;
          g.fillStyle = '#fff'; g.fillText(ln.txt, x, y); const p = Math.max(0, Math.min(1, (now - ln.t0) / (ln.t1 - ln.t0)));
          g.save(); g.beginPath(); g.rect(x, 0, w * p, 60); g.clip(); g.fillStyle = '#ffd24a'; g.fillText(ln.txt, x, y); g.restore();
        }
        // 台下觀眾
        const m = crowd(); mood = m; g.textAlign = 'center'; g.font = '28px system-ui';
        for (let i = 0; i < 7; i++) { g.fillText(m, W * (0.08 + i * 0.14), H - 40 + Math.sin(now * 5 + i * 1.3) * (m === '😄' ? 5 : 2)); }
        if (clap > 0.6 && Math.floor(now * 4) % 2 === 0) { g.font = '22px system-ui'; g.fillText('👏', W * 0.5, H - 66); }
        g.fillStyle = '#2a0708'; g.fillRect(W * 0.1, H - 18, W * 0.8, 10); g.fillStyle = tol > 40 ? '#7dffc8' : tol > 15 ? '#ffd24a' : '#ff5a4a'; g.fillRect(W * 0.1, H - 18, W * 0.8 * Math.max(0, tol) / 100, 10);
        hud.innerHTML = `<span>台下耐受度 ${Math.max(0, Math.round(tol))}%</span><span>音準 ${singT ? Math.round(inTune / singT * 100) : 0}%</span>`;
        if (tol <= 0) return fin(false, '台下受不了了，老闆說：「先請你下台…」');
        if (now >= END) { const r = singT ? inTune / singT : 0; const need = (hard ? 60 : 50) / 100; return fin(r >= need, r >= need ? `音準 ${Math.round(r * 100)}%，台下起立鼓掌！` : `音準只有 ${Math.round(r * 100)}%，台下表情複雜（要 ${Math.round(need * 100)}%）`); }
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
      return stop;
    } },
  { title: '特獎賓果大抽獎', sfx: 'bingo', bgm: 'title', bg: 'bg-lottery', ch: 'c-rabbit', rule: (hard) => `特獎要用賓果抽！主持人會一個一個念號碼，念到你卡片上有的號碼，趕快「點掉」它。在隔壁桌喊賓果之前（主持人念到第 ${hard ? 13 : 15} 個號碼），先連成一條線（橫、直、斜都可以）就拿特獎。別亂點還沒念到的號碼，會手滑被鎖住一下！`, goal: 1,
    run(area, hud, end, hard) {
      const LIMIT = hard ? 13 : 15, EVERY = hard ? 1.7 : 2.2, N = 40;
      const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
      const nums = shuffle(Array.from({ length: N }, (_, i) => i + 1)); const card = nums.slice(0, 25); card[12] = 0;   // 中央是免費格
      const LINES = []; for (let r = 0; r < 5; r++) LINES.push([0, 1, 2, 3, 4].map((c) => r * 5 + c)); for (let c = 0; c < 5; c++) LINES.push([0, 1, 2, 3, 4].map((r) => r * 5 + c)); LINES.push([0, 6, 12, 18, 24], [4, 8, 12, 16, 20]);
      // 呼叫順序：保證「一橫一直」兩條線的號碼，都會在隔壁桌喊賓果之前被念到，其餘是干擾號碼
      const A = LINES[Math.floor(Math.random() * 5)], B = LINES[5 + Math.floor(Math.random() * 5)];
      const need = [...new Set([...A, ...B])].filter((i) => i !== 12).map((i) => card[i]); const pool = nums.filter((n) => !need.includes(n));
      const total = LIMIT + 4, seq = new Array(total).fill(0); const slots = shuffle(Array.from({ length: LIMIT - 1 }, (_, i) => i)).slice(0, need.length);
      slots.forEach((sl, k) => { seq[sl] = need[k]; }); let pi = 0; for (let i = 0; i < total; i++) if (!seq[i]) seq[i] = pool[pi++ % pool.length];
      const called = new Set(), marked = new Set([12]); let idx = 0, lock = 0, stopped = false, timer = 0;
      const AH = area.clientHeight, CELL = Math.max(24, Math.min(46, Math.floor((AH - 116) / 5) - 5));   // 卡片依區域高度縮小，留空間給主持人
      area.innerHTML = '<div id="host" style="flex:none;height:98px;width:100%;text-align:center;padding-top:2px"><div style="font-size:14px;opacity:.85">🎤 主持人念號碼</div><div id="ball" style="display:inline-block;width:54px;height:54px;line-height:54px;text-align:center;background:url(art/ch/s-ball.webp?v=1) center/contain no-repeat;color:#7a1410;font-size:16px;white-space:nowrap;font-weight:700;transition:transform .15s">準備…</div><div id="hist" style="font-size:13px;opacity:.85;min-height:18px"></div></div><div id="grid" style="flex:none;display:grid;grid-template-columns:repeat(5,1fr);gap:4px;width:min(92%,300px);margin-top:2px"></div>';
      area.style.display = 'flex'; area.style.flexDirection = 'column'; area.style.alignItems = 'center';
      area.insertAdjacentHTML('afterbegin', IMG('c-rabbit', 'position:absolute;left:3%;top:2px;height:86px'));
      const grid = area.querySelector('#grid'), ball = area.querySelector('#ball'), hist = area.querySelector('#hist'); const cells = [];
      card.forEach((v, i) => {
        const b = el('button', i === 12 ? '★' : String(v), ''); b.style.cssText = `font-size:${Math.min(20, CELL - 14)}px;padding:0;height:${CELL}px;border-radius:8px;box-shadow:0 3px 0 #b27a10;background:#ffe9a8;color:#7a1410;touch-action:manipulation`;
        if (i === 12) { b.style.background = '#ff7043'; b.style.color = '#fff'; b.style.boxShadow = '0 3px 0 #b23a14'; }
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); tap(i); }); grid.appendChild(b); cells.push(b);
      });
      const lineDone = () => LINES.find((L) => L.every((i) => marked.has(i)));
      let lastV = '—'; const upd = () => { const best = Math.max(...LINES.map((L) => L.filter((i) => marked.has(i)).length)); hud.innerHTML = `<span>念到：<b style="font-size:26px">${lastV}</b>（${idx}/${LIMIT}）</span><span>連線 ${best}/5</span>`; };
      const stop = () => { stopped = true; clearInterval(timer); try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {} };
      const shake = () => { grid.style.transform = 'rotate(-1.2deg)'; setTimeout(() => { grid.style.transform = ''; }, 120); };
      const tap = (i) => {
        if (stopped || marked.has(i)) return; if (performance.now() < lock) return;
        const v = card[i];
        if (!called.has(v)) { lock = performance.now() + 900; SND().play('dead'); cells[i].style.background = '#ef9a9a'; setTimeout(() => { if (!marked.has(i)) cells[i].style.background = '#ffe9a8'; }, 900); shake(); return; }
        marked.add(i); { const cr = cells[i].getBoundingClientRect(), ar2 = area.getBoundingClientRect(); fxStars(area, cr.left - ar2.left + cr.width / 2, cr.top - ar2.top + cr.height / 2, '#ff7043', 6); } cells[i].style.background = '#e53935'; cells[i].style.color = '#ffd24a'; cells[i].style.boxShadow = '0 1px 0 #7a1410'; SND().play('gem'); upd();
        const L = lineDone(); if (L) { stop(); L.forEach((k) => { cells[k].style.background = '#ffd24a'; cells[k].style.color = '#7a1410'; const cr = cells[k].getBoundingClientRect(), ar2 = area.getBoundingClientRect(); fxStars(area, cr.left - ar2.left + cr.width / 2, cr.top - ar2.top + cr.height / 2, '#ffe27a', 6); }); SND().play('clear'); setTimeout(() => end(true, '賓果！特獎大紅包是你的！'), 900); }
      };
      const callNext = () => {
        if (stopped) return;
        if (idx >= LIMIT) { stop(); return end(false, '隔壁桌喊賓果了！特獎被搶走…'); }
        const v = seq[idx++]; called.add(v); lastV = v; ball.textContent = v + ' 號'; fxStars(area, area.clientWidth / 2, 56, '#ffd24a', 8);
        try { if (window.speechSynthesis && !(window.SND && window.SND.muted && window.SND.muted())) { const u = new SpeechSynthesisUtterance(String(v)); u.lang = 'zh-TW'; u.rate = 1.1; window.speechSynthesis.cancel(); window.speechSynthesis.speak(u); } } catch (e) {} ball.style.transform = 'scale(1.25)'; setTimeout(() => { ball.style.transform = 'scale(1)'; }, 160); SND().play('pick');
        hist.textContent = '前面念過：' + [...called].slice(-6, -1).reverse().join('、'); cells.forEach((c, i) => { if (!marked.has(i) && card[i] === v) { c.style.outline = '3px solid #ff7043'; setTimeout(() => { c.style.outline = ''; }, 700); } }); upd();
      };
      upd(); window.__bingo = { card, seq, tap, get called() { return called; } };   // 測試用
      setTimeout(() => { if (!stopped) { callNext(); timer = setInterval(callNext, EVERY * 1000); } }, 900);
      return stop;
    } },
  { mini: MINI.toast },
  { mini: MINI.doc },
  { mini: MINI.race },
];

// 每一關要過哪些挑戰：最後一關要連過兩項（特獎抽獎、逐桌敬酒）
const LEVEL_GAMES = [[6], [7], [0], [1], [5]];   // 前兩關工廠：接公文、丟煞車盤；後三關尾牙：搶紅包、唱廠歌、抽獎＋敬酒
export function runChallenge(li, done, hard = false) {
  const list = LEVEL_GAMES[Math.min(li, LEVEL_GAMES.length - 1)]; let k = 0;
  const next = () => { if (k >= list.length) return done(); runOne(list[k++], next, hard, li); };
  next();
}
const music = (n) => { try { if (window.SND && window.SND.music) window.SND.music(n); } catch (e) {} };
const tag = (li) => (li == null ? '挑戰' : `第 ${li + 1} 關挑戰`);

export function runOne(i, done, hard = false, li = null) {
  CTX = ''; const g = GAMES[i]; window.__mini = true;   // 主遊戲先停止更新與繪圖，不會跟小遊戲搶角色，也省效能
  const fin = () => { window.__mini = false; done(); };
  if (g.mini) runMini(g.mini, fin, hard, li); else runDom(g, fin, hard, li);
}

// ---------- 全螢幕版：說明卡 → 倒數 → 玩 → 成績卡（背景一直是活的場景）----------
async function runMini(game, done, hard, li) {
  const o = overlay(); o.style.background = '#1a0506'; o.innerHTML = '<div class="mload">準備中…</div>'; o.classList.add('on');
  if (!HERO.isReady()) await HERO.init();
  await preload(game.imgs); o.innerHTML = '';
  const st = createStage(o, game, hard); window.__stage = st;   // __stage：測試用
  const card = (cls, html) => { const d = el('div', html, 'mcard ' + cls); o.append(d); return d; };
  const intro = () => {
    const d = card('min', `<div class="ctag">${tag(li)}${hard ? '・困難' : ''}</div><h2>${game.title}</h2><ul>${game.rules(hard).map(([im, s]) => `<li><img src="art/mini/${im}.webp?v=1" draggable="false"><span>${s}</span></li>`).join('')}</ul><p class="ctl">🎮 ${game.ctrl()}</p>`);
    const b = el('button', '開始！', 'big'); b.onclick = () => { S.go(); d.remove(); music(game.bgm || 'play'); st.start(); }; d.append(b);
  };
  st.onEnd((r) => {
    music(null);
    const d = card(r.ok ? 'mres' : 'mres lose', `<div class="ctag">${game.title}</div><h2>${r.ok ? '挑戰成功！' : '差一點點！'}</h2>${r.ok ? `<div class="stars">${[1, 2, 3].map((n) => `<i class="${n <= r.stars ? 'on' : ''}" style="animation-delay:${n * 0.22}s">★</i>`).join('')}</div>` : ''}<p>${r.msg || ''}</p><div class="mst">${r.stats.map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>`);
    if (r.ok) for (let n = 1; n <= r.stars; n++) setTimeout(() => S.combo(n * 4), n * 220 + 120);
    const row = el('div', '', 'mrow'), btn = (s, cls, f) => { const b = el('button', s, cls); b.onclick = () => { if (b.dataset.off) return; b.dataset.off = 1; f(); }; row.append(b); };
    if (r.ok) { if (r.stars < 3) btn('再挑戰三顆星', 'sub', () => { d.remove(); music(game.bgm); st.start(); }); btn('繼續', '', () => { S.combo(5); st.destroy(); o.classList.remove('on'); o.innerHTML = ''; done(); }); }
    else btn('再挑戰一次', '', () => { S.go(); d.remove(); music(game.bgm); st.start(); });
    d.append(row);
  });
  intro();
}

// ---------- 備用挑戰（賓果、唱廠歌、老闆說話）----------
function runDom(g, done, hard, li) {
  const o = overlay();
  o.style.background = g.bg ? `linear-gradient(rgba(12,2,4,.12),rgba(12,2,4,.42)),url(${AP(g.bg)}) center/cover no-repeat` : '';
  const chImg = (cls = '') => { if (!g.ch) return document.createTextNode(''); const im = document.createElement('img'); im.src = AP(g.ch); im.className = 'chimg ' + cls; return im; };
  const intro = () => {
    o.innerHTML = ''; o.classList.add('on');
    const box = el('div', '', 'mcard');
    box.append(chImg(), el('div', tag(li), 'ctag'), el('h2', g.title), el('p', typeof g.rule === 'function' ? g.rule(hard) : g.rule));
    const go = el('button', '開始！', 'big'); go.onclick = () => { S.go(); play(); };
    box.append(go); o.append(box);
  };
  const play = () => {
    CTX = g.sfx || ''; music(g.bgm || null);
    o.innerHTML = '';
    const box = el('div', '', 'cb'), hud = el('div', '', 'hud'), area = el('div', '', 'area');
    box.append(el('h2', g.title), hud, area); o.append(box);
    g.run(area, hud, (ok, msg) => {
      setTimeout(() => {
        o.innerHTML = '';
        const b = el('div', '', 'mcard mres' + (ok ? '' : ' lose'));
        b.append(chImg(ok ? 'win' : 'lose'), el('h2', ok ? '挑戰成功！' : '差一點點！'), el('p', msg || ''));
        const btn = el('button', ok ? '繼續' : '再挑戰一次', 'big');
        btn.onclick = () => { if (ok) { o.classList.remove('on'); o.innerHTML = ''; done(); } else intro(); };
        CTX = 'result'; music(null);
        b.append(btn); o.append(b); SND().play(ok ? 'clear' : 'dead'); if (ok) confetti(o); else shake(b);
      }, 500);
    }, hard);
  };
  intro();
}
