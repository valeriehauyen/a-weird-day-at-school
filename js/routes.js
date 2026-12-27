'use strict';
// Routes: what changes for a child of Zeus or Hades, what changes on a second play, and the secret ending.

const AGAIN = {
  vine: [['vine', "Come in, come in! I'm the newest on... have we done this before?"], ['REMY', 'I was going to ask you that.'], ['vine', 'Then you know the easy songs. Straight to the good part!']],
  parcell: [['parcell', 'Pop quiz! Where in the world is your backpack?'], ['REMY', 'You have it. You had it last time too.'], ['parcell', 'Last time? Hm. I am usually the one who runs in circles. Field trip!']],
  ward: () => ({ zeus: [['ward', 'YOU. I had a dream about you. You WON.'], ['REMY', 'Funny. So did I.'], ['ward', "Dummies are for beginners. Get me the CHAMPIONS."]], hades: [['ward', 'YOU. I had a dream about you. Stand still so I can HIT you.'], ['REMY', "You seem angry. Can you see all right in that helmet?"], ['ward', 'I SEE PERFECTLY.']] }[G.path] || [['ward', 'YOU. I had a dream about you. You WON.'], ['REMY', 'Funny. So did I.'], ['ward', 'HIT. SOMETHING.']]),
  smith: [['smith', "Goggles on. You've got burn marks from my floor on those shoes. This is your first class."], ['REMY', 'Is it?'], ['smith', "Two moulds, then. You clearly know the first."]],
  archer: [['archer', 'I predicted you would come back.'], ['REMY', 'Did you predict I would win?'], ['archer', 'I predicted we would skip the slow ones.']],
  cynthia: [['cynthia', 'The deer came up to the gate this morning. It never does that.'], ['cynthia', 'It was waiting for somebody. Two touches. If you hurt it, the rule is the same.']],
  owens: () => [['owens', { zeus: 'You hold that sword as if you have already won. So we skip the reading.', poseidon: 'You again. I say "again". I have no record of a first time, and I keep excellent records.', hades: "I hid five books today. I had a feeling somebody would come to steal them." }[G.path]], ...(G.path === 'poseidon' ? [['owens', 'Two books. You know how the shelves move.']] : [])],
  lovett: [['REMY', 'Twenty-nine, right?'], ['lovett', 'Since the sea was new. How did you know I would say that?'], ['lovett', 'Somebody wants you to see this twice, darling. How romantic. Two paintings.']],
  fields: [['fields', 'Close the door, dear. It is autumn already. The seedling has grown, though I do not remember who sat with it.'], ['REMY', 'I think I did.'], ['fields', 'Then you know how the year ends.']],
  june: [['june', 'Another one. No. The SAME one.'], ['REMY', 'You remember me?'], ['june', 'I remember every single one of you. That is my whole problem.']],
  dylan: [['REMY', "Mr. King. You're about to blow that whistle."], ['dylan', 'How did you...'], ['dylan', 'The tide goes out. The tide comes back. Fine. No laps today. We go straight to the DEEP END.']],
  theo: [['theo', 'Welcome to the roof! Theo King. Superintendent. Ordinary man.'], ['REMY', "You're Zeus. You were Zeus last time, too."], ['theo', 'There was a LAST time?']]
};
const again = (id, lines) => !G.replay || !AGAIN[id] ? lines : typeof AGAIN[id] === 'function' ? AGAIN[id]() : AGAIN[id];
// Can f see the player? Shade and anything solid in between hide them.
const sees = (w, f, a, half, range) => { const p = w.P; return p.shade <= 0 && dist(f, p) < range && adiff(ang(f, p), a) < half && !w.solids.some(b => seg(f.x, f.y - 4, p.x, p.y - 4, b)); };
const warnLine = (w, f, a, n) => w.zone({ s: 'l', x: f.x, y: f.y - 6, x2: f.x + Math.cos(a) * 420, y2: f.y - 6 + Math.sin(a) * 420, w: 2, warn: n, on: 1, dmg: 0, quiet: 1, col: '#f8f0a0' });

