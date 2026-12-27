'use strict';
// Part 2: trials 7 to 12.

const fan = (w, f, n, spread, sp, o) => { const a = ang({ x: f.x, y: f.y - 8 }, { x: w.P.x, y: w.P.y - 6 }); for (let i = 0; i < n; i++) w.shot(f.x, f.y - 8, a + (i - (n - 1) / 2) * spread, sp, o); };
const radial = (w, x, y, n, sp, off = 0, o) => { for (let i = 0; i < n; i++) w.shot(x, y, off + i * TAU / n, sp, o); };

// ---------- 7. history ----------
const MOVES = { sword: 'SWORD', thrust: 'THRUST', spell: 'LASER', parry: 'LID', power: 'POWER' };
function* owens() {
  yield* meet('owens', 'library', [['owens', { zeus: 'I heard about Ms. Gorman. The last boy who tried that had to borrow my shield.', poseidon: 'You got Ms. Gorman to TALK? Nobody has tried that in three thousand years. Semesters. Three thousand semesters.', hades: 'You lied to Ms. Gorman and strolled out. I had a favourite from Ithaca just like you. Ithaca, New York. Obviously.' }[G.path]], ['owens', G.path === 'hades' ? 'Five of my books are still out after dark. I will be walking around with a lantern. I am sure nobody would try to take them.' : 'Find me five books. The library will try to stop you.']]); Snd.play('wise', .85);
  if (G.path === 'hades') yield* heistH(); else { if (G.path === 'poseidon' || !G.replay) {
  const C = 9, Rw = 5, cxy = (i) => ({ x: 16 + i % C * 32 + 16, y: 74 + (i / C | 0) * 32 + 16 }), cell = p => clamp((p.x - 16) / 32 | 0, 0, C - 1) + C * clamp((p.y - 74) / 32 | 0, 0, Rw - 1);
  const nb = i => { const o = [], x = i % C, y = i / C | 0; if (x) o.push(i - 1); if (x < C - 1) o.push(i + 1); if (y) o.push(i - C); if (y < Rw - 1) o.push(i + C); return o; };
  const route = (blk, a, b) => { const pr = { [a]: -1 }, q = [a]; while (q.length) { const c = q.shift(); if (c === b) { const r = []; let k = b; while (k !== -1) { r.unshift(k); k = pr[k]; } return r; } for (const n of nb(c)) if (!(n in pr) && !blk.has(n)) { pr[n] = c; q.push(n); } } return null; };
  const layout = (a, b) => { for (let k = 0; k < 400; k++) { const s = new Set(); while (s.size < 18) { const c = ri(0, 44); if (c !== a && c !== b) s.add(c); } const r = route(s, a, b); if (r && r.length > 5) return s; if (r && k > 200) return s; } return new Set(); };
  yield* phase({
    ck0: 3, room: 'library', px: 32, py: 216, T: 76, B: 232, L: 20, R: 300, goal: w => 'BOOKS ' + w.n + '/5', start: w => w.say("THE SHELVES MOVE. RED SHADOWS SHOW WHERE. THE OWL KNOWS THE WAY.", 260),
    setup(w) {
      w.n = G.ck; const far = a => { let b; const A = cxy(a); do { b = ri(0, 44); } while (Math.hypot(cxy(b).x - A.x, cxy(b).y - A.y) < 130); return b; };
      w.put = s => { w.blk = s; w.solids = [...s].map(i => { const c = cxy(i); return { x: c.x - 16, y: c.y - 14, w: 32, h: 28, draw: () => { R('#301808', c.x - 16, c.y - 26, 32, 42); R('#603818', c.x - 15, c.y - 25, 30, 40); for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) R(['#a83838', '#3858a0', '#388050', '#b08830', '#704890'][(i * 7 + k * 3 + r) % 5], c.x - 13 + k * 4.4, c.y - 23 + r * 12, 3, 10); } }; }); };
      w.bk = far(cell(w.P)); w.put(layout(cell(w.P), w.bk)); w.nx = null; w.cy = 420; w.owl = null;
      w.newOwl = blk => { const r = route(blk, cell(w.P), w.bk); if (r) w.owl = { r: r.map(cxy), k: 0 }; }; w.newOwl(w.blk);
    },
    tick(w) {
      const p = w.P; w.cy--; if (w.cy === 120) { w.nx = layout(cell(p), w.bk); w.newOwl(w.nx); Snd.noise(.8, .1, -300); }
      if (w.cy <= 0) { w.cy = 400 - w.n * 20; w.put(w.nx); w.nx = null; sfx('boom'); G.shake = 6; const c = cell(p); if (w.blk.has(c)) { w.hurt(1, null, 'zone'); const o = nb(c).concat(...nb(c).map(nb)).find(i => !w.blk.has(i)); if (o !== undefined) { const q = cxy(o); p.x = q.x; p.y = q.y + 2; } } else { const q = cxy(c); p.x = clamp(p.x, q.x - 9, q.x + 9); p.y = clamp(p.y, q.y - 7, q.y + 11); } }
      const b = cxy(w.bk); if (dist(p, b) < 15) { G.ck = ++w.n; sfx('heal'); w.puff(b.x, b.y, '#f8e080', 14); if (w.n >= 5) return w.win(); let k, A = cxy(cell(p)); let g = 0; do { k = ri(0, 44); g++; } while (g < 300 && (w.blk.has(k) || Math.hypot(cxy(k).x - A.x, cxy(k).y - A.y) < 110)); w.bk = k; w.newOwl(w.blk); }
      if (w.t % (130 - w.n * 10) === 0) { const s = ri(0, 1), y = clamp(p.y - 6 + rnd(-12, 12), 80, 226); w.zone({ s: 'l', x: s ? 316 : 4, y, x2: s ? 4 : 316, y2: y, w: 1, warn: 30, on: 1, dmg: 0, quiet: 1, col: '#f8f8f8', fire: () => { w.shot(s ? 316 : 4, y, s ? Math.PI : 0, 3, { fly: 1, cut: 1, r: 4, draw: q => { const d = Math.sign(q.vx); line('#f8f8f8', q.x - d * 6, q.y - 4, q.x + d * 6, q.y); line('#c0c8d8', q.x - d * 6, q.y + 3, q.x + d * 6, q.y); line('#f8f8f8', q.x - d * 6, q.y - 4, q.x - d * 3, q.y); } }); sfx('dodge'); } }); }
      const o = w.owl; if (o) { o.k += .09; if (o.k >= o.r.length - 1) w.owl = null; }
    },
    under(w) { if (w.nx) for (const i of w.nx) { const c = cxy(i); cx.globalAlpha = w.t % 12 < 6 ? .5 : .3; R('#c02020', c.x - 15, c.y - 13, 30, 28); cx.globalAlpha = 1; } const b = cxy(w.bk), y = b.y - 4 + Math.sin(w.t / 12) * 2; disc('#f8f0a0', b.x, y, 9); R('#a02828', b.x - 6, y - 5, 12, 10); R('#f8f8f0', b.x - 5, y + 3, 10, 1); R('#f0c840', b.x - 2, y - 2, 4, 3); },
    over(w) { const o = w.owl; if (o) { const i = Math.floor(o.k), f = o.k - i, a = o.r[i], c = o.r[i + 1] || a; px('owl', a.x + (c.x - a.x) * f, a.y + (c.y - a.y) * f - 6, { alpha: .75, flash: true }); } }
  });
  } yield* scene2('owens', 'library', [['owens', 'Good. Now show me how you think. I never fall for the same trick twice in a row.']]); Snd.play('wise', 1.05);
  G.used = {}; const LT = Object.keys(MOVES);
  const boss = (w, o) => w.add({ cast: 'owens', x: 160, y: 90, r: 9, boss: 1, bar: true, ...o, ai: function* (f, w) { const q = o.fast || .8; for (;;) { const k = ri(0, 3); const tx = clamp(w.P.x + pick([-80, 80, -60, 60]), 24, 296), ty = clamp(w.P.y + pick([-50, 50]), 74, 224); yield* goTo(f, tx, ty, 1.7 * q); face(f, w.P);
    if (k === 0) { const a = ang(f, w.P); f.sp = a; yield* tell(f, 26 / q | 0); sfx('sword'); yield* lunge(f, ang(f, w.P), 5.4, 17, w); f.sp = null; yield* wait(44 / q); }
    else if (k === 1) { yield* tell(f, 24); for (let i = 0; i < 3; i++) { fan(w, f, 1, 0, 2.7 * q, { col: '#d0d8f8', r: 4, pdmg: 3 }); sfx('spell'); yield* wait(14); } yield* wait(30); }
    else if (k === 2) { yield* tell(f, 26); fan(w, f, 5, .28, 2.5 * q, { col: '#f0d060', r: 4 }); sfx('spell'); yield* wait(46); }
    else { yield* tell(f, 26); for (const s of [-1, 1]) w.shot(f.x + s * 12, f.y - 16, -Math.PI / 2 + s, 2, { r: 6, cut: 1, life: 230, refl: false, up: s => { const a = Math.atan2(w.P.y - 8 - s.y, w.P.x - s.x), c = Math.atan2(s.vy, s.vx), d = Math.atan2(Math.sin(a - c), Math.cos(a - c)), n = c + clamp(d, -.045, .045); s.vx = Math.cos(n) * 1.4; s.vy = Math.sin(n) * 1.4; }, draw: s => px('owl', s.x, s.y) }); yield* wait(60); } } },
    draw(f, w) { drawPerson('owens', f.x, f.y, f.dir, f.moving ? 1 + (w.t >> 3 & 1) : 0, { flash: f.flash }); if (f.sp !== null && f.sp !== undefined) { const a = f.lunge ? f.sp : ang(f, w.P); drawSword(f.x, f.y - 8, a, 34, '#e0e0f0'); } const b = o.block(); T(b, clamp(f.x - b.length * 4, 2, 318 - b.length * 8), f.y - 47, '#f88080', '#000'); } });
  yield* phase({
    room: 'library', px: 160, py: 200, start: w => w.say('SHE BLOCKS WHATEVER HIT HER LAST. MIX SWORD, THRUST (HOLD Z), LASER, LID AND POWER.', 320),
    setup(w) { w.lastm = null; w.g = boss(w, { hp: 75, block: () => w.lastm ? 'X ' + MOVES[w.lastm] : '', guard: t => t === w.lastm, onguard: () => { if (w.t % 3 === 0) w.say('"YOU JUST DID THAT."', 50); }, onhit: (d, t) => { w.lastm = t; G.used[t] = (G.used[t] || 0) + 1; } }); }, tick(w) { if (w.g.dead) w.win(); }
  });
  if (G.path === 'zeus') {
    yield* scene2('owens', 'library', [['owens', 'Your father fights like that. All thunder, no plan. Forget I said father.'], ['*', 'Two suits of armour step down from the shelves and stand beside her.'], ['owens', 'What do you do when it is not a duel?']]);
    yield* phase({
      tag: 'armour', room: 'library', px: 160, py: 205, start: w => w.say('THE ARMOUR GETS UP AGAIN. SHE DOES NOT. SPARK HITS ALL OF THEM (V).', 280),
      setup(w) {
        w.lastm = null; const arm = (x, y) => { const f = w.add({ arm: 1, x, y, hp: 5, r: 8, ai: chaser({ sp: .7, wind: 28, rest: 60 }), draw(f) { drawPerson('ward', f.x, f.y, f.dir, f.moving ? 1 + (w.t >> 3 & 1) : 0, { tint: 'stone', god: true, flash: f.flash }); drawSword(f.x + 6, f.y - 8, f.lunge ? ang(f, w.P) : -1.2, 18, '#c0c0c8'); }, die(q) { w.puff(q.x, q.y - 6, '#a0a0a8', 16, 2); w.run((function* () { yield* wait(380); if (w.g.dead) return; w.puff(x, y, '#d0d0e0', 14); arm(x, y); })()); } }); return f; };
        arm(50, 90); arm(270, 90); w.g = boss(w, { hp: 48, fast: .85, block: () => w.lastm ? 'X ' + MOVES[w.lastm] : '', guard: t => t === w.lastm, onguard: () => { if (w.t % 3 === 0) w.say('"YOU JUST DID THAT."', 50); }, onhit: (d, t) => { w.lastm = t; G.used[t] = (G.used[t] || 0) + 1; } });
      }, tick(w) { if (w.g.dead) w.win(); }
    });
  }
  const least = LT.slice().sort((a, b) => (G.used[a] || 0) - (G.used[b] || 0))[0], most = LT.slice().sort((a, b) => (G.used[b] || 0) - (G.used[a] || 0))[0];
  yield* scene2('owens', 'library', [['owens', 'You like your ' + { sword: 'sword', thrust: 'javelin', spell: 'laser', parry: 'lid', power: 'mysterious power' }[most] + ' very much. One more touch. But only with the move you have trusted least.']]);
  yield* phase({
    room: 'library', px: 160, py: 200, start: w => w.say('WHICH MOVE DID YOU USE LEAST?', 200), setup(w) { let miss = 0; w.g = boss(w, { hp: 1, fast: .95, block: () => miss > 5 ? 'TRY ' + MOVES[least] : '?', guard: t => t !== least && t !== 'ribbon', onguard: t => { miss++; w.say(miss > 5 ? '"TRY YOUR ' + MOVES[least] + '."' : '"I EXPECTED THE ' + (MOVES[t] || 'THAT') + '."', 60); } }); }, tick(w) { if (w.g.dead) w.win(); }
  });
  }
  const book = () => { R('#f0e8d0', 116, 48, 88, 66); R('#c8b890', 159, 48, 2, 66); R('#a07040', 120, 54, 36, 50); drawPerson('ward', 138, 98, 0, 0, { god: true, noShadow: 1 }); R('#80b0e8', 128, 78, 1, 4); T('GREEK', 163, 58, '#803030'); T('MYTHS', 163, 68, '#803030'); for (let i = 0; i < 4; i++) R('#a09880', 164, 82 + i * 6, 34, 2); };
  const s = yield* scene2('owens', 'library', [['*', 'A book falls open: GREEK MYTHS.']], { t: { x: 230, y: 130, dir: 2 } }); void s; S.over = book;
  yield* talk(['REMY', "That's Coach Ward."], ['owens', "That's a two-thousand-year-old painting."], ['REMY', "That's Coach Ward CRYING."]); S.over = null;
  yield* talk(['*', 'She closes the book.'], ['owens', 'I could tell you who your other parent is. But people who are handed answers stop looking. And you have just started.']);
}

