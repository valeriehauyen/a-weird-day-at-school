'use strict';
// Part 3: the false ending, Hades, the reveal, and the last scene.

const unmaskAll = () => { G.trueNames = 1; for (const k of [...ORDER, 'gorman']) G.un[k] = 1; };
function* falseCredits() {
  UI.fade = 0; Snd.play('credits'); let y = 250, stop = false, late = 260; const r = { x: 340, y: 150, dir: 2, mv: false };
  const rows = [['THE END', '#f8d840', 2], [''], ['A WEIRD DAY AT SCHOOL', '#fff'], [''], ['STARRING', '#a0a8c8'], ['REMY', '#fff', 2], [''], ['WITH', '#a0a8c8'], ...ORDER.map((k, i) => [FULL[i].toUpperCase(), '#fff', 3, CAST[k].god]), ['']]; let h = 0; const pos = rows.map(q => { const p = h; h += q[2] === 2 ? 24 : q[2] === 3 ? 27 : 14; return p; });
  let last = false, dark = 0; const back = G.un; G.un = { june: 1, dylan: 1, theo: 1 };
  G.draw = () => { R('#080818', 0, 0, SW, SH); for (let i = 0; i < 50; i++) R(i % 4 ? '#506090' : '#fff', (i * 97) % SW, (i * 61) % SH, 1, 1);
    rows.forEach((q, i) => { const Y = y + pos[i]; if (Y < -20 || Y > SH) return; if (q[2] === 2) big(q[0], (SW - q[0].length * 16) / 2, Math.round(Y), 2, q[1]); else if (q[2] === 3) { TC(q[0], Y, '#c8d0e8'); TC(q[3], Y + 10, '#f8d840'); } else TC(q[0], Y, q[1]); });
    if (last) { TC('AIDAN KING, LATIN, ROOM B13', late, '#c8d0e8'); for (let i = 0; i < 9; i++) line('#605080', 124 + i * 8, late + 11 + i * 5 % 7, 134 + i * 8, late + 11 + i * 3 % 8, 2); }
    if (r.x < 330) drawPerson('REMY', r.x, r.y, r.dir, r.mv ? 1 + (G.frames >> 3 & 1) : 0); if (dark > 0) { disc('#000', 160, 200, dark); ring('#604080', 160, 200, dark); } };
  const end = -(h - 150); while (y > end) { y -= K.down.ok || K.down.atk ? 2.4 : .75; yield; }
  r.mv = true; while (r.x > 262) { r.x -= 1.2; y -= .3; yield; } r.mv = false; Snd.stop(); sfx('bad'); yield* wait(40);
  yield* say('REMY', 'Wait. Nobody answered my question.'); yield* wait(70); last = true; const kick = y; while (late > 176) { late -= .5; y = kick - (260 - late); yield; } yield* wait(50); yield* say('REMY', '...Latin?'); sfx('boom'); G.shake = 60; while (dark < 260) { dark += 2.4; if (dark > 70) r.y += 3; yield; } r.x = 999; yield* wait(30); G.un = back;
}