// ---------- P.E., child of Zeus: champions, then sword against sword ----------
function* wardZ() {
  const champ = (w, x, y) => dummy(w, x, y, { ...shielded(w), hp: 6, sp: .95, wind: 22 });
  yield* phase({
    tag: 'champs', room: 'gym', px: 160, py: 190, goal: w => 'ROUND ' + (w.wave || 1) + '/2', start: w => w.say("CHAMPIONS. SHIELDS DROP EVERY FEW SECONDS. OR GET BEHIND THEM.", 200),
    setup(w) { w.run((function* () { yield* waves(w, [w => { champ(w, 80, 80); champ(w, 240, 80); dummy(w, 160, 72, { hp: 5 }); }, w => { rest(w); champ(w, 60, 90); champ(w, 260, 90); champ(w, w.P.x > 160 ? 40 : 280, 220); thrower(w, 160, 72); }]); w.win(); })()); }
  });
  yield* scene2('ward', 'gym', [['ward', 'You fight in a STRAIGHT LINE. I like it.'], ['ward', 'So no blocking and no hiding. I run at you. You run at me. LOUDEST ONE WINS.']]); Snd.play('war', 1.1);
  yield* phase({
    tag: 'clash', room: 'gym', px: 160, py: 200, start: w => w.say('WHEN HE CHARGES, STAND YOUR GROUND AND SWING JUST BEFORE HE REACHES YOU.', 300), goal: w => w.g.open > 0 ? 'HIT HIM!' : 'CLASHES ' + w.g.cl + '/' + w.g.need,
    setup(w) {
      w.g = w.add({ cast: 'ward', x: 160, y: 90, hp: 27, r: 10, boss: 1, bar: true, open: 0, cl: 0, need: 3, blood: '#f8d840', scale: 1.2,
        guard(t, a) { if (this.open > 0) return false; if (this.lunge && (t === 'sword' || t === 'thrust')) { this.lunge = false; this.cl++; const p = w.P; p.inv = Math.max(p.inv, 26); p.kx = -Math.cos(a) * 3; p.ky = -Math.sin(a) * 3; this.bx = Math.cos(a) * 4; this.by = Math.sin(a) * 4; G.shake = 10; sfx('parry'); w.puff((p.x + this.x) / 2, (p.y + this.y) / 2 - 8, '#f8f0a0', 18, 2.6); w.num(this.x, this.y - 44, 'CLASH!', '#f8f060'); } return true; },
        onguard() { if (!this.bx && w.t % 2) w.say(pick(['HIT ME WHEN I RUN!', 'NOT YET!', 'THAT TICKLES!']), 40); },
        ai: function* (f, w) {
          for (let r = 1; ; r++) {
            f.cl = 0; f.need = Math.min(3 + (r > 1), 4);
            for (let i = 0; f.cl < f.need; i++) {
              face(f, w.P); yield* tell(f, Math.max(18, 32 - f.cl * 4)); const a = face(f, w.P), v = (5 + f.cl * .55) * EZ, c0 = f.cl; f.lunge = true; f.moving = true; f.bx = 0; sfx('dodge');
              for (let k = 0; k < 60 && f.lunge; k++) { f.x += Math.cos(a) * v; f.y += Math.sin(a) * v; if (f.x <= w.L || f.x >= w.R || f.y <= w.T || f.y >= w.B) break; yield; } f.lunge = false; f.moving = false;
              if (f.cl > c0) { for (let k = 0; k < 12; k++) { f.x += f.bx; f.y += f.by; f.bx *= .82; f.by *= .82; yield; } f.bx = 0; yield* wait(10); }
              else { sfx('boom'); G.shake = 6; for (let k = 1; k < 4; k++) w.zone({ x: f.x, y: f.y, r: 22 + k * 24, warn: 10 + k * 13, on: 5, sfx: 'boom', f: (p, z) => Math.abs(dist(p, z) - z.r) < 10, s: 'f', draw: z => ring(z.t >= z.warn ? '#f86020' : '#f8d080', z.x, z.y, z.r) }); yield* wait(52); }
            }
            w.say(['', 'HE IS OPEN!', 'AGAIN! NOW!'][Math.min(r, 2)], 70); sfx('win'); f.open = 130; while (f.open > 0) { f.open--; yield; }
            if (f.hp < f.max * .55 && !f.called) { f.called = 1; w.say('"CHAMPION! GET IN HERE!"', 70); champ(w, w.P.x > 160 ? 30 : 290, 76); }
          }
        } });
    }, tick(w) { if (w.g.dead) w.win(); }
  });
}
// ---------- P.E., child of Hades: let him do the work ----------
function* wardH() {
  yield* phase({
    tag: 'bait', room: 'gym', px: 160, py: 200, goal: w => 'DUMMIES LEFT ' + w.foes.filter(f => f.dm).length, start: w => w.say("YOU CAN'T BREAK THOSE SHIELDS. BUT COACH CAN. STAND SO THAT HE RUNS INTO THEM.", 340),
    setup(w) {
      const dm = (x, y) => w.add({ ...shielded(w), dm: 1, px: 'dummy', x, y, hp: 95, r: 8, heavy: 1, guard: () => true, onguard: () => { if (w.t % 2) w.say('THE SHIELD HOLDS. LET COACH HIT IT.', 60); }, ai: chaser({ sp: .5, wind: 34, reach: 30, rest: 80 }), draw(f) { px('dummy', f.x, f.y - 7, { flash: f.flash }); const a = ang(f, w.P); disc('#506078', f.x + Math.cos(a) * 9, f.y - 8 + Math.sin(a) * 7, 7); disc('#a0b0c8', f.x + Math.cos(a) * 9, f.y - 8 + Math.sin(a) * 7, 5); } });
      w.deal = undefined; w.rd = G.ck; const fill = () => (w.rd ? [[40, 90], [280, 90], [60, 210], [260, 210]] : [[60, 100], [260, 100], [160, 76]]).forEach(q => dm(q[0], q[1])); fill();
      w.g = w.add({ cast: 'ward', x: 160, y: 130, hp: 99, r: 10, boss: 1, heavy: 1, scale: 1.2, guard: () => true, onguard: () => { if (w.t % 2) w.say('"HA! MISSED ME!"', 40); },
        ai: function* (f, w) {
          for (;;) {
            let n = 44; while (n--) { const a = w.P.shade > 0 ? f.t / 20 : face(f, w.P); f.x += Math.cos(a) * .7; f.y += Math.sin(a) * .7; f.moving = true; yield; } const near = w.foes.filter(q => q.dm).sort((a, b) => dist(a, f) - dist(b, f))[0];
            // He cannot see Shade, so he charges at the first thing he hears: his own dummy.
            const blind = w.P.shade > 0 && near; let a = blind ? ang(f, near) : ang(f, w.P); warnLine(w, f, a, 30); if (blind) w.say('"THERE YOU ARE!"', 50); yield* tell(f, 30); f.lunge = true; f.moving = true; sfx('dodge');
            for (let k = 0; k < 90; k++) { f.x += Math.cos(a) * 5.4 * EZ; f.y += Math.sin(a) * 5.4 * EZ; for (const q of w.foes) if (q.dm && !q.dead && dist(q, f) < 21) { q.dead = true; w.puff(q.x, q.y - 8, '#e0b050', 26, 3); sfx('boom'); G.shake = 10; w.say(pick(['"WHO PUT THAT THERE?"', '"THAT WAS ONE OF MINE!"', '"STOP HELPING REMY!"']), 60); } if (f.x <= w.L || f.x >= w.R || f.y <= w.T || f.y >= w.B) break; yield; }
            f.lunge = f.moving = false; sfx('boom'); G.shake = 5; yield* wait(34);
          }
        } });
      w.fill = fill;
    },
    tick(w) { if (!w.foes.some(f => f.dm && !f.dead) && !w.nxt) { if (w.rd) return w.win(); w.nxt = 1; w.run((function* () { yield* wait(60); w.rd = G.ck = 1; rest(w); w.say('"MORE DUMMIES!"', 80); w.fill(); w.nxt = 0; })()); } }
  });
  yield* scene2('ward', 'gym', [['*', 'Coach Ward stands in a pile of his own splinters, breathing hard.'], ['ward', 'Did I win?'], ['REMY', 'You destroyed everybody, Coach.'], ['ward', "...I'm bleeding."]]);
}

