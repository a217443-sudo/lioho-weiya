// 五個上台挑戰（全螢幕版）：接公文、賽車、搶紅包、猜拳、逐桌敬酒。引擎在 mini.js
import { HERO, S, TOUCH, img, ok, spr, text, plate, bubble, shadow, cover, vignette, rr, rnd, clamp, lerp, pickOf, measure } from './mini.js?v=4';
import { engineStart } from './msfx.js?v=1';

const starsBy = (bad, a, b) => (bad <= a ? 3 : bad <= b ? 2 : 1);
const ease = (v, to, k, dt) => v + (to - v) * Math.min(1, k * dt);

// ==================== 第 1 關：老闆開會接公文 ====================
const DOC = {
  title: '老闆開會接公文', bgm: 'title', imgs: ['meeting', 'doc', 'gold', 'coffee', 'tray'],
  tip: '左右移動，接住公文！',
  rules: (h) => [['doc', `左右移動接公文，接滿 <b>${h ? 18 : 15}</b> 份過關`], ['gold', '金色急件一份抵兩份'], ['coffee', `咖啡不能接！失誤 <b>${h ? 5 : 6}</b> 次就失敗`]],
  ctrl: () => (TOUCH ? '手指左右拖曳' : '滑鼠左右移動，或鍵盤 ← →'),
  setup(G) {
    Object.assign(G, { need: G.hard ? 18 : 15, maxMiss: G.hard ? 5 : 6, got: 0, miss: 0, x: 0.5, tx: 0.5, vx: 0, face: 1, it: [], sp: 0.5, n: 0, lastX: 0.5, boss: 0.5, bossTo: 0.5, say: '', sayT: 0, stain: [], pop: 0, rows: 0 });
    HERO.stopAct('bian'); HERO.stopAct('zhang'); HERO.pose('zhang', 1);
  },
  geo(G) { const { W, H, u } = G, h = Math.min(H * 0.27, W * 0.42), foot = H * 0.955; return { h, foot, cy: foot - h * 0.36, tw: h * (G.port ? 0.62 : 0.74), m: Math.max(h * 0.32, W * 0.5 - 520 * u) }; },
  px(G, x) { const { m } = DOC.geo(G); return m + x * (G.W - m * 2); },
  spawn(G, bad, x, delay = 0) {
    const gold = !bad && G.n > 2 && G.n % 6 === 0; G.it.push({ x, bad, gold, p: -delay, dur: (G.hard ? 1.25 : 1.5) - Math.min(0.35, G.got * 0.02), from: null, rot: rnd(-0.4, 0.4), vr: rnd(-3, 3), done: false });
  },
  move(G, p) { DOC.aim(G, p); }, down(G, p) { DOC.aim(G, p); },
  aim(G, p) { const { m } = DOC.geo(G); G.tx = clamp((p.x - m) / (G.W - m * 2), 0, 1); },
  update(G, dt) {
    const g = DOC.geo(G); G.sayT -= dt; G.pop = Math.max(0, G.pop - dt * 5); for (const s of G.stain) s.t += dt; G.stain = G.stain.filter((s) => s.t < 1.6);
    G.boss = ease(G.boss, G.bossTo, 7, dt);
    if (G.live) {
      const d = G.dir().x; if (d) G.tx = clamp(G.x + d * 0.16, 0, 1);
      const ox = G.x; G.x = Math.abs(G.tx - G.x) < 0.002 ? G.tx : G.x + clamp((G.tx - G.x) * 13 * dt, -2.1 * dt, 2.1 * dt); G.vx = ease(G.vx, (G.x - ox) / Math.max(dt, 0.001), 14, dt); if (Math.abs(G.vx) > 0.06) G.face = Math.sign(G.vx);
      G.sp -= dt;
      if (G.sp <= 0) {
        G.n++; const bad = G.n > 2 && Math.random() < (G.hard ? 0.34 : 0.28); const x = clamp(G.lastX + rnd(0.16, 0.5) * (Math.random() < 0.5 ? -1 : 1), 0, 1), x2 = Math.abs(x - G.lastX) < 0.12 ? (x > 0.5 ? x - 0.35 : x + 0.35) : x;
        DOC.spawn(G, bad, x2); if (!bad) G.lastX = x2;
        if (!bad && G.got > 5 && Math.random() < 0.34) { const sep = (g.tw * 0.5 + 16 * G.u) / (G.W - g.m * 2) + 0.13, x3 = x2 + (x2 > 0.5 ? -1 : 1) * rnd(sep, sep + 0.16); if (x3 >= 0 && x3 <= 1) DOC.spawn(G, true, x3, 0.12); }   // 後段：公文旁邊夾一杯咖啡
        G.bossTo = 0.5 + (x2 - 0.5) * 0.55; G.sp = Math.max(0.42, (G.hard ? 0.78 : 0.9) - G.got * 0.022); S.throw(); HERO.act('zhang', 'handsup');
        if (G.sayT < -1.2) { G.say = pickOf(['這份急件！', '馬上要簽！', '這份也要！', '還有一份！', '快接快接！', '說幾句話就好…']); G.sayT = 1.3; }
      }
      for (const i of G.it) {
        const o = i.p; i.p += dt / i.dur; i.rot += i.vr * dt * (i.p < 1 ? 1 : 0.2);
        if (!i.done && i.p >= 0.95 && o < 1.1 && Math.abs(DOC.px(G, i.x) - DOC.px(G, G.x)) < (i.bad ? g.tw * 0.44 : g.tw * 0.5 + 16 * G.u)) {
          i.done = true; const x = DOC.px(G, i.x), y = g.cy - 20 * G.u; G.pop = 1;
          if (i.bad) { G.miss++; G.combo = 0; G.stain.push({ x: x / G.W, y: 0.42 + rnd(-0.1, 0.1), t: 0, r: rnd(0, 6) }); S.splash(); G.shake(14); G.hitstop(); G.fx.burst(x, y, G.u, { k: 'drop', col: '#5b3216', n: 20, up: true, v: 420, size: 16 }); G.fx.text(x, y - 20 * G.u, G.u, '咖啡灑了！', '#ffb09a'); HERO.act('bian', 'stumble'); setTimeout(() => HERO.stopAct('bian'), 380); G.say = '咖啡灑到公文了！'; G.sayT = 1.4; }
          else { const v = i.gold ? 2 : 1; G.got += v; G.hit(x, y - 30 * G.u, i.gold ? '急件 +2' : '+1', i.gold ? '#ffe27a' : '#fff'); G.fx.burst(x, y, G.u, { n: i.gold ? 18 : 9, col: i.gold ? '#ffd24a' : '#fff', up: true }); if (i.gold) { S.coinBig(); G.fx.ring(x, y, G.u); } else S.paper(); }
        }
        if (!i.done && i.p > 1.24) { i.done = true; if (!i.bad) { G.miss++; G.combo = 0; S.thud(); G.shake(5); G.fx.text(DOC.px(G, i.x), g.foot - 40 * G.u, G.u, '漏接！', '#ffb09a', 26); G.fx.smoke(DOC.px(G, i.x), g.foot, G.u, 5); } }
      }
      G.it = G.it.filter((i) => !i.done);
      const st = [['接到公文', `${Math.min(G.got, G.need)} 份`], ['失誤', `${G.miss} 次`], ['最高連擊', `×${G.best}`]];
      if (G.got >= G.need) G.end(true, G.miss ? '公文全部收齊，老闆準時散會！' : '一份都沒漏，老闆說今年考績優！', starsBy(G.miss, 0, 2), st);
      else if (G.miss >= G.maxMiss) G.end(false, '公文漏太多、咖啡又灑了，老闆在冒煙…', 0, st);
    }
  },
  over(G, win) { G.it = []; HERO.act('bian', win ? 'sig_bian' : 'stumble', true); HERO.act('zhang', win ? 'sig_zhang' : 'talk', true); G.say = win ? '收工！去吃尾牙！' : '再來一次！'; G.sayT = 4; },
  draw(G) {
    const { c, W, H, u, t } = G, g = DOC.geo(G), B = cover(c, 'meeting', W, H, 0.5, 0.45);
    // 投影幕的字、桌子最遠端的老闆（被桌子遮住下半身）
    c.save(); c.globalAlpha = 0.55; text(c, '年度檢討會議', B.X(0.507), B.Y(0.2), B.s * 40, { fill: '#5a2a12', line: 0.001, stroke: 'transparent' }); c.restore();
    const bx = B.X(0.5 + (G.boss - 0.5) * 0.2), bh = B.h * 0.2; G.ch('zhang', bx, B.Y(0.455), bh, { shadow: 0, clipY: B.Y(0.395), face: 1 });
    if (G.sayT > 0) bubble(c, G.say, clamp(bx, 130 * u, W - 130 * u), Math.max(G.top + 46 * u, B.Y(0.455) - bh * 1.3), u);
    vignette(c, W, H, 0.42);
    // 落點提示（地上的圈）→ 讓玩家看得出要往哪跑
    for (const i of G.it) if (i.p > 0.12) { const x = DOC.px(G, i.x), a = clamp(i.p, 0, 1); c.save(); c.globalAlpha = 0.25 + 0.5 * a; c.lineWidth = 3 * u; c.strokeStyle = i.bad ? '#ff7a5a' : i.gold ? '#ffe27a' : '#dff6ff'; c.beginPath(); c.ellipse(x, g.foot - 2 * u, 46 * u * (1.5 - a * 0.6), 13 * u * (1.5 - a * 0.6), 0, 0, 6.29); c.stroke(); c.restore(); }
    const x = DOC.px(G, G.x), run = Math.min(3, Math.abs(G.vx) * 2.4); G.ch('bian', x, g.foot, g.h, { speed: G.live ? run : 0, face: G.face });
    if (G.phase !== 'over' && G.phase !== 'result' || G.win) {   // 公文籃：裡面會越疊越高
      const up = G.win ? -g.h * 0.95 : 0, bob = Math.sin(t * 16) * Math.min(1, run) * 3 * u, ty = g.cy + up + bob, k = 1 + G.pop * 0.1, n = Math.min(6, Math.ceil(G.got / 2.5));
      for (let i = 0; i < n; i++) spr(c, i % 6 === 5 ? 'gold' : 'doc', x + ((i * 37) % 11 - 5) * 2.2 * u, ty + (12 - i * 6) * u, g.tw * 0.4, { rot: ((i * 53) % 9 - 4) * 0.09 });
      spr(c, 'tray', x, ty + 10 * u, g.tw, { sx: k, sy: 2 - k });
    }
    for (const i of G.it) {
      if (i.p < 0) continue; const p = Math.min(1.25, i.p), sx = bx, sy = B.Y(0.36), ex = DOC.px(G, i.x), ey = g.cy, q = Math.pow(p, 1.25), X = lerp(sx, ex, Math.min(1, p)), Y = lerp(sy, ey, q) - Math.sin(Math.min(1, p) * 3.14) * H * 0.1, w = (22 + 62 * Math.min(1, p)) * u;
      if (i.gold) { c.save(); c.globalAlpha = 0.4 + 0.2 * Math.sin(t * 14); const gr = c.createRadialGradient(X, Y, 0, X, Y, w); gr.addColorStop(0, '#ffe88a'); gr.addColorStop(1, 'rgba(255,220,90,0)'); c.fillStyle = gr; c.fillRect(X - w, Y - w, w * 2, w * 2); c.restore(); }
      spr(c, i.bad ? 'coffee' : i.gold ? 'gold' : 'doc', X, Y, w * (i.bad ? 0.95 : 1), { rot: i.bad ? Math.sin(t * 9) * 0.25 : i.rot });
    }
    for (const s of G.stain) { c.save(); c.globalAlpha = 0.72 * (1 - Math.max(0, s.t - 0.7) / 0.9); c.translate(s.x * W, s.y * H + s.t * 26 * u); c.rotate(s.r); c.fillStyle = '#4a2610'; for (let i = 0; i < 9; i++) { const a = i * 0.7, r = (i ? 62 : 0) * u; c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r, (i ? 20 + (i * 17) % 22 : 66) * u, 0, 6.29); c.fill(); } c.restore(); }
    G.hud({ im: 'doc', v: G.got, max: G.need }, { hearts: 1, v: G.maxMiss - G.miss, max: G.maxMiss });
  },
};