function* hades() {
  Snd.play('hades'); const t = { id: 'aidan', x: 160, y: 98, dir: 0, god: false }, r = { id: 'REMY', x: 160, y: 226, dir: 1 }; G.un.aidan = 0;
  const desks = () => { for (const q of [[70, 130], [250, 130], [70, 180], [250, 180]]) { R('#201820', q[0] - 14, q[1] - 8, 28, 14); R('#504048', q[0] - 13, q[1] - 7, 26, 8); } R('#201820', 134, 104, 52, 16); R('#483038', 135, 104, 50, 9); R('#f0e8d0', 146, 105, 9, 6); R('#f8f0d0', 174, 98, 3, 8); R(G.frames % 8 < 4 ? '#f8c040' : '#f8e080', 174, 94, 3, 4); };
  stage('under', [t, r], { over: desks }); UI.fade = 1; yield* fadeTo(0, 24); yield* walk(r, 160, 170);
  yield* talk(['*', 'A basement classroom. Empty desks, and one candle. A pale man in a neat black suit is marking papers.'], ['REMY', "You're the Latin teacher."], ['aidan', "Nobody signs up. They say it's a dead language. I've never seen the problem."], ['REMY', "You're the thirteenth name. Somebody scratched you out."], ['aidan', "Twelve teachers. Twelve thrones. Everyone counts to twelve and stops."], ['aidan', "I'm the eldest brother. We drew lots for the world. One drew the sky, one drew the sea, and I drew the place where nobody visits on purpose."], ['REMY', 'Are you angry?'], ['aidan', "No. I'm patient. Everybody meets me last."]);
  yield* say('*', 'He lifts a dark helm from the desk.'); sfx('boom'); G.shake = 20; G.un.aidan = 1; t.god = true; S.over = null; yield* wait(50); for (let i = 0; i < 40; i++) { t.alpha = 1 - i / 40; yield; } t.alpha = 0; Snd.play('unseen');
  const CD = [[20, 70], [300, 70], [20, 220], [300, 220], [160, 62], [20, 145], [300, 145]];
  const candles = w => { for (const q of CD) { const d = w.g ? Math.hypot(w.g.x - q[0], w.g.y - q[1]) : 999, lean = d < 80 ? Math.sign(q[0] - w.g.x) * 3 : 0; R('#d8d0b8', q[0] - 1, q[1] - 4, 3, 8); R(d < 80 ? '#a070f0' : G.frames % 8 < 4 ? '#f8c040' : '#f8e080', q[0] - 1 + lean, q[1] - 9 - (d < 80 ? ri(0, 2) : 0), 3, 5); } };
  const body = (w, o) => w.add({ cast: 'aidan', x: 160, y: 100, r: 10, boss: 1, bar: true, vis: 40, touch: false, scale: 1.2, ...o,
    draw(f) { const v = o.show ? o.show(f, w) : 0, a = Math.max(v, Math.min(1, f.vis / 24)); if (a > .04) { drawPerson('aidan', f.x, f.y, f.dir, f.moving ? 1 + (w.t >> 3 & 1) : 0, { scale: 1.2, alpha: a, flash: f.flash, noShadow: a < .5 }); if (f.lunge) drawTrident(f.x, f.y - 12, f.la, 28, '#b090f0'); } if (f.tell > 0 && w.t % 6 < 4) { R('#c080f8', f.x - 4, f.y - 25, 3, 2); R('#c080f8', f.x + 2, f.y - 25, 3, 2); } }, onhit() { this.vis = Math.max(this.vis, 26); },
    ai: function* (f, w) { let n = 0; for (;;) { n++; const hunt = () => w.P.shade > 0; let tm = o.roam || 80; const off = rnd(0, TAU); while (tm-- > 0) { const a = off + f.t / 50, x = hunt() ? w.P.x + Math.cos(f.t / 20) * 26 : w.P.x + Math.cos(a) * 84, y = hunt() ? w.P.y + Math.sin(f.t / 20) * 20 : w.P.y + Math.sin(a) * 62; const dx = clamp(x - f.x, -1.7, 1.7), dy = clamp(y - f.y, -1.7, 1.7); f.x += dx; f.y += dy; f.moving = true; f.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 3) : dy < 0 ? 1 : 0; if (f.vis > 0) f.vis--; if (hunt()) f.vis = 30; yield; } f.moving = false;
      const k = n % 4; if (k !== 0) { const reps = f.hp < f.max / 2 ? 2 : 1; for (let i = 0; i < reps; i++) { yield* tell(f, o.wind || 32); f.la = hunt() ? rnd(0, TAU) : ang(f, w.P); f.lunge = true; f.vis = 40; sfx('dodge'); for (let j = 0; j < 22; j++) { f.x = clamp(f.x + Math.cos(f.la) * 5.8 * EZ, 14, 306); f.y = clamp(f.y + Math.sin(f.la) * 5.8 * EZ, 62, 230); f.vis = 40; if (o.gentle && dist(f, w.P) < 30) break; if (dist(f, w.P) < 17) w.hurt(1, f, 'melee'); yield; } f.lunge = false; } if (k === 2) { fan(w, f, 6, 1.05, 2.2, { col: '#a070f0', r: 4 }); sfx('spell'); } for (let j = 0; j < (o.rest || 46); j++) { f.vis = 30; yield; } }
      else { yield* tell(f, 28); const v = Math.random() < .5; for (let i = 0; i < 5; i++) { const c = (v ? w.P.x : w.P.y) + (i - 2) * 44; w.zone(v ? { s: 'r', x: c - 9, y: TOP, w: 18, h: SH, warn: 40 + i * 5, on: 14, col: '#c8c0d8', sfx: 'boom', quiet: i > 0 } : { s: 'r', x: 0, y: c - 9, w: SW, h: 18, warn: 40 + i * 5, on: 14, col: '#c8c0d8', sfx: 'boom', quiet: i > 0 }); } yield* wait(50); } } } });
  const ash = (w, k) => { const f = w.g; if (w.t % k === 0 && !f.dead) w.fx.push({ x: f.x + rnd(-6, 6), y: f.y - rnd(0, 20), vx: rnd(-.2, .2), vy: .25, l: 34, c: '#a8a0b8', z: 1 }); };
  yield* phase({ room: 'under', px: 160, py: 200, start: w => w.say('HE IS STILL HERE. WATCH THE ASH AND THE CANDLES.', 240), setup(w) { w.g = body(w, { hp: G.path === 'hades' ? 50 : 72 }); }, tick(w) { if (w.g.dead) return w.win(); ash(w, 5); }, under: candles });

  yield* scene2('aidan', 'under', [['aidan', 'Those are not your powers. Those are PRESENTS.'], ['*', 'He closes his hand. All twelve gifts go dark, one at a time.']]); G.canPause = false; for (let i = 0; i < 12; i++) { Snd.tone(600 - i * 38, .14, 'p25', .1); yield* wait(7); } G.stripped = true;
  yield* say('aidan', 'Now. Show me what you came in with.'); Snd.play('bare'); let told = false;
  if (G.path === 'hades') yield* spareH(candles, ash); else yield* phase({
    room: 'under', px: 160, py: 200, start: w => w.say({ zeus: 'ONLY SWORD, DODGE AND SPARK. LIGHT UP THE DARK (V).', poseidon: 'ONLY SWORD, DODGE AND UNDERTOW. FLOOD THE FLOOR (V).', hades: 'ONLY SWORD, DODGE AND SHADE. HIDE TOO, AND LET HIM COME LOOKING (V).' }[G.path], 280),
    setup(w) { w.rev = 0; w.g = body(w, { hp: 52, roam: 64, wind: 28, rest: 40, show: (f, w) => w.lit > 0 ? .9 : w.wet > 0 ? .35 : 0 }); },
    revive(w) { if (w.rev) return false; w.rev = 1; const p = w.P; p.hp = maxHp(); p.inv = 150; w.slow = 90; sfx('heal'); sfx('item'); w.puff(p.x, p.y - 8, '#e02040', 40, 3); w.shots = []; w.say('RED SEED: DOES SOMETHING.', 130, '#f88090'); if (!told) { told = true; w.run((function* () { yield* wait(70); w.say("\"...THAT WAS MY WIFE'S. PENNY ALWAYS DID PICK FAVOURITES.\"", 170, '#c0b0e8'); })()); } return true; },
    tick(w) { if (w.g.dead) return w.win(); if (w.lit > 0) w.lit--; if (w.wet > 0) w.wet--; w.P.pw = Math.min(480, w.P.pw + 1); ash(w, 26); if (w.wet > 0 && w.g.moving && w.t % 9 === 0) { w.fx.push({ wave: 0, x: w.g.x, y: w.g.y, vx: -.6, vy: -.8, l: 12, c: '#90d0f8', z: 2 }, { x: w.g.x, y: w.g.y, vx: .6, vy: -.8, l: 12, c: '#90d0f8', z: 2 }); sfx('step'); } },
    under(w) { candles(w); if (w.wet > 0) { cx.globalAlpha = Math.min(.5, w.wet / 60); R('#2868b0', 0, TOP, SW, SH); cx.globalAlpha = 1; for (let i = 0; i < 20; i++) R('#70b0e8', (i * 53 + w.t * .4) % SW, 56 + (i * 37) % 180, 10, 1); } if (w.lit > 0) { cx.globalAlpha = .16; R('#f8f0a0', 0, TOP, SW, SH); cx.globalAlpha = 1; } }
  });

  // the Twelve return
  Snd.stop(); G.stripped = true; const a = { id: 'aidan', x: 160, y: 80, dir: 0 }, me = { id: 'REMY', x: 160, y: 158, dir: 1 }, sk = []; let doors = 0; unmaskAll();
  const spot = i => ({ x: i < 6 ? 24 + (i % 3) * 30 : 236 + (i % 3) * 30, y: 118 + (Math.floor(i % 6 / 3)) * 46 }); stage('under', [a, me], { watch: null, under: () => { for (const s of sk) px('skeleton', s[0], s[1] + Math.max(0, 14 - s[2])); }, over: () => { for (let i = 0; i < doors; i++) { const s = spot(i); if (S.fl === i && S.ft-- > 0) { cx.globalAlpha = S.ft / 30; R('#fff8d0', s.x - 11, s.y - 38, 22, 40); cx.globalAlpha = 1; } } } });
  yield* say('aidan', 'Good. Then let us finish. All of us.'); sfx('boom'); G.shake = 40; for (let i = 0; i < 14; i++) { sk.push([30 + (i * 67) % 260, 206 + i % 3 * 12, 0]); } for (let i = 0; i < 40; i++) { sk.forEach(s => s[2]++); yield; }
  yield* say('*', 'The dead climb out of the floor. There are so many of them. A classroom door opens in the dark. Then eleven more.');
  Snd.play('allout', .8); const L = ['One more round!', 'Special delivery. Look down.', 'NOBODY BEATS REMY BUT ME!', 'I tightened the strap.', 'I did say thirteen.', 'Breathe.', 'You already know how.', 'Finish beautifully.', 'Stay standing.', 'I am not helping. I simply hate to lose.', 'BREAK SOMETHING!', 'Light it up.'];
  for (let i = 0; i < 12; i++) { const s = spot(i); S.act.push({ id: ORDER[i], x: s.x, y: s.y, dir: 0, god: true }); doors = i + 1; S.fl = i; S.ft = 30; sfx('heal'); G.fit = fitFor(i + 1); const it = ITEMS[i], od = S.under; S.under = () => { od(); R('#000', 143, 104, 34, 34); R('#f8f8f8', 144, 105, 32, 32); R('#202848', 145, 106, 30, 30); drawItem(it.id, 150, 111, 2, true); TC(it.g, 142, '#f8d840', '#000'); }; yield* say(ORDER[i], L[i]); S.under = od; }
  G.stripped = false; G.fit = undefined; yield* say('REMY', 'Okay. Everybody at once.'); Snd.play('allout', 1);
  yield* phase({
    room: 'under', px: 160, py: 150, allout: true, start: w => w.say('EVERY GIFT. NO LIMITS. GO!', 160, '#f8d840'),
    setup(w) {
      w.g = body(w, { hp: 250, roam: 50, gentle: G.path === 'hades', show: () => .55 }); w.sp = () => { const e = pick([[20, 70], [300, 70], [20, 226], [300, 226], [160, 230], [20, 150], [300, 150]]); const s = w.add({ px: 'skeleton', x: e[0], y: e[1], hp: 3, r: 7, sk: 1, ai: chaser({ sp: .9, wind: 24 }) }); w.puff(s.x, s.y, '#806890', 8); }; for (let i = 0; i < 4; i++) w.sp();
      w.help = 0;
    },
    tick(w) { if (w.g.dead) return w.win(); ash(w, 4); if (w.t % 70 === 0 && w.foes.filter(f => f.sk).length < 5) w.sp(); if (w.t % 40 === 0) { const i = w.help++ % 12, x = 14 + i * 26.5, tg = w.foes.filter(f => f.sk && !f.charm); const f = pick(tg.length ? tg : [w.g]); w.shots.push({ x, y: 50, vx: Math.cos(Math.atan2(f.y - 58, f.x - x)) * 5, vy: Math.sin(Math.atan2(f.y - 58, f.x - x)) * 5, r: 4, dmg: 2, own: 'me', life: 90, col: CAST[ORDER[i]].col, type: 'ally', set: new Set(), fly: 1 }); w.hop = [i, 10]; } if (w.hop && w.hop[1] > 0) w.hop[1]--; },
    under(w) { ORDER.forEach((k, i) => drawPerson(k, 14 + i * 26.5, 47 - (w.hop && w.hop[0] === i ? w.hop[1] / 2 : 0), 0, 0, { god: true, noShadow: 1 })); }
  });
  Snd.stop(); let on = false; if (G.path === 'hades') return yield* findH(ash);
  yield* phase({
    room: 'under', px: 160, py: 190, start: w => w.say("HE IS GONE AGAIN. BUT YOU STILL HAVE MS. GORMAN'S GLASSES. PRESS Z.", 9999),
    setup(w) { on = false; w.g = w.add({ cast: 'aidan', x: 160, y: 110, hp: 1, r: 12, touch: false, harmless: 1, vuln: false, draw(f) { if (on) drawPerson('aidan', f.x, f.y, 0, 0, { scale: 1.2 }); } }); w.d.noact = true; },
    act(w, p) { if (!on && K.hit.atk) { on = true; sfx('power'); w.msg = null; w.say('THERE YOU ARE.', 9999, '#f8f8f8'); w.run((function* () { yield* wait(30); w.d.noact = false; w.g.vuln = true; })()); } }, tick(w) { if (w.g.dead) w.win(); ash(w, 6); },
    over() { if (on) { cx.globalAlpha = .28; R('#40a060', 0, 16, SW, SH); cx.globalAlpha = 1; R('#080808', W.P.x - 5, W.P.y - 20, 10, 3); } }
  });
}

