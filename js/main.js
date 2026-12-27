'use strict';
// Title screen, continue codes, pause menu and the order of play.
const TRIALS = [vine, parcell, ward, smith, archer, cynthia, owens, lovett, fields, june, dylan, theo];
function setProgress(path, next) { G.path = path; G.next = next; G.items = {}; ITEMS.slice(0, next).forEach(i => G.items[i.id] = 1); G.un = {}; if (next >= 10) G.un.june = 1; if (next >= 11) G.un.dylan = 1; if (next >= 12) G.un.theo = 1; G.trueNames = 0; G.stripped = false; G.allout = false; G.pity = 0; resetTrial(); }
function titleDraw() {
  const t = G.frames; for (let i = 0; i < 12; i++) R(['#181848', '#202058', '#303070', '#483880', '#684888', '#905890', '#b86888', '#d88078', '#e89868', '#f0b060', '#f0b060', '#f0b060'][i], 0, i * 14, SW, i === 11 ? 40 : 14); disc('#f8e8a0', 252, 122, 18); for (let i = 0; i < 26; i++) if ((i * 7 + (t >> 4)) % 9) R('#fff', (i * 83) % SW, (i * 29) % 60, 1, 1);
  R('#281830', 30, 118, 260, 70); R('#38203c', 126, 100, 68, 88); for (let i = 0; i < 11; i++) R('#281830', 124 + i, 100 - i, 72 - i * 2, 1); disc('#f8f0c0', 160, 110, 7); line('#281830', 160, 110, 160, 105); line('#281830', 160, 110, 163, 112); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const on = (i + j * 3 + (t >> 7)) % 5; R(on ? '#f8c860' : '#483050', 42 + i * 20, 128 + j * 24, 11, 14); R((i * 3 + j + (t >> 7)) % 6 ? '#f8c860' : '#483050', 208 + i * 20, 128 + j * 24, 11, 14); } R('#180c20', 150, 162, 20, 26);
  if (t % 300 < 280) { R('#fff', 66, 134, 2, 2); R('#fff', 70, 134, 2, 2); } R('#203828', 0, 188, SW, 52); R('#585058', 146, 188, 28, 52); drawPerson('REMY', 160, 226, 1, 0);
  TC('WELCOME REMY, READY FOR', 6, '#f8f8f8', '#281830'); const s = 'A WEIRD DAY'; big(s, (SW - s.length * 24) / 2 + 2, 20, 3, '#281830'); big(s, (SW - s.length * 24) / 2, 18, 3, '#f8d840'); big('AT SCHOOL?', (SW - 10 * 24) / 2 + 2, 50, 3, '#281830'); big('AT SCHOOL?', (SW - 10 * 24) / 2, 48, 3, '#f8f8f8');
}
function* enterCode() {
  let s = '', bad = 0; const old = G.draw; G.draw = () => { old(); R('#000', 58, 90, 204, 76); R('#f8f8f8', 60, 92, 200, 72); R('#101020', 62, 94, 196, 68); TC('TYPE YOUR CONTINUE CODE', 102, '#f8d840'); for (let i = 0; i < 4; i++) { R('#383860', 108 + i * 28, 118, 20, 20); if (s[i]) big(s[i], 110 + i * 28, 120, 2, '#fff'); } TC(bad > 0 ? 'NOT ON THE LIST' : 'ESC: BACK', 148, bad > 0 ? '#f87070' : '#8890a8'); };
  UI.typing = 1; K.typed = []; for (;;) { yield; if (bad > 0) bad--; if (K.hit.pause && !K.typed.length) { UI.typing = 0; G.draw = old; return null; } for (const c of K.typed) { if (c === 'Backspace') s = s.slice(0, -1); else if (s.length < 4) { s += c.toUpperCase(); sfx('move'); } } if (s.length === 4) { const r = s === 'OWLS' ? { secret: 1 } : readCode(s); if (r) { sfx('item'); yield* wait(30); UI.typing = 0; G.draw = old; return r; } sfx('bad'); bad = 90; s = ''; yield* wait(8); K.typed = []; K.qt = []; } }
}
function* mainFlow() {
  UI.dlg = UI.menu = null; UI.fade = 0; UI.typing = UI.noface = 0; G.canPause = false; G.paused = false; G.stripped = G.allout = false; G.un = {}; G.path = null; G.items = {}; G.trueNames = 0; G.fit = undefined; G.pity = 0; G.shake = 0; W = null; K.down = {}; Snd.stop(); G.draw = titleDraw; Snd.play('title');
  let go = null;
  while (!go) {
    G.draw = () => { titleDraw(); if (G.frames % 50 < 34 && !UI.menu) TC('PRESS ENTER', 230, '#fff', '#000'); }; if (!UI.started) { do { yield; } while (!K.hit.ok); UI.started = 1; Snd.play('title'); }
    const s = Store.get(), o = [], f = []; if (s && s.path && s.next < 13) { o.push('CONTINUE'); f.push('c'); } if (s && s.seen && s.seen.length) { o.push('BACK TO THE COURTYARD'); f.push('y'); } o.push('NEW GAME', 'ENTER A CODE'); f.push('n', 'e');
    const k = f[yield* choose(o, s && s.path && s.next < 13 ? 'NEXT: ' + (s.next < 12 ? SUBJ[s.next] : '???') : s && s.seen && s.seen.length ? 'ENDINGS FOUND: ' + s.seen.length + ' OF 3' : undefined)];
    if (k === 'e') { const r = yield* enterCode(); if (r) go = { ...r, deaths: 0, frames: 0 }; } else if (k === 'c') go = s; else go = { path: null, next: 0, deaths: 0, frames: 0, skip: k === 'y' };
  }
  if (go.secret) { yield* fadeTo(1, 24); G.path = 'poseidon'; G.items = {}; yield* secretEnding(); return; }
  G.replay = !!((Store.get() || {}).seen || []).length;
  Snd.stop(); yield* fadeTo(1, 24); G.deaths = go.deaths || 0; G.frames = go.frames || 0;
  setProgress(go.path, go.next || 0);
  if (!go.path) { if (!go.skip) yield* opening(); yield* gorman(); }
  for (let i = G.next; i < 12; i++) { UI.fade = 1; if (!G.replay || i === 0 || i === 6 || i === 9) yield* hall(i); resetTrial(); yield* card(castNameCard(i), SUBJ[i]); yield* TRIALS[i](); yield* reward(i); }
  if (G.next < 13) { yield* falseCredits(); resetTrial(); yield* hades(); }
  yield* reveal(); yield* lastScene(); yield* finalMessage();
}
const castNameCard = i => (i === 9 ? 'PRINCIPAL JUNE KING' : i === 11 ? 'SUPERINTENDENT KING' : (['MR. ', 'MR. ', 'COACH ', 'MR. ', 'MR. ', 'MS. ', 'MS. ', 'MS. ', 'MRS. ', '', 'MR. '][i] + FULL[i].toUpperCase()));