// ==================== 第 2 關：賽車去尾牙（偽 3D 公路） ====================
const D0 = 13, ZMAX = 170, CARZ = 4.2;
const RACE = {
  title: '賽車去尾牙', bgm: 'play', imgs: ['sky', 'car', 'carl', 'truck', 'scooter', 'cone', 'barrel', 'barri', 'coin', 'lamp', 'pine', 'bush', 'sign', 'rest'],
  tip: '換車道閃開障礙！',
  rules: (h) => [['car', `<b>${h ? 24 : 20}</b> 秒衝到海豐餐廳，撞 <b>5</b> 次就失敗`], ['cone', '換車道閃開路障和前車'], ['coin', '吃滿 <b>10</b> 枚金幣，衝刺無敵！']],
  ctrl: () => (TOUCH ? '點畫面左邊、右邊換車道' : '鍵盤 ← →，或點畫面左右兩邊'),
  setup(G) {
    Object.assign(G, { dur: G.hard ? 24 : 20, dist: 0, lane: 0, lx: 0, vlx: 0, hits: 0, inv: 0, stun: 0, boost: 0, coins: 0, tot: 0, pos: 0, cv: 0, cvTo: 0.3, cvT: 0, sky: 0.5, ob: [], side: [], sp: 1.2, safe: 0, chg: 9, near: 0, eng: null, press: [0, 0] });
    for (let z = 10; z < ZMAX; z += 11) RACE.scenery(G, z);
  },
  scenery(G, z) { const i = (G.sideN = (G.sideN || 0) + 1); if (i % 2) for (const s of [-1, 1]) G.side.push({ k: 'lamp', z, x: s * 1.38, w: 0.46, flip: s > 0 }); else G.side.push({ k: i % 8 === 4 ? 'sign' : i % 4 === 0 ? 'pine' : 'bush', z, x: i % 8 === 4 ? 1.62 : -rnd(1.75, 2.5), w: i % 8 === 4 ? 0.85 : i % 4 === 0 ? 1.7 : 0.9, flip: i % 3 === 0 }); if (i % 3 === 0) G.side.push({ k: 'pine', z: z + 5, x: -rnd(2.7, 3.8), w: 2.1, flip: i % 2 }); },
  go(G, d) { const n = clamp(G.lane + d, -1, 1); G.press[d > 0 ? 1 : 0] = 0.18; if (n !== G.lane) { G.lane = n; G.chg = 0; S.whoosh(); } },
  key(G, k) { if (k === 'arrowleft' || k === 'a') RACE.go(G, -1); if (k === 'arrowright' || k === 'd') RACE.go(G, 1); },
  down(G, p) { RACE.go(G, p.x < G.W / 2 ? -1 : 1); },
  row(G, first) {   // 一排障礙：一定留一條活路；金幣放在活路上，等於告訴玩家往哪開
    const two = Math.random() < (G.hard ? 0.5 : 0.3), lanes = [-1, 0, 1].sort(() => Math.random() - 0.5); let blocked = lanes.slice(0, two ? 2 : 1);
    if (first || Math.random() < 0.55) { if (!blocked.includes(G.lane)) blocked[0] = G.lane; }   // 常常擋在玩家前面，逼人換道
    const free = [-1, 0, 1].filter((l) => !blocked.includes(l)); G.safe = free.reduce((a, b) => (Math.abs(b - G.lane) < Math.abs(a - G.lane) ? b : a));
    for (const l of blocked) { const k = pickOf(['cone', 'barrel', 'barri', 'truck', 'scooter']); G.ob.push({ k, l, z: ZMAX, w: { cone: 0.34, barrel: 0.36, barri: 0.52, truck: 0.56, scooter: 0.28 }[k], mv: k === 'truck' || k === 'scooter' ? 0.8 : 1 }); }
    if (Math.random() < 0.8) for (let i = 0; i < 3; i++) G.ob.push({ k: 'coin', l: G.safe, z: ZMAX + 6 + i * 7, w: 0.24, mv: 1 });
  },
  update(G, dt) {
    const run = G.live || (G.phase === 'over' || G.phase === 'result' ? 0 : 0.35); G.inv = Math.max(0, G.inv - dt); G.stun = Math.max(0, G.stun - dt); G.boost = Math.max(0, G.boost - dt); G.chg += dt; G.press[0] -= dt; G.press[1] -= dt;
    const k = (run === true ? 1 : run) * (G.stun > 0 ? 0.45 : G.boost > 0 ? 1.45 : 1), v = (72 + G.dist * 0.34) * k * (G.hard ? 1.12 : 1); G.v = v; G.pos += v * dt;
    if (G.live && !G.eng) G.eng = engineStart(); if (G.eng) G.eng.set(k + G.dist / 160);
    G.cvT -= dt; if (G.cvT <= 0) { G.cvTo = rnd(-1, 1); G.cvT = rnd(1.8, 3); } if (G.dist > 86) G.cvTo = 0; G.cv = ease(G.cv, G.cvTo, 1.1, dt); G.sky = clamp(G.sky + G.cv * dt * 0.05 * k, 0.15, 0.85);
    const ox = G.lx; G.lx = ease(G.lx, G.lane, 11, dt); G.vlx = ease(G.vlx, dt ? (G.lx - ox) / dt : 0, 12, dt);
    for (const s of G.side) s.z -= v * dt; const far = Math.max(0, ...G.side.map((s) => s.z)); if (far < ZMAX - 8 && G.dist < 90) RACE.scenery(G, ZMAX); G.side = G.side.filter((s) => s.z > -8);
    if (G.live) {
      G.dist += (100 / G.dur) * dt * (G.stun > 0 ? 0.45 : G.boost > 0 ? 1.3 : 1); G.sp -= dt * k;
      if (G.sp <= 0 && G.dist < 86) { RACE.row(G, G.dist < 6); G.sp = Math.max(0.62, (G.hard ? 0.8 : 1.02) - G.dist * 0.003); }
      for (const o of G.ob) {
        const z0 = o.z; o.z -= v * o.mv * dt; const dx = Math.abs(o.l - G.lx);
        if (!o.done && z0 > CARZ && o.z <= CARZ + 1.5) {
          const p = RACE.pj(G, CARZ), x = p.x + o.l * 0.62 * p.w, y = p.y;
          if (o.k === 'coin') { if (dx < 0.55) { o.done = o.gone = true; G.coins++; G.tot++; S.coin(); G.fx.burst(x, y - 40 * G.u, G.u, { n: 7, size: 9 }); if (G.coins >= 10) { G.coins = 0; G.boost = 2.6; G.inv = Math.max(G.inv, 2.8); S.boost(); G.flash('#ffe9a0', 0.16); G.fx.text(G.W / 2, G.H * 0.36, G.u, '衝刺無敵！', '#ffe27a', 52); } } }
          else if (dx < 0.6) {
            o.done = o.gone = true; const im = o.k;
            if (G.boost > 0 || G.inv > 0) { G.fx.add({ k: 'im', im, x, y: y - 30 * G.u, vx: rnd(-500, 500) * G.u, vy: -620 * G.u, g: 900 * G.u, vr: 12, size: o.w * p.w, life: 1 }); if (G.boost > 0) { S.crash(); G.shake(6); } }
            else { G.hits++; G.combo = 0; G.inv = 1.4; G.stun = 0.75; S.crash(); G.shake(20); G.hitstop(0.09); G.flash('#ff8a6a', 0.12); G.fx.smoke(x, y - 30 * G.u, G.u, 10); G.fx.burst(x, y - 30 * G.u, G.u, { n: 14, col: '#ffb347' }); G.fx.add({ k: 'im', im, x, y: y - 30 * G.u, vx: rnd(-420, 420) * G.u, vy: -560 * G.u, g: 900 * G.u, vr: 10, size: o.w * p.w, life: 1 }); G.fx.text(x, y - 130 * G.u, G.u, '撞到了！', '#ffb09a', 38); }
          } else { o.done = true; if (G.chg < 0.42 && dx < 1.35) { G.near++; G.hit(p.x + G.lx * 0.62 * p.w, y - 130 * G.u, '驚險閃過！', '#9ff0ff'); } }
        }
      }
      G.ob = G.ob.filter((o) => o.z > -8 && !o.gone);
      const st = [['撞到', `${G.hits} 次`], ['金幣', `${G.tot} 枚`], ['驚險閃過', `${G.near} 次`]];
      if (G.hits >= 5) G.end(false, '車子撞壞了，趕不上尾牙…', 0, st); else if (G.dist >= 100) { G.dist = 100; G.end(true, G.hits ? '準時抵達海豐餐廳！' : '零擦撞抵達，車神就是你！', starsBy(G.hits, 0, 2), st); }
    }
  },
  over(G, win) { RACE.stop(G); G.ob = []; G.side = G.side.filter((s) => s.z > 30); HERO.act('bian', win ? 'sig_bian' : 'stumble', true); HERO.act('x:tu:c', win ? 'sig_tu' : 'talk', true); }, stop(G) { if (G.eng) { G.eng.stop(); G.eng = null; } },
  // 投影：z（前方距離）→ 畫面位置；w＝路的一半寬
  pj(G, z) { const { W, H } = G, hor = H * (G.port ? 0.4 : 0.42), s = D0 / (z + D0), yb = H * 1.1, y = hor + (yb - hor) * s, hw = Math.min(W * (G.port ? 0.62 : 0.4), H * 0.62); return { s, y, w: hw * s, x: W / 2 + G.cv * hw * 1.7 * Math.pow(clamp(z, 0, ZMAX * 1.5) / ZMAX, 2) - G.lx * hw * 0.16 * s, hor }; },
  draw(G) {
    const { c, W, H, u, t } = G, hor = H * (G.port ? 0.4 : 0.42), HORV = 0.63;   // 天空圖的海平線位置
    { const i = img('sky'); if (ok(i)) { const s = Math.max(W * 1.25 / i.naturalWidth, hor / HORV / i.naturalHeight, (H - hor) / (1 - HORV) / i.naturalHeight * 0.55), w = i.naturalWidth * s, h = i.naturalHeight * s; c.fillStyle = '#0d2a3c'; c.fillRect(0, 0, W, H); c.drawImage(i, -(w - W) * G.sky, hor - h * HORV, w, h); } }
    // 地面與路：由遠到近一條一條畫，近處寬、遠處窄
    const st = Math.round(2 * G.d) / G.d, yb = H * 1.1, FAR = '#12303a';
    for (let y = Math.ceil(hor * G.d) / G.d; y < H; y += st) {
      const s = Math.max(0.004, (y + st - hor) / (yb - hor)), z = D0 / s - D0; if (z > ZMAX * 1.5) continue; const p = RACE.pj(G, z), a = Math.floor((z + G.pos) / 9) % 2, fog = clamp(z / ZMAX, 0, 1), hw = p.w;
      c.fillStyle = a ? '#1d4a3a' : '#1a4234'; c.fillRect(0, y, p.x - hw * 1.12, st); c.fillRect(p.x + hw * 1.12, y, hw * 0.78, st);   // 左邊草地；右邊一小條草地，再過去是海
      c.fillStyle = a ? '#e8e2d6' : '#c8382e'; c.fillRect(p.x - hw * 1.13, y, hw * 2.26, st);   // 紅白路緣
      c.fillStyle = a ? '#3b3f52' : '#373b4d'; c.fillRect(p.x - hw * 1.03, y, hw * 2.06, st);
      c.fillStyle = '#ffd76a'; c.fillRect(p.x - hw * 0.97, y, hw * 0.022, st); c.fillRect(p.x + hw * 0.948, y, hw * 0.022, st);
      if (Math.floor((z + G.pos) / 5) % 2) { c.fillStyle = 'rgba(255,255,255,.85)'; for (const l of [-0.31, 0.31]) c.fillRect(p.x + hw * (l - 0.013), y, hw * 0.026, st); }
      if (fog > 0.25) { c.globalAlpha = (fog - 0.25) * 0.8; c.fillStyle = FAR; c.fillRect(p.x - hw * 1.9, y, hw * 3.8, st); c.globalAlpha = 1; }
    }
    // 車燈照亮前方
    { const p = RACE.pj(G, CARZ), f = RACE.pj(G, 42), cx = p.x + G.lx * 0.62 * p.w, fx = f.x + G.lx * 0.62 * f.w, gr = c.createLinearGradient(0, p.y, 0, f.y); gr.addColorStop(0, 'rgba(255,240,180,.34)'); gr.addColorStop(1, 'rgba(255,240,180,0)'); c.fillStyle = gr; c.beginPath(); c.moveTo(cx - p.w * 0.2, p.y - 20 * u); c.lineTo(fx - f.w * 0.8, f.y); c.lineTo(fx + f.w * 0.8, f.y); c.lineTo(cx + p.w * 0.2, p.y - 20 * u); c.fill(); }
    // 終點餐廳
    const goal = clamp((G.dist - 78) / 22, 0, 1); if (goal > 0) { const e = Math.pow(goal, 2.4), w = lerp(50 * u, Math.min(W * 1.02, H * 1.05), e), by = lerp(hor + 3 * u, hor + (H - hor) * 0.3, e), h = spr(c, 'rest', W / 2 + G.cv * 40 * u, by, w, { foot: true }); if (h) text(c, '海豐餐廳', W / 2 + G.cv * 40 * u, by - h * 0.468, w * 0.075, { gold: 1 }); }
    // 路邊景物與障礙：遠的先畫
    const L = [...G.side.map((s) => ({ ...s, sd: 1 })), ...G.ob].sort((a, b) => b.z - a.z);
    for (const o of L) {
      if (o.z < -4 || o.z > ZMAX * 1.35) continue; const p = RACE.pj(G, o.z), x = p.x + (o.sd ? o.x : o.l * 0.62) * p.w, w = o.w * p.w, a = clamp((ZMAX * 1.15 - o.z) / 40, 0, 1); if (x < -w * 1.5 || x > W + w * 1.5) continue;
      c.save(); c.globalAlpha = a * (o.z < CARZ ? clamp((o.z + 3) / 7, 0, 1) : 1);
      if (o.k === 'lamp') { const gy = p.y - w * 0.95, r = w * 0.9, gx = x + (o.flip ? -1 : 1) * w * 0.18; const gr = c.createRadialGradient(gx, gy, 0, gx, gy, r); gr.addColorStop(0, 'rgba(255,150,60,.5)'); gr.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = gr; c.fillRect(gx - r, gy - r, r * 2, r * 2); }
      if (!o.sd) shadow(c, x, p.y, w * 0.55, 0.45);
      if (o.k === 'coin') spr(c, 'coin', x, p.y - w * 0.75, w, { sx: Math.max(0.16, Math.abs(Math.cos(t * 5 + o.z * 0.1))) });
      else { const h = spr(c, o.k, x, p.y, w, { foot: true, flip: o.flip }); if (o.k === 'sign' && w > 34) text(c, '海豐 ➜', x, p.y - h * 0.72, w * 0.19, { fill: '#fff2c8' }); }
      c.restore();
    }
    // 我的車
    { const p = RACE.pj(G, CARZ), x = p.x + G.lx * 0.62 * p.w, w = p.w * 0.54, tilt = clamp(G.vlx, -6, 6), bob = Math.sin(t * 34) * (G.live ? 1.4 : 0.6) * u, turning = Math.abs(tilt) > 1.1; shadow(c, x, p.y - 2 * u, w * 0.56, 0.55);
      if (G.boost > 0) for (const s of [-1, 1]) { const fl = (0.5 + Math.random() * 0.5) * w * 0.5, gr = c.createLinearGradient(0, p.y - w * 0.14, 0, p.y - w * 0.14 + fl); gr.addColorStop(0, '#fff6c0'); gr.addColorStop(0.4, '#ffa42a'); gr.addColorStop(1, 'rgba(255,60,20,0)'); c.fillStyle = gr; c.beginPath(); c.ellipse(x + s * w * 0.26, p.y - w * 0.12 + fl / 2, w * 0.09, fl / 2, 0, 0, 6.29); c.fill(); }
      const blink = G.inv > 0 && G.boost <= 0 && Math.floor(t * 14) % 2; c.save(); if (blink) c.globalAlpha = 0.45; if (G.boost > 0) { c.shadowColor = '#ffd24a'; c.shadowBlur = 26 * u; } spr(c, turning ? 'carl' : 'car', x, p.y + bob, w * (turning ? 1.1 : 1), { foot: true, flip: turning && tilt > 0, rot: tilt * 0.012 }); c.restore();
      if (G.live && Math.random() < 0.4) G.fx.add({ k: 'smoke', x: x + rnd(-w, w) * 0.4, y: p.y, vx: rnd(-30, 30), vy: rnd(-20, 10), size: rnd(4, 9) * u, life: 0.35 }); }
    if (G.phase === 'over' || G.phase === 'result') { const h = Math.min(H * 0.26, W * 0.27), o = G.port ? W * 0.22 : Math.max(W * 0.24, 330 * u); G.ch('bian', W / 2 - o, H * (G.port ? 0.62 : 0.93), h, { face: 1 }); G.ch('x:tu:c', W / 2 + o, H * (G.port ? 0.62 : 0.93), h, { face: -1 }); }   // 抵達：下車歡呼
    // 速度線
    if (G.live && G.stun <= 0) { c.save(); c.strokeStyle = G.boost > 0 ? 'rgba(255,230,140,.5)' : 'rgba(255,255,255,.16)'; c.lineWidth = 2.4 * u; for (let i = 0; i < (G.boost > 0 ? 26 : 10); i++) { const a = rnd(0, 6.283), r = Math.max(W, H) * rnd(0.42, 0.55), l = rnd(40, 120) * u; c.beginPath(); c.moveTo(W / 2 + Math.cos(a) * r, hor + Math.sin(a) * r); c.lineTo(W / 2 + Math.cos(a) * (r + l), hor + Math.sin(a) * (r + l)); c.stroke(); } c.restore(); }
    vignette(c, W, H, 0.4);
    // 左右按鈕提示、金幣計數
    if (G.phase !== 'over' && G.phase !== 'result') for (const s of [0, 1]) { const x = s ? W - 58 * u : 58 * u, y = H - 78 * u, on = G.press[s] > 0; c.save(); c.globalAlpha = on ? 0.95 : 0.5; c.beginPath(); c.arc(x, y, 38 * u * (on ? 0.92 : 1), 0, 6.29); c.fillStyle = on ? '#ffd24a' : 'rgba(40,8,12,.8)'; c.fill(); c.lineWidth = 3 * u; c.strokeStyle = '#ffd24a'; c.stroke(); c.fillStyle = on ? '#7a1410' : '#ffe9a8'; c.beginPath(); const d = s ? 1 : -1; c.moveTo(x + d * 16 * u, y); c.lineTo(x - d * 10 * u, y - 17 * u); c.lineTo(x - d * 10 * u, y + 17 * u); c.fill(); c.restore(); }
    { const y = G.top + 4 * u, n = G.boost > 0 ? 10 : G.coins, w = 200 * u, x = W / 2 - w / 2 + 14 * u; rr(c, x, y, w, 15 * u, 8 * u); c.fillStyle = 'rgba(28,5,8,.75)'; c.fill(); if (n) { rr(c, x + 2, y + 2, (w - 4) * n / 10 * (G.boost > 0 ? G.boost / 2.6 : 1), 15 * u - 4, 6 * u); c.fillStyle = '#ffd24a'; c.fill(); } spr(c, 'coin', x - 8 * u, y + 7 * u, 30 * u); }
    const km = Math.max(0, (100 - G.dist) * 0.03); G.hud({ im: 'car', v: G.dist, max: 100, s: G.dist >= 100 ? '到了！' : `剩 ${km.toFixed(1)} 公里` }, { hearts: 1, v: 5 - G.hits, max: 5 });
  },
};