function* reveal() {
  Snd.play('home'); unmaskAll(); const P = G.path, pk = { zeus: 'theo', poseidon: 'dylan', hades: 'aidan' }[P], h = { id: 'aidan', x: 160, y: 104, dir: 0 }, me = { id: 'REMY', x: 160, y: 158, dir: 1 }, act = [h, me]; ORDER.forEach((k, i) => act.push({ id: k, x: i < 6 ? 22 + i % 3 * 30 : 238 + i % 3 * 30, y: 100 + (i % 6 > 2 ? 44 : 0), dir: 0 }));
  if (P === 'poseidon') act.push({ id: 'gorman', x: 292, y: 206, dir: 2 }); const an = { x: 330, y: 160, on: false }; stage('under', act, { watch: null, over: () => { if (an.on) px(ANIMAL[P], an.x, an.y - 6, { flip: P === 'zeus' ? an.x > 200 : an.x > 190, k: 1.5 }); } }); UI.fade = 1; yield* fadeTo(0, 24);
  yield* talk(['aidan', "Hm. So that's what it's like, being seen."], ['aidan', 'You beat thirteen gods to ask one question. Ask it.'], ['REMY', 'Who was watching me this morning?']);
  an.on = true; while (an.x > 190) { an.x -= .8; yield; } yield* say('*', { zeus: 'The eagle from every window walks out of the dark and sits beside you.', poseidon: 'The horse from every window walks out of the dark and stands beside you.', hades: 'The black dog from every window walks out of the dark and sits beside you.' }[P]);
  const par = act.find(q => q.id === pk); if (P !== 'hades') { yield* walk(h, 160, 74, 1); yield* walk(par, 160, 112, 1.2); par.dir = 0; } else yield* walk(h, 160, 124, .8);
  if (P === 'zeus') yield* talk(['*', "The eagle lands on Zeus's arm."], ['theo', 'You faced the Gorgon with a blade and never met her eyes. Perseus did that. He was mine too.'], ['REMY', 'You were right there. On the roof. I ASKED you.'], ['theo', 'And Hera was listening. I can face giants, Remy. I was afraid of a conversation.'], ['june', 'I knew before he did. The child fought fairly. I have decided to be angry with only one of you.'], ['REMY', '...Which one?'], ['june', 'Guess.']);
  else if (P === 'poseidon') yield* talk(['*', 'The horse lowers its head to Poseidon.'], ['dylan', 'Everyone brings Medusa a sword. You brought her a question. She was dear to me once, and I never asked her one.'], ['REMY', "Why didn't you say anything?"], ['dylan', "I'm the sea. I come close and I pull away. I've never learned the part where you stay."], ['REMY', 'You could start with breakfast.'], ['*', 'Medusa waves from the back of the crowd with her eyes closed.'], ['gorman', 'I like pancakes.']);
  else { yield* talk(['*', "The black dog leans on Hades's leg. It has three shadows."], ['aidan', "You walked unseen past the one creature who sees everybody. My helm does that. You weren't wearing it."], ['REMY', "It was you. That's why you kept missing."], ['aidan', "I have never missed in my life. What I hold on to doesn't get to leave. So I watched, and I kept my hands to myself."], ['REMY', 'You could have waved.']); yield* wait(60); for (let i = 0; i < 4; i++) { h.x += i % 2 ? -2 : 2; yield* wait(12); } yield* say('*', 'A pause. Hades, very stiffly, waves.'); }
  sfx('power'); for (let i = 0; i < 36; i++) { G.fit = i % 8 < 4 || i > 26 ? 6 : 5; yield; } G.fit = 6; yield* say('*', { zeus: "The red cape turns gold. The colour of Zeus's lightning.", poseidon: "The red cape turns blue. The colour of Poseidon's sea.", hades: "The red cape turns purple. The colour of Hades's shadows." }[P]);
  yield* say('REMY', 'So... do I still have to come in tomorrow?'); yield* say('june', 'Eight o\'clock. SHARP.'); yield* fadeTo(1, 50);
}