// ---------- history, child of Hades: a heist ----------
function* heistH() {
  const SH = [[44, 92, 52, 26], [134, 92, 52, 26], [224, 92, 52, 26], [44, 146, 52, 26], [134, 146, 52, 26], [224, 146, 52, 26], [44, 200, 52, 16], [224, 200, 52, 16]], BK = [[24, 80], [296, 80], [160, 134], [296, 220], [24, 134], [205, 80], [296, 134], [112, 188]];
  yield* phase({
    tag: 'heist', room: 'library', px: 24, py: 222, T: 66, B: 230, L: 14, R: 306, speed: 1.45, goal: w => w.n < 5 ? 'STOLEN ' + w.n + '/5' : 'HER KEYS (Z)', start: w => w.say('LIGHTS OUT. STEAL FIVE BOOKS AND STAY OUT OF HER LANTERN. DODGING IS LOUD. SHADE HIDES YOU (V).', 380),
    setup(w) {
      w.n = G.ck; w.heat = 0; SH.forEach((q, i) => w.solids.push({ x: q[0], y: q[1], w: q[2], h: q[3], draw: () => { R('#301808', q[0], q[1] - 12, q[2], q[3] + 12); R('#603818', q[0] + 1, q[1] - 11, q[2] - 2, q[3] + 10); for (let r = 0; r < 2; r++) for (let k = 0; k < 11; k++) R(['#a83838', '#3858a0', '#388050', '#b08830', '#704890'][(i * 7 + k * 3 + r) % 5], q[0] + 3 + k * 4.3, q[1] - 9 + r * 12, 3, 10); } }));
      w.next = () => { w.bk = w.n < 5 ? shuffle(BK).find(q => Math.hypot(q[0] - w.P.x, q[1] - w.P.y) > 110) || BK[0] : null; }; w.next();
      w.g = w.add({ cast: 'owens', x: 296, y: 80, hp: 99, r: 8, a: Math.PI, touch: false, harmless: 1, vuln: false, free: 1, hear: null,
        ai: function* (f, w) {
          const cols = [24, 115, 205, 296], rows = [78, 134, 188, 226]; let c = 3, r = 0, pc = -1, pr = -1;
          for (;;) {
            let o = [[c - 1, r], [c + 1, r], [c, r - 1], [c, r + 1]].filter(q => q[0] >= 0 && q[0] < 4 && q[1] >= 0 && q[1] < 4 && !(q[0] === pc && q[1] === pr));
            // She drifts towards the last sound, otherwise she wanders.
            const goal = f.hear || (Math.random() < .3 ? w.P : null); if (goal) o.sort((a, b) => Math.hypot(cols[a[0]] - goal.x, rows[a[1]] - goal.y) - Math.hypot(cols[b[0]] - goal.x, rows[b[1]] - goal.y)); else o = shuffle(o); f.hear = null; pc = c; pr = r; [c, r] = o[0];
            const X = cols[c], Y = rows[r], ta = Math.atan2(Y - f.y, X - f.x); for (let i = 0; i < 300 && Math.hypot(f.x - X, f.y - Y) > 1.5; i++) { const d = Math.atan2(Math.sin(ta - f.a), Math.cos(ta - f.a)); f.a += clamp(d, -.07, .07); if (Math.abs(d) < .5) { const v = Math.min(1.25 * EZ + w.n * .05, Math.hypot(f.x - X, f.y - Y)); f.x += Math.cos(ta) * v; f.y += Math.sin(ta) * v; f.moving = true; } f.dir = Math.abs(Math.cos(f.a)) > .6 ? (Math.cos(f.a) < 0 ? 2 : 3) : Math.sin(f.a) < 0 ? 1 : 0; yield; } f.moving = false; f.x = X; f.y = Y;
            if (Math.random() < .35) { const b = f.a; for (let i = 0; i < 70; i++) { f.a = b + Math.sin(i / 11) * .8; yield; } }
          }
        }, draw(f) { drawPerson('owens', f.x, f.y, f.dir, f.moving ? 1 + (w.t >> 3 & 1) : 0, {}); disc('#f8e080', f.x + Math.cos(f.a) * 9, f.y - 8 + Math.sin(f.a) * 6, 3); if (w.heat > 0) T('?', f.x - 4, f.y - 46, '#f8f060', '#000'); } });
    },
    tick(w) {
      const f = w.g, p = w.P, see = sees(w, f, f.a, .5, 118); w.heat = clamp(w.heat + (see ? 1 : -.5), 0, 30 * SLOWER); if (see && w.t % 7 === 0) sfx('warn');
      if (w.heat >= 30 * SLOWER) { w.heat = 0; if (w.hurt(1, f, 'gaze')) { w.say(pick(['"OVERDUE."', '"PUT IT BACK."', '"I SEE YOU."']), 60); if (p.hp > 0) { p.x = 24; p.y = 222; p.stun = 20; f.x = 296; f.y = 78; f.gen = f.ai(f, w); } } }
      if (p.dash === 10 && dist(f, p) < 130) { f.hear = { x: p.x, y: p.y }; w.num(p.x, p.y - 30, 'CREAK', '#c0c8d8'); }
      if (w.bk && Math.hypot(p.x - w.bk[0], p.y - w.bk[1]) < 14) { G.ck = Math.min(5, ++w.n); sfx('heal'); w.puff(p.x, p.y - 6, '#f8e080', 14); w.next(); if (w.n === 5) w.say('THAT IS ALL FIVE. NOW SNEAK UP BEHIND HER AND TAKE THE KEYS (Z).', 260); }
      if (!w.bk && dist(f, p) < 30 && !see) { if (w.t % 20 < 12) T('Z', p.x, p.y); w.canGrab = 1; if (K.hit.atk) { sfx('item'); w.puff(f.x, f.y - 12, '#f8d840', 20); w.win(); } } else w.canGrab = 0;
    },
    under(w) { if (w.bk) { const y = w.bk[1] - 4 + Math.sin(w.t / 12) * 2; disc('#f8f0a0', w.bk[0], y, 9); R('#a02828', w.bk[0] - 6, y - 5, 12, 10); R('#f0c840', w.bk[0] - 2, y - 2, 4, 3); } },
    over(w) {
      const f = w.g, p = w.P, lit = (x, y) => Math.hypot(x - p.x, y - p.y + 6) < 34 || (w.bk && Math.hypot(x - w.bk[0], y - w.bk[1]) < 16) || Math.hypot(x - f.x, y - f.y + 8) < 18 || (Math.hypot(x - f.x, y - f.y) < 118 && adiff(Math.atan2(y - f.y, x - f.x), f.a) < .5 && !w.solids.some(b => seg(f.x, f.y - 4, x, y, b)));
      if (w.t % 2 || !w.mask) { w.mask = []; for (let y = TOP; y < SH0; y += 6) for (let x = 0; x < SW; x += 6) if (!lit(x + 3, y + 3)) w.mask.push(x, y); } cx.fillStyle = 'rgba(8,6,28,.74)'; for (let i = 0; i < w.mask.length; i += 2) cx.fillRect(w.mask[i], w.mask[i + 1], 6, 6);
      if (w.heat > 1) { R('#000', p.x - 11, p.y - 36, 22, 4); R('#f8d060', p.x - 10, p.y - 35, 20 * w.heat / (30 * SLOWER), 2); } if (w.canGrab) T('Z', p.x - 4, p.y - 46, '#f8f8a0', '#000');
    }
  });
  yield* scene2('owens', 'library', [['owens', 'Books are only paper. I still have the...'], ['*', 'She pats her pocket. She pats the other pocket.'], ['REMY', 'Looking for these?'], ['owens', 'He hid under a sheep, you know. My favourite. You would have liked him.']]);
}
const SH0 = 240;