// ---------- 8. art ----------
function* lovett() {
  yield* meet('lovett', 'art', [['REMY', 'Can I ask you something? How old are you?'], ['lovett', "Twenty-nine, darling. I've been twenty-nine since the sea was new. Now, self-portraits!"], ['*', 'Six painted copies of you step out of their frames.'], ['lovett', 'Five are flattering you perfectly. One is always a beat late. Which one is the fake?']]); Snd.play('mirror');
  yield* phase({
    room: 'art', px: 160, py: 150, nopower: true, goal: w => 'FOUND ' + w.n + '/5', start: w => w.say('MOVE AND WATCH THEM MOVE. HIT THE ONE THAT IS LATE.', 240),
    setup(w) {
      w.n = G.replay ? 3 : 0; w.hist = []; w.lightT = 0; const HM = [[60, 96], [160, 90], [260, 96], [60, 200], [160, 206], [260, 200]];
      w.deal = () => { for (const f of w.foes) f.dead = true; w.foes = []; w.hist = []; w.o = { x: w.P.x, y: w.P.y }; const late = ri(0, 5), D = [34, 30, 26, 22, 19][w.n]; HM.forEach((h, i) => w.add({ x: h[0], y: h[1], hp: 1, r: 8, free: 1, touch: false, harmless: 1, i, late: i === late, guard() { return i !== late; }, onguard() { if (w.lock > 0) return; w.lock = 50; w.P.inv = 0; w.hurt(1, null, 'x'); w.num(this.x, this.y - 30, 'THAT WAS ME!', '#f88080'); w.run((function* () { yield* wait(30); w.deal(); })()); }, die(f) { w.n++; w.puff(f.x, f.y - 8, '#f060a0', 24, 2.4); w.puff(f.x, f.y - 8, '#60c0f0', 24, 2.4); sfx('win'); if (w.n >= 5) return w.win(); w.say(['', 'ONE!', 'TWO! LIGHTS, PLEASE!', 'THREE! FASTER!', 'FOUR! ALMOST ART!'][w.n], 80); w.run((function* () { yield* wait(50); w.deal(); })()); },
        up(f) { const k = w.hist.length - 1 - (f.late ? D : 0), q = w.hist[Math.max(0, k)] || { x: w.P.x, y: w.P.y, d: 0, m: 0 }; f.x = h[0] + clamp((q.x - w.o.x) * .45, -40, 40); f.y = h[1] + clamp((q.y - w.o.y) * .45, -26, 26); f.dir = q.d; f.mv = q.m; }, draw(f) { drawPerson('REMY', f.x, f.y, f.dir || 0, f.mv ? 1 + (w.t >> 3 & 1) : 0, { flash: f.flash }); } })); };
      w.deal(); w.lv = { x: 160, y: 58 };
    },
    tick(w) { if (w.lock > 0) w.lock--; const p = w.P; w.hist.push({ x: p.x, y: p.y, d: p.dir, m: p.moving }); if (w.hist.length > 60) w.hist.shift(); if (w.t % (150 - w.n * 12) === 0) { const c = pick(['#f04080', '#40a0f0', '#f0c030', '#60c860']); w.zone({ x: clamp(p.x + rnd(-20, 20), 20, 300), y: clamp(p.y + rnd(-14, 14), 70, 226), r: 19, warn: 42, on: 14, col: c, sfx: 'hit' }); if (w.n > 2) w.zone({ x: rnd(30, 290), y: rnd(80, 220), r: 19, warn: 42, on: 14, col: c, quiet: 1 }); } },
    over(w) { if (w.n >= 2 && !w.result) { const ls = [0, 1, 2].map(i => [160 + Math.sin(w.t / (70 + i * 13) + i * 2) * 120, 146 + Math.cos(w.t / (55 + i * 9) + i) * 60, 46]); ls.push([w.P.x, w.P.y - 6, 26]); for (let y = TOP; y < SH; y += 4) for (let x = 0; x < SW; x += 4) if (!ls.some(l => (l[0] - x) ** 2 + (l[1] - y) ** 2 < l[2] * l[2])) { cx.fillStyle = 'rgba(16,8,32,.82)'; cx.fillRect(x, y, 4, 4); } } }
  });
  yield* scene2('lovett', 'art', [['lovett', 'You know yourself. Most people need centuries.'], ['lovett', "And Remy? Somebody made all of this for you. No, I won't say who. I never spoil a love story."]]);
}