function* lastScene() {
  Snd.play('home'); let open = 0; UI.fade = 0; G.trueNames = 0; G.fit = 0; // home again, in school clothes
  G.draw = () => { drawRoom('bedroom'); drawPerson('REMY', 38, 116, 0, 0, { noShadow: 1 }); R('#4870c0', 18, 104, 40, 36); R('#5880d0', 18, 104, 40, 5); px(ANIMAL[G.path], 40, 134 + (G.frames >> 5 & 1), { k: 1.2 }); if (G.frames % 90 < 45) T('z', 52, 118 - (G.frames % 90) / 6, '#fff'); const h = SH / 2 * (1 - open); R('#000', 0, 0, SW, h); R('#000', 0, SH - h, SW, h + 1); };
  yield* wait(60); for (let i = 0; i < 40; i++) { open = i / 160; yield; } for (let i = 0; i < 12; i++) { open = .25 - i / 48; yield; } yield* wait(20); for (let i = 0; i <= 60; i++) { open = i / 60; yield; } open = 1;
  yield* say('THINK', 'Another day... time to go to school again.'); yield* say('THINK', "It's almost as if... somebody is watching me."); yield* wait(50); yield* say('*', { zeus: 'The eagle', poseidon: 'The horse', hades: 'The black dog' }[G.path] + ' is asleep at the foot of the bed.' + (G.path === 'poseidon' ? ' The bed will never be the same.' : '')); yield* say('THINK', '...Good.'); yield* fadeTo(1, 60);
}
function* finalMessage() {
  G.fit = 6; const o = Store.get() || {}; o.seen = [...new Set([...(o.seen || []), G.path])]; o.path = G.path; o.next = 13; o.deaths = G.deaths; o.frames = G.frames; Store.set(o);
  const star = () => { R('#080818', 0, 0, SW, SH); for (let i = 0; i < 70; i++) R((i + (G.frames >> 5)) % 7 ? '#506090' : '#fff', (i * 97) % SW, (i * 61) % SH, 1, 1); }; UI.fade = 0;
  const m = Math.floor(G.frames / 3600), cr = [['A WEIRD DAY AT SCHOOL', '#f8d840'], [''], ['STARRING REMY', '#fff'], [''], ['CHILD OF ' + G.path.toUpperCase(), '#f8d840'], [''], ['PLAY TIME: ' + m + ' MINUTES', '#a0a8c8'], ['TRIED AGAIN: ' + G.deaths + ' TIMES', '#a0a8c8'], ['GAVE UP: 0 TIMES', '#a0a8c8'], [''], ['THANK YOU', '#fff'], ['FOR PLAYING', '#fff']];
  let y = 246; G.draw = () => { star(); cr.forEach((q, i) => TC(q[0], y + i * 16, q[1] || '#fff')); }; while (y > -200) { y -= K.down.ok || K.down.atk ? 2 : .6; yield; }
  // The final message, one screen at a time. "[ORACLE]" brings the oracle in, who stays until the end.
  let orc = 0, txt = [], n = 0; const M = window.FINAL_MESSAGE || [];
  G.draw = () => { star(); if (orc) drawOracle(160, 92, orc); const y0 = orc ? 166 : 100; let k = Math.floor(n); txt.forEach((s, i) => { if (k > 0) TC(s.slice(0, k).padEnd(s.length), y0 + i * 14, '#fff'); k -= s.length; }); if (n >= txt.join('').length && txt.length && G.frames % 50 < 30) T('>', 304, 226, '#f8d840'); };
  yield* wait(40);
  for (const s of M) {
    if (s === '[ORACLE]') { txt = []; Snd.stop(); yield* wait(50); sfx('power'); for (let i = 1; i <= 80; i++) { orc = i / 80; yield; } sfx('item'); Snd.play('home'); txt = ['SYBIL, THE ORACLE']; n = 99; yield* wait(60); do { yield; } while (!K.hit.ok && !K.hit.dodge); continue; }
    txt = wrap(s, 36); n = 0; const tot = txt.join('').length; while (n < tot) { n += .5; yield; if (Math.floor(n) % 4 === 0 && n % 1 === 0) sfx('blip', 520); if (K.hit.ok && n > 4) n = tot; } yield* wait(24); do { yield; } while (!K.hit.ok && !K.hit.dodge);
  }
  yield* fadeTo(1, 60);
  Snd.stop(); UI.fade = 0; G.draw = () => { R('#000', 0, 0, SW, SH); TC('MEDUSA REMEMBERS', 100, '#90e090'); TC('OTHER VERSIONS OF THIS STORY.', 114, '#90e090'); TC('ENDINGS FOUND: ' + o.seen.length + ' OF 3', 146, '#a0a8c8'); TC(o.seen.length < 3 ? 'SOMETHING WAITS FOR WHOEVER' : 'YOU FOUND ALL OF THEM.', 172, '#f8d840'); TC(o.seen.length < 3 ? 'FINDS ALL OF THEM.' : 'SOMEBODY WANTS TO SEE YOU.', 186, '#f8d840'); }; yield* wait(90); do { yield; } while (!K.hit.ok);
  if (o.seen.length > 2) yield* secretEnding();
}

