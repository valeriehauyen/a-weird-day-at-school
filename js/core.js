'use strict';
// Core: canvas, input, text, sound, saving and the coroutine main loop.
const SW = 320, SH = 240;
const cv = document.getElementById('c');
const cx = cv.getContext('2d');
cx.imageSmoothingEnabled = false;
function fit() {
  const s = Math.max(1, Math.min(innerWidth / SW, innerHeight / SH));
  const k = s >= 2 ? Math.floor(s) : s;
  cv.style.width = SW * k + 'px'; cv.style.height = SH * k + 'px';
}
addEventListener('resize', fit); fit();

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const ang = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const TAU = Math.PI * 2;

function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; }
function R(c, x, y, w, h) { cx.fillStyle = c; cx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
function disc(c, x, y, r) { cx.fillStyle = c; x = Math.round(x); y = Math.round(y); for (let i = -Math.floor(r); i <= r; i++) { const w = Math.floor(Math.sqrt(r * r - i * i)); cx.fillRect(x - w, y + i, w * 2 + 1, 1); } }
function ring(c, x, y, r) { cx.fillStyle = c; const n = Math.max(12, Math.floor(r * 4)); for (let i = 0; i < n; i++) cx.fillRect(Math.round(x + Math.cos(i / n * TAU) * r), Math.round(y + Math.sin(i / n * TAU) * r), 1, 1); }
function line(c, x0, y0, x1, y1, w = 1) { cx.fillStyle = c; const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) cx.fillRect(Math.round(x0 + (x1 - x0) * i / n - w / 2), Math.round(y0 + (y1 - y0) * i / n - w / 2), w, w); }

// ---------- text ----------
const atlases = {};
function atlas(col) {
  if (atlases[col]) return atlases[col];
  const [c, g] = mk(95 * 8, 8); g.fillStyle = col;
  for (let i = 0; i < 95; i++) for (let y = 0; y < 8; y++) {
    const b = parseInt(FONT8.substr((i * 8 + y) * 2, 2), 16);
    for (let x = 0; x < 8; x++) if (b >> x & 1) g.fillRect(i * 8 + x, y, 1, 1);
  }
  return atlases[col] = c;
}
const plain = s => String(s).replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, '-').replace(/\u2026/g, '...').normalize('NFD').replace(/[^\x20-\x7e]/g, '');
function T(s, x, y, col = '#fff', shadow) {
  s = plain(s); x = Math.round(x); y = Math.round(y);
  if (shadow) T(s, x + 1, y + 1, shadow);
  const a = atlas(col);
  for (let i = 0; i < s.length; i++) { const k = s.charCodeAt(i) - 32; if (k > 0) cx.drawImage(a, k * 8, 0, 8, 8, x + i * 8, y, 8, 8); }
}
const TC = (s, y, col, sh, x = SW / 2) => T(s, x - plain(s).length * 4, y, col, sh);
function big(s, x, y, k, col) { const a = atlas(col); s = plain(s); for (let i = 0; i < s.length; i++) cx.drawImage(a, (s.charCodeAt(i) - 32) * 8, 0, 8, 8, x + i * 8 * k, y, 8 * k, 8 * k); }
function wrap(s, n) {
  const out = []; let l = '';
  for (const w of plain(s).split(' ')) { if (l && (l + ' ' + w).length > n) { out.push(l); l = w; } else l = l ? l + ' ' + w : w; }
  if (l) out.push(l); return out;
}