// ---------- 9. earth science ----------
function* fields() {
  yield* meet('fields', 'green', [['fields', "Close the greenhouse door. It's winter until my Penny comes home."], ['REMY', 'You mean she comes home when winter ends?'], ['fields', "No, dear. I don't."], ['fields', 'This one is only a seedling. It has a long year ahead. Keep it alive.']]);
  const SN = ['SPRING', 'SUMMER', 'AUTUMN', 'WINTER'], LEN = [1080, 1080, 1080, 1320];
  yield* phase({
    ck0: 2, room: 'green', px: 160, py: 190, goal: w => SN[w.sn], start: w => w.say('PROTECT THE SEEDLING.', 160),
    setup(w) {
      w.sn = G.ck; w.st = 0; w.php = 14; w.sd = { x: 160, y: 146 }; w.warm = 100; w.snow = []; for (let i = 0; i < 60; i++) w.snow.push([rnd(0, 320), rnd(40, 240), rnd(.3, 1)]); Snd.play('garden');
      w.bite = (n = 1) => { if (w.result || w.phit > 0) return; w.phit = 50; if (!G.god) w.php -= n * EZ; sfx('bad'); w.puff(160, 140, '#70c850', 8); if (w.php <= 0) { w.say('THE SEEDLING...', 60); w.P.hp = 0; } };
    },
    tick(w) {
      w.st++; if (w.phit > 0) w.phit--; const s = w.sn, p = w.P, sd = w.sd;
      if (w.st > LEN[s]) { if (s === 3) return w.win(); G.ck = ++w.sn; w.st = 0; for (const f of w.foes) { w.puff(f.x, f.y, '#fff', 6); } w.foes = []; w.shots = []; w.zones = []; w.php = Math.min(14, w.php + 4); sfx('flip'); w.say(['', 'SUMMER. IT SPREADS.', 'AUTUMN. HOLD ON.', 'WINTER.'][w.sn], 120); if (w.sn === 3) Snd.play('winter'); }
      const left = LEN[s] - w.st;
      if (s === 0 && left > 150 && w.st % (Math.max(80, 125 - (w.st / 30 | 0)) / EZ * .7 | 0) === 1) { const a = rnd(0, TAU); w.add({ px: 'bird', x: 160 + Math.cos(a) * 190, y: 146 + Math.sin(a) * 130, hp: 1, r: 8, free: 1, z: ri(0, 1), up(f) { const b = Math.atan2(sd.y - f.y, sd.x - f.x) + Math.sin(f.t / 14) * (f.z ? .9 : .3); f.x += Math.cos(b) * (1 + f.z * .4) * EZ; f.y += Math.sin(b) * (1 + f.z * .4) * EZ; if (Math.hypot(f.x - sd.x, f.y - sd.y) < 11) { w.bite(); f.dead = true; } }, draw(f) { px('bird', f.x, f.y - 8 + Math.sin(f.t / 5) * 2, { flash: f.flash }); } }); }
      if (s === 1 && left > 100 && w.st % 210 === 20) { const a = rnd(0, TAU), n = 1 + (w.st > 500); for (let i = 0; i < n; i++) w.add({ x: clamp(160 + Math.cos(a + i * 2.4) * 140, 16, 304), y: clamp(146 + Math.sin(a + i * 2.4) * 86, 66, 230), hp: 3, r: 9, anchored: 1, heavy: 1, blood: '#f8a030', up(f) { const b = Math.atan2(sd.y - f.y, sd.x - f.x); f.x += Math.cos(b) * .5 * EZ; f.y += Math.sin(b) * .5 * EZ; if (f.t % 220 === 0 && w.foes.length < 5) w.add({ ...f, x: f.x + rnd(-30, 30), y: f.y + rnd(-24, 24), hp: 2, t: 1, gen: null }); if (Math.hypot(f.x - sd.x, f.y - sd.y) < 14) w.bite(); }, draw(f) { const k = w.t / 6 + f.x; for (let i = -2; i < 3; i++) { const h = 10 + Math.sin(k + i * 2) * 5 - Math.abs(i) * 2; R('#e03818', f.x + i * 4 - 2, f.y - h, 4, h + 2); R('#f8a030', f.x + i * 4 - 1, f.y - h * .6, 2, h * .6 + 1); } R(f.flash ? '#fff' : '#f8f080', f.x - 2, f.y - 4, 4, 5); } }); }
      if (s === 1 && w.st % 150 === 90) w.zone({ x: p.x, y: p.y, r: 22, warn: 50, on: 12, col: '#f88030', sfx: 'boom' });
      if (s === 2) { w.gust = Math.sin(w.st / 90) * 1.1; w.dirW = w.gust > 0 ? 1 : -1; if (p.dash <= 0) w.move(p, w.gust * (p.blk ? .3 : .8), 0); if (left > 90 && w.st % (Math.max(44, 60 - (w.st / 90 | 0)) / EZ * .7 | 0) === 0) { const d = w.dirW, aim = Math.random() < .4, y = aim ? 146 + rnd(-8, 8) : rnd(70, 226), big = Math.random() < .3; w.shot(d > 0 ? -4 : 324, y, d > 0 ? 0 : Math.PI, big ? 2.1 : 2.9, { r: big ? 7 : 4, cut: 1, seedy: 1, draw: q => { const a = w.t / 8 + q.y, c = big ? '#805030' : pick(['#d07828', '#b84820', '#e0a030']); if (big) { line(c, q.x - Math.cos(a) * 9, q.y - Math.sin(a) * 9, q.x + Math.cos(a) * 9, q.y + Math.sin(a) * 9, 4); } else { R(c, q.x - 4, q.y - 2, 8, 5); R('#603010', q.x - 4, q.y, 8, 1); } } }); } for (const q of w.shots) if (q.own === 'foe' && Math.hypot(q.x - sd.x, q.y - sd.y + 4) < 12) { q.life = 0; w.bite(); } }
      if (s === 3) { const d = dist(p, sd); w.warm = clamp(w.warm + (d < 27 ? .35 : -.38), 0, 100); if (w.warm <= 0) w.bite(); const L = { 200: 'IT IS SO QUIET.', 420: 'NOTHING IS COMING.', 660: 'SOMEBODY LEFT THE DOOR OPEN. IT WOULD BE WARM IN THE HALL.', 940: 'IT LEANS TOWARDS YOU.', 1220: 'STAY A LITTLE LONGER.' }[w.st]; if (L) w.say(L, 170, '#c8e0f8'); }
    },
    items: w => [[146, () => { const s = w.sn, h = 10 + s * 5 + w.st / LEN[s] * 4; R('#583818', 148, 144, 24, 7); R('#704820', 150, 142, 20, 4); if (s === 3 && w.warm < 40 && w.t % 4 < 2) return; R(w.phit > 20 ? '#fff' : '#58a040', 159, 144 - h, 2, h); for (let i = 0; i <= s; i++) { R('#70c850', 153 - i, 142 - h + i * 7, 6 + i, 3); R('#88e060', 161, 139 - h + i * 7, 6 + i, 3); } if (s === 2) R('#f0a030', 156, 138 - h, 8, 5); if (s === 3) { R('#f8f8f8', 154, 139 - h, 12, 2); } }]],
    under(w) { const c = ['#a0f0a0', '#f8a030', '#d08030', '#c0d8f8'][w.sn]; cx.globalAlpha = w.sn === 3 ? .35 : .12; R(c, 0, TOP, SW, SH); cx.globalAlpha = 1; if (w.sn === 3) ring('#f8d080', 160, 146, 27); R('#000', 134, 153, 52, 5); R(w.sn === 3 ? '#f8a040' : '#60d060', 135, 154, 50 * (w.sn === 3 ? w.warm / 100 : w.php / 14), 3); },
    over(w) { if (w.sn === 3) for (const q of w.snow) { q[1] += q[2]; q[0] += Math.sin(w.t / 40 + q[2] * 9) * .4; if (q[1] > SH) q[1] = 40; R('#fff', q[0], q[1], q[2] > .7 ? 2 : 1, q[2] > .7 ? 2 : 1); } }
  });
  yield* scene2('fields', 'green', [['fields', 'You stayed. When there was nothing to fight, you stayed.'], ['fields', "Penny left this behind. I can't look at it."], ['REMY', "Mrs. Fields... is your daughter's name really Penny?"], ['fields', "It's short for something."]]);
}

