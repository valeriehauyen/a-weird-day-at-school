'use strict';
// Part 1: opening, Ms. Gorman, the hallway, and trials 1 to 6.

// A still scene: a room, some people, and optional extras.
let S = null;
function stage(room, act, o = {}) { S = { room, act, ...o }; G.canPause = false; G.draw = () => { drawRoom(S.room); if (S.watch !== null) { const q = S.watch || (S.room === 'field' ? [84, 34] : [30, 34]); drawWatcher(q[0], q[1]); } if (S.under) S.under(); S.act.slice().sort((a, b) => a.y - b.y).forEach(p => drawPerson(p.id, p.x, p.y, p.dir || 0, p.mv ? 1 + (G.frames >> 3 & 1) : 0, p)); if (S.over) S.over(); }; return S; }
function* walk(p, x, y, sp = 1.4) { p.mv = true; while (Math.hypot(p.x - x, p.y - y) > sp) { const a = Math.atan2(y - p.y, x - p.x); p.x += Math.cos(a) * sp; p.y += Math.sin(a) * sp; p.dir = Math.abs(Math.cos(a)) > .6 ? (Math.cos(a) < 0 ? 2 : 3) : Math.sin(a) < 0 ? 1 : 0; yield; } p.x = x; p.y = y; p.mv = false; }
function* meet(id, room, lines, o = {}) {
  lines = again(id, lines); const t = { id, x: 160, y: 96, dir: 0, ...(o.t || {}) }, r = { id: 'REMY', x: 160, y: 226, dir: 1 };
  stage(room, [t, r], o.s); UI.fade = 1; yield* fadeTo(0, 16); yield* walk(r, 160, 160); yield* wait(8); yield* talk(...lines); return { t, r };
}
function* scene2(id, room, lines, o = {}) { const t = { id, x: 160, y: 104, dir: 0, ...(o.t || {}) }, r = { id: 'REMY', x: 160, y: 150, dir: 1 }; stage(room, [t, r], o.s); yield* wait(14); yield* talk(...lines); return { t, r }; }
function* card(a, b, n = 100) { const old = G.draw; G.draw = () => { R('#080810', 0, 0, SW, SH); R('#f8d840', 40, 92, 240, 2); R('#f8d840', 40, 146, 240, 2); TC(a, 104, '#f8f8f8'); TC(b, 124, '#a0a8c8'); }; sfx('bell'); UI.fade = 0; for (let i = 0; i < n; i++) { yield; if (i > 20 && K.hit.ok) break; } G.draw = old; }

function* opening() {
  UI.fade = 0; Snd.play('dream'); let open = 0, blur = 1; const [bc, bg] = mk(SW, SH);
  G.canPause = false;
  G.draw = () => {
    const k = Math.max(1, Math.round(blur * 14)), o = document.createElement('canvas'); void o; R('#e8e0d0', 0, 0, SW, SH);
    cx.fillStyle = '#d8d0c0'; for (let i = 0; i < 5; i++) cx.fillRect(0, i * 52, SW, 2); disc('#f8f0c0', 160, 110, 34); disc('#fffbe0', 160, 110, 24); R('#a89878', 158, 60, 4, 30); R('#c8c0b0', 0, 0, SW, 8); R('#90b8e0', 250, 0, 70, 60); R('#f8f8f8', 250, 28, 70, 3); R('#f8f8f8', 284, 0, 3, 60);
    if (k > 1) { bg.drawImage(cv, 0, 0, SW, SH, 0, 0, SW / k, SH / k); cx.drawImage(bc, 0, 0, Math.floor(SW / k), Math.floor(SH / k), 0, 0, SW, SH); }
    const h = SH / 2 * (1 - open); for (let x = 0; x < SW; x += 4) { const c = Math.pow((x - 160) / 160, 2) * 46 * open; R('#000', x, 0, 4, h + c); R('#000', x, SH - h - c, 4, h + c); }
  };
  const lid = function* (v, n) { const a = open; for (let i = 1; i <= n; i++) { open = a + (v - a) * i / n; yield; } };
  yield* wait(50); yield* lid(.25, 40); yield* wait(16); yield* lid(0, 14); yield* wait(26); yield* lid(.5, 40); yield* lid(0, 12); yield* wait(14); yield* lid(.8, 50); while (blur > 0) { blur -= .02; yield; } blur = 0;
  UI.noface = 1; yield* say('THINK', 'Another day... time to go to school again.');
  yield* say('THINK', G.replay ? "Hmm... didn't I already do this?" : 'Hmm... why do I feel... weird?');
  yield* say('THINK', G.replay ? "It's almost as if... somebody wants me to choose differently." : "It's almost as if... somebody is watching me.");
  UI.noface = 0; yield* lid(0, 16); yield* wait(20);
  G.path = null; const w = W = new World({ room: 'bedroom', px: 92, py: 130, noact: true, noitems: true, watch: [170, 32], act: (w, p) => { if (p.moving && !w.gone) { w.gone = 1; w.watch = [-40, -40]; sfx('step'); } if (p.x < 24 || (p.x > 60 && p.y > 220)) w.result = 'win'; } });
  w.solids = [{ x: 14, y: 78, w: 48, h: 66 }, { x: 240, y: 56, w: 64, h: 26 }]; w.d.under = () => { R('#704020', 140, 226, 40, 14); R('#905830', 143, 228, 34, 12); T('SCHOOL', 136, 214, '#f8f8f8', '#503018'); if (G.frames % 40 < 26) T('v', 156, 204, '#f8d840'); };
  w.d.act = (w, p) => { if (p.moving && !w.gone) { w.gone = 1; w.watch = [-40, -40]; } if (p.y > 222 && Math.abs(p.x - 160) < 24) w.result = 'win'; };
  w.say('MOVE WITH THE ARROW KEYS OR WASD', 400, '#f8f8f8'); w.hud = () => { if (w.msg) TC(w.msg.s, 190, '#fff', '#000'); };
  G.draw = () => w.draw(); UI.fade = 1; yield* fadeTo(0, 20); G.canPause = true; while (!w.result) { yield; w.step(); } G.canPause = false; yield* fadeTo(1, 16);
}

const seg = (ax, ay, bx, by, r) => { const n = 24; for (let i = 1; i < n; i++) { const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n; if (x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h) return true; } return false; };
const adiff = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
const statue = (x, y, i) => ({ x: x - 7, y: y - 10, w: 14, h: 12, draw: () => { R('#8a8478', x - 8, y - 2, 16, 5); drawPerson(['parcell', 'lovett', 'smith', 'cynthia', 'REMY', 'fields', 'archer'][i % 7], x, y, [0, 3, 2][i % 3], i % 3, { tint: 'stone', god: false, noShadow: 1 }); R('#787878', x - 3, y - 13, 6, 6); } });
const STAT = [[60, 100], [110, 150], [60, 190], [210, 100], [262, 140], [214, 194], [160, 112], [160, 200], [262, 200], [100, 74]];