// ---------- principal, child of Zeus: the man-eating horses ----------
function* maresZ(hera) {
  yield* phase({
    tag: 'mares', room: 'office', px: 160, py: 205, T: 74, start: w => w.say('THEY BREATHE FIRE AND EAT PEOPLE. LET THEM HIT THE WALL, THEN HIT THEM.', 280), goal: w => 'HORSES ' + w.foes.filter(f => f.mare).length,
    setup(w) {
      hera(w); [[60, 100], [260, 100], [160, 90]].forEach((q, i) => w.add({ mare: 1, x: q[0], y: q[1], hp: 9, r: 11, hh: 6, heavy: 1, blood: '#f08030', dmg: 1, dz: 0,
        guard() { return !(this.stun > 0) && !(this.dz > 0); }, onguard() { if (w.t % 2) w.say('TOO FAST! WAIT UNTIL IT IS DAZED!', 50); },
        draw(f) { px('horse', f.x, f.y - 7, { k: 1.7, flip: f.flip, flash: f.flash }); if (!(f.stun > 0) && w.t % 4 < 2) { const s = f.flip ? 1 : -1; void s; R('#f87020', f.x + (f.flip ? -1 : 1) * 14, f.y - 12, 4, 3); R('#f8d040', f.x + (f.flip ? -1 : 1) * 17, f.y - 11, 3, 2); } },
        ai: function* (f, w) {
          yield* wait(20 + i * 70);
          for (;;) {
            const left = w.foes.filter(q => q.mare && !q.dead).length; let n = 20 + left * 22; while (n--) { const a = ang(f, w.P); f.flip = Math.cos(a) < 0; if (dist(f, w.P) > 90) { f.x += Math.cos(a) * .6; f.y += Math.sin(a) * .6; } yield; }
            const runs = left === 1 ? 3 : left === 2 ? 2 : 1;
            for (let r = 0; r < runs; r++) { const a = ang(f, w.P); f.flip = Math.cos(a) < 0; warnLine(w, f, a, 26); yield* tell(f, 26); f.lunge = true; sfx('dodge'); for (let k = 0; k < 90; k++) { f.x += Math.cos(a) * 6 * EZ; f.y += Math.sin(a) * 6 * EZ; if (left < 3 && k % 9 === 4) w.zone({ x: f.x, y: f.y, r: 9, warn: 6, on: 50, quiet: 1, col: '#e05820', draw: z => { if (z.t >= z.warn) { const h = 5 + (w.t + z.x) % 5; R('#e03818', z.x - 5, z.y - h, 10, h + 2); R('#f8b040', z.x - 2, z.y - h + 2, 4, h - 1); } } }); if (f.x < w.L + 3 || f.x > w.R - 3 || f.y < w.T + 2 || f.y > w.B - 2) break; yield; } f.lunge = false; sfx('boom'); G.shake = 6; yield; }
            f.stun = 85; yield; yield* wait(20);
          }
        } }));
    }, tick(w) { if (w.t > 20 && !w.foes.some(f => f.mare && !f.dead)) w.win(); }
  });
}
// A loose lion for the last round. It cannot be hurt, only avoided.
const looseLion = w => w.add({ lion: 1, x: 40, y: 220, hp: 99, r: 11, hh: 7, heavy: 1, vuln: false, draw(f) { px('lion', f.x, f.y - 8, { k: 1.4, flip: f.flip }); }, ai: function* (f, w) { for (;;) { let n = 110; while (n--) { const a = ang(f, w.P); f.flip = Math.cos(a) > 0; f.x += Math.cos(a) * .5; f.y += Math.sin(a) * .5; f.harmless = 0; yield; } const a = ang(f, w.P); warnLine(w, f, a, 34); yield* tell(f, 34); f.lunge = true; for (let k = 0; k < 90; k++) { f.x += Math.cos(a) * 5 * EZ; f.y += Math.sin(a) * 5 * EZ; if (f.x < w.L + 3 || f.x > w.R - 3 || f.y < w.T + 2 || f.y > w.B - 2) break; yield; } f.lunge = false; sfx('boom'); yield* wait(70); } } });

// ---------- principal, child of Hades: two monsters, one plan ----------
function* lionHydraH(hera) {
  yield* phase({
    tag: 'pests', room: 'office', px: 160, py: 210, T: 78, start: w => w.say('YOU CAN HURT NEITHER OF THEM. MAKE THE LION CHARGE THROUGH THE SNAKE.', 320), goal: w => 'HEADS ' + w.foes.filter(f => f.head).length,
    setup(w) {
      hera(w); const HX = [50, 105, 160, 215, 270];
      HX.forEach((x, i) => w.add({ head: 1, px: 'hydra', x, y: 120, hp: 95, r: 9, hh: 0, free: 1, heavy: 1, anchored: 1, guard: () => true, onguard: () => { if (w.t % 2) w.say('TWO MORE WOULD GROW. LET THE LION DO IT.', 60); }, draw(f) { const bx = 160 + (f.x - 160) * .35; for (let k = 0; k <= 8; k++) { const u = k / 8; disc(k % 2 ? '#407828' : '#509030', bx + (f.x - bx) * u, 66 + (f.y - 66) * u + Math.sin(w.t / 18 + k + i) * 3 * (1 - u), 4); } px('hydra', f.x, f.y, { k: 1.4, flash: f.flash }); },
        ai: function* (f, w) { const hy = 122 + (i % 2) * 26; let c = ri(60, 200); for (;;) { while (c-- > 0) { f.x += (x + Math.sin(w.t / 50 + i) * 12 - f.x) * .06; f.y += (hy + Math.cos(w.t / 36 + i) * 8 - f.y) * .06; yield; } yield* tell(f, 30); fan(w, f, 2, .34, 2, { col: '#90e040', r: 4 }); sfx('spell'); c = ri(170, 300); } } }));
      w.g = w.add({ lion: 1, x: 160, y: 200, hp: 99, r: 12, hh: 7, boss: 1, heavy: 1, guard: () => true, onguard: () => { if (w.t % 2) w.say('IT DOES NOT EVEN NOTICE', 40); }, draw(f) { px('lion', f.x, f.y - 8, { k: 1.5, flip: f.flip }); },
        ai: function* (f, w) {
          w.P.x = 160; yield* wait(30);
          for (;;) {
            let n = 46; while (n--) { const b = ang(f, w.P); f.flip = Math.cos(b) > 0; f.x += Math.cos(b) * .6; f.y += Math.sin(b) * .6; yield; }
            const hs = w.foes.filter(q => q.head).sort((a, b) => dist(a, f) - dist(b, f)), blind = w.P.shade > 0 && hs[0], a = blind ? ang(f, hs[0]) : ang(f, w.P); if (blind) w.say('IT SMELLS SNAKE', 50); f.flip = Math.cos(a) > 0; warnLine(w, f, a, 34); yield* tell(f, 34); f.lunge = true;
            for (let k = 0; k < 90; k++) { f.x += Math.cos(a) * 5.2 * EZ; f.y += Math.sin(a) * 5.2 * EZ; for (const q of w.foes) if (q.head && !q.dead && dist(q, f) < 24) { q.dead = true; w.puff(q.x, q.y, '#70c850', 26, 3); sfx('hit'); sfx('boom'); G.shake = 10; w.num(q.x, q.y - 18, 'CHOMP', '#f8f060'); } if (f.x < w.L + 3 || f.x > w.R - 3 || f.y < w.T + 2 || f.y > w.B - 2) break; yield; }
            f.lunge = false; sfx('boom'); G.shake = 5; f.stun = 40; yield;
          }
        } }); w.g.y = 95; w.g.x = 160;
    }, tick(w) { if (w.t > 20 && !w.foes.some(f => f.head && !f.dead)) w.win(); }, under: () => { disc('#386820', 160, 64, 22); disc('#509030', 160, 62, 17); }
  });
}
function* peacockH(hera, desk) {
  yield* phase({
    tag: 'peacock', room: 'office', px: 160, py: 222, T: 74, start: w => w.say('A HUNDRED EYES, ALL LOOKING FOR YOU. HIDE BEHIND THE DESKS AND STEAL HER FEATHERS.', 320), goal: w => 'FEATHERS ' + w.n + '/5',
    setup(w) {
      hera(w); w.n = G.ck; w.heat = 0; [[90, 110], [230, 110], [160, 150], [80, 180], [240, 180], [160, 200]].forEach(q => desk(w, q[0], q[1]));
      const FP = [[30, 90], [290, 90], [160, 112], [30, 224], [290, 224], [120, 146], [200, 146]]; w.next = () => { w.f = shuffle(FP).find(q => Math.hypot(q[0] - w.P.x, q[1] - w.P.y) > 110) || FP[0]; }; w.next();
      [[20, 146, 0], [300, 146, 2], [160, 78, 4]].forEach((q, i) => w.add({ eye: 1, x: q[0], y: q[1], a: q[2], hp: 99, r: 9, hh: 0, vuln: false, touch: false, harmless: 1, free: 1, up(f) { f.a += (i % 2 ? -1 : 1) * (.013 + w.n * .0012) * EZ; const p = w.P; f.sees = 0; if (p.shade <= 0 && adiff(ang(f, p), f.a) < .13 && !w.solids.some(b => seg(f.x, f.y, p.x, p.y - 4, b))) { f.sees = 1; w.seen = 1; } }, draw(f) { px('eyeO', f.x, f.y, { k: 1.8 }); } }));
    },
    tick(w) {
      const p = w.P; w.heat = clamp(w.heat + (w.seen ? 1 : -.4), 0, 16 * SLOWER); if (w.seen && w.t % 6 === 0) sfx('warn'); w.seen = 0; if (w.heat >= 16 * SLOWER) { w.heat = 0; const e = w.foes.find(f => f.eye && f.sees); if (w.hurt(1, null, 'gaze') && e) { w.say('"INSOLENT."', 40); sfx('laser'); w.fx.push({ arc: 1, x: e.x, y: e.y, x2: p.x, y2: p.y - 8, vx: 0, vy: 0, l: 14 }); } }
      if (Math.hypot(p.x - w.f[0], p.y - w.f[1]) < 14) { G.ck = Math.min(4, ++w.n); sfx('heal'); w.puff(p.x, p.y - 8, '#40d0c0', 16); if (w.n >= 5) return w.win(); w.next(); }
    },
    under(w) {
      for (const f of w.foes) if (f.eye) { let d = 8; for (; d < 330; d += 5) { const x = f.x + Math.cos(f.a) * d, y = f.y + Math.sin(f.a) * d; if (x < 0 || x > SW || y < TOP || y > 240 || w.solids.some(b => x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h)) break; } cx.globalAlpha = f.sees ? .6 : .32; cx.fillStyle = f.sees ? '#f86060' : '#60e0d8'; cx.beginPath(); cx.moveTo(f.x, f.y); cx.lineTo(f.x + Math.cos(f.a - .13) * d, f.y + Math.sin(f.a - .13) * d); cx.lineTo(f.x + Math.cos(f.a + .13) * d, f.y + Math.sin(f.a + .13) * d); cx.fill(); cx.globalAlpha = 1; }
      const [x, y0] = w.f, y = y0 - 6 + Math.sin(w.t / 12) * 2; line('#108070', x, y + 10, x, y - 6, 2); disc('#1090a0', x, y - 6, 6); disc('#f0c040', x, y - 6, 4); disc('#203080', x, y - 6, 2);
    },
    over(w) { const p = w.P; if (w.heat > 1) { R('#000', p.x - 11, p.y - 36, 22, 4); R('#60e0d8', p.x - 10, p.y - 35, 20 * w.heat / (16 * SLOWER), 2); } }
  });
}