// ---------- input ----------
const MAP = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  KeyZ: 'atk', KeyJ: 'atk', KeyX: 'dodge', KeyK: 'dodge', Space: 'dodge', KeyC: 'spell', KeyL: 'spell', KeyV: 'power', KeyI: 'power',
  KeyF: 'block', KeyU: 'block', KeyQ: 'soda', KeyE: 'ribbon', KeyR: 'bolt', Escape: 'pause', KeyP: 'pause', KeyM: 'mute'
};
const K = { down: {}, hit: {}, q: {}, typed: [], qt: [] };
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const a = MAP[e.code]; Snd.wake();
  if (a || e.code === 'Enter') e.preventDefault();
  if (e.repeat) return;
  if (a) { K.down[a] = true; K.q[a] = true; }
  if (e.code === 'Enter' || e.code === 'Space' || a === 'atk') K.q.ok = true;
  if (/^[a-zA-Z0-9]$/.test(e.key) || e.key === 'Backspace') K.qt.push(e.key);
});
addEventListener('keyup', e => { const a = MAP[e.code]; if (a) K.down[a] = false; });
addEventListener('blur', () => { K.down = {}; if (G.canPause) G.paused = true; });
cv.addEventListener('pointerdown', () => { Snd.wake(); K.q.ok = true; });
function pollInput() { K.hit = K.q; K.q = {}; K.typed = K.qt; K.qt = []; }