function* gorman() {
  Snd.play('sneak');
  const g = { id: 'gorman', x: 160, y: 96, dir: 1 }, r = { id: 'REMY', x: 160, y: 236, dir: 1 };
  const banner = () => { R('#f8f0d8', 96, 16, 128, 13); T('STUDENT ART SHOW', 97, 19, '#a03048'); };
  stage('yard', [g, r], { watch: [40, 33], over: banner, under: () => STAT.forEach((q, i) => { if (Math.abs(q[0] - 160) > 20) statue(q[0], q[1], i).draw(); }) });
  UI.fade = 1; yield* fadeTo(0, 20); yield* walk(r, 160, 170);
  yield* say('REMY', G.replay ? 'I know those statues.' : 'Were those always here?'); g.dir = 0; yield* wait(20);
  yield* talk(['gorman', G.replay ? "You're early. I'm your substitute. Again. Stone has a long memory." : "You're late. I'm your substitute. Everyone else has already settled down."], ['*', 'She takes off her glasses. Her eyes glow, and something moves under the scarf.']);
  Snd.play('gorgon'); g.tint = 'dark'; g.scale = 1.3; G.shake = 20; sfx('boom'); yield* wait(40);
  yield* say('*', "Her shape stretches into a tall shadow. You pull a sword from the nearest statue's hand."); sfx('item');
  yield* phase({
    room: 'yard', px: 160, py: 222, watch: [40, 33],
    start: w => w.say("DON'T LET HER SEE YOU. STRIKE FROM BEHIND.  Z OR J: SWORD   X, K OR SPACE: DODGE   C OR L: SPELL", 420),
    setup(w) {
      STAT.forEach((q, i) => w.solids.push(statue(q[0], q[1], i))); w.gz = Math.PI / 2; w.expo = 0;
      w.g = w.add({ cast: 'gorman', x: 160, y: 150, hp: G.replay ? 4 : 6, r: 9, boss: 1, bar: true, tspd: .007, heavy: 1, touch: false, free: 1,
        guard: (t, a) => adiff(w.gz, a + Math.PI) < .95, onguard: () => { w.P.kx = Math.cos(w.gz) * 5; w.P.ky = Math.sin(w.gz) * 5; w.say('SHE SAW THAT COMING', 50); },
        onhit() { if (this.hp % 2 === 0 && this.hp > 0) { this.tspd += .0025; w.puff(this.x, this.y, '#503060', 30, 3); const o = shuffle([[160, 150], [36, 146], [286, 104], [190, 224], [110, 110]]).find(q => Math.hypot(q[0] - w.P.x, q[1] - w.P.y) > 90) || [160, 150]; this.x = o[0]; this.y = o[1]; w.gz = ang(this, w.P) + Math.PI * .8; sfx('flip'); } },
        ai: function* (f, w) { const wp = [[160, 150], [36, 146], [160, 226], [286, 170], [190, 80]]; let i = 0; for (;;) { const q = wp[i++ % 5]; let n = 0; while (Math.hypot(f.x - q[0], f.y - q[1]) > 3 && n++ < 500) { const a = Math.atan2(q[1] - f.y, q[0] - f.x), ox = f.x, oy = f.y, R0 = f.r; f.r = 5; w.move(f, Math.cos(a) * .45, Math.sin(a) * .45); f.r = R0; if (Math.hypot(ox - f.x, oy - f.y) < .1) break; yield; } yield* wait(30); } },
        draw(f) { drawPerson('gorman', f.x, f.y, adiff(w.gz, Math.PI / 2) < .8 ? 0 : adiff(w.gz, -Math.PI / 2) < .8 ? 1 : Math.cos(w.gz) < 0 ? 2 : 3, 0, { tint: 'dark', scale: 1.3, flash: f.flash }); if (Math.sin(w.gz) > -.6) { const e = Math.cos(w.gz) * 3; R('#f8f060', f.x - 4 + e, f.y - 26, 2, 3); R('#f8f060', f.x + 2 + e, f.y - 26, 2, 3); } } });
    },
    tick(w) {
      const f = w.g, p = w.P; if (f.dead) return w.win(); const t = ang(f, p), df = Math.atan2(Math.sin(t - w.gz), Math.cos(t - w.gz)); w.gz += clamp(df, -f.tspd, f.tspd) + (w.t % 400 < 200 ? .002 : -.002);
      const bd = dist(f, p), seen = adiff(w.gz, t) < 1 && Math.sin(adiff(w.gz, t)) * bd < 8 && !w.solids.some(b => seg(f.x, f.y - 6, p.x, p.y - 4, b)); w.expo = clamp(w.expo + (seen ? 1 : -1), 0, 34); w.seen = seen;
      if (seen && w.t % 8 === 0) sfx('warn'); if (w.expo >= 34) { w.expo = 0; if (w.hurt(1, f, 'gaze')) { p.stun = 24; w.num(p.x, p.y - 34, 'STONE!', '#c0c0c0'); } }
    },
    under(w) { reflect(w.g, w); },
    beams(w) { const f = w.g, ox = f.x + Math.cos(w.gz) * 4, oy = f.y - 24, sx = -Math.sin(w.gz) * 2, sy = Math.cos(w.gz) * 2; for (const k of [-1, 1]) { const x0 = ox + sx * k + (Math.abs(Math.cos(w.gz)) < .5 ? k * 2 : 0), y0 = oy + sy * k; let d = 6; for (; d < 380; d += 4) { const x = f.x + Math.cos(w.gz) * d, y = f.y - 6 + Math.sin(w.gz) * d; if (x < 0 || x > SW || y < TOP || y > SH || w.solids.some(b => x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h)) break; } const ex = f.x + Math.cos(w.gz) * d + sx * k * 1.5, ey = f.y - 6 + Math.sin(w.gz) * d + sy * k * 1.5; line(w.seen ? '#f84040' : '#d0b020', x0, y0, ex, ey, 2); line(w.t % 6 < 3 ? '#fffbd0' : '#f8f060', x0, y0, ex, ey, 1); if (w.t % 4 === 0) w.puff(ex, ey, '#f8f080', 1, .6); } },
    over(w) { banner(); if (!w.g.dead) this.beams(w); if (w.expo > 2) { R('#000', w.P.x - 11, w.P.y - 36, 22, 4); R('#d0d0d0', w.P.x - 10, w.P.y - 35, 20 * w.expo / 34, 2); } }
  });
  stage('yard', [{ id: 'gorman', x: 160, y: 110, dir: 0, tint: 'dark', scale: 1.3 }, { id: 'REMY', x: 160, y: 160, dir: 1 }], { watch: [40, 33], over: banner });
  Snd.play('sneak'); yield* say('*', 'She stumbles. For a moment, she does not get up.'); yield* say('gorman', 'Well? They always know what they want to do next.');
  const seen = G.replay && (Store.get() || {}).seen || [], c = yield* choose(['Raise your sword', 'Lower your sword', 'Look for a way out'].map((s, i) => s + (seen.includes(PATHS[i]) ? ' (done)' : '')), G.replay ? 'CHOOSE DIFFERENTLY?' : undefined);
  if (c === 0) yield* gormanKill(banner); else if (c === 1) yield* gormanTalk(banner); else yield* gormanTrick(banner);
  G.path = PATHS[c]; G.next = 0; G.items = {}; saveGame();
  yield* say('REMY', 'How did I do that?');
  const w = W = new World({ room: 'yard', px: 160, py: 180, watch: [40, 33], over: banner }); for (let i = 0; i < 3; i++) w.add({ px: 'dummy', x: 110 + i * 50, y: 120, hp: 3, harmless: 1, touch: false }); let used = false; w.d.onpower = () => used = true;
  w.say({ zeus: 'PRESS V OR I: SPARK. LIGHTNING LEAPS TO NEARBY ENEMIES.', poseidon: 'PRESS V OR I: UNDERTOW. A WAVE SHOVES EVERYTHING AWAY.', hades: 'PRESS V OR I: SHADE. YOU VANISH, AND YOUR NEXT HIT IS DOUBLE.' }[G.path], 9999); G.draw = () => w.draw(); G.canPause = true;
  while (!used) { yield; w.step(); if (w.P.hp < 1) w.P.hp = 1; } for (let i = 0; i < 90; i++) { yield; w.step(); } G.canPause = false;
  Snd.stop(); for (let i = 0; i < 13; i++) { sfx('bell'); yield* wait(i < 11 ? 16 : 34); } yield* say('THINK', 'Thirteen bells? Class starts at nine.'); yield* fadeTo(1, 16);
}
function reflect(f, w, bright) { cx.save(); cx.beginPath(); for (let i = 0; i < 6; i++) { cx.rect(14 + i * 52, 20, 15, 20); cx.rect(31 + i * 52, 20, 15, 20); } cx.clip(); drawPerson('gorman', f.x, 47, 0, 0, { tint: 'dark', scale: .8 + f.y / 400, noShadow: 1, alpha: bright ? 1 : .6 }); const c = bright && f.tell > 0 && f.t % 6 < 3 ? '#f84040' : '#f8f060'; R(c, f.x - 3, 29, 2, 2); R(c, f.x + 2, 29, 2, 2); cx.restore(); }
function* gormanKill(banner) {
  yield* say('gorman', "A hero, then. I've met one before."); Snd.play('gorgon', 1.1);
  yield* phase({
    room: 'yard', px: 160, py: 180, watch: [40, 33], start: w => w.say('SHE IS HIDING IN PLAIN SIGHT. WATCH THE WINDOWS.', 260),
    setup(w) { w.g = w.add({ cast: 'gorman', x: 160, y: 80, hp: 12, r: 9, boss: 1, bar: true, vis: 0, touch: false, draw(f) { if (f.vis > 0) { drawPerson('gorman', f.x, f.y, f.dir, 0, { tint: 'dark', scale: 1.2, flash: f.flash, alpha: Math.min(1, f.vis / 20) }); } else if (f.t % 9 === 0) R('#c0b0d0', f.x + ri(-6, 6), f.y, 1, 1); },
      onhit() { this.vis = Math.max(this.vis, 16); }, ai: function* (f, w) { for (;;) { const sp = f.hp < 5 ? 1.2 : 1; for (let n = 0; n < 75 / sp; n++) { const a = f.t / 40, x = w.P.x + Math.cos(a) * 76, y = w.P.y + Math.sin(a) * 60; f.x += clamp(x - f.x, -1.9, 1.9); f.y += clamp(y - f.y, -1.9, 1.9); if (f.vis > 0) f.vis--; yield; } const k = f.hp < 6 ? 2 : 1; for (let i = 0; i < k; i++) { const a = ang(f, w.P); yield* tell(f, 34 / sp | 0); f.touch = true; for (let j = 0; j < 26; j++) { f.x = clamp(f.x + Math.cos(a) * 4.6 * EZ, 16, 304); f.y = clamp(f.y + Math.sin(a) * 4.6 * EZ, 58, 230); f.vis = 30; if (dist(f, w.P) < 14) w.hurt(1, f, 'melee'); yield; } f.touch = false; } f.vis = 60; for (let j = 0; j < 52; j++) { f.vis = 50; yield; } } } }); },
    tick(w) { if (w.g.dead) w.win(); }, under: w => reflect(w.g, w, 1), over: banner
  });
  const s = stage('yard', [{ id: 'gorman', x: 160, y: 110, tint: 'dark', scale: 1.3 }, { id: 'REMY', x: 160, y: 140, dir: 1 }], { watch: [40, 33] }); sfx('zap'); sfx('boom'); G.shake = 20;
  s.over = () => { for (let i = 0; i < 3; i++) if (G.frames % 3) World.prototype.bolt.call(null, 160, 130, 130 + i * 30, 70); }; yield* wait(40); s.act.shift(); s.over = () => { disc('#d8c078', 160, 112, 9); R('#101010', 154, 110, 5, 3); R('#101010', 161, 110, 5, 3); };
  yield* say('*', 'White light jumps from your blade, and she crumbles into sand. Her glasses lie on the ground. You pick them up.');
}
function* gormanTalk(banner) {
  Snd.play('sneak'); const a = [{ id: 'gorman', x: 160, y: 110, tint: 'dark', scale: 1.3 }, { id: 'REMY', x: 160, y: 160, dir: 1 }], s = stage('yard', a, { watch: [40, 33], over: banner });
  yield* talk(['*', 'You let the sword fall. It is very loud.'], ['gorman', '...That is new. What do you want?']);
  const Q = [
    [['I want a picture with you.', "I don't want to fight you.", 'I want you to say sorry.'], 1, 'Then you are the first. Everybody who comes here has already decided how it ends.'],
    [['Did all these people deserve it?', "You're a monster.", 'Do you eat lunch alone?'], 2, '...Every day. They walk in, they look at me, and that is the end of the conversation.'],
    [['When did somebody last just talk to you?', 'Can I see your hair?', 'I should get to class.'], 0, '...Before the hair.']
  ];
  for (const [o, ok, ans] of Q) for (;;) {
    const i = yield* choose(o); if (i === ok) { yield* say('gorman', ans); break; }
    yield* say('gorman', pick(['Careful.', 'Wrong answer.', 'You had one chance to be interesting.'])); let hit = false; sfx('warn'); K.hit = {}; const t0 = 90;
    s.over = () => { banner(); R('#f8f060', 154, 78, 4, 4); R('#f8f060', 163, 78, 4, 4); TC('DODGE!', 190, '#f85858', '#000'); };
    for (let j = 0; j < t0; j++) { yield; if (K.hit.dodge || K.hit.down) { hit = true; break; } } s.over = banner; a[1].tint = null;
    if (hit) { sfx('dodge'); a[1].x = 190; yield* wait(20); a[1].x = 160; yield* say('REMY', 'Okay. Sorry. Let me try that again.'); } else { sfx('hurt'); a[1].tint = 'stone'; yield* wait(50); a[1].tint = undefined; yield* say('gorman', "I only blinked at you. You'll thaw. Try again."); }
  }
  yield* say('*', 'Her eyes flare before she can stop them. The fountain rises between you like a wall and takes the blow.');
  sfx('power'); s.over = () => { banner(); for (let i = 0; i < 14; i++) R(i % 2 ? '#50a0f0' : '#90d0f8', 104 + i * 8, 122 - 14 * Math.abs(Math.sin(G.frames / 9 + i)), 8, 24); }; yield* wait(80); s.over = banner; a[0].tint = undefined; a[0].scale = 1;
  yield* say('gorman', "Oh. So that's whose you are. Take my glasses. I think I'll keep my eyes closed for a while.");
}
function* gormanTrick(banner) {
  yield* say('THINK', "She's getting up. What if I'm just... another statue?"); Snd.play('sneak');
  yield* phase({
    room: 'yard', px: 18, py: 200, watch: [40, 33], speed: 1.15, noact: true,
    start: w => w.say('MOVE WHILE HER BACK IS TURNED. FREEZE WHEN SHE LOOKS. GET CLOSE AND TAKE HER GLASSES (Z).', 420),
    goal: w => w.got ? 'EXIT >' : 'TAKE THE GLASSES',
    setup(w) {
      STAT.forEach((q, i) => w.solids.push(statue(q[0], q[1], i))); w.look = 0; w.g = w.add({ cast: 'gorman', x: 200, y: 160, hp: 99, r: 8, touch: false, vuln: false, harmless: 1, dir: 3,
        draw(f) { drawPerson('gorman', f.x, f.y, f.dir, f.moving ? 1 + (w.t >> 4 & 1) : 0, { tint: 'dark', scale: 1.2 }); if (w.look > 0) { R('#f8f060', f.x - 4, f.y - 25, 2, 3); R('#f8f060', f.x + 2, f.y - 25, 2, 3); T('!', f.x - 4, f.y - 48, '#f85858', '#000'); } else if (f.tell > 0) T('?', f.x - 4, f.y - 48, '#f8f060', '#000'); },
        ai: function* (f, w) { const wp = [[288, 160], [288, 222], [110, 222], [110, 120], [234, 120], [234, 166]]; let i = 0; for (;;) { const q = wp[i % 6]; let n = ri(70, 150); while (n-- > 0) { const d = Math.hypot(q[0] - f.x, q[1] - f.y); if (d < 2) { i++; break; } const a = Math.atan2(q[1] - f.y, q[0] - f.x); f.x += Math.cos(a) * .75; f.y += Math.sin(a) * .75; f.moving = true; f.dir = Math.abs(Math.cos(a)) > .6 ? (Math.cos(a) < 0 ? 2 : 3) : Math.sin(a) < 0 ? 1 : 0; yield; } f.moving = false; if (n > 0) continue; yield* tell(f, w.got ? 20 : 28); const d0 = f.dir; f.dir = 0; w.look = ri(45, 95); while (w.look > 0) { w.look--; yield; } f.dir = d0; } } });
    },
    act(w, p) {
      if (w.look > 0 && (p.moving) && !w.caught && !p.inv) { w.caught = 1; sfx('zap'); w.num(p.x, p.y - 30, 'CAUGHT', '#f85858'); w.hurt(1, w.g, 'gaze'); p.x = w.got ? 160 : 18; p.y = w.got ? 170 : 200; p.stun = 40; } if (w.look <= 0) w.caught = 0;
      if (!w.got && dist(p, w.g) < 17) { if (w.t % 20 < 12) w.num(p.x, p.y - 34, 'Z', '#f8f8a0'); if (K.hit.atk && w.look <= 0) { w.got = 1; sfx('item'); w.say('GOT THEM. NOW GET TO THE FAR RIGHT SIDE.', 160); } } else if (dist(p, w.g) < 8 && w.look <= 0) { w.g.tell = 0; }
      if (w.got && p.x > 300) w.win();
    }, over: w => { banner(); if (w.got && w.t % 40 < 26) T('>', 306, 150, '#f8d840', '#000'); }
  });
  const a = [{ id: 'gorman', x: 160, y: 150, dir: 3, tint: 'dark', scale: 1.2 }, { id: 'REMY', x: 196, y: 150, dir: 0 }]; stage('yard', a, { watch: [40, 33], over: banner });
  yield* talk(['*', 'She stops right in front of you. You do not breathe.'], ['gorman', "Ugly shirt. I don't remember making this one."], ['*', 'She looks straight at you.']); a[1].alpha = .12; sfx('power'); yield* wait(70);
  yield* say('*', 'For one second, there is nobody there. She shrugs, and walks away.'); a.shift(); a[0].alpha = 1;
}