// ---------- roof, child of Zeus: a rally with a thunderbolt ----------
function* rallyZ(tiles, pat) {
  yield* phase({
    tag: 'rally', room: 'roof', px: 160, py: 200, T: 90, start: w => w.say('HIT HIS LIGHTNING BACK WITH YOUR SWORD. HE WILL HIT IT BACK TOO. KEEP GOING.', 320), goal: w => 'RALLY ' + w.ra + '/' + w.need,
    setup(w) {
      w.ra = 0; w.need = 3; w.live = null; const orb = s => { const c = Math.cos(w.t / 2) * 3; disc('#f8f060', s.x, s.y, 7); disc('#fff', s.x, s.y, 4); line('#f8f8a0', s.x - 10, s.y + c, s.x + 10, s.y - c, 1); line('#f8f8a0', s.x + c, s.y - 10, s.x - c, s.y + 10, 1); };
      w.toRemy = f => { const v = 2.3 + w.ra * .42; w.live = w.shot(f.x, f.y - 10, Math.atan2(w.P.y - f.y + 4, w.P.x - f.x), v, { r: 7, cut: 1, refl: false, volley: 1, life: 260, draw: orb, oncut: () => { w.ra++; sfx('parry'); G.shake = 5; w.num(w.P.x, w.P.y - 40, String(w.ra), '#f8f060'); const a = Math.atan2(f.y - 10 - (w.P.y - 8), f.x - w.P.x), v2 = 3.2 + w.ra * .4; w.live = { x: w.P.x + Math.cos(a) * 14, y: w.P.y - 8 + Math.sin(a) * 14, vx: Math.cos(a) * v2, vy: Math.sin(a) * v2, r: 7, dmg: 7, own: 'me', life: 260, type: 'volley', set: new Set(), fly: 1, draw: orb, col: '#f8f060', up: s => { const b = Math.atan2(f.y - 10 - s.y, f.x - s.x); s.vx = Math.cos(b) * v2; s.vy = Math.sin(b) * v2; } }; w.shots.push(w.live); w.P.inv = Math.max(w.P.inv, 10); } }); };
      w.g = w.add({ cast: 'theo', x: 160, y: 78, hp: 66, r: 12, boss: 1, bar: true, scale: 1.2, free: 1, touch: false,
        guard(t) { if (this.stun > 0) return false; if (t === 'volley') { if (w.ra >= w.need) return false; this.back = 1; return true; } return t !== 'bolt'; }, onguard(t) { if (t !== 'volley' && w.t % 2) w.say('"USE THE LIGHTNING. I DO."', 40); },
        onhit(d, t) { if (t === 'volley') { w.live = null; w.ra = 0; w.need = Math.min(5, w.need + 1); this.stun = 125; this.y = 110; G.shake = 16; sfx('boom'); sfx('zap'); w.say('HE MISSED! HIT HIM!', 70); } },
        ai: function* (f, w) {
          let n = 0; for (;;) {
            w.ra = 0; w.live = null; yield* goTo(f, ri(60, 260), 78, 2.4); if (n++ % 2 && f.hp < f.max) { tiles(w, pick(pat), 46); yield* wait(Math.round(46 * SLOWER) + 30); }
            face(f, w.P); yield* tell(f, 26); sfx('zap'); w.toRemy(f); f.back = 0;
            while (w.live && w.live.life > 0 || f.back) { if (f.back) { f.back = 0; yield* wait(5); w.toRemy(f); sfx('laser'); } const tx = clamp(w.P.x, 60, 260); f.x += clamp(tx - f.x, -.8, .8); yield; }
            yield* wait(30);
          }
        } });
    }, tick(w) { if (w.g.dead) w.win(); }
  });
  yield* scene2('theo', 'roof', [['theo', 'HA! Nobody has EVER returned that. Not since...'], ['theo', '...since me.']]);
}
// ---------- roof, child of Hades: he loves those statues ----------
function* statuesH(tiles, pat) {
  yield* phase({
    tag: 'statues', room: 'roof', px: 160, py: 200, start: w => w.say('HE PUT UP FIVE STATUES OF HIMSELF. LET HIS LIGHTNING FOLLOW YOU TO THEM. THEN MOVE.', 340), goal: w => 'STATUES ' + w.solids.length,
    setup(w) {
      const SP = [[60, 120], [260, 120], [160, 150], [70, 206], [250, 206]].slice(G.ck); SP.forEach(q => w.solids.push({ x: q[0] - 9, y: q[1] - 8, w: 18, h: 12, cx: q[0], cy: q[1], draw: () => { R('#706850', q[0] - 11, q[1] - 2, 22, 7); drawPerson('theo', q[0], q[1], 0, 0, { tint: 'stone', scale: 1.2, god: true, noShadow: 1 }); } }));
      w.g = w.add({ cast: 'theo', x: 160, y: 84, hp: 99, r: 12, boss: 1, scale: 1.2, free: 1, touch: false, guard: () => true, onguard: () => { if (w.t % 2) w.say('"PLEASE. NOT THE SUIT."', 40); },
        ai: function* (f, w) {
          for (let n = 0; ; n++) {
            yield* goTo(f, ri(50, 270), 84, 2); if (n % 3 === 2) { tiles(w, pick(pat), 46); yield* wait(Math.round(46 * SLOWER) + 24); } else if (n % 3 === 1) { yield* tell(f, 24); for (let i = 0; i < 2; i++) { fan(w, f, 3, .35, 2.6, { col: '#f8f060', r: 4, pdmg: 2 }); sfx('laser'); yield* wait(26); } }
            const m = { x: w.P.x, y: w.P.y, t: 0 }; w.mk = m; for (let i = 0; i < 62; i++) { const q = w.P.shade > 0 && w.solids[0] ? { x: w.solids[0].cx, y: w.solids[0].cy } : w.P; m.x += (q.x - m.x) * .2; m.y += (q.y - m.y) * .2; m.t = i; if (i % 14 === 0) sfx('warn'); yield; } m.lock = 1; yield* wait(Math.round(26 * SLOWER)); w.mk = null; w.fx.push({ bolt: 1, x: m.x, y: m.y, vx: 0, vy: 0, l: 14 }); sfx('boom'); sfx('zap'); G.shake = 12; if (dist(w.P, m) < 25) w.hurt(1, null, 'zone');
            const s = w.solids.find(s => Math.hypot(s.cx - m.x, s.cy - m.y) < 34); if (s) { w.solids.splice(w.solids.indexOf(s), 1); G.ck = Math.min(4, 5 - w.solids.length); w.puff(s.cx, s.cy - 10, '#c0b8a0', 34, 3); w.say(['"THAT WAS MY LAST ONE!"', '"NOT THE CHIN!"', '"THAT ONE WAS SIGNED!"', '"WHO KEEPS MOVING THEM?"', '"MY GOOD SIDE!"'][w.solids.length], 90); yield* wait(50); } yield* wait(20);
          }
        } });
    }, tick(w) { if (!w.solids.length) w.win(); },
    under(w) { const m = w.mk; if (m) { const c = m.lock ? '#f84040' : '#f8f060'; ring(c, m.x, m.y, 24); ring(c, m.x, m.y, 60 - m.t > 24 ? 60 - m.t : 23); line(c, m.x - 5, m.y, m.x + 5, m.y); line(c, m.x, m.y - 5, m.x, m.y + 5); } }
  });
  yield* scene2('theo', 'roof', [['theo', 'You never touched me. You let ME do all of that.'], ['REMY', 'You have very good aim.'], ['theo', 'I DO have very... stop that. FIGHT!']]);
}