// The oracle, sitting on a crystal ball with Remy inside it, holding Remy's own power. k: 0 to 1 as it appears.
function drawOracle(x, y, k = 1) {
  const L = window.ORACLE_LOOK || {}, sk = L.skin || '#a8704a', ha = L.hair || '#c8c4dc', ro = L.robe || '#1f7a78', t = G.frames, by = y + 34, P = (c, a, b, w, h) => R(c, x + a * 2, Y + b * 2, w * 2, h * 2), Y = y - 6 + Math.sin(t / 34) * 1.5;
  if (k < 1) cx.globalAlpha = k;
  for (let i = 0; i < 12; i++) { const a = t / 90 + i * TAU / 12; line(i % 2 ? '#28205a' : '#382870', x + Math.cos(a) * 40, y + Math.sin(a) * 40, x + Math.cos(a) * 82, y + Math.sin(a) * 74, 2); }
  R('#a07820', x - 22, by + 27, 44, 5); R('#f0c840', x - 17, by + 23, 34, 5);
  disc('#e0f0ff', x, by, 29); disc('#5848a8', x, by, 28); disc('#7868d0', x - 2, by - 3, 23); disc('#98a0f0', x - 5, by - 7, 13);
  for (let i = 0; i < 9; i++) { const a = t / 60 + i * 2.4; R(i % 2 ? '#fff' : '#c8d8ff', x + Math.cos(a) * (8 + i * 2), by + Math.sin(a * 1.3) * (6 + i * 1.6), 1, 1); }
  drawPerson('REMY', x, by + 18, 0, 1 + (t >> 4 & 1), { noShadow: 1 }); disc('#fff', x - 15, by - 14, 2);
  // robe and folded legs
  P('#080810', -13, 5, 26, 7); P(shade(ro, .8), -12, 6, 24, 5); P(ro, -10, 5, 20, 4); P(sk, -11, 9, 4, 2); P(sk, 7, 9, 4, 2);
  P('#080810', -7, -9, 14, 15); 
  // curls: a halo of ringlets behind the head, down past the shoulders, each with a glint so black hair reads on the dark sky
  const hl = '#5c5478', curl = (a, b, d) => { const X = x + a * 2, Z = Y + b * 2; disc('#34304a', X, Z, d + 1); disc(ha, X, Z, d); R(hl, X - 2, Z - d + 2, 3, 1); R(hl, X - 3, Z - d + 3, 1, 2); };
  for (const c of [[0, -23, 7], [-4, -23, 6], [4, -23, 6], [-7, -20, 6], [7, -20, 6], [-9, -16, 6], [9, -16, 6], [-9, -12, 6], [9, -12, 6], [-10, -8, 6], [9, -8, 5], [-9, -4, 5], [8, -4, 5], [-9, 0, 4]]) curl(...c);
  P(ro, -6, -8, 12, 14); P(shade(ro, 1.3), -1, -8, 2, 13); P('#f0c840', -6, 2, 12, 1);
  // head
  P(sk, -5, -20, 10, 11); for (const c of [[-4, -21, 4], [0, -22, 4], [4, -21, 4], [-6, -17, 3], [6, -17, 3], [-6, -13, 3], [6, -13, 3], [-6, -9, 3], [6, -9, 3]]) curl(...c); P('#f0c840', -6, -19, 12, 1); P('#60e0f0', -1, -20, 2, 2);
  const bl = t % 170 < 6; P(bl ? shade(sk, .7) : '#181020', -3, -16, 1, bl ? 1 : 2); P(bl ? shade(sk, .7) : '#181020', 2, -16, 1, bl ? 1 : 2); P('#e88080', -4, -13, 1, 1); P('#e88080', 3, -13, 1, 1); P('#a03848', -1, -12, 3, 1);
  // arms: one resting, one raised with the power
  P(ro, -9, -7, 3, 8); P(ro, 6, -9, 3, 5); P(ro, 8, -14, 3, 7); P(sk, 9, -17, 3, 3);
  // the black cat, held in the other arm: blinks now and then, and its tail sways
  const CAT = ['h.....h....', 'hh...hh....', 'hhhhhhh....', 'hyhhhyh....', 'hhhphhh....', '.hhhhhhhh..', '.hhhhhhhhh.', '.hhhhhhhhh.', '..hhhhhhh..'], cz = t % 210 < 8, cc = { h: '#14101a', y: cz ? '#14101a' : '#b8e040', p: '#f090a8' }, tw = Math.sin(t / 22);
  for (let i = 0; i < 9; i++) { const X = x + 7 + Math.sin(i / 3) * 5 + tw * i * .7, Z = Y - 1 + i * 2; R('#5a5078', X - 1, Z, 6, 3); R('#14101a', X, Z, 4, 3); }
  for (const pass of [0, 1]) CAT.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') { const X = x - 16 + i * 2, Z = Y - 18 + j * 2; if (pass) R(cc[r[i]], X, Z, 2, 2); else R('#5a5078', X - 1, Z - 1, 4, 4); } });
  P(shade(ro, .7), -9, 0, 12, 4); P(ro, -9, 0, 12, 3); P(sk, 3, 0, 3, 3);
  const hx = x + 21, hy = Y - 38;
  if (G.path === 'zeus') { for (let i = 0; i < 3; i++) if (t % 7 < 4) { const a = rnd(0, TAU); World.prototype.bolt(hx, hy - 14, hx + Math.cos(a) * 26, hy - 14 + Math.sin(a) * 22, '#f8f8a0'); } const B = [[3, -30, 6, 6], [0, -24, 6, 6], [-3, -18, 12, 4], [3, -14, 5, 6], [0, -8, 5, 6], [-2, -2, 3, 5]]; B.forEach(q => R('#080810', hx + q[0] - 1, hy + q[1] - 1, q[2] + 2, q[3] + 2)); B.forEach(q => R('#f8e040', hx + q[0], hy + q[1], q[2], q[3])); }
  else if (G.path === 'poseidon') { drawTrident(hx + 1, hy + 8, -Math.PI / 2, 26); for (let i = 0; i < 26; i++) { const a = t / 22 + i * .24, r = 15 + i * .45; R(i % 3 ? '#50a8f8' : '#c0e8ff', hx + Math.cos(a) * r, hy - 8 + Math.sin(a) * r * .55, 3, 3); } }
  else { for (let i = 0; i < 16; i++) { const a = t / 40 + i * .8; R(i % 2 ? '#6040a0' : '#302050', hx + Math.cos(a) * (8 + i % 5 * 3), hy - 10 + Math.sin(a * 1.4) * 14 - (t / 3 + i * 5) % 14, 3, 3); } R('#080810', hx - 9, hy - 21, 20, 17); R('#483868', hx - 8, hy - 20, 18, 11); R('#8060c0', hx - 8, hy - 11, 18, 2); R('#483868', hx - 8, hy - 9, 5, 5); R('#483868', hx + 5, hy - 9, 5, 5); R('#483868', hx - 8, hy - 26, 2, 6); R('#483868', hx + 8, hy - 26, 2, 6); R('#483868', hx, hy - 27, 2, 7); }
  for (let i = 0; i < 6; i++) { const a = t / 50 + i * 1.05; if ((t + i * 9) % 40 < 26) R('#f8f0c0', x + Math.cos(a) * 60, y + Math.sin(a) * 46, 2, 2); } cx.globalAlpha = 1;
}