// ==================== 第 3 關：搶紅包 ====================
const ENV = {
  title: '搶紅包！', bgm: 'play', imgs: ['art/ch/bg-banquet.webp', 'red', 'env2', 'env3', 'bad', 'bag', 'coin', 'ingot'],
  tip: '點到就算，也可以按住滑過去！',
  rules: (h) => [['red', `<b>12</b> 秒搶到 <b>${h ? 28 : 20}</b> 分：紅色 1 分、金色 2 分、福袋 3 分`], ['bag', '按住滑過去，可以一次搶一串'], ['bad', '小心「加班單」，搶到倒扣 2 分']],
  ctrl: () => (TOUCH ? '手指點或滑' : '滑鼠點，或按住滑過去'),
  setup(G) { Object.assign(G, { need: G.hard ? 28 : 20, left: 12, n: 0, cnt: 0, bad: 0, e: [], sp: 0, fly: [], bag: 0, trail: [], rush: false }); for (const k of ['bian', 'tu', 'zhang']) HERO.stopAct(k); HERO.act('tu', 'sig_tu', true); HERO.act('zhang', 'sig_zhang', true); },
  add(G, fromStage) {
    const { W, H, u } = G, r = Math.random(), k = r < 0.13 ? 'bad' : r < 0.22 ? 'env3' : r < 0.45 ? 'env2' : 'red', m = Math.max(40 * u, W / 2 - 560 * u), e = { k, w: (k === 'env3' ? 96 : k === 'bad' ? 84 : 76) * u, t: rnd(0, 6), rot: rnd(-0.5, 0.5), vr: rnd(-1.6, 1.6), x: rnd(m, W - m), y: -70 * u, vy: rnd(250, 350) * u * (H / 720 / u), vx: 0, sw: rnd(20, 60) * u };
    if (fromStage) { e.x = W / 2 + pickOf([-1, 1]) * 90 * u; e.y = H * 0.4; e.vx = rnd(-1, 1) * W * 0.32; e.vy = -rnd(420, 560) * u; e.g = 620 * u; }
    G.e.push(e);
  },
  grab(G, x0, y0, x1, y1) {
    const { u } = G, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    for (const e of G.e) {
      const q = L ? clamp(((e.x - x0) * dx + (e.y - y0) * dy) / L, 0, 1) : 0, d = Math.hypot(e.x - x0 - dx * q, e.y - y0 - dy * q); if (e.got || d > e.w * 0.62 + 10 * u) continue; e.got = true;
      if (e.k === 'bad') { G.n = Math.max(0, G.n - 2); G.bad++; G.combo = 0; S.buzz(); G.shake(13); G.flash('#ff6a5a', 0.1); G.fx.text(e.x, e.y, u, '加班單 −2', '#ffb09a', 34); G.fx.burst(e.x, e.y, u, { col: '#fff', n: 10 }); }
      else { const v = e.k === 'env3' ? 3 : e.k === 'env2' ? 2 : 1; G.n += v; G.cnt++; G.hit(e.x, e.y - 20 * u, '+' + v, v > 1 ? '#ffe27a' : '#fff'); if (v > 2) { S.coinBig(); G.fx.ring(e.x, e.y, u); } else S.coin(); G.fx.burst(e.x, e.y, u, { n: 5 + v * 4, col: v > 1 ? '#ffd24a' : '#ff8a6a' }); G.fly.push({ k: e.k, x: e.x, y: e.y, w: e.w, p: 0, rot: e.rot }); }
    }
    G.e = G.e.filter((e) => !e.got);
  },
  down(G, p) { ENV.grab(G, p.x, p.y, p.x, p.y); }, move(G, p) { if (p.down) { ENV.grab(G, p.px, p.py, p.x, p.y); G.trail.push({ x: p.x, y: p.y, t: 0 }); } },
  update(G, dt) {
    const { H, u } = G; G.bag = Math.max(0, G.bag - dt * 5); for (const s of G.trail) s.t += dt; G.trail = G.trail.filter((s) => s.t < 0.18);
    if (G.live) {
      G.left -= dt; G.sp -= dt; const c = Math.ceil(G.left); if (c <= 3 && c !== G.lc && c > 0) { G.lc = c; S.tick(); }
      if (G.left < 4 && !G.rush) { G.rush = true; G.fx.text(G.W / 2, H * 0.38, u, '紅包大爆發！', '#ffe27a', 58); S.coinBig(); G.flash('#ffe9a0', 0.12); for (let i = 0; i < 12; i++) ENV.add(G, true); }
      if (G.sp <= 0) { ENV.add(G, Math.random() < 0.3); G.sp = G.rush ? 0.13 : 0.27; }
      if (G.left <= 0) { const st = [['得分', `${G.n} 分`], ['搶到紅包', `${G.cnt} 個`], ['最高連擊', `×${G.best}`]]; G.left = 0; G.end(G.n >= G.need, G.n >= G.need ? (G.n >= G.need * 1.6 ? '手速驚人，紅包袋都裝不下！' : '紅包滿滿，今年旺旺來！') : `差 ${G.need - G.n} 分就過關了`, G.n >= G.need * 1.6 ? 3 : G.n >= G.need * 1.25 ? 2 : 1, st); }
    }
    for (const e of G.e) { e.t += dt; if (e.g) { e.vy = Math.min(330 * u, e.vy + e.g * dt); e.vx *= 1 - 0.7 * dt; } e.x += (e.vx + Math.cos(e.t * 2.4) * e.sw * 1.4) * dt; e.y += e.vy * dt; e.rot += e.vr * dt; }
    G.e = G.e.filter((e) => e.y < H + 90 * u);
    for (const f of G.fly) { f.p += dt / 0.42; if (f.p >= 1 && !f.d) { f.d = 1; G.bag = 1; } } G.fly = G.fly.filter((f) => !f.d);
  },
  over(G, win) { HERO.act('bian', win ? 'sig_bian' : 'stumble', true); },
  draw(G) {
    const { c, W, H, u, t } = G, B = cover(c, 'art/ch/bg-banquet.webp', W, H, 0.5, 0.3), fy = B.Y(0.33), sh = Math.min(H * 0.17, W * 0.24);
    c.fillStyle = 'rgba(20,3,8,.3)'; c.fillRect(0, 0, W, H);
    const gl = c.createRadialGradient(W / 2, fy, 0, W / 2, fy, H * 0.5); gl.addColorStop(0, `rgba(255,190,90,${0.3 + 0.08 * Math.sin(t * 4)})`); gl.addColorStop(1, 'rgba(255,170,70,0)'); c.fillStyle = gl; c.fillRect(0, 0, W, H);
    G.ch('tu', W / 2 - sh * 0.62, Math.max(fy, G.top + sh * 1.5), sh, { face: 1 }); G.ch('zhang', W / 2 + sh * 0.62, Math.max(fy, G.top + sh * 1.5), sh, { face: -1 });
    vignette(c, W, H, 0.5);
    const hh = Math.min(H * 0.2, W * 0.3), hx = W / 2, hy = H * 0.965, bx = hx + hh * 0.72, by = hy - hh * 0.28; G.ch('bian', hx - hh * 0.25, hy, hh, { face: 1 });
    const k = 1 + G.bag * 0.16, bs = hh * (0.72 + Math.min(0.32, G.n / G.need * 0.32)); shadow(c, bx, hy, bs * 0.5); for (let i = 0; i < Math.min(5, Math.floor(G.cnt / 3)); i++) spr(c, i % 2 ? 'env2' : 'red', bx + (i - 2) * bs * 0.12, by - bs * 0.44, bs * 0.3, { rot: (i - 2) * 0.2 }); spr(c, 'bag', bx, hy, bs, { foot: true, sx: k, sy: 2 - k });
    for (const e of G.e) { if (e.k !== 'bad') { const r = e.w * 1.05, gr = c.createRadialGradient(e.x, e.y, r * 0.3, e.x, e.y, r); gr.addColorStop(0, e.k === 'red' ? 'rgba(255,214,150,.55)' : 'rgba(255,232,130,.75)'); gr.addColorStop(1, 'rgba(255,200,90,0)'); c.fillStyle = gr; c.fillRect(e.x - r, e.y - r, r * 2, r * 2); } if (e.k === 'bad') { c.save(); c.globalAlpha = 0.5; c.beginPath(); c.arc(e.x, e.y, e.w * 0.66, 0, 6.29); c.fillStyle = 'rgba(120,30,200,.55)'; c.fill(); c.restore(); } spr(c, e.k, e.x, e.y, e.w, { rot: e.k === 'bad' ? Math.sin(e.t * 7) * 0.16 : e.rot, sx: e.k === 'bad' ? 1 : 0.55 + 0.45 * Math.abs(Math.cos(e.t * 2.6)) }); if (e.k === 'bad') text(c, '加班單', e.x, e.y + e.w * 0.66, 17 * u, { fill: '#ffd0c4' }); }
    for (const f of G.fly) { const p = f.p * f.p; spr(c, f.k, lerp(f.x, bx, p), lerp(f.y, by - bs * 0.4, p) - Math.sin(f.p * 3.14) * 60 * u, f.w * (1 - p * 0.55), { rot: f.rot + f.p * 5 }); }
    if (G.trail.length > 1) { c.save(); c.lineCap = 'round'; for (let i = 1; i < G.trail.length; i++) { const a = G.trail[i - 1], b = G.trail[i]; c.globalAlpha = (1 - b.t / 0.18) * 0.8; c.lineWidth = 12 * u * (1 - b.t / 0.18); c.strokeStyle = '#fff2b8'; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); } c.restore(); }
    G.hud({ im: 'red', v: G.n, max: G.need }, { v: G.left, max: 12 });
  },
};