// ---------- 10. principal ----------
function* june() {
  yield* meet('june', 'office', [['june', 'Another one. And this one brought a sword to school.'], ['REMY', 'Another what?'], ['june', 'Detention.'], ['*', 'The school mascot climbs out of its trophy case.']]); Snd.play('queen');
  const desk = (w, x, y) => { const b = { x: x - 15, y: y - 9, w: 30, h: 17, hp: 1, draw: () => { R('#201008', x - 16, y - 13, 32, 22); R('#805028', x - 15, y - 12, 30, 12); R('#603818', x - 15, y, 30, 8); R('#f0f0e0', x - 8, y - 10, 8, 6); } }; w.solids.push(b); return b; };
  const hera = w => w.add({ cast: 'june', x: 160, y: 62, vuln: false, touch: false, harmless: 1, free: 1, up(f) { f.dir = 0; } });
  if (G.path === 'zeus') yield* maresZ(hera); else if (G.path === 'hades') yield* lionHydraH(hera); else {
  yield* phase({
    room: 'office', px: 160, py: 210, T: 74, start: w => w.say('NOTHING CUTS ITS HIDE. MAKE IT HIT THE FURNITURE.', 240),
    setup(w) {
      hera(w); const spots = [[60, 100], [260, 100], [110, 160], [210, 160], [50, 210], [270, 210]]; spots.forEach(q => desk(w, q[0], q[1]));
      w.g = w.add({ x: 160, y: 100, hp: 44, r: 12, hh: 7, boss: 1, bar: 'SCHOOL MASCOT', dmg: 1, blood: '#f0a030', guard() { return !(this.stun > 0); }, onguard() { if (w.t % 2) w.say('IT DOES NOT EVEN NOTICE', 40); }, draw(f) { px('lion', f.x, f.y - 8, { k: 1.5, flip: f.flip, flash: f.flash }); },
        ai: function* (f, w) { let c = 0; for (;;) { let n = 50; while (n--) { const a = ang(f, w.P); f.flip = Math.cos(a) > 0; w.move(f, Math.cos(a) * .7, Math.sin(a) * .7); yield; } if (c++ % 4 === 3) { yield* tell(f, 34); for (let i = 1; i < 5; i++) w.zone({ s: 'f', x: f.x, y: f.y, r: i * 30, warn: i * 13, on: 6, sfx: 'boom', f: (p, z) => Math.abs(dist(p, z) - z.r) < 10, draw: z => ring(z.t >= z.warn ? '#f8b040' : '#806020', z.x, z.y, z.r) }); yield* wait(60); continue; }
          yield* tell(f, f.hp < 22 * HPX ? 24 : 36); const a = ang(f, w.P); f.lunge = true; f.flip = Math.cos(a) > 0; let hit = null; for (let i = 0; i < 180; i++) { const v = (f.hp < 22 * HPX ? 5.6 : 4.8) * EZ; f.x += Math.cos(a) * v; f.y += Math.sin(a) * v; hit = w.solids.find(b => f.x + 12 > b.x && f.x - 12 < b.x + b.w && f.y + 4 > b.y && f.y - 8 < b.y + b.h); if (hit || f.x < w.L + 4 || f.x > w.R - 4 || f.y < w.T + 2 || f.y > w.B - 2) break; yield; } f.lunge = false; sfx('boom'); G.shake = 8;
          if (hit) { w.solids.splice(w.solids.indexOf(hit), 1); w.puff(hit.x + 15, hit.y + 8, '#805028', 20, 3); f.stun = 125; } else yield* wait(26); if (w.solids.length < 2) { w.say('"BRING IN MORE DESKS."', 60); yield* wait(40); shuffle(spots).filter(q => Math.hypot(q[0] - f.x, q[1] - f.y) > 40 && Math.hypot(q[0] - w.P.x, q[1] - w.P.y) > 34).slice(0, 4).forEach(q => { desk(w, q[0], q[1]); w.puff(q[0], q[1], '#d0c0a0', 8); }); } yield; } } });
    }, tick(w) { if (w.g.dead) w.win(); }
  });
  yield* scene2('june', 'office', [['june', "Fine. You've met the mascot. Now feed the class pet."]]);
  yield* phase({
    room: 'office', px: 160, py: 210, T: 84, start: w => w.say('CUT A HEAD, TWO GROW BACK. BURN THE NECK WITH THE LASER (C) BEFORE IT DOES.', 300), goal: w => 'HEADS ' + w.foes.filter(f => f.head && !f.dead).length,
    setup(w) {
      const SL = [40, 72, 104, 136, 168, 200, 232, 264, 288]; w.use = new Set();
      w.head = i => { w.use.add(i); w.add({ head: 1, sl: i, px: 'hydra', x: SL[i], y: 96, hp: 5, r: 9, hh: 0, free: 1, anchored: 1, heavy: 1, blood: '#80d060', die(f) { w.use.delete(i); w.puff(f.x, f.y, '#70c850', 14, 2); w.stump(i); }, draw(f) { const bx = 160 + (f.x - 160) * .35; for (let k = 0; k <= 8; k++) { const u = k / 8; disc(k % 2 ? '#407828' : '#509030', bx + (f.x - bx) * u, 66 + (f.y - 66) * u + Math.sin(w.t / 18 + k + i) * 3 * (1 - u), 4); } px('hydra', f.x, f.y, { k: 1.4, flash: f.flash }); },
        ai: function* (f, w) { yield* wait(ri(30, 160)); for (;;) { const hx = SL[i], hy = 98 + (i % 2) * 14; let n = ri(60, 150); while (n--) { f.x += (hx + Math.sin(w.t / 40 + i) * 10 - f.x) * .06; f.y += (hy + Math.cos(w.t / 30 + i) * 6 - f.y) * .06; yield; } yield* tell(f, 32); if (Math.random() < .6) { const a = ang(f, w.P), d = Math.min(150, dist(f, w.P) + 12); f.lunge = true; for (let k = 0; k < d / 4; k++) { f.x += Math.cos(a) * 4; f.y += Math.sin(a) * 4; yield; } f.lunge = false; yield* wait(46); } else { fan(w, f, 3, .3, 2.1, { col: '#90e040', r: 4 }); sfx('spell'); yield* wait(30); } } } }); };
      w.stump = i => { w.use.add(i); w.add({ st: 1, x: clamp(SL[i], 50, 270), y: 100, hp: 1, r: 9, hh: 0, anchored: 1, heavy: 1, touch: false, harmless: 1, free: 1, n: 420, guard: t => t !== 'spell' && t !== 'ally', onguard: () => w.say('BURN IT! (C)', 40), die(f) { w.use.delete(i); w.puff(f.x, f.y, '#f86020', 22, 2); sfx('zap'); w.num(f.x, f.y - 16, 'BURNED', '#f8a040'); }, up(f) { if (--f.n <= 0) { f.dead = true; w.use.delete(i); const fr = SL.map((_, k) => k).filter(k => !w.use.has(k)).sort((a, b) => Math.abs(a - i) - Math.abs(b - i)); w.head(fr[0]); if (w.foes.filter(q => q.head && !q.dead).length < 6 && fr[1] !== undefined) w.head(fr[1]); sfx('bad'); } }, draw(f) { const bx = 160 + (f.x - 160) * .35; for (let k = 0; k <= 5; k++) disc('#407828', bx + (f.x - bx) * k / 5, 66 + (f.y - 66) * k / 5, 4); disc('#c03030', f.x, f.y, 6); disc(f.n < 90 && w.t % 8 < 4 ? '#f8f080' : '#f07070', f.x, f.y, 3); R('#000', f.x - 10, f.y + 9, 20, 3); R('#f8a040', f.x - 9, f.y + 10, 18 * f.n / 420, 1); } }); };
      [2, 4, 6].forEach(w.head);
    }, tick(w) { if (w.t > 60 && !w.foes.some(f => !f.dead && (f.head || f.st))) w.win(); }, under: () => { disc('#386820', 160, 64, 22); disc('#509030', 160, 62, 17); }
  });
  }
  yield* scene2('june', 'office', G.path === 'zeus' ? [['*', 'The last horse trots out, coughing smoke. There is half a helmet in its teeth.'], ['REMY', "Man-eating horses. That's a labour of Hercules. You're not a principal."], ['REMY', "You're HERA."]] : [['*', G.path === 'hades' ? 'The lion burps. The snake is gone.' : 'The snake falls. You look from the lion to the nine necks.'], ['REMY', "A lion. A hydra. Those are the labours of Hercules. You're not a principal."], ['REMY', "You're HERA."]]);
  G.un.june = 1; sfx('zap'); sfx('boom'); G.shake = 24; UI.fade = 0; for (let i = 0; i < 30; i++) { G.un.june = i % 6 < 3 || i > 22 ? 1 : 0; yield; } G.un.june = 1;
  yield* talk(['june', 'And you are a demigod.'], ['june', 'I am the goddess of marriage. Do you know what that makes you to me? It makes you the EVIDENCE.']); Snd.play('queen', 1.1);
  if (G.path === 'hades') yield* peacockH(hera, desk); else
  yield* phase({
    room: 'office', px: 160, py: 150, T: 74, start: w => w.say(G.path === 'zeus' ? 'A HUNDRED EYES. CLOSE THEM ALL. AND THE MASCOT IS LOOSE.' : 'A HUNDRED EYES. CLOSE EVERY ONE OF THEM.', 200), goal: w => 'OPEN ' + w.foes.filter(f => f.eye && f.op).length,
    setup(w) {
      hera(w); if (G.path === 'zeus') { looseLion(w); w.lion = 1; } const ps = [[24, 90], [24, 150], [24, 210], [296, 90], [296, 150], [296, 210], [90, 226], [160, 230], [230, 226], [90, 84], [230, 84], [120, 120], [200, 120], [120, 185], [200, 185], [60, 120], [260, 180]];
      w.wv = G.ck; w.open = n => { w.foes = w.foes.filter(f => !f.eye); shuffle(ps).filter(q => Math.hypot(q[0] - w.P.x, q[1] - w.P.y) > 34).slice(0, n).forEach((q, i) => w.add({ eye: 1, op: 1, x: q[0], y: q[1], hp: 2, r: 8, hh: 0, anchored: 1, heavy: 1, free: 1, touch: false, harmless: 1, cd: 60 + i * 21, blood: '#4878d8', die(f) { f.dead = false; f.op = 0; f.vuln = false; f.hp = 1; w.puff(f.x, f.y, '#60d0f0', 12); }, up(f) { if (f.op && --f.cd === 26) { f.tell = 26; } if (f.op && f.cd <= 0) { f.cd = ri(220, 330) - w.wv * 24; w.shot(f.x, f.y, Math.atan2(w.P.y - 6 - f.y, w.P.x - f.x), 2.5 + w.wv * .25, { col: '#40d0e0', r: 4 }); sfx('laser'); } }, draw(f) { px(f.op ? 'eyeO' : 'eyeC', f.x, f.y, { k: 1.5, flash: f.flash || f.tell % 8 > 4 }); } })); };
      w.run((function* () { for (const n of [5, 7, 9].slice(G.ck)) { w.open(n); sfx('flip'); let k = 0; yield; while (w.foes.some(f => f.eye && f.op)) { k++; if (k % (330 - w.wv * 40) === 0) { const o = rnd(0, 1); w.say('"INSOLENT."', 40); radial(w, 160, 56, 16, 1.7, o, { col: '#3060c0', r: 4 }); sfx('spell'); } yield; } G.ck = ++w.wv; yield* wait(50); } w.win(); })());
    },
    under(w) { for (let i = 0; i < 13; i++) { const a = Math.PI + i * Math.PI / 12, L = 30 + Math.sin(w.t / 20 + i) * 2; line('#108070', 160, 58, 160 + Math.cos(a) * L * 1.6, 60 + Math.sin(a) * L, 2); disc('#1090a0', 160 + Math.cos(a) * L * 1.6, 60 + Math.sin(a) * L, 3); disc('#f0c040', 160 + Math.cos(a) * L * 1.6, 60 + Math.sin(a) * L, 1); } }
  });
  yield* scene2('june', 'office', [['REMY', 'So my other parent is one of you. Which one?'], ['june', 'Do not smile at me. I am bound by the rules, not by affection. Take this and get out of my office.']]);
}