const PM = { i: 0 };
function pauseTick() {
  const n = 3; if (K.hit.up) { PM.i = (PM.i + n - 1) % n; sfx('move'); } if (K.hit.down) { PM.i = (PM.i + 1) % n; sfx('move'); }
  if (PM.i === 1 && (K.hit.left || K.hit.right)) { Snd.vol = clamp(Math.round((Snd.vol + (K.hit.right ? .1 : -.1)) * 10) / 10, 0, 1); Snd.mute = false; Snd.setVol(); sfx('ok'); }
  if (K.hit.ok) { if (PM.i === 0) { G.paused = false; K.hit = {}; } else if (PM.i === 2) { scene = mainFlow(); G.paused = false; } }
}
function drawPause() {
  cx.globalAlpha = .75; R('#000', 0, 0, SW, SH); cx.globalAlpha = 1; big('PAUSED', 112, 12, 2, '#f8d840');
  ['RESUME', 'VOLUME  ' + '|'.repeat(Math.round(Snd.vol * 10)) + '.'.repeat(10 - Math.round(Snd.vol * 10)) + (Snd.mute ? ' MUTED' : ''), 'QUIT TO TITLE'].forEach((s, i) => { T(s, 90, 38 + i * 13, i === PM.i ? '#fff' : '#8890a8'); if (i === PM.i) T('>', 76, 38 + i * 13, '#f85858'); });
  const k = [['MOVE', 'ARROWS / WASD'], ['SWORD', 'Z / J' + (has('javelin') ? '  (HOLD: THRUST)' : '')], ['DODGE', 'X / K / SPACE'], ['SPELL', 'C / L']]; if (G.path) k.push(['POWER', 'V / I']); if (has('lid')) k.push(['BLOCK', 'F / U']); if (has('soda')) k.push(['DRINK', 'Q']); if (has('ribbon')) k.push(['CHARM', 'E']); if (has('bolt')) k.push(['LIGHTNING', 'R']); k.push(['MUTE', 'M']); k.forEach((q, i) => { T(q[0], 40, 84 + i * 11, '#a0a8c8'); T(q[1], 130, 84 + i * 11, '#fff'); });
  const its = ITEMS.filter(i => has(i.id)); its.forEach((it, i) => drawItem(it.id, 40 + i * 20, 202, 1.5 | 0 || 1, G.trueNames)); if (G.path && G.next) TC('CONTINUE CODE: ' + makeCode(G.path, G.next), 222, '#80f0a0');
}
scene = mainFlow(); requestAnimationFrame(t => { last = t; frame(t); });