// ---------- sound ----------
const SCALES = { maj: [0, 2, 4, 5, 7, 9, 11], min: [0, 2, 3, 5, 7, 8, 10], har: [0, 2, 3, 5, 7, 8, 11], dor: [0, 2, 3, 5, 7, 9, 10], phr: [0, 1, 3, 5, 7, 8, 10], lyd: [0, 2, 4, 6, 7, 9, 11] };
// lead: one character per 8th note. 1-9,a-g = scale degrees, '.' = hold, '-' = rest. ch: one chord degree per bar.
const SONGS = {
  title:  { bpm: 112, root: 60, sc: 'maj', ch: '1645', lead: '5.8.7.5.6.5.4.3.4.6.a.8.7.9.b.9.', dr: 'k.h.s.h.k.k.s.h.', w: 'p25' },
  dream:  { bpm: 72, root: 57, sc: 'lyd', ch: '1512', lead: '5...7.8.9...8...5...7.8.6.......', dr: '', w: 'triangle' },
  school: { bpm: 126, root: 62, sc: 'maj', ch: '1425', lead: '3-5-8-5-6.5.3.1.4-6-a-6-7.6.5.2.', dr: 'k.h.s.h.k.h.s.hh', w: 'p25' },
  sneak:  { bpm: 104, root: 57, sc: 'har', ch: '1141', lead: '1-3-5-4-3-1---7-8-7-5-6-5-3-1---', dr: 'k.....h.k...h...', w: 'p12' },
  gorgon: { bpm: 138, root: 52, sc: 'phr', ch: '1221', lead: '8.9.8.7.8.5...6.7.6.5.4.5.1.2.1.', dr: 'k.h.s.hhk.k.s.h.', w: 'p25' },
  dance:  { bpm: 124, root: 57, sc: 'dor', ch: '1474', lead: '5-58-7-5b-a8-7-54-46-8-67-9-b-9-', dr: 'k.h.s.h.k.h.s.hs', w: 'square' },
  chase:  { bpm: 172, root: 64, sc: 'maj', ch: '1546', lead: '1358585373b-b-9-4686864-6-8-a-c-', dr: 'k.hhs.hhk.hhs.ss', w: 'p25' },
  war:    { bpm: 152, root: 50, sc: 'min', ch: '1167', lead: '8-888-7-8-a-9-8-6-668-6-7-779-b-', dr: 'k.k.s.k.k.k.s.ss', w: 'square' },
  forge:  { bpm: 108, root: 55, sc: 'dor', ch: '1441', lead: '1-1-5---4-3-1---4-4-8---7-5-4-3-', dr: 'k...s...k.k.s.s.', w: 'p12' },
  hunt:   { bpm: 84, root: 59, sc: 'min', ch: '1634', lead: '5...3.....4.5...6...5.....3.2...', dr: '', w: 'triangle' },
  wise:   { bpm: 140, root: 57, sc: 'har', ch: '1451', lead: '1353b-a-9.8.7.8.464a-9-8.7.5.7.1', dr: 'k.h.s.h.k.h.s.h.', w: 'p25' },
  mirror: { bpm: 116, root: 61, sc: 'lyd', ch: '1235', lead: 'c-b-9-8-9-8-5-4-b-a-7-6-7-9-b-d-', dr: 'k.h.h.h.k.h.s.h.', w: 'p12' },
  garden: { bpm: 100, root: 60, sc: 'dor', ch: '1717', lead: '5.4.3.1.3.4.5...7.6.5.4.5.4.3.1.', dr: 'k.h...h.k.h.s.h.', w: 'triangle' },
  winter: { bpm: 60, root: 60, sc: 'min', ch: '1163', lead: '5...8...7...5...6...5...3.......', dr: '', w: 'triangle' },
  queen:  { bpm: 146, root: 53, sc: 'har', ch: '1625', lead: '1.5.8.7.8-9-a...6.8.a.8.7-9-b...', dr: 'k.h.s.h.k.k.s.hs', w: 'square' },
  sea:    { bpm: 134, root: 55, sc: 'dor', ch: '1374', lead: '1.3.5.8.7.5.3.5.7.9.b.9.8.6.4.6.', dr: 'k.h.s.h.k.h.s.h.', w: 'p25' },
  storm:  { bpm: 164, root: 52, sc: 'min', ch: '1634', lead: '8-8-7-8-5-5-3-5-a-a-9-8-9-b-9-7-', dr: 'k.k.s.h.k.k.s.ss', w: 'square' },
  king:   { bpm: 156, root: 57, sc: 'min', ch: '1674', lead: '1-5-8-9-a.9.8.7.6-8-a-c-b.9.7.9.', dr: 'k.hks.h.k.hks.hs', w: 'p25' },
  credits:{ bpm: 120, root: 60, sc: 'maj', ch: '1564', lead: '8.a.c.a.9.b.d.b.a.c.e.c.b.a.9.8.', dr: 'k.h.s.h.k.h.s.h.', w: 'p25' },
  hades:  { bpm: 96, root: 48, sc: 'phr', ch: '1121', lead: '1...2...1...5...4...2...1.......', dr: 'k.......k...k...', w: 'triangle' },
  unseen: { bpm: 148, root: 50, sc: 'har', ch: '1261', lead: '1-8-7-8-6-5-4-5-2-9-8-7-8-5-3-1-', dr: 'k.k.s...k.k.s.hh', w: 'p12' },
  bare:   { bpm: 128, root: 50, sc: 'min', ch: '1144', lead: '1---5---4---3---1---8---7---5---', dr: 'k...k...k...k.k.', w: 'triangle' },
  allout: { bpm: 176, root: 60, sc: 'maj', ch: '1564', lead: '5-8-c-a-9-b-e-d-c-a-8-a-b-9-7-9-', dr: 'k.hks.hkk.hks.ss', w: 'p25' },
  home:   { bpm: 78, root: 60, sc: 'maj', ch: '1645', lead: '5...3.5.8...7...6...4.6.5.......', dr: '', w: 'triangle' }
};
const DEG = '123456789abcdefg';
const Snd = {
  ctx: null, vol: 0.5, mute: false, song: null, step: 0, acc: 0, beat: 0,
  wake() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      try { this.ctx = new AC(); } catch (e) { return; }
      this.out = this.ctx.createGain(); this.out.connect(this.ctx.destination); this.setVol();
      const b = this.ctx.createBuffer(1, 22050, 44100), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.nb = b;
      const pw = duty => { const n = 24, re = new Float32Array(n), im = new Float32Array(n); for (let i = 1; i < n; i++) re[i] = 2 / (i * Math.PI) * Math.sin(Math.PI * i * duty); return this.ctx.createPeriodicWave(re, im); };
      this.w = { p25: pw(.25), p12: pw(.125) };
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  },
  setVol() { if (this.out) this.out.gain.value = this.mute ? 0 : this.vol; },
  tone(f, dur, type = 'square', v = .1, to, delay = 0) {
    const c = this.ctx; if (!c || c.state !== 'running' || G.fast) return;
    const t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
    if (this.w[type]) o.setPeriodicWave(this.w[type]); else o.type = type;
    o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
    g.gain.setValueAtTime(v, t); g.gain.linearRampToValueAtTime(v * .6, t + dur * .5); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.out); o.start(t); o.stop(t + dur + .02);
  },
  noise(dur, v = .1, hp = 800, delay = 0) {
    const c = this.ctx; if (!c || c.state !== 'running' || G.fast) return;
    const t = c.currentTime + delay, s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter();
    s.buffer = this.nb; s.loop = true; f.type = hp < 0 ? 'lowpass' : 'highpass'; f.frequency.value = Math.abs(hp);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
    s.connect(f); f.connect(g); g.connect(this.out); s.start(t); s.stop(t + dur);
  },
  play(name, rate = 1) { this.rate = rate; if (this.song === name) return; this.song = name; this.step = 0; this.acc = 0; this.beat = 0; },
  stop() { this.song = null; },
  tick() {
    const s = SONGS[this.song]; if (!s) return;
    this.acc += s.bpm * (this.rate || 1) / 900; // 16th notes per frame at 60fps
    while (this.acc >= 1) { this.acc--; this.onStep(s, this.step++); }
    this.beat = (this.step + this.acc) / 4;
  },
  onStep(s, n) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const sc = SCALES[s.sc], nt = d => { const k = ((d % 7) + 7) % 7; return 440 * Math.pow(2, (s.root + sc[k] + 12 * Math.floor(d / 7) - 69) / 12); };
    const bar = Math.floor(n / 16), len = 60 / s.bpm / 4, c = DEG.indexOf(s.ch[bar % s.ch.length]);
    if (n % 2 === 0) {
      const L = s.lead, i = (n / 2) % L.length, ch = L[i];
      if (DEG.includes(ch)) { let h = 1; while (L[(i + h) % L.length] === '.' && h < 8) h++; this.tone(nt(DEG.indexOf(ch)), len * 2 * h * .92, s.w, .07); }
      const slow = s.bpm < 90;
      if (!slow || n % 8 === 0) if (n % 4 !== 2 || !slow) this.tone(nt(c - 14 + (n % 8 === 4 ? 4 : 0)), len * (slow ? 7 : 1.8), 'triangle', .14);
    }
    const tri = [0, 2, 4, 7]; if (s.bpm >= 90 || n % 4 === 0) this.tone(nt(c + tri[n % 4] - (s.bpm < 90 ? 0 : 0)), len * .8, 'p12', .018);
    const d = s.dr[n % 16];
    if (d === 'k') { this.tone(150, .11, 'triangle', .28, 40); } else if (d === 's') this.noise(.11, .11, 1200); else if (d === 'h') this.noise(.03, .05, 6000);
  }
};
const SFX = {
  sword: () => Snd.noise(.07, .1, 2500), hit: () => { Snd.noise(.09, .16, 700); Snd.tone(220, .08, 'square', .1, 90); },
  ding: () => Snd.tone(1500, .07, 'square', .06, 1300), hurt: () => { Snd.tone(300, .22, 'square', .14, 70); Snd.noise(.15, .12, 400); },
  dodge: () => Snd.noise(.12, .07, 3500), spell: () => Snd.tone(700, .16, 'p25', .09, 1500), laser: () => Snd.tone(1800, .18, 'p12', .1, 300),
  parry: () => { Snd.tone(900, .08, 'p25', .13); Snd.tone(1350, .16, 'p25', .13, null, .06); },
  power: () => { [0, 4, 7, 12].forEach((s, i) => Snd.tone(330 * 2 ** (s / 12), .14, 'p25', .1, null, i * .04)); },
  warn: () => Snd.tone(1100, .06, 'square', .05), boom: () => { Snd.noise(.45, .3, -500); Snd.tone(90, .35, 'triangle', .3, 30); },
  zap: () => { Snd.noise(.2, .2, 3000); Snd.tone(1200, .18, 'square', .1, 60); }, die: () => { [0, 1, 2, 3, 4, 5].forEach(i => Snd.tone(500 - i * 70, .1, 'square', .11, null, i * .08)); },
  ok: () => Snd.tone(880, .05, 'p25', .07), move: () => Snd.tone(520, .03, 'p25', .05), bad: () => Snd.tone(140, .2, 'square', .1),
  heal: () => [0, 4, 7].forEach((s, i) => Snd.tone(523 * 2 ** (s / 12), .1, 'p25', .1, null, i * .07)),
  item: () => [0, 4, 7, 12, 7, 12, 16].forEach((s, i) => Snd.tone(523 * 2 ** (s / 12), .13, 'p25', .11, null, i * .1)),
  bell: () => { Snd.tone(784, .5, 'p12', .13); Snd.tone(1568, .4, 'triangle', .1); }, blip: p => Snd.tone(p, .025, 'p25', .035), step: () => Snd.noise(.02, .03, 2000),
  win: () => [0, 0, 0, 5, 9, 12].forEach((s, i) => Snd.tone(392 * 2 ** (s / 12), .16, 'p25', .12, null, i * .1)), flip: () => { Snd.tone(400, .1, 'p25', .1, 800); Snd.tone(800, .12, 'p25', .1, 400, .1); }
};
const sfx = (n, a) => SFX[n] && SFX[n](a);