// ---------- 11. pool ----------
function* dylan() {
  yield* meet('dylan', 'pool', [['REMY', 'Another King. Are you related to the principal?'], ['dylan', 'Her brother. I was calm this morning, ask anyone. Then I thought about our OTHER brother\'s rooftop view.'], ['dylan', 'Laps. NOW.']]); Snd.play('sea');
  const LD = [[30, 76, 54, 34], [236, 76, 54, 34], [133, 140, 54, 34], [30, 196, 54, 34], [236, 196, 54, 34]], on = p => LD.some(q => p.x > q[0] - 2 && p.x < q[0] + q[2] + 2 && p.y > q[1] - 2 && p.y < q[1] + q[3] + 4);
  if (!G.replay) yield* phase({
    room: 'pool', px: 160, py: 215, T: 66, start: w => w.say('WHEN THE TIDE COMES IN, GET ON A BOARD.', 220), goal: w => w.lv > .5 ? 'HIGH TIDE' : w.ct < 150 ? 'TIDE IN ' + Math.ceil(w.ct / 50) : 'LOW TIDE',
    setup(w) {
      w.lv = 0; w.ct = 330; w.hi = 0; w.g = w.add({ cast: 'dylan', x: 160, y: 90, hp: 58, r: 10, boss: 1, bar: true, scale: 1.1, ai: function* (f, w) { for (;;) { if (w.hi) { yield* goTo(f, pick([160, 60, 260]), pick([112, 180]), 2.2); yield* tell(f, 26); if (w.hi) { fan(w, f, 3, .3, 2.7, { col: '#60b0f8', r: 5 }); sfx('spell'); } yield* wait(34); } else { yield* goTo(f, clamp(w.P.x + rnd(-50, 50), 30, 290), clamp(w.P.y - 46, 80, 210), 1.3); const k = ri(0, 2); if (k === 0) { yield* tell(f, 28); yield* lunge(f, ang(f, w.P), 4.8, 24, w); yield* wait(48); } else if (k === 1) { yield* tell(f, 26); radial(w, f.x, f.y - 8, 12, 2, rnd(0, 1), { col: '#60b0f8', r: 4 }); sfx('spell'); yield* wait(50); } else { yield* tell(f, 26); for (let i = 0; i < 4; i++) { w.zone({ x: w.P.x, y: w.P.y, r: 20, warn: 32, on: 10, col: '#80c8f8', sfx: 'boom' }); yield* wait(16); } yield* wait(36); } } } } });
    },
    tick(w) { if (w.g.dead) return w.win(); if (--w.ct <= 0) { w.hi = 1 - w.hi; w.ct = w.hi ? 170 : 390; sfx(w.hi ? 'boom' : 'spell'); } if (!w.hi && w.ct < 150 && w.ct % 50 === 0) sfx('warn'); w.lv += ((w.hi ? 1 : 0) - w.lv) * .08; if (w.lv > .6 && !on(w.P)) w.hurt(1, null, 'zone'); },
    under(w) { const wt = () => { cx.globalAlpha = .25 + w.lv * .5; R('#2878d0', 0, TOP, SW, SH); cx.globalAlpha = 1; for (let i = 0; i < 26; i++) R('#90d0f8', (i * 53 + w.t * .5) % SW, TOP + 6 + (i * 37) % 180, 8 + w.lv * 6, 1); }; wt(); for (const q of LD) { R('#203850', q[0], q[1] + 4, q[2], q[3]); R('#f0f0f0', q[0], q[1], q[2], q[3]); R('#e06040', q[0], q[1], q[2], 4); R('#e06040', q[0], q[1] + q[3] - 4, q[2], 4); } }
  });
  yield* scene2('dylan', 'pool', [['*', 'He blows the whistle. It does not sound like a whistle. It sounds like a ship going down.']]); for (let i = 0; i < 30; i++) { G.un.dylan = i % 6 < 3 ? 1 : 0; yield; } G.un.dylan = 1; sfx('boom'); G.shake = 20;
  yield* talk(['REMY', 'Your whistle is a trident.'], ['REMY', "You're Poseidon. Of course you're Poseidon."], ['dylan', 'THEN SWIM!']); Snd.play('storm');
  yield* phase({
    room: 'sea', px: 160, py: 190, ice: 1, speed: 2.5, T: 62, mount: p => px('seahorse', p.x, p.y - 6, { k: 1.4, flip: p.dir === 3 }), start: w => w.say('RIDE! HIT HIM WHEN HE STOPS FOR BREATH.', 200),
    setup(w) {
      w.g = w.add({ cast: 'dylan', x: 160, y: 80, hp: 58, r: 11, boss: 1, bar: true, scale: 1.2, draw(f) { px('horse', f.x, f.y + 1, { k: 1.5, flip: f.dir === 2 }); drawPerson('dylan', f.x, f.y - 6, f.dir, 0, { scale: 1.1, flash: f.flash, noShadow: 1 }); drawTrident(f.x, f.y - 14, f.lunge ? f.la : ang(f, w.P), 26); },
        ai: function* (f, w) { let n = 0; for (;;) { n++; const reps = f.hp < 28 * HPX ? 3 : 2; for (let i = 0; i < reps; i++) { const s = f.x < 160 ? 1 : -1, y = clamp(w.P.y, 74, 224); yield* goTo(f, s > 0 ? 18 : 302, y, 3.4); w.zone({ s: 'r', x: 0, y: f.y - 13, w: SW, h: 18, warn: 30, on: 1, dmg: 0, quiet: 1, col: '#f8f0a0' }); f.la = s > 0 ? 0 : Math.PI; f.dir = s > 0 ? 3 : 2; yield* tell(f, 30); f.lunge = true; sfx('dodge'); while (s > 0 ? f.x < 304 : f.x > 16) { f.x += s * 6.4 * EZ; if (f.t % 3 === 0) w.fx.push({ x: f.x, y: f.y, vx: 0, vy: -.6, l: 16, c: '#a0d8f8', z: 3 }); yield; } f.lunge = false; }
          yield* wait(70); yield* tell(f, 24); if (n % 2) { for (let r = 0; r < 3; r++) { const g = clamp(w.P.x + rnd(-90, 90), 40, 280); for (let x = 6; x < SW; x += 14) if (Math.abs(x - g) > 42) w.shot(x, 56, Math.PI / 2, 1.9, { col: '#58a8f0', r: 7, refl: false, fly: 1 }); sfx('boom'); yield* wait(54); } } else { for (let i = 0; i < 26; i++) { radial(w, f.x, f.y - 10, 2, 2.1, i * .42, { col: '#80d0f8', r: 4 }); yield* wait(5); } } yield* wait(40); } } });
    }, tick(w) { if (w.g.dead) w.win(); },
    under(w) { for (let y = 0; y < 10; y++) for (let x = 0; x < 8; x++) { const X = (x * 44 + y * 19 + w.t * (.6 + y % 3 * .3)) % 350 - 15; R('#5898e0', X, 54 + y * 19 + Math.sin(w.t / 20 + x) * 2, 14, 2); R('#88c0f0', X + 3, 53 + y * 19 + Math.sin(w.t / 20 + x) * 2, 6, 1); } }, over(w) { for (let i = 0; i < 24; i++) { const x = (i * 47 + w.t * 5) % 340 - 10, y = (i * 71 + w.t * 7) % 200 + 44; line('#8098c0', x, y, x + 3, y + 6); } }
  });
  yield* phase({
    room: 'pool', px: 160, py: 190, T: 64, B: 238, L: 4, R: 316, start: w => { w.say('"EARTHQUAKE!"  THE FLOOR IS GOING. KEEP MOVING.', 180); G.shake = 40; },
    setup(w) {
      w.tl = []; for (let y = 0; y < 6; y++) for (let x = 0; x < 10; x++) w.tl.push({ x: x * 32, y: 48 + y * 32, w: 32, h: 32, off: true, cr: 0 }); w.pits = w.tl; w.gone = 0;
      w.g = w.add({ cast: 'dylan', x: 160, y: 100, hp: 62, r: 11, boss: 1, bar: true, scale: 1.2, free: 1, draw(f) { drawPerson('dylan', f.x, f.y + Math.sin(w.t / 12) * 2, f.dir, 0, { scale: 1.2, flash: f.flash }); drawTrident(f.x + 4, f.y - 12, f.lunge ? f.la : ang(f, w.P), 26); },
        ai: function* (f, w) { for (;;) { yield* goTo(f, clamp(w.P.x + pick([-60, 60]), 24, 296), clamp(w.P.y - 30, 76, 220), 1.9); const k = ri(0, 3); if (k === 0) { for (let i = 0; i < 2; i++) { yield* tell(f, 26); f.la = ang(f, w.P); f.lunge = true; for (let j = 0; j < 20; j++) { f.x = clamp(f.x + Math.cos(f.la) * 5.4 * EZ, 14, 306); f.y = clamp(f.y + Math.sin(f.la) * 5.4 * EZ, 70, 230); yield; } f.lunge = false; } yield* wait(56); } else if (k === 1) { yield* tell(f, 26); fan(w, f, 7, .24, 2.6, { col: '#60b0f8', r: 4 }); yield* wait(14); fan(w, f, 6, .24, 2.6, { col: '#60b0f8', r: 4 }); sfx('spell'); yield* wait(50); } else if (k === 2) { yield* tell(f, 28); G.shake = 14; sfx('boom'); for (let i = 1; i < 6; i++) w.zone({ s: 'f', x: f.x, y: f.y, r: i * 30, warn: i * 12, on: 6, quiet: 1, f: (p, z) => Math.abs(dist(p, z) - z.r) < 9, draw: z => ring(z.t >= z.warn ? '#f8f8f8' : '#5080b0', z.x, z.y, z.r) }); yield* wait(66); } else { yield* tell(f, 24); for (let i = 0; i < 3; i++) { w.shot(f.x, f.y - 10, ang(f, w.P), 4, { r: 5, pdmg: 4, col: '#f0d060', draw: s => drawTrident(s.x, s.y, Math.atan2(s.vy, s.vx), 14) }); sfx('sword'); yield* wait(24); } yield* wait(36); } } } });
    },
    tick(w) {
      if (w.g.dead) return w.win(); if (w.t % 100 === 0 && w.gone < 15) { const pt = w.pits.filter(q => q.off && !q.cr), c = Math.random() < .45 ? pt.find(q => w.P.x > q.x && w.P.x < q.x + 32 && w.P.y > q.y && w.P.y < q.y + 32) : null, q = c || pick(pt); if (q) { q.cr = 1; w.gone++; sfx('step'); } } for (const q of w.pits) { if (q.cr && q.off && ++q.cr > 70) { q.off = false; w.puff(q.x + 16, q.y + 16, '#c0d0e0', 10); Snd.noise(.2, .1, -400); q.dn = 900; } if (!q.off && --q.dn <= 0) { q.off = true; q.cr = 0; w.gone--; } }
      const s = w.P.safe; if (s && w.pitAt(s.x, s.y)) { const t = w.pits.filter(q => q.off && !q.cr).sort((a, b) => Math.hypot(a.x + 16 - w.P.x, a.y + 16 - w.P.y) - Math.hypot(b.x + 16 - w.P.x, b.y + 16 - w.P.y))[0]; if (t) w.P.safe = { x: t.x + 16, y: clamp(t.y + 18, 66, 234) }; }
    },
    under(w) { for (const q of w.pits) if (q.off && q.cr) { const x = q.x + (w.t % 4 < 2 ? 1 : 0); line('#486078', x + 5, q.y + 6, x + 16, q.y + 17); line('#486078', x + 16, q.y + 17, x + 11, q.y + 28); line('#486078', x + 16, q.y + 17, x + 28, q.y + 12); if (q.cr > 40) { line('#304050', x + 3, q.y + 22, x + 16, q.y + 17, 2); line('#304050', x + 16, q.y + 17, x + 25, q.y + 29, 2); } } }
  });
  const l = [['dylan', "HA! Good. Good! I haven't enjoyed losing since Athens."]]; if (G.path === 'poseidon') l.push(['dylan', 'You swim well. Who taught you?'], ['dylan', '...No. Of course. Nobody did.']); l.push(['dylan', 'Take this. Mind your head on the roof.']);
  yield* scene2('dylan', 'pool', l);
}