// ---------- hallway ----------
const SUBJ = ['DRAMA', 'GEOGRAPHY', 'P.E.', 'SHOP', 'MUSIC', 'BIOLOGY', 'HISTORY', 'ART', 'EARTH', 'PRINCIPAL', 'POOL', 'ROOF'];
const ORDER = ['vine', 'parcell', 'ward', 'smith', 'archer', 'cynthia', 'owens', 'lovett', 'fields', 'june', 'dylan', 'theo'];
const FULL = ['Dennis Vine', 'Miles Parcell', 'Marshall Ward', 'Cole Smith', 'Ray Archer', 'Cynthia Archer', 'Sophia Owens', 'Coral Lovett', 'Dee Fields', 'June King', 'Dylan King', 'Theo King'];
const HALLT = { 0: ['New staff list. Twelve names, and one scratched out.', 'Who are all these people?'], 2: ['He said "the day I was born". I definitely heard that.'], 3: ['Gold blood. Vitamins. Sure.'], 5: ['Twelve will fall, and the thirteenth will stand. What kind of music class is this?'], 6: ['A golden deer. Gold blood. A moon at noon. What IS this place?'], 7: ['That painting was two thousand years old. That was Coach Ward.'], 8: ["The sea was new, she said. Okay. I need straight answers."], 9: ['Penny. Short for something. Winter until she comes home...'], 10: ['Demigod. She said demigod.', 'So one of them is my parent.'], 11: ['Two Kings down. One more on the roof.'] };
function staffList() {
  R('#000', 38, 20, 244, 214); R('#f0e8d0', 40, 22, 240, 210); TC('STAFF LIST', 28, '#803030');
  ORDER.forEach((k, i) => { const y = 42 + i * 14; T((i + 1) + '.', i < 9 ? 56 : 48, y, '#606070'); T(G.un[k] ? CAST[k].god : FULL[i], 76, y, G.un[k] ? '#a07000' : '#283048'); T(SUBJ[i], 272 - SUBJ[i].length * 8, y, '#9098a0'); if (i < G.next) R('#c04040', 74, y + 3, 100, 1); });
  T('13.', 48, 212, '#606070'); for (let i = 0; i < 26; i++) line('#303030', 76 + i * 3, 211 + i * 7 % 9, 88 + i * 3, 211 + i * 5 % 9);
}
function* hall(i) {
  Snd.play(i > 9 ? 'queen' : i > 5 ? 'sneak' : 'school', i > 9 ? .7 : 1); const D = [40, 112, 208, 280], g = i - i % 4; let list = false, go = false;
  const w = W = new World({ room: 'hall', px: i % 4 ? D[i % 4 - 1] : 18, py: i % 4 ? 66 : 150, noact: true, T: TOP + 8, watch: [76, 31] });
  const door = (x, k) => { const done = k < i, now = k === i; R('#403028', x - 16, 18, 32, 30); R(done ? '#605850' : now ? '#c07030' : '#905830', x - 14, 20, 28, 28); R('#f0e0a0', x + 8, 34, 3, 3); R(done ? '#383838' : '#a8d8f0', x - 8, 23, 14, 9); };
  w.d.under = () => {
    for (let x = 0; x < SW; x += 1) if (0) break; D.forEach((x, k) => door(x, g + k)); R('#f8f8f8', 60, 20, 32, 20); R(i > 9 ? '#303060' : '#90c8f0', 62, 22, 28, 16);
    drawWatcher(76, 31); R('#f0e8d0', 152, 20, 18, 22); for (let k = 0; k < 5; k++) R('#909090', 154, 23 + k * 3, 14, 1); D.forEach((x, k) => { if (g + k === i) { TC(SUBJ[g + k], TOP + 2, '#803010', null, clamp(x, 40, 280)); if (w.t % 40 < 26) TC('^', TOP + 12, '#d04020', null, x); } });
    for (let k = 0; k < 10; k++) { R('#a83030', k * 34, 222, 32, 18); R('#802020', k * 34 + 30, 222, 2, 18); R('#601818', k * 34 + 6, 227, 14, 1); R('#601818', k * 34 + 6, 230, 14, 1); }
  }; w.d.watch = null; w.B = 216;
  w.d.act = (w, p) => { const x = D[i % 4]; if (Math.abs(p.x - x) < 14 && p.y < TOP + 14 && K.down.up) go = true; w.near = Math.abs(p.x - 161) < 16 && p.y < TOP + 26; if (w.near && K.hit.atk) list = true; };
  w.d.over = () => { if (w.near) TC('Z: READ THE STAFF LIST', 100, '#fff', '#000'); }; G.draw = () => w.draw();
  UI.fade = 1; yield* fadeTo(0, 14); if (i === 0) { sfx('bell'); G.draw = () => { w.draw(); staffList(); }; yield* say('THINK', HALLT[0][0]); yield* say('THINK', HALLT[0][1]); G.draw = () => w.draw(); } else for (const s of HALLT[i] || []) yield* say('THINK', s);
  G.canPause = true; while (!go) { yield; w.step(); if (list) { list = false; sfx('ok'); G.draw = () => { w.draw(); staffList(); }; K.hit = {}; do { yield; } while (!K.hit.ok && !K.hit.dodge); G.draw = () => w.draw(); } }
  G.canPause = false; sfx('step'); yield* fadeTo(1, 14);
}
function* reward(i) {
  const it = ITEMS[i], look = fitFor(i + 1) > fitFor(i) ? FITS[fitFor(i + 1)] : ''; G.items[it.id] = 1; G.next = i + 1; const ok = saveGame(), code = makeCode(G.path, G.next); Snd.stop(); sfx('item'); let t = 0; const old = G.draw;
  const lines = wrap(it.d, 32); G.draw = () => { t++; old(); R('#000', 24, 52, 272, 136); R('#f8f8f8', 26, 54, 268, 132); R('#101020', 28, 56, 264, 128); for (let k = 0; k < 10; k++) { const a = t / 40 + k * TAU / 10; line('#383860', 160 + Math.cos(a) * 16, 86 + Math.sin(a) * 14, 160 + Math.cos(a) * 30, 86 + Math.sin(a) * 25); } drawItem(it.id, 145, 71, 3); if (look) { R('#384470', 40, 60, 44, 54); R('#283050', 40, 96, 44, 18); drawPerson('REMY', 62, 111, 0, 0, { scale: 1.4, noShadow: 1 }); TC('NEW LOOK:', 78, '#a0d8f8', '#000', 236); wrap(look, 9).forEach((s, k) => TC(s, 91 + k * 11, '#fff', '#000', 236)); } TC(it.n, 118, '#f8d840'); lines.forEach((s, k) => TC(s, 134 + k * 11, '#fff')); TC((ok ? 'SAVED. ' : '') + 'CONTINUE CODE: ' + code, 172, '#80f0a0'); };
  yield* wait(40); do { yield; } while (!K.hit.ok); UI.fade = 0; yield* fadeTo(1, 12);
}