// ---------- game state and saving ----------
const G = { paused: false, canPause: false, path: null, next: 0, items: {}, tr: {}, un: {}, deaths: 0, frames: 0, fast: false, draw: null, shake: 0 };
const PATHS = ['zeus', 'poseidon', 'hades'];
const SAVE = 'a-weird-day-at-school';
const Store = {
  get() { try { return JSON.parse(localStorage.getItem(SAVE)); } catch (e) { return null; } },
  set(o) { try { localStorage.setItem(SAVE, JSON.stringify(o)); return true; } catch (e) { return false; } }
};
function saveGame() { const o = Store.get() || {}; Object.assign(o, { path: G.path, next: G.next, deaths: G.deaths, frames: G.frames }); return Store.set(o); }
// Continue code: 6 bits of progress plus a 14 bit check, written as four letters.
const B32 = 'BCDFGHJKLMNPQRSTVWXYZ23456789AEU';
const chk = v => { let h = 0x9e37; for (let i = 0; i < 5; i++) h = (h * 31 + v * 977 + i * 131) & 0x3fff; return h; };
function makeCode(path, next) { const v = PATHS.indexOf(path) + 3 * next, n = ((v ^ (chk(v) & 63)) << 14) | chk(v); let s = ''; for (let i = 3; i >= 0; i--) s += B32[n >> (i * 5) & 31]; return s; }
function readCode(s) { s = s.toUpperCase(); for (let n = 0; n <= 13; n++) for (const p of PATHS) if (makeCode(p, n) === s) return { path: p, next: n }; return null; }