// ---------- 12. roof ----------
function* theo() {
  yield* meet('theo', 'roof', [['theo', 'Welcome to the roof! Theo King. Superintendent. Physics. Ordinary man.'], ['REMY', "You're Zeus."], ['theo', '...What gave it away?']]);
  S.under = () => { R('#f8f8f8', 130, 50, 60, 40); R('#e0e8f8', 124, 60, 72, 34); R('#f8f8f8', 118, 80, 84, 18); }; sfx('boom'); sfx('zap'); G.shake = 30; G.un.theo = 1; yield* wait(40); yield* say('theo', "Fine! Then let's have the REAL exam."); Snd.play('king');
  const tiles = (w, f, wn = 46) => { for (let y = 0; y < 6; y++) for (let x = 0; x < 10; x++) if (f(x, y)) w.zone({ s: 'r', x: x * 32 + 1, y: 48 + y * 32 + 1, w: 30, h: 30, warn: wn, on: 12, quiet: 1, col: '#f8e860' }); w.run((function* () { yield* wait(Math.round(wn * SLOWER)); sfx('zap'); G.shake = 5; })()); };
  const pat = [(x, y) => (x + y) % 2 === 0, (x, y) => (x + y) % 2 === 1, x => x % 3 !== 1, (x, y) => y % 2 === 0, (x, y) => y % 2 === 1, (x, y) => x < 5, (x, y) => x > 4, (x, y) => x > 1 && x < 8 && y > 0 && y < 5, (x, y) => x < 2 || x > 7 || y < 1 || y > 4];
  if (G.path === 'zeus') yield* rallyZ(tiles, pat); else if (G.path === 'hades') yield* statuesH(tiles, pat); else yield* phase({
    room: 'roof', px: 160, py: 200, start: w => w.say('BLOCK HIS BOLTS AT THE LAST MOMENT TO SEND THEM BACK.', 220),
    setup(w) {
      w.g = w.add({ cast: 'theo', x: 160, y: 84, hp: 60, r: 11, boss: 1, bar: true, scale: 1.2, open: 0, guard(t) { return t !== 'parry' && !(this.open > 0) && !(this.stun > 0) && t !== 'bolt'; }, onguard() { if (w.t % 2) w.say('"PLEASE. I AM A KING."', 40); },
        ai: function* (f, w) { let n = 0; for (;;) { n++; for (let i = 0; i < 3; i++) { let a = pick(pat); tiles(w, a, f.hp < 30 * HPX ? 38 : 48); yield* goTo(f, ri(40, 280), 84, 2); yield* tell(f, 22); for (let k = 0; k < (f.hp < 30 * HPX ? 3 : 2); k++) { w.shot(f.x, f.y - 14, ang(f, w.P), 3, { col: '#f8f060', r: 5, pdmg: 3 }); sfx('laser'); yield* wait(20); } yield* wait(24); }
          if (f.hp < 40 * HPX) { yield* tell(f, 26); radial(w, f.x, f.y - 10, 16, 2.2, 0, { col: '#f8f060', r: 4, pdmg: 2 }); sfx('zap'); yield* wait(30); } yield* goTo(f, 160, 130, 2.4); f.open = 140; w.say('HE STOPS TO ADMIRE THE VIEW', 60); while (f.open-- > 0) yield; f.open = 0; } } });
    }, tick(w) { if (w.g.dead) w.win(); }
  });
  if (!G.replay) { yield* scene2('theo', 'roof', [['theo', 'You hit like an exam question. Let us see you FLY.'], ['*', 'He opens his arms, and they are wings. The roof is gone.']]); Snd.play('storm', 1.05);
  const CL = [[20, 66, 60, 34], [130, 60, 62, 34], [240, 68, 60, 34], [70, 118, 60, 34], [186, 120, 62, 34], [14, 172, 62, 34], [128, 176, 66, 36], [246, 174, 60, 34]];
  yield* phase({
    room: 'sky', px: 160, py: 196, T: 58, start: w => w.say('DODGE CROSSES THE GAPS. SHOOT HIM DOWN WITH THE LASER (C).', 260),
    setup(w) {
      w.cl = CL.map(q => ({ x: q[0], y: q[1], w: q[2], h: q[3], out: 0 })); w.pitAt = (x, y) => w.cl.some(c => c.out < 60 && x > c.x - 4 && x < c.x + c.w + 4 && y > c.y - 3 && y < c.y + c.h + 3) ? null : { x: 0, y: 0 };
      w.g = w.add({ x: 160, y: 80, hp: 54, r: 15, hh: 4, boss: 1, bar: 'ZEUS', free: 1, touch: false, draw(f) { px('eagle', f.x, f.y - 6 + Math.sin(w.t / 7) * 3, { k: 2.4, flip: f.flip, flash: f.flash }); },
        ai: function* (f, w) { let n = 0; for (;;) { n++; let t = 90; const c0 = rnd(0, TAU); while (t--) { const a = c0 + f.t / 46, x = 160 + Math.cos(a) * 128, y = 128 + Math.sin(a) * 62; f.flip = x < f.x; f.x += (x - f.x) * .07; f.y += (y - f.y) * .07; if (t % 34 === 0) { w.shot(f.x, f.y, ang(f, w.P), 2.6, { col: '#f8f060', r: 4, pdmg: 3 }); sfx('laser'); } yield; }
          const k = f.hp < 27 * HPX ? 3 : 2; for (let i = 0; i < k; i++) { const a = Math.atan2(w.P.y - 6 - f.y, w.P.x - f.x), ex = f.x + Math.cos(a) * 420, ey = f.y + Math.sin(a) * 420; w.zone({ s: 'l', x: f.x, y: f.y, x2: ex, y2: ey, w: 2, warn: 34, on: 1, dmg: 0, quiet: 1, col: '#f8f0a0' }); f.flip = Math.cos(a) < 0; yield* tell(f, 34); sfx('dodge'); f.lunge = true; for (let j = 0; j < 80; j++) { f.x += Math.cos(a) * 7 * EZ; f.y += Math.sin(a) * 7 * EZ; if (dist(f, w.P) < 18) w.hurt(1, f, 'melee'); if (f.x < -10 || f.x > 330 || f.y < 40 || f.y > 250) break; yield; } f.lunge = false; f.x = clamp(f.x, 16, 304); f.y = clamp(f.y, 60, 226); yield* wait(16); }
          if (n % 2 === 0) { const o = shuffle(w.cl.filter(c => !c.out)).slice(0, 3); o.forEach(c => c.out = 1); w.say('THE CLOUDS ARE THINNING', 60); } yield* wait(50); } } });
    },
    tick(w) { if (w.g.dead) return w.win(); for (const c of w.cl) if (c.out) { c.out++; if (c.out > 260) c.out = 0; } const s = w.P.safe; if (s && w.pitAt(s.x, s.y)) { const t = w.cl.filter(c => c.out < 1).sort((a, b) => Math.hypot(a.x + 30 - w.P.x, a.y + 17 - w.P.y) - Math.hypot(b.x + 30 - w.P.x, b.y + 17 - w.P.y))[0]; if (t) w.P.safe = { x: t.x + t.w / 2, y: t.y + t.h / 2 }; } },
    under(w) { for (let i = 0; i < 20; i++) R('#485890', (i * 61 + w.t * .7) % 360 - 30, 52 + (i * 43) % 186, 24, 3); for (const c of w.cl) { if (c.out >= 60 && c.out < 230) continue; if (c.out > 0 && w.t % 6 < 3) continue; R('#a0b0d8', c.x, c.y + 6, c.w, c.h); R('#f0f4fc', c.x, c.y, c.w, c.h - 4); R('#f0f4fc', c.x - 5, c.y + 6, c.w + 10, c.h - 14); R('#fff', c.x + 8, c.y - 3, c.w - 26, 6); R('#d8e0f4', c.x + 6, c.y + c.h - 9, c.w - 12, 3); } }
  });
  }
  if (G.path === 'zeus') yield* scene2('theo', 'roof', [['theo', 'That stance. Where did you...'], ['theo', '...never mind. FIGHT!']]); else yield* scene2('theo', 'roof', [['theo', G.replay ? 'Right. No more teaching.' : 'My FEATHERS! Right. No more teaching.']]); Snd.play('king', 1.12);
  yield* phase({
    room: 'roof', px: 160, py: 200, start: w => w.say('HE IS WRAPPED IN STORM. YOUR SPELLS LEAVE PUDDLES. LURE HIS LIGHTNING INTO ONE.', 320),
    setup(w) {
      w.g = w.add({ cast: 'theo', x: 160, y: 90, hp: G.path === 'hades' ? 50 : 76, r: 12, boss: 1, bar: true, scale: 1.3, guard(t) { return !(this.stun > 0) && t !== 'conduct' && t !== 'parry'; }, onguard() { if (w.t % 2) w.say('THE STORM PROTECTS HIM', 40); }, draw(f) { drawPerson('theo', f.x, f.y, f.dir, 0, { scale: 1.3, flash: f.flash }); if (!(f.stun > 0) && w.t % 5 < 2) { const a = rnd(0, TAU); w.bolt(f.x + Math.cos(a) * 18, f.y - 16 + Math.sin(a) * 20, f.x + Math.cos(a + 1) * 18, f.y - 16 + Math.sin(a + 1) * 20); } },
        ai: function* (f, w) { let n = 0; for (;;) { n++; yield* goTo(f, ri(50, 270), ri(80, 130), 1.6); yield* tell(f, 24); if (n % 3 === 0) { tiles(w, pick(pat), 42); yield* wait(76); tiles(w, pick(pat), 42); yield* wait(50); } else if (n % 3 === 1) { for (let i = 0; i < 3; i++) { fan(w, f, 3, .35, 2.8, { col: '#f8f060', r: 4, pdmg: 2 }); sfx('laser'); yield* wait(26); } }
          const reps = f.hp < 40 * HPX ? 2 : 1; for (let r = 0; r < reps; r++) { const m = { x: w.P.x, y: w.P.y, t: 0 }; w.mk = m; f.tell = 60; for (let i = 0; i < 58; i++) { m.x += (w.P.x - m.x) * .2; m.y += (w.P.y - m.y) * .2; m.t = i; if (i % 14 === 0) sfx('warn'); yield; } m.lock = 1; yield* wait(38); w.mk = null; w.fx.push({ bolt: 1, x: m.x, y: m.y, vx: 0, vy: 0, l: 12 }); sfx('boom'); sfx('zap'); G.shake = 12; if (dist(w.P, m) < 25) w.hurt(1, null, 'zone');
            const q = w.puddles.find(q => Math.hypot(q.x - m.x, q.y - m.y) < 32); if (q) { w.puddles.splice(w.puddles.indexOf(q), 1); for (let k = 0; k < 3; k++) w.fx.push({ arc: 1, x: m.x, y: m.y, x2: f.x, y2: f.y - 14, vx: 0, vy: 0, l: 24 }); w.hitFoe(f, 5, 'conduct', 0); if (f.dead) return; f.stun = 140; w.say('CONDUCTED! HIT HIM!', 60); yield; break; } yield* wait(24); } yield* wait(20); } } });
    }, tick(w) { if (w.g.dead) w.win(); },
    under(w) { const m = w.mk; if (m) { const c = m.lock ? '#f84040' : '#f8f060'; ring(c, m.x, m.y, 24); ring(c, m.x, m.y, 58 - m.t > 24 ? 58 - m.t : 23); line(c, m.x - 5, m.y, m.x + 5, m.y); line(c, m.x, m.y - 5, m.x, m.y + 5); } }, over(w) { for (let i = 0; i < 30; i++) { const x = (i * 47 + w.t * 2) % 330 - 5, y = (i * 71 + w.t * 9) % 200 + 44; line('#90a8d0', x, y, x + 1, y + 7); } }
  });
  Snd.stop(); yield* scene2('theo', 'roof', [['theo', 'ENOUGH! Twelve trials, twelve victories. Name your prize.'], ['REMY', 'Tell me who my other parent is.'], ['*', 'A long pause. Zeus looks at the floor, as if something under it might be listening.'], ['theo', '...Anything but that. Here, have some lightning!']]);
}