// ==================== 第 4 關：猜拳大賽 ====================
const HAND = ['rock', 'sci', 'paper'], HN = ['石頭', '剪刀', '布'], WINBY = [2, 0, 1];   // WINBY[對方] = 會贏的拳
const RPS = {
  title: '猜拳大賽', bgm: 'play', imgs: ['stage', 'rock', 'sci', 'paper'],
  tip: '看對方出什麼，按「會贏的拳」！',
  rules: (h) => [['paper', '對方先出拳，你再按下<b>會贏的拳</b>'], ['rock', '石頭贏剪刀・剪刀贏布・布贏石頭'], ['sci', `10 局贏 <b>${h ? 9 : 8}</b> 局過關，越後面越快`]],
  ctrl: () => (TOUCH ? '點下面三個拳' : '點下面三個拳，或按鍵盤 1、2、3'),
  setup(G) {
    const hero = HERO.outfit(), c1 = hero === 'opF' ? 'x:op:r' : 'x:opF:r', L = [[c1, '現場同事'], [hero.startsWith('mt') ? 'x:op1:r' : 'x:mt:r', '維修同事'], ['x:tu:r', '總務阿兔'], [hero.startsWith('hr') ? 'x:op2:r' : 'x:hr:r', '人資同事'], ['x:zhang:r', '老闆']];
    Object.assign(G, { need: G.hard ? 9 : 8, L, r: 0, wins: 0, log: [], st: 'in', s: 0, opp: 0, my: -1, lim: 1.6, left: 0, res: null, btn: [], beat: -1, perfect: 0 }); for (const [k] of L) { HERO.stopAct(k); HERO.pose(k, -1); } HERO.stopAct('bian'); HERO.pose('bian', 1);
  },
  cur: (G) => G.L[Math.min(4, Math.floor(Math.min(9, G.r) / 2))],
  set(G, st) { G.st = st; G.s = 0; G.beat = -1; },
  pick(G, i) { if (G.st !== 'show') return; G.my = i; RPS.done(G, i === WINBY[G.opp], i === WINBY[G.opp] ? pickOf(['贏了！', '漂亮！', '看穿你！']) : i === G.opp ? '平手不算贏！' : '輸了…'); },
  done(G, win, msg) {
    const { W, H, u } = G, k = RPS.cur(G)[0]; G.res = { win, msg }; G.log.push(win); S.slam(); G.hitstop(0.08); G.shake(win ? 9 : 14); G.fx.ring(W / 2, H * 0.42, u, win ? '#ffe27a' : '#9ab', 150); G.fx.burst(W / 2, H * 0.42, u, { n: win ? 22 : 8, v: 420, col: win ? '#ffd24a' : '#cdd6e2' });
    if (win) { G.wins++; if (G.left > G.lim * 0.55) G.perfect++; G.combo++; G.best = Math.max(G.best, G.combo); S.combo(G.combo * 2); HERO.act('bian', 'handsup'); HERO.act(k, 'stumble'); } else { G.combo = 0; S.lose(); HERO.act('bian', 'stumble'); HERO.act(k, 'handsup'); } RPS.set(G, 'res');
  },
  key(G, k) { const m = { 1: 0, 2: 1, 3: 2, arrowleft: 0, arrowdown: 1, arrowup: 1, arrowright: 2 }[k]; if (m != null) RPS.pick(G, m); },
  down(G, p) { const i = G.btn.findIndex((b) => p.x > b.x && p.x < b.x + b.w && p.y > b.y - 10 && p.y < b.y + b.h + 10); if (i >= 0) RPS.pick(G, i); },
  update(G, dt) {
    G.s += dt; if (!G.live) return; const quick = Math.max(0.2, 0.3 - G.r * 0.012);
    if (G.st === 'in' && G.s > 0.45) { G.my = -1; RPS.set(G, 'bob'); }
    else if (G.st === 'bob') { const b = Math.floor(G.s / quick); if (b !== G.beat && b < 3) { G.beat = b; S.drum(); } if (b >= 3) { let o; do o = Math.floor(Math.random() * 3); while (o === G.opp && Math.random() < 0.6); G.opp = o; G.lim = Math.max(G.hard ? 0.9 : 1.0, (G.hard ? 1.5 : 1.75) - 0.08 * G.r); G.left = G.lim; S.reveal(); G.fx.burst(G.W * 0.64, G.H * 0.42, G.u, { n: 8, size: 9 }); RPS.set(G, 'show'); } }
    else if (G.st === 'show') { G.left -= dt; if (G.left <= 0) { G.my = -1; RPS.done(G, false, '太慢了！'); } }
    else if (G.st === 'res' && G.s > 0.85) {
      G.r++; const st = [['贏', `${G.wins} 局`], ['閃電出拳', `${G.perfect} 次`], ['最高連勝', `${G.best} 局`]], lost = G.r - G.wins;
      if (G.wins >= G.need) return G.end(true, lost ? '猜拳王誕生，獎品抱回家！' : '一局都沒輸，猜拳之神！', starsBy(lost, 0, 1), st);
      if (10 - G.r < G.need - G.wins) return G.end(false, `贏了 ${G.wins} 局，要 ${G.need} 局才過關`, 0, st);
      if (G.r % 2 === 0) { HERO.stopAct(RPS.cur(G)[0]); HERO.pose(RPS.cur(G)[0], -1); G.fresh = true; } else G.fresh = false; HERO.stopAct('bian'); HERO.stopAct(RPS.cur(G)[0]); RPS.set(G, 'in');
    }
  },
  over(G, win) { HERO.act('bian', win ? 'sig_bian' : 'stumble', true); HERO.act(RPS.cur(G)[0], win ? 'talk' : 'sig_zhang', true); G.st = 'end'; },
  draw(G) {
    const { c, W, H, u, t } = G, B = cover(c, 'stage', W, H, 0.5, 0.35); const [k, name] = RPS.cur(G), port = G.port, h = Math.min(H * (port ? 0.24 : 0.4), W * 0.38), fy = Math.min(B.Y(0.735), H * 0.73), ax = W * (port ? 0.2 : 0.5) - (port ? 0 : Math.min(W * 0.32, 400 * u)), bx = W - ax;
    c.fillStyle = 'rgba(30,2,8,.25)'; c.fillRect(0, 0, W, H);
    for (const [x, col] of [[ax, '255,210,120'], [bx, '255,120,110']]) { const g = c.createLinearGradient(0, 0, 0, fy); g.addColorStop(0, `rgba(${col},.32)`); g.addColorStop(1, `rgba(${col},.05)`); c.fillStyle = g; c.beginPath(); c.moveTo(x - 20 * u, 0); c.lineTo(x + 20 * u, 0); c.lineTo(x + h * 0.6, fy); c.lineTo(x - h * 0.6, fy); c.fill(); c.fillStyle = `rgba(${col},.2)`; c.beginPath(); c.ellipse(x, fy, h * 0.6, h * 0.13, 0, 0, 6.29); c.fill(); }
    const slide = G.st === 'in' && G.fresh !== false && G.live ? Math.pow(1 - clamp(G.s / 0.4, 0, 1), 2) * W * 0.4 : 0; G.ch('bian', ax, fy, h, { face: 1 }); G.ch(k, bx + slide, fy, h, { face: -1 });
    text(c, '你', ax, fy + 24 * u, 25 * u, { fill: '#ffe9a8' }); text(c, name, bx + slide, fy + 24 * u, 25 * u, { fill: '#ffc9b8' });
    vignette(c, W, H, 0.4);
    // 兩隻大手
    const hs = Math.min(150 * u, W * 0.3), cy = Math.min(H * (port ? 0.38 : 0.42), fy - h * (port ? 1.28 : 0.55)), gap = hs * 0.66; let my = 0, op = 0, dy = 0, sq = 0;
    if (G.st === 'bob') { const q = (G.s / Math.max(0.2, 0.3 - G.r * 0.012)) % 1; dy = -Math.sin(q * 3.14) * 46 * u; } if (G.st === 'show') op = G.opp; if (G.st === 'res' || G.st === 'end') { op = G.opp; my = Math.max(0, G.my); sq = Math.max(0, 1 - G.s * 5); }
    if (G.phase !== 'intro' && G.st !== 'end') {
      { const r = hs * 2.3, gr = c.createRadialGradient(W / 2, cy, 0, W / 2, cy, r); gr.addColorStop(0, 'rgba(24,2,8,.72)'); gr.addColorStop(0.6, 'rgba(24,2,8,.45)'); gr.addColorStop(1, 'rgba(24,2,8,0)'); c.fillStyle = gr; c.fillRect(W / 2 - r, cy - r, r * 2, r * 2); }
      const pop = G.st === 'show' ? 1 + Math.max(0, 0.35 - G.s * 2.4) : 1, lose = G.st === 'res' && G.res, a = lose && !G.res.win ? 0.55 : 1, b = lose && G.res.win ? 0.55 : 1, dx = G.st === 'res' ? -sq * 30 * u + 14 * u : 0;
      spr(c, HAND[my], W / 2 - gap + dx, cy + dy, hs * (HAND[my] === 'sci' ? 0.8 : 1) * (a < 1 ? 0.86 : 1), { rot: 0.16, a: G.st === 'show' ? 0.35 : a, flip: true });
      spr(c, HAND[op], W / 2 + gap - dx, cy + dy, hs * (HAND[op] === 'sci' ? 0.8 : 1) * pop * (b < 1 ? 0.86 : 1), { rot: -0.16, a: b });
      if (G.st === 'bob' && G.beat >= 0) text(c, ['剪刀', '石頭', '布！'][Math.min(2, G.beat)], W / 2, cy - hs * 0.95, 50 * u, { gold: 1 });
      if (G.st === 'show') { text(c, '？', W / 2 - gap, cy, 74 * u, { gold: 1 }); const p = G.left / G.lim, R = hs * 0.86; c.save(); c.lineWidth = 11 * u; c.lineCap = 'round'; c.strokeStyle = 'rgba(30,5,8,.6)'; c.beginPath(); c.arc(W / 2 + gap, cy, R, 0, 6.29); c.stroke(); c.strokeStyle = p > 0.5 ? '#8df06a' : p > 0.25 ? '#ffd24a' : '#ff5a4a'; c.beginPath(); c.arc(W / 2 + gap, cy, R, -1.57, -1.57 + 6.283 * p); c.stroke(); c.restore(); }
      if (G.st === 'res') { const q = clamp(G.s / 0.18, 0, 1), s = 0.4 + 0.6 * (1 + 2.7 * Math.pow(q - 1, 3) + 1.7 * Math.pow(q - 1, 2)); c.save(); c.translate(W / 2, cy - hs * 0.98); c.scale(s, s); text(c, G.res.msg, 0, 0, 58 * u, G.res.win ? { gold: 1 } : { fill: '#d5e0ee' }); c.restore(); }
    }
    // 出拳按鈕
    const bw = Math.min(150 * u, (W - 60 * u) / 3), bh = bw * (port ? 1.06 : 0.92), gp = 14 * u, y0 = H - bh - (port ? 44 : 22) * u, x0 = W / 2 - (bw * 3 + gp * 2) / 2; G.btn = [0, 1, 2].map((i) => ({ x: x0 + i * (bw + gp), y: y0, w: bw, h: bh }));
    if (G.phase !== 'result') G.btn.forEach((b, i) => {
      const on = G.st === 'show', me = G.st === 'res' && G.my === i, tip = on && G.r < 2 && i === WINBY[G.opp], y = b.y + (me ? 6 * u : 0) - (tip ? Math.abs(Math.sin(t * 8)) * 9 * u : 0); c.save(); c.shadowColor = tip ? '#fff2a0' : 'rgba(0,0,0,.5)'; c.shadowBlur = (tip ? 30 : 10) * u; c.shadowOffsetY = tip ? 0 : 4 * u;
      const g = c.createLinearGradient(0, y, 0, y + b.h); g.addColorStop(0, on || me ? '#fff3c4' : '#cdb892'); g.addColorStop(1, on || me ? '#ffc23a' : '#94784a'); rr(c, b.x, y, b.w, b.h, 20 * u); c.fillStyle = g; c.fill(); c.shadowColor = 'transparent'; c.lineWidth = 4 * u; c.strokeStyle = me ? (G.res.win ? '#3fbf4a' : '#e0402e') : '#8a3a12'; c.stroke(); c.restore();
      spr(c, HAND[i], b.x + b.w / 2, y + b.h * 0.42, b.w * (i === 1 ? 0.4 : 0.52)); text(c, HN[i], b.x + b.w / 2, y + b.h * 0.86, 21 * u, { fill: '#6a2410', line: 0.001, stroke: 'transparent' }); if (!TOUCH) text(c, String(i + 1), b.x + 17 * u, y + 18 * u, 16 * u, { fill: '#8a4a1c', line: 0.001, stroke: 'transparent' });
    });
    // 十局戰績
    const py = G.top + 10 * u, ds = Math.min(27 * u, (W - 40 * u) / 10); for (let i = 0; i < 10; i++) { const x = W / 2 + (i - 4.5) * ds, v = G.log[i]; c.beginPath(); c.arc(x, py, ds * 0.33, 0, 6.29); c.fillStyle = v == null ? 'rgba(20,4,8,.65)' : v ? '#ffd24a' : '#6f7c8f'; c.fill(); c.lineWidth = 2 * u; c.strokeStyle = i === G.r && G.live ? '#fff' : 'rgba(255,226,150,.5)'; c.stroke(); }
    const lost = G.log.length - G.wins; G.hud({ im: 'paper', v: G.wins, max: G.need, s: `贏 ${G.wins} / ${G.need}` }, { hearts: 1, v: 10 - G.need + 1 - lost, max: 10 - G.need + 1 });
  },
};