// ---------- the last fight, child of Hades ----------
function* spareH(candles, ash) {
  yield* phase({
    tag: 'spare', room: 'under', px: 160, py: 200, nopower: false, start: w => w.say('ONLY SWORD, DODGE AND SHADE. WATCH HIS TRIDENT.', 220),
    setup(w) {
      w.stops = 0; w.sw = -200; w.sk = () => { const e = pick([[20, 70], [300, 70], [20, 226], [300, 226]]), s = w.add({ px: 'skeleton', x: e[0], y: e[1], hp: 3, r: 7, sk: 1, ai: chaser({ sp: .8, wind: 30, reach: 32 }) }); w.puff(s.x, s.y, '#806890', 8); };
      w.g = w.add({ cast: 'aidan', x: 160, y: 90, hp: 99, r: 10, boss: 1, touch: false, harmless: 1, scale: 1.2, v: .7,
        guard: () => true, onguard() { if (this.hid > 0) return; this.hid = 40; w.puff(this.x, this.y - 8, '#6040a0', 20, 2); this.x = w.P.x > 160 ? 40 : 280; this.y = 90; w.stops = Math.max(0, w.stops - 1); w.att = (w.att || 0) + 1; w.say(w.att > 2 ? 'WHAT IF YOU STOPPED HITTING HIM?' : pick(['HE DOES NOT HIT BACK.', 'HE LETS YOU SWING. THEN HE IS GONE.']), 110, '#c0b0e8'); this.gen = this.ai(this, w); },
        draw(f) { if (f.hid > 0) { f.hid--; return; } drawPerson('aidan', f.x, f.y, f.dir, f.moving ? 1 + (w.t >> 3 & 1) : 0, { scale: 1.2, alpha: f.v }); if (f.lunge || f.still > 0) drawTrident(f.x + (f.still > 0 ? w.t % 4 < 2 ? 1 : -1 : 0), f.y - 12, f.la, 28, '#b090f0'); },
        ai: function* (f, w) {
          for (;;) {
            f.lunge = false; f.still = 0; let n = 80; const off = f.t / 50; while (n--) { const a = off + f.t / 46; f.x += clamp(w.P.x + Math.cos(a) * 80 - f.x, -1.7, 1.7); f.y += clamp(w.P.y + Math.sin(a) * 58 - f.y, -1.7, 1.7); f.x = clamp(f.x, 14, 306); f.y = clamp(f.y, 62, 230); f.dir = face(f, w.P) > 9 ? 0 : f.dir; f.moving = true; yield; } f.moving = false;
            const s = w.foes.filter(q => q.sk && !q.dead && dist(q, w.P) < 64).sort((a, b) => dist(a, w.P) - dist(b, w.P))[0], tg = s || w.P; f.v = 1; yield* tell(f, s ? 12 : 26); f.lunge = true; sfx('dodge');
            for (let k = 0; k < 90; k++) { f.la = ang(f, tg); const d = dist(f, tg); if (d < (s ? 16 : 31) || s && s.dead) break; f.x += Math.cos(f.la) * 5.6; f.y += Math.sin(f.la) * 5.6; yield; } f.lunge = false;
            if (s) { if (!s.dead) { s.dead = true; w.puff(s.x, s.y - 6, '#f0f0f0', 20, 2.4); sfx('hit'); w.num(s.x, s.y - 22, 'NOT YOU', '#c0b0e8'); } yield* wait(30); }
            else {
              f.still = 60; sfx('ding'); const last = w.stops === 4; while (f.still-- > 0) { if (last && w.t - w.sw < 60) break; yield; } f.still = 0;
              if (last && w.t - w.sw < 60) { w.say('HE STEPS BACK. PUT THE SWORD DOWN.', 110, '#c0b0e8'); } else { w.stops++; G.ck = 0; if (w.stops >= 5) { w.win(); return; } w.say(['', 'HE STOPPED.', 'HE STOPPED AGAIN. ONE INCH AWAY.', 'HE HITS THE DEAD WHEN THEY GET CLOSE TO YOU. HE NEVER HITS YOU.', "ONCE MORE. DON'T SWING. DON'T RUN."][w.stops], 170, '#c0b0e8'); }
            }
            f.v = .7;
          }
        } });
    },
    onswing(w) { w.sw = w.t; },
    tick(w) { ash(w, 8); if (w.t % 170 === 60 && w.foes.filter(f => f.sk).length < 3 && w.stops < 4) w.sk(); }, under: candles
  });
  const s = stage('under', [{ id: 'aidan', x: 160, y: 122, dir: 0 }, { id: 'REMY', x: 160, y: 152, dir: 1 }], { under: () => candles({}) }); void s;
  yield* talk(['REMY', 'You keep missing.'], ['aidan', 'I have never missed in my life.'], ['REMY', 'I know.'], ['*', 'The trident is one inch from your shirt. It is shaking.'], ['aidan', 'There are rules. You must beat thirteen of us, and nobody may go easy on you. Least of all...'], ['REMY', 'Least of all who?'], ['aidan', "Everybody I hold on to has to stay down here. So I don't hold on. Please. Just win."]);
}
// Child of Hades: nobody strikes the last blow.
function* findH(ash) {
  let on = false;
  yield* phase({
    tag: 'find', room: 'under', px: 160, py: 205, start: w => w.say('HE IS GONE AGAIN. SO GO WHERE HE GOES. PRESS V.', 9999),
    setup(w) { on = false; w.g = w.add({ cast: 'aidan', x: 160, y: 96, hp: 1, r: 12, touch: false, harmless: 1, vuln: false, draw() { if (on) drawPerson('aidan', w.g.x, w.g.y, 0, 0, { scale: 1.2 }); } }); w.d.noact = true; },
    act(w, p) { if (!on && K.hit.power) { on = true; sfx('power'); w.puff(p.x, p.y - 8, '#6040a0', 24, 2); w.say('THERE YOU ARE. WALK UP TO HIM.', 9999, '#f8f8f8'); } if (on) { p.shade = 20; if (dist(p, w.g) < 24) w.win(); } }, tick(w) { ash(w, 6); },
    over() { if (on) { cx.globalAlpha = .3; R('#6030b0', 0, 16, SW, 240); cx.globalAlpha = 1; } }
  });
  stage('under', [{ id: 'aidan', x: 160, y: 100, dir: 0 }, { id: 'REMY', x: 160, y: 126, dir: 1 }], {}); yield* talk(['aidan', 'Nobody has ever followed me in here.'], ['*', 'You hold out your hand. He looks at it for a long time.'], ['aidan', '...I yield.']);
}