// ---------- 1. drama ----------
function* vine() {
  yield* meet('vine', 'stage', [['vine', "Come in, come in! I'm the newest on staff, so I do the welcome. Oh, look at you. You take after your parent."], ['REMY', 'You know my parents?'], ['vine', 'One of them. The OTHER one. Oh dear, has nobody told you? How awful. Let\'s dance.']]);
  const songs = [[46, 0, 0, 'FIND A LIT TILE BY THE FOURTH BEAT'], [42, 1, 0, 'NEW SONG! LEFT IS RIGHT!'], [40, 0, 1, 'NEW SONG! UP IS DOWN!'], [37, 1, 1, 'LAST SONG! EVERYTHING IS BACKWARDS!']];
  yield* phase({
    ck0: 2, room: 'stage', px: 160, py: 144, noact: true, L: 36, R: 284, T: 72, B: 222, speed: 1.75, goal: w => 'SONG ' + (w.song + 1) + '/4',
    setup(w) {
      w.song = 0; w.lit = new Set(); w.burn = 0; w.beat = 0; Snd.song = null;
      w.v = w.add({ cast: 'vine', x: 160, y: 60, vuln: false, touch: false, harmless: 1, free: 1, up(f) { f.dir = [0, 2, 0, 3][w.beat % 4]; f.y = 60 - (w.beatT < 6 ? 3 : 0); } });
      w.run((function* () {
        for (let s = G.ck; s < 4; s++) { G.ck = s;
          const [N, fx, fy, m] = songs[s]; w.song = s; w.N = N; if (s) { sfx('flip'); w.P.inv = 60; } w.flipx = !!fx; w.flipy = !!fy; w.say(m, 100); Snd.play('dance', 3600 / N / 124);
          if (s) { const y = pick([88, 152, 184]); w.add({ cast: pick(['parcell', 'lovett', 'archer']), x: s % 2 ? -10 : 330, y, vuln: false, free: 1, god: 0, r: 7, up(f) { f.x += (s % 2 ? 1 : -1) * .75; if (f.x > 340) f.x = -20; if (f.x < -20) f.x = 340; f.y += Math.sin(f.t / 16) * .9; }, draw(f) { drawPerson(f.cast, f.x, f.y, [0, 3, 1, 2][f.t / 7 % 4 | 0], 1, { god: false }); px('mask', f.x, f.y - 19); } }); }
          for (let r = 0; r < 7; r++) {
            const cx0 = clamp((w.P.x - 32) / 32 | 0, 0, 7), cy0 = clamp((w.P.y - 64) / 32 | 0, 0, 4), n = Math.max(5, 13 - s * 2 - (r >> 1)), set = new Set(); let g; do { g = [clamp(cx0 + ri(-3, 3), 0, 7), clamp(cy0 + ri(-2, 2), 0, 4)]; } while (g[0] === cx0 && g[1] === cy0); set.add(g[0] + g[1] * 8); while (set.size < n) { const k = ri(0, 39); if (k !== cx0 + cy0 * 8 || s < 2) set.add(k); } w.lit = set;
            for (let b = 0; b < 4; b++) { w.beat = b; if (b < 3) Snd.tone(440 + b * 110, .05, 'square', .06); for (w.beatT = 0; w.beatT < N; w.beatT++) { if (b === 3 && w.beatT === 0) { w.burn = 12; const px0 = clamp((w.P.x - 32) / 32 | 0, 0, 7), py0 = clamp((w.P.y - 1 - 64) / 32 | 0, 0, 4), near = [[-6, 0], [6, 0], [0, -6], [0, 6]].some(q => set.has(clamp((w.P.x + q[0] - 32) / 32 | 0, 0, 7) + 8 * clamp((w.P.y + q[1] - 65) / 32 | 0, 0, 4))); sfx('zap'); if (!set.has(px0 + py0 * 8) && !near) w.hurt(1, null, 'zone'); } yield; } }
          }
        } w.win();
      })());
    },
    tick(w) { if (w.burn > 0) w.burn--; },
    under(w) { for (let i = 0; i < 40; i++) { const x = 32 + i % 8 * 32, y = 64 + (i / 8 | 0) * 32, on = w.lit.has(i); R('#401020', x, y, 32, 32); R(w.burn > 0 ? (on ? '#90f090' : '#d02840') : on ? (w.beatT < 8 ? '#b0f8a0' : '#60c860') : (i + (i / 8 | 0)) % 2 ? '#702848' : '#602040', x + 1, y + 1, 30, 30); if (on) { R('#f8f8f8', x + 4, y + 4, 4, 2); } } for (let b = 0; b < 4; b++) R(b <= w.beat ? (b === 3 ? '#f84848' : '#f8d840') : '#403040', 134 + b * 14, 230, 10, 5); }
  });
  yield* scene2('vine', 'stage', [['vine', 'Still standing! Most people are face down in the grapes by now. Snacks. I meant snacks.'], ['vine', 'Here. On the house.']]);
}
// ---------- 2. geography ----------
function* parcell() {
  yield* meet('parcell', 'hall', [['parcell', 'Pop quiz! Where in the world is your backpack?'], ['REMY', "It's right... hey!"], ['parcell', 'Wrong! Field trip!']]);
  yield* phase({
    ck0: 1, room: 'hall', px: 60, py: 150, L: 12, R: 214, T: 70, B: 226, goal: w => 'CAUGHT ' + w.got + '/3', dashMul: 1, start: w => w.say('CHASE HIM! JUMP THE HOLES WITH SPACE. GRAB HIM WHEN HE TRIPS.', 200),
    setup(w) {
      Snd.play('chase'); w.got = G.ck; w.s = w.got % 2 ? -1 : 1; if (w.s < 0) { w.L = 106; w.R = 308; w.P.x = 260; } w.sc = 0; w.obs = []; w.v = 1.25 + w.got * .12; w.rt = 0; w.next = 40;
      w.h = w.add({ cast: 'parcell', x: 286, y: 150, hp: 99, r: 8, touch: false, harmless: 1, free: 1, u: 286, trip: 0, draw(f) { drawPerson('parcell', f.x, f.y, f.trip > 0 ? 0 : w.s > 0 ? 3 : 2, f.trip > 0 ? 0 : 1 + (w.t >> 2 & 1)); R('#f8f8f8', f.x - 8, f.y - 3, 3, 1); if (f.trip > 0 && w.t % 10 < 6) T('OOPS', f.x - 16, f.y - 44, '#f8f060', '#000'); else px0bag(f.x - w.s * 8, f.y - 14); }, guard: () => w.h.trip <= 0, onhit() { w.catchIt(); } });
      w.catchIt = () => { if (w.h.trip <= 0) return; G.ck = ++w.got; sfx('win'); w.h.hp = 99; w.h.trip = 0; w.rt = 0; w.obs = []; w.next = 70; w.puff(w.h.x, w.h.y - 10, '#f8e080', 20); if (w.got >= 3) return w.win(); w.say(['', "CAUGHT! ...HE'S GOING BACK THE OTHER WAY!", 'AGAIN! HE IS GETTING FASTER!'][w.got], 110); w.s = -w.s; w.v += .12; w.P.x = 320 - w.P.x; if (w.s > 0) { w.L = 12; w.R = 214; } else { w.L = 106; w.R = 308; } w.P.x = clamp(w.P.x, w.L, w.R); w.P.inv = 60; w.h.u = 286; };
    },
    tick(w) {
      const h = w.h, p = w.P; w.rt++; w.sc += w.v; if (h.trip > 0) { h.trip--; h.u += (176 - h.u) * .09; if (dist(h, p) < 17) w.catchIt(); } else { h.u += (286 - h.u) * .05; h.yy = 150 + Math.sin(w.t / 47) * 62; h.y += clamp(h.yy - h.y, -1.4, 1.4); if (w.rt > 560 && w.rt % 280 === 0) { h.trip = 210; sfx('bad'); h.stunned = 1; } if (w.t % 210 === 0) w.shot(h.x, h.y - 8, ang(h, p), 1.9 + w.got * .2, { r: 5, col: '#c89050', cut: 1, draw: s => { R('#c89050', s.x - 5, s.y - 4, 10, 8); R('#f0e0b0', s.x - 1, s.y - 4, 2, 8); } }); }
      h.x = w.s > 0 ? h.u : 320 - h.u;
      if (--w.next <= 0 && h.trip <= 0 && !(w.rt > 540 && w.rt % 280 > 210)) {
        const lane = i => 66 + i * 34, k = ri(0, 3); w.next = 128 - w.got * 8;
        if (k === 0) { const a = ri(0, 4); for (let i = 0; i < 5; i++) if (i !== a && i !== (a + 1) % 5) w.obs.push({ u: 340, y: lane(i), w: 16, h: 32, k: 'locker' }); }
        else if (k === 1) shuffle([0, 1, 2, 3, 4]).slice(0, 3).forEach((i, j) => w.obs.push({ u: 340 + j * 34, y: lane(i) + 8, w: 14, h: 18, k: 'sign' }));
        else if (k === 2) w.obs.push({ u: 340, y: 62, w: 24, h: 180, k: 'gap' });
        else { const a = ri(0, 2); w.obs.push({ u: 340, y: lane(a), w: 16, h: 66, k: 'locker' }); w.obs.push({ u: 400, y: lane((a + 2) % 4), w: 16, h: 66, k: 'locker' }); w.next += 14; }
      }
      const pu = w.s > 0 ? p.x : 320 - p.x;
      // Near a hole, Space always jumps forward, whichever way Remy faces, and a jump from close by always clears it.
      if (p.dash > 0 && !w.wasDash) { const g = w.obs.find(o => o.k === 'gap' && !o.done && o.u - pu > -14 && o.u - pu < 50); if (g) { g.done = 1; p.da = w.s > 0 ? 0 : Math.PI; p.dir = w.s > 0 ? 3 : 2; } } w.wasDash = p.dash > 0;
      for (const o of w.obs) { o.u -= w.v; if (pu + 5 > o.u && pu - 5 < o.u + o.w && p.y > o.y - 1 && p.y - 5 < o.y + o.h && !o.done) { if (o.k === 'gap') { if (p.dash <= 0 && pu > o.u + 5 && pu < o.u + o.w - 5) { o.done = 1; w.hurt(1, null, 'pit'); } } else if (p.dash <= 0 || o.k === 'locker') { o.done = 1; if (o.k === 'sign') { if (p.inv <= 0) { p.stun = 24; sfx('hurt'); w.hurt(1, null, 'x'); } } else if (w.hurt(1, null, 'x')) { p.kx = -3 * w.s; } } } } w.obs = w.obs.filter(o => o.u > -40);
    },
    over(w) { const p = w.P, pu = w.s > 0 ? p.x : 320 - p.x; if (w.h.trip <= 0 && p.dash <= 0 && w.obs.some(o => o.k === 'gap' && !o.done && o.u - pu > -14 && o.u - pu < 46)) T('SPACE: JUMP!', clamp(p.x - 48, 4, 220), p.y - 46, w.t % 10 < 6 ? '#f8f060' : '#f8f8f8', '#000'); },
    under(w) { const off = (w.sc * w.s) % 320; cx.save(); drawRoom('hall'); cx.drawImage(roomc.hall, Math.round(-off), 0); cx.drawImage(roomc.hall, Math.round(-off + (off > 0 ? 320 : -320)), 0); for (let k = -1; k < 11; k++) { const x = Math.round(k * 34 - (w.sc * w.s) % 34); R(k & 1 ? '#4868a0' : '#4868a0', x, 18, 32, 28); R('#304878', x + 30, 18, 3, 28); R('#304878', x + 6, 23, 14, 1); R('#304878', x + 6, 26, 14, 1); } cx.restore(); drawWatcher(160 - ((w.sc * w.s * .3) % 200), 12 + 26);
      for (const o of w.obs) { const x = Math.round(w.s > 0 ? o.u : 320 - o.u - o.w); if (o.k === 'gap') { // a collapsed strip of floor between two lines of hazard tape
          const y0 = 50, y1 = 240; for (let y = y0, i = 0; y < y1; y += 6, i++) { const a = i * 7 % 4, b = i * 5 % 4; R('#8a7a60', x - 1 - a, y, o.w + 2 + a + b, 6); R('#5a3c28', x + 1 - a, y, o.w - 2 + a + b, 6); R('#2a1a18', x + 4 - (a >> 1), y, o.w - 8 + (a >> 1) + (b >> 1), 6); R('#0c0810', x + 8, y, o.w - 14, 6); if (i % 5 === 2) R('#c8c0a8', x + 2 + b, y + 1, 4, 3); if (i % 7 === 4) R('#a89878', x + o.w - 7, y + 2, 5, 3); R(i & 1 ? '#f8d020' : '#282018', x - 9, y, 4, 6); R(i & 1 ? '#282018' : '#f8d020', x + o.w + 5, y, 4, 6); }
        } else if (o.k === 'sign') { R('#f8d020', x + 2, o.y, 10, 16); R('#302010', x + 5, o.y + 4, 4, 5); R('#c09010', x, o.y + 15, 14, 3); } else { R('#203058', x, o.y - 10, o.w, o.h + 10); R('#5878b8', x + 1, o.y - 9, o.w - 2, o.h + 6); R('#304878', x + 4, o.y - 4, 8, 1); R('#304878', x + 4, o.y - 1, 8, 1); } } }
  });
  yield* scene2('parcell', 'hall', [['REMY', 'How are you so FAST?'], ['parcell', "Good shoes. And practice. I stole my brother's cows the day I was born. Here, fix your laces."], ['REMY', 'The day you were WHAT?']]);
}
function px0bag(x, y) { R('#d04848', x - 4, y, 8, 9); R('#a03030', x - 3, y + 4, 6, 4); }
// ---------- 3. P.E. ----------
const dummy = (w, x, y, o = {}) => w.add({ px: 'dummy', x, y, hp: 4, r: 8, ai: chaser({ wind: o.wind || 26, sp: o.sp || .75 }), flip: 0, ...o });
const shielded = w => ({ shield: 1, hp: 4, guard(t, a) { return t !== 'thrust' && t !== 'power' && !(this.stun > 0) && adiff(a + Math.PI, ang(this, w.P)) < 1.1 && !this.lunge && this.t % 200 < 110; }, draw(f) { R('#0004', f.x - 6, f.y - 1, 12, 3); px('dummy', f.x, f.y - 7, { flash: f.flash }); const a = ang(f, w.P); if (f.t % 200 < 110 && !f.lunge) { disc('#a07030', f.x + Math.cos(a) * 9, f.y - 8 + Math.sin(a) * 7, 6); disc('#e0b050', f.x + Math.cos(a) * 9, f.y - 8 + Math.sin(a) * 7, 4); } } });
function* waves(w, list) { for (let i = G.ck; i < list.length; i++) { G.ck = i; w.wave = i + 1; list[i](w); yield* wait(20); while (w.foes.some(f => !f.dead && !f.charm && !f.boss)) yield; yield* wait(40); } }
const rest = w => { const p = w.P, m = maxHp(); if (p.hp < m) { p.hp = Math.min(m, p.hp + 2); sfx('heal'); w.num(p.x, p.y - 32, '+2 HEARTS', '#90f090'); } }; // a breather between waves
function* ward() {
  yield* meet('ward', 'gym', [['ward', 'No warm-up. No feelings. HIT SOMETHING.'], ['REMY', 'I actually have a note from-'], ['ward', 'HIT. SOMETHING.']]); Snd.play('war');
  if (G.path === 'zeus') yield* wardZ(); else if (G.path === 'hades') yield* wardH(); else {
  yield* phase({
    ck0: 1, room: 'gym', px: 160, py: 190, goal: w => 'WAVE ' + (w.wave || 1) + '/3', setup(w) { w.run((function* () { yield* waves(w, [w => { dummy(w, 60, 90); dummy(w, 160, 80); dummy(w, 260, 90); }, w => { rest(w); dummy(w, 40, 80); dummy(w, 280, 80); dummy(w, w.P.x > 160 ? 40 : 280, 220); thrower(w, 160, 72); }, w => { rest(w); w.say('SHIELDS DROP EVERY FEW SECONDS. OR GET BEHIND THEM.', 160); dummy(w, 80, 80, shielded(w)); dummy(w, 240, 80, shielded(w)); dummy(w, w.P.x > 160 ? 40 : 280, 220); thrower(w, 290, 100); }]); w.win(); })()); }
  });
  yield* scene2('ward', 'gym', [['ward', "You call that hitting? MY turn. And I don't get tired."]]);
  yield* phase({
    room: 'gym', px: 160, py: 200, start: w => w.say('HE BLOCKS EVERYTHING. LET HIM WEAR HIMSELF OUT.', 220),
    setup(w) {
      w.g = w.add({ cast: 'ward', x: 160, y: 90, hp: 1, r: 10, dmg: 1, boss: 1, bar: true, open: 0, blood: '#f8d840', scale: 1.15, guard() { return this.open <= 0; }, onguard() { if (w.P.inv < 1) { w.P.kx = Math.cos(ang(this, w.P)) * 5; w.P.ky = Math.sin(ang(this, w.P)) * 5; } w.say(pick(['BLOCKED!', 'WEAK!', 'MY GRANDMOTHER HITS HARDER!']), 40); },
        ai: function* (f, w) { let r = 0; for (;;) { r++; const n = 1 + Math.min(r, 2); for (let i = 0; i < n; i++) { face(f, w.P); yield* tell(f, Math.max(24, 38 - r * 2 - i * 2)); const a = ang(f, w.P); sfx('dodge'); yield* lunge(f, a, 5.6, 26, w); yield* wait(14); } yield* tell(f, 24); for (let i = 1; i < 4; i++) { w.zone({ x: f.x, y: f.y, r: 26 + i * 24, warn: 12 + i * 15, on: 5, col: '#f8a040', sfx: 'boom', f: (p, z) => Math.abs(dist(p, z) - z.r) < 10, s: 'f', draw: z => ring(z.t >= z.warn ? '#f86020' : '#f8d080', z.x, z.y, z.r) }); } yield* wait(60);
          if (r === 1) { w.say("I'M NOT TIRED!", 70); yield* wait(20); } else { w.say(r === 2 ? "I'M... NOT... TIRED..." : 'WATER BREAK! WATER BREAK!', 70); f.open = 90 + r * 14; while (f.open > 0) { f.open--; if (f.open % 12 === 0) w.fx.push({ x: f.x + 8, y: f.y - 28, vx: .3, vy: .5, l: 16, c: '#80c8f8', z: 2 }); yield; } } } } });
    }, tick(w) { if (w.g.dead) w.win(); }
  }); }
  yield* scene2('ward', 'gym', [['ward', "OW! I'm BLEEDING! I'm telling my DAD!"], ['REMY', '...Why is it gold?'], ['ward', 'VITAMINS.'], ['ward', 'Take the javelin. Tell NOBODY.']]);
}
const thrower = (w, x, y, o = {}) => w.add({ px: 'dummy', x, y, hp: 2, r: 8, ai: function* (f, w) { for (;;) { yield* wait(ri(50, 90)); let n = 40; const a0 = rnd(0, TAU); while (n--) { f.x += Math.cos(a0) * .8; f.y += Math.sin(a0) * .8; yield; } yield* tell(f, 24); if (!w.P.shade) w.shot(f.x, f.y - 8, ang(f, w.P), 2.4, { col: '#e07828', r: 5 }); } }, ...o });
// ---------- 4. shop ----------
function* smith() {
  yield* meet('smith', 'shop', [['smith', "Goggles on. Mind the floor, it's molten."], ['REMY', 'Is that allowed?'], ['smith', "My folks threw me off a mountain as a kid. I'm relaxed about safety."]]); Snd.play('forge');
  const C = 7, Rw = 4, X0 = 48, Y0 = 84, rot = m => (m << 1 | m >> 3) & 15, DV = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]];
  const make = () => {
    for (;;) { const sr = ri(0, 3), mr = ri(0, 3), path = [[0, sr]], seen = new Set([sr * 7]); let x = 0, y = sr, ok = true; while (!(x === C - 1 && y === mr)) { const o = shuffle([[1, 0], [0, 1], [0, -1], [1, 0], [-1, 0]]).map(d => [x + d[0], y + d[1]]).filter(q => q[0] >= 0 && q[0] < C && q[1] >= 0 && q[1] < Rw && !seen.has(q[1] * 7 + q[0])); if (!o.length) { ok = false; break; } [x, y] = o[0]; seen.add(y * 7 + x); path.push([x, y]); } if (!ok || path.length < 11 || path.length > 18) continue;
      const g = []; for (let i = 0; i < 28; i++) g[i] = pick([5, 3]); path.forEach((q, i) => { const pr = i ? path[i - 1] : [-1, sr], nx = i < path.length - 1 ? path[i + 1] : [C, mr]; let m = 0; for (const e of [pr, nx]) for (const d of DV) if (q[0] + d[0] === e[0] && q[1] + d[1] === e[1]) m |= d[2]; g[q[1] * 7 + q[0]] = m; }); const sol = g.slice(); for (let i = 0; i < 28; i++) for (let k = ri(1, 3); k--;) g[i] = rot(g[i]); return { g, sr, mr, sol, path }; }
  };
  const flow = z => { const on = new Set(); let x = 0, y = z.sr, from = 8; while (x >= 0 && x < C && y >= 0 && y < Rw) { const m = z.g[y * 7 + x]; if (!(m & from) || on.has(y * 7 + x)) break; on.add(y * 7 + x); const d = DV.find(d => d[2] === (m & ~from)); if (!d) break; x += d[0]; y += d[1]; from = d[3]; } return { on, ok: x === C && y === z.mr }; };
  yield* phase({
    ck0: 1, room: 'shop', px: 160, py: 226, T: 72, B: 230, goal: w => 'MOULDS ' + w.done + '/3', start: w => w.say('STAND ON A CHANNEL AND PRESS Z TO TURN IT. RUN THE METAL FROM LEFT TO RIGHT.', 320),
    setup(w) {
      w.done = G.ck; w.z = make(); w.fl = flow(w.z); w.lock = 0;
      w.add({ px: 'robot', x: 290, y: 100, hp: 999, r: 10, heavy: 1, k: 1.2, hits: 0, onhit() { this.hp = 999; if (++this.hits >= 5) { this.hits = 0; this.stun = 170; w.num(this.x, this.y - 30, 'REBOOTING', '#80d0f0'); } }, ai: function* (f, w) { for (;;) { let n = 150 - w.done * 25; while (n-- > 0) { const a = ang(f, w.P); f.x += Math.cos(a) * (.38 + w.done * .08); f.y += Math.sin(a) * (.38 + w.done * .08); if (n % 24 === 0) sfx('step'); yield; } yield* tell(f, 32); if (Math.random() < .5) { for (let i = 0; i < 3 + w.done; i++) w.zone({ x: clamp(w.P.x + (i ? rnd(-70, 70) : 0), 20, 300), y: clamp(w.P.y + (i ? rnd(-50, 50) : 0), 80, 226), r: 20, warn: 42, on: 12, col: '#f88030', sfx: 'boom' }); } else { const a = ang(f, w.P); for (let i = -1; i < 2; i++) w.zone({ s: 'l', x: f.x, y: f.y - 8, x2: f.x + Math.cos(a + i * .45) * 330, y2: f.y - 8 + Math.sin(a + i * .45) * 330, w: 5, warn: 38, on: 12, col: '#e8f0f8', sfx: 'spell' }); } yield* wait(50); } } });
    },
    onswing(w) { if (w.lock) return; const x = (w.P.x - X0) / 32 | 0, y = (w.P.y - Y0) / 32 | 0; if (w.P.x < X0 || w.P.y < Y0 || x >= C || y >= Rw) return; const i = y * 7 + x; w.z.g[i] = rot(w.z.g[i]); sfx('move'); w.fl = flow(w.z); if (w.fl.ok) { w.lock = 1; sfx('win'); G.ck = ++w.done; w.run((function* () { yield* wait(70); if (w.done >= 3) return w.win(); w.z = make(); w.fl = flow(w.z); w.lock = 0; w.say('NEXT MOULD!', 60); })()); } },
    under(w) {
      const z = w.z, hot = w.t % 20 < 10 ? '#f8a030' : '#f87820'; R('#302820', X0 - 4, Y0 - 4, C * 32 + 8, Rw * 32 + 8); R(hot, 0, Y0 + z.sr * 32 + 10, X0 - 4, 12); R('#282018', X0 + C * 32 + 4, Y0 + z.mr * 32 + 2, 40, 28); R(w.lock ? hot : '#584838', X0 + C * 32 + 10, Y0 + z.mr * 32 + 6, 28, 20); TC('MOULD', Y0 + z.mr * 32 + 32, '#d0b080', '#000', 296);
      const ux = (w.P.x - X0) / 32 | 0, uy = (w.P.y - Y0) / 32 | 0; for (let i = 0; i < 28; i++) { const x = X0 + i % 7 * 32, y = Y0 + (i / 7 | 0) * 32, m = z.g[i], c = w.fl.on.has(i) ? hot : '#403028'; R(i % 7 === ux && (i / 7 | 0) === uy && w.P.x >= X0 && w.P.y >= Y0 ? '#a89880' : '#807060', x + 1, y + 1, 30, 30); R(c, x + 11, y + 11, 10, 10); if (m & 1) R(c, x + 11, y + 1, 10, 11); if (m & 2) R(c, x + 20, y + 11, 11, 10); if (m & 4) R(c, x + 11, y + 20, 10, 11); if (m & 8) R(c, x + 1, y + 11, 11, 10); }
    }
  });
  yield* scene2('smith', 'shop', [['smith', 'Good hands. Whoever your other parent is, those are yours. Remember that when they try to take the credit.'], ['smith', "Here. It's only a lid. But it's a GOOD lid."]]);
}
// ---------- 5. music ----------
function* archer() {
  yield* meet('archer', 'music', [['*', 'The room has no lamps. It is bright anyway.'], ['archer', 'The last guy who challenged me lost his skin.'], ['REMY', 'His what?'], ['archer', 'His SPIN. He was a DJ.']]); Snd.stop();
  const DD = [[0, -1, 523], [1, 0, 659], [0, 1, 392], [-1, 0, 784]], NM = ['UP', 'RIGHT', 'DOWN', 'LEFT'];
  yield* phase({
    room: 'music', px: 160, py: 150, fixed: true, nopower: true, goal: w => 'ROUND ' + Math.min(5, w.rd + 1) + '/5', start: w => w.say('REMEMBER THE NOTES. THEN HOLD F OR U AND FACE EACH BEAM IN THE SAME ORDER.', 260),
    setup(w) {
      w.rd = G.replay ? 3 : 0; w.show = -1; w.add({ cast: 'archer', x: 160, y: 72, vuln: false, touch: false, harmless: 1 });
      w.run((function* () {
        yield* wait(200); const len = [3, 4, 5, 6, 7], iv = [50, 45, 40, 36, 32];
        while (w.rd < 5) {
          const N = len[w.rd], I = iv[w.rd], sq = []; while (sq.length < N) { const k = ri(0, 3); if (sq.length < 2 || k !== sq[sq.length - 1] || k !== sq[sq.length - 2]) sq.push(k); }
          w.mode = 'LISTEN'; yield* wait(30); for (const k of sq) { w.show = k; Snd.tone(DD[k][2], I / 70, 'p25', .16); yield* wait(I - 7); w.show = -1; yield* wait(7); }
          w.mode = 'YOUR TURN'; yield* wait(46); let miss = 0;
          for (const k of sq) { w.cue = k; for (let i = 0; i < I + 6; i++) { w.beam = i / (I + 6); yield; } const f = [1, 3, 0, 2][k], good = w.P.blk > 0 && w.P.dir === f; w.beam = 0; if (good) { sfx('parry'); Snd.tone(DD[k][2], .25, 'p25', .16); w.puff(160 + DD[k][0] * 14, 142 + DD[k][1] * 14, '#f8f0a0', 12, 2.4); } else { miss++; w.P.inv = 0; w.hurt(1, null, 'zone'); w.num(160, 100, 'IT WAS ' + NM[k], '#f88080'); } }
          w.cue = -1; yield* wait(30); if (miss > 1) { w.say('AGAIN. WITH FEELING.', 80); yield* wait(60); } else { w.rd++; w.say(['', 'ACCEPTABLE.', 'HM. FASTER, THEN.', 'I WAS HOLDING BACK.', 'LAST ONE. NOBODY GETS THIS ONE.', 'WHAT?'][w.rd], 80); yield* wait(60); }
        } w.win();
      })());
    },
    under(w) { disc('#584068', 160, 150, 30); disc('#685078', 160, 150, 27); DD.forEach((d, k) => { const on = w.show === k, x = 160 + d[0] * 74, y = 150 + d[1] * 62, c = ['#f86060', '#60c8f8', '#80e060', '#f8d840'][k]; disc(on ? '#fff' : shade(c, .55), x, y, on ? 16 : 13); disc(on ? c : shade(c, .4), x, y, on ? 12 : 10); if (on) line(c, x, y, 160 + d[0] * 24, 150 + d[1] * 24, 7); T(['^', '>', 'v', '<'][k], x - 4, y - 4, '#fff'); }); if (w.mode) TC(w.mode, 226, '#f8f0c0', '#000'); },
    over(w) { if (w.cue >= 0 && w.beam > .72) { const d = DD[w.cue], q = 1 - (w.beam - .72) / .28; line('#f8f0a0', 160 + d[0] * (20 + 150 * q), 142 + d[1] * (20 + 110 * q), 160 + d[0] * (50 + 150 * q), 142 + d[1] * (50 + 110 * q), 6); } }
  });
  yield* scene2('archer', 'music', [['archer', "Adequate! Here's a free prediction. Twelve will fall, and the thirteenth will stand."], ['REMY', 'There are only twelve teachers.'], ['archer', 'Yes, I thought that was odd too.']]);
}
// ---------- 6. biology ----------
function* cynthia() {
  yield* meet('cynthia', 'field', [['*', 'The field trip is to the sports field. It was noon a minute ago. Now the moon is up.'], ['REMY', 'Archer? Like the music teacher?'], ['cynthia', "Twin. I'm older. He talks, and I don't."], ['cynthia', "There's a golden deer in those trees. Touch it. If you hurt it, I'll hunt YOU."]]); Snd.play('hunt');
  const TR = [[70, 90], [140, 120], [220, 90], [270, 150], [60, 160], [120, 195], [200, 170], [250, 215], [170, 70]], SP = [[285, 85], [40, 80], [280, 200], [150, 85], [160, 225], [35, 215]];
  yield* phase({
    ck0: 1, room: 'field', px: 24, py: 222, speed: 1.25, nopower: true, goal: w => 'TOUCHED ' + w.n + '/3', start: w => w.say('CREEP UP WHILE IT GRAZES. FREEZE WHEN IT LOOKS. IT CAN SMELL YOU IF THE WIND BLOWS FROM YOU TO IT.', 420),
    setup(w) {
      w.n = G.ck; w.newWind = (x, y) => { let a, n = 0; do { a = rnd(0, TAU); } while (n++ < 40 && adiff(a, Math.atan2(y - 145, x - 160)) < 1.1); w.wind = a; }; w.newWind(285, 85); w.leaf = []; for (let i = 0; i < 22; i++) w.leaf.push([rnd(0, 320), rnd(50, 240)]); TR.forEach(q => w.solids.push({ x: q[0] - 6, y: q[1] - 8, w: 12, h: 10, draw: () => { R('#483020', q[0] - 2, q[1] - 10, 5, 12); disc('#183828', q[0], q[1] - 20, 13); disc('#285040', q[0] - 3, q[1] - 23, 8); } }));
      w.flee = why => { const d = w.deer; if (d.run) return; d.run = 1; sfx('bad'); w.num(d.x, d.y - 24, why, '#f8a080'); w.scent = 0; const o = shuffle(SP).find(q => Math.hypot(q[0] - w.P.x, q[1] - w.P.y) > 150) || SP[0]; d.to = o; w.newWind(o[0], o[1]); };
      w.scent = 0; w.deer = w.add({ px: 'deer', x: 285, y: 85, hp: 99, r: 8, free: 1, touch: false, harmless: 1, vuln: false, st: 'eat', n: 90, draw(f) { px('deer', f.x, f.y - 6 + (f.st === 'eat' && !f.run ? (w.t >> 4 & 1) : 0), { flip: f.x > w.P.x !== !!f.run }); if (f.st === 'look' && !f.run) T('!', f.x - 4, f.y - 28, '#f85858', '#000'); else if (f.st === 'up') T('?', f.x - 4, f.y - 28, '#f8f060', '#000'); if (w.scent > 5) { R('#000', f.x - 11, f.y + 4, 22, 4); R('#a0e080', f.x - 10, f.y + 5, 20 * w.scent / 100, 2); } },
        up(f) { if (w.t % 720 === 0 && !f.run) { w.newWind(f.x, f.y); w.say('THE WIND CHANGES', 60, '#a8c878'); } if (f.run) { const a = Math.atan2(f.to[1] - f.y, f.to[0] - f.x); f.x += Math.cos(a) * 4; f.y += Math.sin(a) * 4; if (Math.hypot(f.x - f.to[0], f.y - f.to[1]) < 5) { f.run = 0; f.st = 'eat'; f.n = 90; } return; } if (--f.n <= 0) { if (f.st === 'eat') { f.st = 'up'; f.n = 44 - w.n * 4; sfx('warn'); } else if (f.st === 'up') { f.st = 'look'; f.n = ri(36, 60); } else { f.st = 'eat'; f.n = ri(110, 180 - w.n * 15); } }
          const p = w.P, d = dist(f, p); if (f.st === 'look' && (p.moving || p.dash > 0) && !w.solids.some(b => seg(f.x, f.y - 4, p.x, p.y - 4, b))) w.flee('IT SAW YOU'); if (p.dash > 0 && d < 90) w.flee('TOO LOUD'); const wd = adiff(ang(p, f), w.wind); w.scent = clamp(w.scent + (d < 105 && wd < .75 ? 1 : -1), 0, 100); if (w.scent >= 100) w.flee('IT SMELLED YOU');
          if (d < 16) { G.ck = ++w.n; sfx('heal'); w.puff(f.x, f.y - 6, '#f8e080', 20); if (w.n >= 3) return w.win(); f.run = 1; w.scent = 0; f.to = shuffle(SP).find(q => Math.hypot(q[0] - p.x, q[1] - p.y) > 150) || SP[1]; w.newWind(f.to[0], f.to[1]); w.say(['', 'IT LETS YOU PET IT. THEN IT IS GONE.', 'ONCE MORE. IT IS WATCHING NOW.'][w.n], 120); } } });
      [[[230, 120], [290, 180], [160, 150]]].forEach(wp => w.add({ px: 'hound', x: wp[0][0], y: wp[0][1], hp: 99, r: 7, vuln: false, ai: function* (f, w) { let i = 0; for (;;) { const q = wp[i++ % 3]; let n = 300; while (Math.hypot(f.x - q[0], f.y - q[1]) > 3 && n--) { const a = Math.atan2(q[1] - f.y, q[0] - f.x); f.a = a; f.x += Math.cos(a) * .7; f.y += Math.sin(a) * .7; f.flip = Math.cos(a) < 0; if (dist(f, w.P) < 62 && adiff(ang(f, w.P), a) < .5 && !w.solids.some(b => seg(f.x, f.y - 4, w.P.x, w.P.y - 4, b))) { const b = ang(f, w.P); yield* tell(f, 24); yield* lunge(f, b, 3.4, 22, w); yield* wait(110); } yield; } yield* wait(30); } }, draw(f) { if (f.a !== undefined && !f.lunge) { cx.globalAlpha = .14; cx.fillStyle = '#f8f0a0'; cx.beginPath(); cx.moveTo(f.x, f.y - 4); cx.arc(f.x, f.y - 4, 62, f.a - .5, f.a + .5); cx.fill(); cx.globalAlpha = 1; } px('hound', f.x, f.y - 5, { flip: f.flip }); } }));
    },
    onswing(w) { w.say('"I SAID DON\'T."', 60); if (!G.god) w.P.hp = 0; },
    over(w) { for (const l of w.leaf) { l[0] = (l[0] + Math.cos(w.wind) * 1.4 + 320) % 320; l[1] = 50 + (l[1] - 50 + Math.sin(w.wind) * 1.4 + 190) % 190; R('#a8c878', l[0], l[1], 2, 1); } T('WIND', 4, 20, '#a8c878', '#000'); line('#a8c878', 52 - Math.cos(w.wind) * 7, 24 - Math.sin(w.wind) * 7, 52 + Math.cos(w.wind) * 7, 24 + Math.sin(w.wind) * 7, 1); disc('#f8f8f8', 52 + Math.cos(w.wind) * 7, 24 + Math.sin(w.wind) * 7, 1); }
  });
  yield* scene2('cynthia', 'field', [['cynthia', "You were patient. That's rarer than brave."], ['cynthia', 'My notes. Read them while running.']]);
}