// ---------- dialogue ----------
const UI = { dlg: null, menu: null, fade: 0, toast: null };
function* wait(n) { while (n-- > 0) yield; }
function* fadeTo(v, n = 24) { const a = UI.fade; for (let i = 1; i <= n; i++) { UI.fade = a + (v - a) * i / n; yield; } }
function* say(who, text) {
  const c = CAST[who], thought = who === 'THINK', nar = who === '*';
  const pages = [], rows = wrap(text, nar ? 36 : 30);
  for (let i = 0; i < rows.length; i += 4) pages.push(rows.slice(i, i + 4));
  for (const pg of pages) {
    const total = pg.join('').length; const d = UI.dlg = { who, pg, n: 0, done: false, t: 0 };
    while (d.n < total) {
      yield; d.t++;
      if (K.hit.ok || K.hit.dodge) { d.n = total; break; }
      const o = Math.floor(d.n); d.n += .7; if (Math.floor(d.n) > o && Math.floor(d.n) % 3 === 0 && !nar) sfx('blip', c ? c.pitch : 420);
    }
    d.n = total; d.done = true;
    do { yield; d.t++; } while (!(K.hit.ok || K.hit.dodge));
    sfx('ok');
  }
  UI.dlg = null; K.hit = {}; K.q = {};
}
function* talk(...a) { for (const [w, t] of a) yield* say(w, t); }
function* choose(opts, title) {
  const m = UI.menu = { opts, i: 0, title }; yield; yield;
  for (;;) {
    yield;
    if (K.hit.up) { m.i = (m.i + opts.length - 1) % opts.length; sfx('move'); }
    if (K.hit.down) { m.i = (m.i + 1) % opts.length; sfx('move'); }
    if (K.hit.ok) { sfx('ok'); UI.menu = null; K.hit = {}; return m.i; }
  }
}
function drawUI() {
  const d = UI.dlg;
  if (d) {
    const nar = d.who === '*', y = SH - 70, c = CAST[d.who === 'THINK' ? 'REMY' : d.who];
    R('#000', 4, y, SW - 8, 66); R('#f8f8f8', 6, y + 2, SW - 12, 62); R('#101020', 8, y + 4, SW - 16, 58);
    let tx = 16, ty = y + 12, n = Math.floor(d.n);
    if (!nar && UI.noface) { } else if (!nar) {
      drawPortrait(d.who === 'THINK' ? 'REMY' : d.who, 12, y + 8, !d.done && d.t % 12 < 6 && d.who !== 'THINK'); tx = 68; ty = y + 21;
      T(castName(d.who === 'THINK' ? 'REMY' : d.who) + (d.who === 'THINK' ? ' (thinking)' : ''), tx, y + 9, c.col || '#f8d840');
    }
    for (const l of d.pg) { if (n <= 0) break; T(l.slice(0, n), tx, ty, nar ? '#b8c8f8' : d.who === 'THINK' ? '#c8d8e8' : '#fff'); n -= l.length; ty += 10; }
    if (d.done && d.t % 40 < 26) T('>', SW - 20, SH - 16, '#f8d840');
  }
  const m = UI.menu;
  if (m) {
    const h = m.opts.length * 14 + (m.title ? 18 : 6) + 6, w = Math.max(...m.opts.map(o => plain(o).length), m.title ? m.title.length : 0) * 8 + 40, x = (SW - w) / 2, y = m.y || (SH - h) / 2;
    R('#000', x - 2, y - 2, w + 4, h + 4); R('#f8f8f8', x, y, w, h); R('#101020', x + 2, y + 2, w - 4, h - 4);
    let yy = y + 9; if (m.title) { TC(m.title, yy - 1, '#f8d840'); yy += 14; }
    m.opts.forEach((o, i) => { T(o, x + 24, yy + i * 14, i === m.i ? '#fff' : '#8890a8'); if (i === m.i) T('>', x + 10, yy + i * 14, '#f85858'); });
  }
  if (UI.fade > 0) { cx.globalAlpha = Math.min(1, Math.ceil(UI.fade * 5) / 5); R('#000', 0, 0, SW, SH); cx.globalAlpha = 1; }
  if (UI.toast) { const t = UI.toast; const w = plain(t.s).length * 8 + 12; R('#000', SW - w - 4, 20, w, 14); T(t.s, SW - w + 2, 23, '#80f0a0'); if (--t.t <= 0) UI.toast = null; }
}
const toast = s => UI.toast = { s, t: 140 };

// ---------- loop ----------
let scene = null, last = 0, acc = 0;
function tick() {
  pollInput();
  if (K.hit.mute && !UI.typing) { Snd.mute = !Snd.mute; Snd.setVol(); }
  if (G.canPause && K.hit.pause) { G.paused = !G.paused; sfx('ok'); K.hit = {}; }
  if (G.paused) { pauseTick(); return; }
  G.frames++; Snd.tick(); if (G.shake > 0) G.shake--;
  const r = scene.next(); if (r.done) scene = mainFlow();
}
function render() {
  cx.save(); R('#000', 0, 0, SW, SH);
  if (G.shake > 0) cx.translate(ri(-2, 2), ri(-2, 2));
  if (G.draw) G.draw(); cx.restore();
  drawUI(); if (G.paused) drawPause();
}
function frame(t) {
  requestAnimationFrame(frame); if (G.manual) return;
  acc += Math.min(100, t - last); last = t; let n = 0;
  while (acc >= 1000 / 60 - .5 && n < 5) { tick(); acc -= 1000 / 60; n++; }
  if (n) render();
}