// ---------- the secret ending: all three parents found ----------
const HATS = { // small costumes, drawn over Remy
  cook: (x, y) => { R('#c8c8d0', x - 6, y - 33, 12, 4); disc('#fff', x - 4, y - 36, 4); disc('#fff', x + 4, y - 36, 4); disc('#fff', x, y - 38, 5); R('#fff', x - 4, y - 15, 9, 10); R('#909098', x + 9, y - 16, 2, 10); R('#c0c0c8', x + 7, y - 21, 6, 6); },
  player: (x, y) => { R('#202028', x - 8, y - 13, 17, 8); R('#707080', x - 7, y - 12, 15, 6); R('#fff', x - 5, y - 10, 4, 1); R('#fff', x - 4, y - 11, 1, 3); R('#f84040', x + 3, y - 10, 2, 2); R('#40c0f8', x + 5, y - 11, 2, 2); },
  builder: (x, y) => { R('#f8c820', x - 7, y - 30, 14, 5); R('#f8e070', x - 4, y - 32, 8, 3); R('#c09010', x - 9, y - 26, 18, 2); line('#b0b8c8', x + 8, y - 6, x + 13, y - 18, 2); R('#b0b8c8', x + 10, y - 21, 2, 4); R('#b0b8c8', x + 15, y - 21, 2, 4); },
  friend: (x, y) => { const b = G.frames % 40 < 20 ? 0 : 1, h = '#f84878'; disc(h, x - 3, y - 11 - b, 3); disc(h, x + 3, y - 11 - b, 3); for (let i = 0; i < 6; i++) R(h, x - 6 + i, y - 9 + i - b, 13 - i * 2, 1); R('#fff', x - 4, y - 13 - b, 2, 1); },
  hero: (x, y) => { drawSword(x + 8, y - 8, -Math.PI / 3, 24); disc('#806010', x - 7, y - 10, 8); disc('#e0b040', x - 7, y - 10, 7); disc('#c03030', x - 7, y - 10, 3); }
};
function drawKnife(x, y, k) { // k: 0 closed to 4 fully open
  const o = i => clamp(k - i, 0, 1);
  const at = (i, n, f) => { const e = o(i); if (e > 0) f(x + n[0] * e, y + n[1] * e); };
  at(0, [-46, -30], (a, b) => { line('#c0c8d8', x - 34, y - 6, a, b, 3); [[-8, -26, 7, 6], [-11, -20, 7, 6], [-14, -14, 13, 4], [-6, -10, 5, 6], [-9, -4, 5, 6]].forEach(q => R('#f8e040', a + q[0], b + q[1], q[2], q[3])); });
  at(1, [-14, -48], (a, b) => drawTrident(a, b + 26, -Math.PI / 2, 30, '#60b8f8'));
  at(2, [22, -40], (a, b) => { line('#c0c8d8', x + 16, y - 6, a, b, 3); R('#483868', a - 9, b - 16, 19, 12); R('#8060c0', a - 9, b - 5, 19, 2); R('#483868', a - 9, b - 3, 5, 6); R('#483868', a + 5, b - 3, 5, 6); R('#483868', a - 1, b - 22, 3, 6); });
  at(3, [44, -10], (a, b) => drawSword(x + 34, y - 4, -.55, 20 + o(3) * 30));
  R('#080810', x - 47, y - 11, 94, 24); disc('#080810', x - 46, y + 1, 12); disc('#080810', x + 46, y + 1, 12); R('#d02030', x - 46, y - 9, 92, 20); disc('#d02030', x - 45, y + 1, 10); disc('#d02030', x + 45, y + 1, 10); R('#f06070', x - 46, y - 8, 92, 3); disc('#fff', x - 30, y + 1, 6); R('#d02030', x - 31, y - 3, 3, 9); R('#d02030', x - 34, y, 9, 3); T('REMY', x - 8, y - 2, '#fff', '#801020');
}
function* secretEnding() {
  const keep = G.path; Snd.stop(); UI.fade = 1; const M = window.SECRET_MESSAGE || []; G.stripped = false; G.trueNames = 1; G.next = 12; G.fit = 0; G.un = {};
  const r = { x: 160, y: 236, dir: 1, mv: false }, cat = { x: 160, y: 150, on: 0 }, an = [['eagle', 104], ['horse', 160], ['dog', 216]]; let val = 0, mood = 'yard';
  const CATP = ['h.h.......h', 'hhh.......h', 'yhyh.....hh', 'hhhhhhhhhh.', '.hhhhhhhhh.', '.hhhhhhhhh.', '.h.h...h.h.', '.h.h...h.h.'], kitty = (x, y, f) => CATP.forEach((q, j) => { for (let i = 0; i < q.length; i++) if (q[i] !== '.') { const X = x + (f ? 10 - i : i) * 2 - 11; R(q[i] === 'y' ? '#b8e040' : '#14101a', X, y - 16 + j * 2 + (j > 5 && r.mv && i % 2 ? G.frames >> 3 & 1 : 0), 2, 2); } });
  const sky = () => { R('#080818', 0, 0, SW, 240); for (let i = 0; i < 80; i++) R((i + (G.frames >> 5)) % 7 ? '#506090' : '#fff', (i * 97) % SW, (i * 61) % 240, 1, 1); };
  let txt = [], n = 0, m = -1, t0 = 0;
  const roles = ['cook', 'player', 'builder', 'friend', 'hero'];
  G.draw = () => {
    if (mood === 'yard') {
      drawRoom('yard'); cx.globalAlpha = .55; R('#081040', 0, 0, SW, 240); cx.globalAlpha = 1; disc('#f8f0d0', 280, 24, 9); an.forEach((q, i) => px(q[0], q[1], 112 + (G.frames + i * 20 >> 5 & 1), { k: 1.8 }));
      if (val) drawOracle(160, 86, val); if (cat.on) kitty(cat.x, cat.y, false); drawPerson('REMY', r.x, r.y, r.dir, r.mv ? 1 + (G.frames >> 3 & 1) : 0); return;
    }
    sky(); const t = G.frames - t0, all = txt.join(' '), shown = all.slice(0, Math.floor(n) + 2);
    if (m === 0) drawKnife(160, 118, clamp(t / 40, 0, 4));
    if (m === 1) roles.forEach((k, i) => { if (!shown.includes(k) && n < all.length - 1) return; const x = 40 + i * 60, y = 128 - Math.abs(Math.sin(t / 20 + i)) * 4; disc('#202858', x, 112, 24); drawPerson('REMY', x, y, 0, 0, { scale: 1.3 }); HATS[k](x, y); });
    if (m >= 2) {
      const things = []; ORDER.forEach(k => things.push((x, y) => drawPerson(k, x, y + 10, 0, 0, { god: true, noShadow: 1, scale: .8 }))); ITEMS.forEach(it => things.push((x, y) => drawItem(it.id, x - 5, y - 5, 1, true))); roles.forEach(k => things.push((x, y) => { drawPerson('REMY', x, y + 8, 0, 0, { noShadow: 1 }); HATS[k](x, y + 8); })); ['eagle', 'horse', 'dog', 'seahorse', 'deer', 'owl', 'lion', 'robot'].forEach(k => things.push((x, y) => px(k, x, y)));
      const grow = Math.min(1, t / 160); things.forEach((f, i) => { const a = t / 110 + i * 2.399, rr = (66 + i * 2.2) * grow; f(160 + Math.cos(a) * rr * 1.25, 88 + Math.sin(a) * rr * .72); });
      drawOracle(160, 78, 1);
    }
    if (txt.length) R('#080818', 0, 180, SW, 60); let k = Math.floor(n); txt.forEach((s, i) => { if (k > 0) TC(s.slice(0, k).padEnd(s.length), 188 + i * 14, '#fff'); k -= s.length + 1; }); if (n >= all.length && txt.length && G.frames % 50 < 30) T('>', 304, 228, '#f8d840');
  };
  Snd.play('dream'); yield* fadeTo(0, 40); r.mv = true; while (r.y > 176) { r.y -= 1; yield; } r.mv = false; yield* wait(20);
  yield* talk(['*', 'The courtyard, at night. No statues. No bells. Three animals are waiting for you.'], ['REMY', 'All of you?'], ['REMY', "I've been the child of Zeus, of Poseidon and of Hades. So which one am I really?"]);
  cat.on = 1; cat.x = 340; cat.y = 164; sfx('step'); while (cat.x > 196) { cat.x -= 1.3; yield; } r.dir = 3; yield* say('*', 'The eagle, the horse and the dog all look at the same small black cat. The cat looks at you as if the answer were obvious.'); r.dir = 1;
  while (cat.x > 160 || cat.y > 128) { if (cat.x > 160) cat.x -= 1; if (cat.y > 128) cat.y -= .7; yield; } an[0][1] = 52; an[1][1] = 268; an[2][1] = 90; Snd.play('home'); cat.on = 0; for (let i = 1; i <= 70; i++) { val = i / 70; yield; } sfx('item'); yield* wait(70);
  yield* say('*', "The cat jumps up into the oracle's arms. You were expected."); yield* fadeTo(1, 30);
  mood = 'sky'; for (let i = 0; i < M.length; i++) { m = Math.min(i, 2); t0 = G.frames; txt = []; n = 0; if (m === 0) sfx('power'); if (m === 2) Snd.play('allout', .6); UI.fade = 1; yield* fadeTo(0, 24); yield* wait(m === 0 ? 170 : 30); txt = wrap(M[i], 36); const tot = txt.join(' ').length; while (n < tot) { n += m === 1 ? .22 : .4; yield; if (n % 3 < .4) sfx('blip', 520); if (K.hit.ok && n > 6) n = tot; } yield* wait(50); do { yield; } while (!K.hit.ok && !K.hit.dodge); if (i < M.length - 1) yield* fadeTo(1, 20); }
  txt = []; yield* wait(60); yield* fadeTo(1, 70); Snd.play('home'); G.path = keep; UI.fade = 0; G.draw = () => { sky(); big('THE END', 104, 84, 2, '#f8d840'); TC('REALLY, THIS TIME.', 114, '#a0a8c8'); TC('ALL 3 PARENTS FOUND', 146, '#80f0a0'); TC('THANK YOU FOR PLAYING', 166, '#fff'); }; yield* wait(120); do { yield; } while (!K.hit.ok); Snd.stop();
}