// ==================== 第 5 關：逐桌敬酒 ====================
const F = 'art/flat/';
const TOAST = {
  title: '逐桌敬酒', bgm: 'title', imgs: [F + 'floor-banquet.webp', F + 'o-bbtable.webp', F + 'o-svtable.webp', F + 'o-bbuffet.webp', F + 'o-blamp.webp', F + 'wall-banquet.webp', 'beer', 'clink', 'dish'],
  tip: '走到桌邊，按「舉杯」！',
  rules: (h) => [['beer', `<b>${h ? 70 : 80}</b> 秒內敬完 <b>${h ? 10 : 8}</b> 桌（老闆桌敬兩杯）`], ['clink', '走到桌邊舉杯，圈圈縮進<b>綠色區</b>再按一次碰杯'], ['dish', '喝太多會醉倒，去小菜台吃菜解酒']],
  ctrl: () => (TOUCH ? '按住地板走路，點「舉杯」鈕' : '← ↑ ↓ → 走路，空白鍵舉杯；也可以用滑鼠'),
  setup(G) {
    const N = G.hard ? 10 : 8, port = G.port, P = port ? [[0.5, 0.12, 1], [0.21, 0.3], [0.79, 0.3], [0.21, 0.54], [0.79, 0.54], [0.21, 0.78], [0.79, 0.78], [0.5, 0.42], [0.5, 0.64], [0.21, 0.98]] : [[0.5, 0.17, 1], [0.14, 0.32], [0.33, 0.52], [0.67, 0.52], [0.86, 0.32], [0.14, 0.78], [0.86, 0.78], [0.67, 0.92], [0.28, 0.14], [0.72, 0.14]];
    const who = ['opF', 'mt', 'hr', 'tu', 'op1', 'opF', 'mt2', 'hr2', 'op2', 'tuN'];
    Object.assign(G, { n: N, dur: G.hard ? 70 : 80, left: G.hard ? 70 : 80, tb: P.slice(0, N).map(([x, y, b], i) => ({ x, y, boss: !!b, need: b ? 2 : 1, k: b ? 'x:zhang:t' : 'x:' + who[i] + ':t' + i, done: 0 })), sn: { x: port ? 0.5 : 0.33, y: port ? 0.93 : 0.92, left: G.hard ? 4 : 5 }, p: { x: 0.5, y: port ? (G.hard ? 0.53 : 0.7) : 0.74, face: 1, mv: 0 }, go: null, drunk: 0, sw: 0, ts: null, eat: 0, lock: 0, spill: 0, perfect: 0, disp: 0, layP: port });
    for (const b of G.tb) { HERO.stopAct(b.k); HERO.pose(b.k, b.x < 0.5 ? 1 : -1); } HERO.stopAct('bian');
  },
  geo(G) { const { W, H, u } = G, y0 = G.top + (G.port ? 74 : 60) * u, y1 = H - (G.port ? 128 : 96) * u, h = Math.min(H * 0.15, W * 0.22); return { y0, y1, h, tw: G.port ? W * 0.31 : Math.min(W * 0.17, H * 0.27), X: (x) => lerp(W * 0.5 - Math.min(W * 0.5, H * 0.95), W * 0.5 + Math.min(W * 0.5, H * 0.95), x), Y: (y) => lerp(y0, y1, y), rw: Math.min(W, H * 1.9), rh: y1 - y0 }; },
  dist(G, b) { const g = TOAST.geo(G); return Math.hypot((G.p.x - b.x) * g.rw / (g.tw * 0.62), (G.p.y - b.y) * g.rh / (g.tw * 0.42)); },   // 1＝剛好貼著桌邊
  near(G) { let r = null, d = 1.55; for (const b of G.tb) if (!b.done) { const q = TOAST.dist(G, b); if (q < d) { d = q; r = b; } } return r; },
  nearS: (G) => G.sn.left > 0 && TOAST.dist(G, G.sn) < 1.55,
  ring(G) { return 2.6 - 1.7 * G.ts.t / G.ts.dur; }, zone: (G) => (G.hard ? [1.0, 1.3] : [0.95, 1.45]),
  act(G) {
    if (G.eat > 0 || G.lock > 0) return; const { u } = G, g = TOAST.geo(G);
    if (G.ts) {
      const b = G.ts.b, r = TOAST.ring(G), [lo, hi] = TOAST.zone(G), x = g.X(b.x), y = g.Y(b.y) - g.tw * 0.45;
      if (r >= lo && r <= hi) { b.need--; G.drunk += G.hard ? 18 : 16; const pf = Math.abs(r - (lo + hi) / 2) < (hi - lo) * 0.24; if (pf) { G.perfect++; G.drunk -= 5; } S.clink(); G.hitstop(0.07); G.shake(6); G.fx.add({ k: 'im', im: 'clink', x, y, vy: -30 * u, size: 120 * u, life: 0.8 }); G.fx.burst(x, y, u, { k: 'drop', col: '#ffe08a', n: 16, up: true, size: 12 }); G.hit(x, y - 62 * u, pf ? '完美乾杯！' : b.need > 0 ? '再一杯！' : pickOf(['乾杯！', '海豐萬歲！', '尾牙快樂！']), pf ? '#9ff0ff' : '#ffe27a'); HERO.act('bian', 'handsup'); if (b.need <= 0) { b.done = 1; HERO.act(b.k, 'sig_tu', true); } else HERO.act(b.k, 'handsup'); }
      else TOAST.miss(G, r > hi ? '太早了，灑出來！' : '太慢了，灑出來！');
      G.ts = null; G.lock = 0.3; return;
    }
    const b = TOAST.near(G); if (b) { G.ts = { b, t: 0, dur: G.hard ? 0.85 : 1.05 }; G.go = null; S.glassUp(); HERO.act(b.k, 'talk'); G.p.face = Math.sign(b.x - G.p.x) || 1; return; }
    if (TOAST.nearS(G)) { G.eat = 1; G.sn.left--; G.go = null; S.munch(); G.fx.text(g.X(G.p.x), g.Y(G.p.y) - g.h * 1.5, u, '吃菜解酒！', '#b7f59a', 26); }
  },
  miss(G, s) { const g = TOAST.geo(G), b = G.ts.b, x = g.X(b.x), y = g.Y(b.y) - g.tw * 0.4; G.drunk += 6; G.spill++; G.combo = 0; S.splash(); G.shake(8); G.fx.burst(x, y, G.u, { k: 'drop', col: '#ffd76a', n: 14, up: true }); G.fx.text(x, y - 50 * G.u, G.u, s, '#ffb09a', 27); },
  key(G, k) { if (k === ' ' || k === 'enter') TOAST.act(G); },
  btn(G) { const { W, H, u } = G; return { x: G.port ? W / 2 : W - 92 * u, y: H - (G.port ? 62 : 84) * u, r: (G.port ? 50 : 56) * u }; },
  down(G, p) {
    const b = TOAST.btn(G), g = TOAST.geo(G); if (G.ts || Math.hypot(p.x - b.x, p.y - b.y) < b.r * 1.25) { G.ptr.down = false; return TOAST.act(G); }
    const n = TOAST.near(G) || (TOAST.nearS(G) ? G.sn : null); if (n && Math.hypot(p.x - g.X(n.x), (p.y - g.Y(n.y)) * 1.3) < g.tw * 0.55) { G.ptr.down = false; return TOAST.act(G); }   // 已經在桌邊：直接點桌子也可以舉杯
    TOAST.move(G, p);
  },
  move(G, p) { if (p.down) { const g = TOAST.geo(G), x0 = g.X(0); G.go = { x: (p.x - x0) / g.rw, y: (p.y - g.y0) / g.rh }; } },
  update(G, dt) {
    if (G.port !== G.layP && G.phase === 'intro') TOAST.setup(G); const g = TOAST.geo(G), P = G.p; G.sw += dt; G.lock = Math.max(0, G.lock - dt); G.disp = ease(G.disp, G.drunk, 6, dt); if (!G.live) { P.mv = 0; return; }
    G.left -= dt; G.drunk = Math.max(0, G.drunk - 0.8 * dt);
    if (G.eat > 0) { G.eat -= dt; if (G.eat <= 0) { G.drunk = Math.max(0, G.drunk - (G.hard ? 30 : 35)); G.fx.burst(g.X(P.x), g.Y(P.y) - g.h, G.u, { col: '#b7f59a', n: 10 }); } }
    let { x: dx, y: dy } = G.dir(); if (dx || dy) G.go = null; else if (G.go) { const ex = (G.go.x - P.x) * g.rw, ey = (G.go.y - P.y) * g.rh, d = Math.hypot(ex, ey); if (d > 8 * G.u) { dx = ex / d; dy = ey / d; } else G.go = null; }
    const m = Math.hypot(dx, dy), w = Math.min(1, G.drunk / 100), still = G.ts || G.eat > 0; if (m) { dx /= m; dy /= m; } dx += Math.sin(G.sw * 2.7) * w * (m ? 0.8 : 0.22); dy += Math.cos(G.sw * 2.1) * w * (m ? 0.8 : 0.22);
    const v = still ? 0 : (m ? g.h * 2.7 : g.h * 0.35 * w); P.x += dx * v * dt / g.rw; P.y += dy * v * dt / g.rh; P.mv = still ? 0 : m ? 1.7 : 0; if (m && Math.abs(dx) > 0.15 && !still) P.face = Math.sign(dx);
    P.x = clamp(P.x, 0.03, 0.97); P.y = clamp(P.y, 0.06, 1.06);
    for (const b of [...G.tb, G.sn]) { const d = TOAST.dist(G, b); if (d < 1 && d > 0.001) { P.x = b.x + (P.x - b.x) / d; P.y = b.y + (P.y - b.y) / d; if (G.go && v) { let tx = -(P.y - b.y) * g.rh, ty = (P.x - b.x) * g.rw; const L = Math.hypot(tx, ty) || 1, s = (tx * dx + ty * dy >= 0 ? 1 : -1) * v * dt * 0.9 / L; P.x += tx * s / g.rw; P.y += ty * s / g.rh; } } }   // 點地板走路遇到桌子：自動沿著桌邊繞過去   // 不能穿過桌子
    if (G.ts) { G.ts.t += dt; if (G.ts.t > G.ts.dur * 1.08) { TOAST.miss(G, '太慢了，灑出來！'); G.ts = null; G.lock = 0.35; } }
    const dn = G.tb.filter((b) => b.done).length, st = [['敬酒', `${dn} 桌`], ['完美乾杯', `${G.perfect} 次`], ['剩餘時間', `${Math.max(0, Math.ceil(G.left))} 秒`]];
    if (G.drunk >= 100) G.end(false, '醉倒了…被抬去休息室', 0, st); else if (dn >= G.n) G.end(true, G.spill ? '全場敬完，還站得穩！' : '一滴都沒灑，敬酒達人！', starsBy(G.spill, 0, 2), st); else if (G.left <= 0) G.end(false, `時間到，還有 ${G.n - dn} 桌沒敬到`, 0, st);
  },
  over(G, win) { G.ts = null; HERO.act('bian', win ? 'sig_bian' : 'stumble', true); if (win) for (const b of G.tb) HERO.act(b.k, 'sig_tu', true); },
  draw(G) {
    const { c, W, H, u, t } = G, g = TOAST.geo(G), tw = g.tw, wob = clamp((G.disp - 40) / 60, 0, 1);
    c.save(); if (wob > 0) { c.translate(W / 2, H / 2); c.rotate(Math.sin(t * 1.6) * 0.022 * wob); const z = 1 + 0.05 * wob; c.scale(z, z); c.translate(-W / 2, -H / 2); }
    const fl = img(F + 'floor-banquet.webp'); if (ok(fl)) { const s = Math.max(260, 420 * u); for (let y = 0; y < H + s; y += s) for (let x = W / 2 - s * Math.ceil(W / 2 / s); x < W + s; x += s) c.drawImage(fl, x, y, s + 1, s + 1); } else { c.fillStyle = '#1c2444'; c.fillRect(0, 0, W, H); }
    c.fillStyle = 'rgba(8,8,30,.42)'; c.fillRect(-W, -H, W * 3, H * 3);
    { const wl = img(F + 'wall-banquet.webp'), wh = g.y0 - 6 * u; if (ok(wl)) { const s = Math.max(wh / wl.naturalHeight, 0.3), ww = wl.naturalWidth * s; for (let x = W / 2 - ww / 2 - ww * Math.ceil(W / ww / 2); x < W; x += ww) c.drawImage(wl, x, wh - wl.naturalHeight * s, ww + 1, wl.naturalHeight * s); const gr = c.createLinearGradient(0, wh, 0, wh + 36 * u); gr.addColorStop(0, 'rgba(4,2,12,.6)'); gr.addColorStop(1, 'rgba(4,2,12,0)'); c.fillStyle = gr; c.fillRect(0, wh, W, 36 * u); } }
    { const aw = tw * 0.72, gr = c.createLinearGradient(W / 2 - aw / 2, 0, W / 2 + aw / 2, 0); gr.addColorStop(0, '#7a1418'); gr.addColorStop(0.5, '#a8221f'); gr.addColorStop(1, '#7a1418'); c.fillStyle = gr; c.fillRect(W / 2 - aw / 2, g.y0 - 6 * u, aw, H); c.fillStyle = '#e0ac3e'; c.fillRect(W / 2 - aw / 2 + 5 * u, g.y0 - 6 * u, 3 * u, H); c.fillRect(W / 2 + aw / 2 - 8 * u, g.y0 - 6 * u, 3 * u, H); }
    for (const b of G.tb) { const x = g.X(b.x), y = g.Y(b.y), r = tw * 1.05, gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, b.done ? 'rgba(120,255,150,.2)' : 'rgba(255,190,90,.3)'); gr.addColorStop(1, 'rgba(255,180,80,0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); }
    const near = G.live && !G.ts ? TOAST.near(G) : null, ns = G.live && !G.ts && !near && TOAST.nearS(G);
    // 依前後順序畫：客人站在桌子後面，主角走到前面會擋住桌子
    const L = G.tb.map((b) => ({ y: b.y, f: () => {
      const x = g.X(b.x), y = g.Y(b.y), w = tw * (b.boss ? 1.12 : 1), gh = g.h * (b.boss ? 1.06 : 0.92); G.ch(b.k, x - w * 0.2, y - w * 0.2, gh, { face: G.ts && G.ts.b === b ? Math.sign(G.p.x - b.x) || 1 : b.x < 0.5 ? 1 : -1, shadow: 0 });
      shadow(c, x, y + w * 0.3, w * 0.5, 0.5); spr(c, F + (b.boss ? 'o-svtable.webp' : 'o-bbtable.webp'), x, y + w * 0.36, w, { foot: true });
      if (near === b) { c.save(); c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 9); c.lineWidth = 4 * u; c.strokeStyle = '#ffe27a'; c.beginPath(); c.ellipse(x, y + w * 0.08, w * 0.58, w * 0.36, 0, 0, 6.29); c.stroke(); c.restore(); }
      if (b.done) { c.beginPath(); c.arc(x + w * 0.3, y - w * 0.28, 15 * u, 0, 6.29); c.fillStyle = '#35b04a'; c.fill(); c.lineWidth = 3 * u; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = 4 * u; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + w * 0.3 - 6 * u, y - w * 0.28); c.lineTo(x + w * 0.3 - 1 * u, y - w * 0.28 + 5 * u); c.lineTo(x + w * 0.3 + 7 * u, y - w * 0.28 - 5 * u); c.stroke(); }
      else if (!G.ts && G.phase !== 'intro') { const by = y - w * 0.42 + Math.sin(t * 4 + b.x * 9) * 4 * u; spr(c, 'beer', x + w * 0.3, by, 30 * u); if (b.need > 1) text(c, '×2', x + w * 0.3 + 25 * u, by + 5 * u, 20 * u, { fill: '#ffe27a' }); }
    } }));
    L.push({ y: G.sn.y, f: () => { const x = g.X(G.sn.x), y = g.Y(G.sn.y); shadow(c, x, y + tw * 0.28, tw * 0.5, 0.5); spr(c, F + 'o-bbuffet.webp', x, y + tw * 0.34, tw * 0.95, { foot: true, a: G.sn.left > 0 ? 1 : 0.5 }); if (ns) { c.save(); c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 9); c.lineWidth = 4 * u; c.strokeStyle = '#b7f59a'; c.beginPath(); c.ellipse(x, y + tw * 0.06, tw * 0.58, tw * 0.36, 0, 0, 6.29); c.stroke(); c.restore(); } if (G.phase !== 'intro') text(c, G.sn.left > 0 ? `小菜台 ×${G.sn.left}` : '吃光了', x, y + tw * 0.4, 18 * u, { fill: '#d9ffc8' }); } });
    L.push({ y: G.p.y + 0.012, f: () => { const x = g.X(G.p.x), y = g.Y(G.p.y) + 8 * u; c.save(); c.lineWidth = 3 * u; c.strokeStyle = 'rgba(255,226,120,.9)'; c.beginPath(); c.ellipse(x, y, g.h * 0.36, g.h * 0.11, 0, 0, 6.29); c.stroke(); c.restore(); c.save(); c.translate(x, y); c.rotate(Math.sin(G.sw * 3) * wob * 0.22); c.translate(-x, -y); G.ch('bian', x, y, g.h, { speed: G.p.mv, face: G.p.face }); c.restore(); if (G.live || G.phase === 'count') spr(c, G.eat > 0 ? 'dish' : 'beer', x + G.p.face * g.h * 0.42, y - g.h * (G.ts ? 0.85 : 0.5) + Math.sin(t * 8) * 2 * u, g.h * (G.eat > 0 ? 0.5 : 0.34), { rot: G.ts ? -0.2 * G.p.face : 0 }); } });
    L.sort((a, b) => a.y - b.y).forEach((o) => o.f());
    if (G.go && G.live) { const x = g.X(G.go.x), y = g.Y(G.go.y); c.save(); c.globalAlpha = 0.7; c.lineWidth = 3 * u; c.strokeStyle = '#fff'; c.beginPath(); c.ellipse(x, y, (14 + 4 * Math.sin(t * 9)) * u, (6 + 2 * Math.sin(t * 9)) * u, 0, 0, 6.29); c.stroke(); c.restore(); }
    // 碰杯圈：金圈縮進綠色區就按
    if (G.ts) {
      const b = G.ts.b, x = g.X(b.x), y = g.Y(b.y) - tw * 0.1, R = tw * 0.42, r = TOAST.ring(G), [lo, hi] = TOAST.zone(G), inn = r >= lo && r <= hi; c.save(); c.fillStyle = 'rgba(8,2,12,.45)'; c.beginPath(); c.arc(x, y, R * 2.7, 0, 6.29); c.fill();
      c.lineWidth = R * (hi - lo); c.strokeStyle = inn ? 'rgba(120,255,140,.85)' : 'rgba(80,220,110,.5)'; c.beginPath(); c.arc(x, y, R * (lo + hi) / 2, 0, 6.29); c.stroke(); c.lineWidth = 8 * u; c.strokeStyle = inn ? '#fff' : '#ffd24a'; c.beginPath(); c.arc(x, y, Math.max(2, R * r), 0, 6.29); c.stroke(); c.restore();
      const d = clamp((r - lo) / (2.6 - lo), 0, 1) * R * 1.3 + R * 0.3, w = R * 0.62; spr(c, 'beer', x - d, y, w, { flip: true, rot: 0.16 }); spr(c, 'beer', x + d, y, w, { rot: -0.16 }); text(c, inn ? '現在按！' : '等一下…', x, clamp(y - R * 1.75, G.top + 20 * u, H), 30 * u, inn ? { fill: '#a8ffb4' } : { fill: '#fff' });
    }
    if (wob > 0.05) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 0.3 * wob; const o = Math.sin(t * 2.3) * 26 * u * G.d * wob; c.drawImage(G.cv, o, o * 0.4); c.restore(); }   // 醉了會看到疊影
    c.restore(); vignette(c, W, H, 0.42);
    // 醉意條
    { const w = G.port ? W * 0.62 : 242 * u, x = G.port ? W / 2 - w / 2 + 16 * u : 62 * u, y = G.top - 6 * u, p = clamp(G.disp / 100, 0, 1), hot = p > 0.7; plate(c, x - 48 * u, y, w + 58 * u, 32 * u, 12 * u); spr(c, 'beer', x - 26 * u, y + 16 * u, 22 * u, { rot: Math.sin(t * (4 + p * 10)) * p * 0.3 }); rr(c, x, y + 9 * u, w, 14 * u, 7 * u); c.fillStyle = '#1c0508'; c.fill(); if (p > 0.02) { rr(c, x + 2, y + 9 * u + 2, Math.max(10 * u, (w - 4) * p), 14 * u - 4, 6 * u); c.fillStyle = p < 0.5 ? '#8df06a' : hot ? (Math.floor(t * 6) % 2 ? '#ff5a4a' : '#ff9a6a') : '#ffd24a'; c.fill(); } text(c, hot ? '快去吃菜！' : '醉意', x + w / 2, y + 16 * u, 15 * u); }
    if (G.phase === 'live') { const b = TOAST.btn(G), on = !!(near || ns || G.ts), k = on ? 1 + Math.sin(t * 9) * 0.04 : 0.94; c.save(); c.globalAlpha = on ? 1 : 0.62; c.beginPath(); c.arc(b.x, b.y, b.r * k, 0, 6.29); const gr = c.createRadialGradient(b.x, b.y - b.r * 0.4, 0, b.x, b.y, b.r); gr.addColorStop(0, G.ts ? '#b9ffb0' : '#fff3b8'); gr.addColorStop(1, G.ts ? '#37b04c' : on ? '#f5a21c' : '#9a7a3c'); c.fillStyle = gr; c.fill(); c.lineWidth = 5 * u; c.strokeStyle = '#7a2410'; c.stroke(); spr(c, ns ? 'dish' : G.ts ? 'clink' : 'beer', b.x, b.y - 10 * u, b.r * (ns || G.ts ? 1.05 : 0.68)); text(c, G.ts ? '碰杯' : ns ? '吃菜' : '舉杯', b.x, b.y + b.r * 0.62, 22 * u); c.restore(); if (!TOUCH && on && !G.port) text(c, '空白鍵', b.x, b.y - b.r - 14 * u, 17 * u, { fill: '#ffe9a8' }); }
    const dn = G.tb.filter((b) => b.done).length; G.hud({ im: 'beer', v: dn, max: G.n, s: `${dn} / ${G.n} 桌` }, { v: G.left, max: G.dur });
  },
};

export const MINI = { doc: DOC, race: RACE, env: ENV, rps: RPS, toast: TOAST };
