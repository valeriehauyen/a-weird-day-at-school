'use strict';
// Art: every sprite is drawn from code, so there are no image files to load.
const LOOK = window.REMY_LOOK || {};
const REMY = { skin: LOOK.skin || '#c68a5c', hair: LOOK.hair || '#7a3f1c', eyes: LOOK.eyes || '#28506a', style: 'curls', shirt: LOOK.shirt || '#2f9a5c', sleeve: 1, pants: LOOK.pants || '#5a4a7c', shoes: LOOK.shoes || '#e8a020' };
const CAST = {
  REMY: { name: 'REMY', pitch: 440, col: '#f8d840', look: REMY },
  gorman: { name: 'MS. GORMAN', god: 'MEDUSA', pitch: 300, col: '#90e090', look: { skin: '#c8d0a0', hair: '#506838', style: 'scarf', shirt: '#405848', pants: '#405848', skirt: 1, shoes: '#202020', shades: 1, scarf: '#a04878' } },
  vine: { name: 'MR. VINE', god: 'DIONYSUS', pitch: 380, col: '#d090f0', look: { skin: '#e0a080', hair: '#4a2038', style: 'curly', shirt: '#8038a0', pants: '#383048', shoes: '#803020', beard: 0, tie: '#58b048' }, crown: 'vines', robe: '#8038a0' },
  parcell: { name: 'MR. PARCELL', god: 'HERMES', pitch: 560, col: '#f8c060', look: { skin: '#f0c098', hair: '#c88830', style: 'cap', cap: '#3880c0', shirt: '#e8c878', pants: '#806038', shoes: '#f8f8f8', strap: '#804020' }, crown: 'wings', robe: '#e8c878' },
  ward: { name: 'COACH WARD', god: 'ARES', pitch: 170, col: '#f87058', look: { skin: '#c88058', hair: '#281810', style: 'buzz', shirt: '#b82020', pants: '#303038', shoes: '#f8f8f8', whistle: 1, wide: 1 }, crown: 'helm', robe: '#b82020' },
  smith: { name: 'MR. SMITH', god: 'HEPHAESTUS', pitch: 190, col: '#f0a040', look: { skin: '#a86840', hair: '#403028', style: 'bald', beard: '#403028', shirt: '#c06020', apron: '#604028', pants: '#404048', shoes: '#302010', goggles: 1, wide: 1 }, crown: 'forge', robe: '#c06020' },
  archer: { name: 'MR. ARCHER', god: 'APOLLO', pitch: 480, col: '#f8e060', look: { skin: '#e8b080', hair: '#f0c838', style: 'wavy', shirt: '#f8f0d0', pants: '#c09030', shoes: '#a06820', tie: '#f0a020' }, crown: 'rays', robe: '#f8e8a0' },
  cynthia: { name: 'MS. ARCHER', god: 'ARTEMIS', pitch: 500, col: '#a0d0f8', look: { skin: '#e8b080', hair: '#d8d8e8', style: 'pony', shirt: '#487048', pants: '#685038', shoes: '#403020' }, crown: 'moon', robe: '#90b0d8' },
  owens: { name: 'MS. OWENS', god: 'ATHENA', pitch: 460, col: '#c0c8f8', look: { skin: '#c89068', hair: '#383040', style: 'bun', shirt: '#586098', pants: '#485080', skirt: 1, shoes: '#302840', glasses: 1 }, crown: 'crest', robe: '#d8d8e8' },
  lovett: { name: 'MS. LOVETT', god: 'APHRODITE', pitch: 620, col: '#f8a0c8', look: { skin: '#f0b898', hair: '#e06838', style: 'long', shirt: '#f080a8', pants: '#f080a8', skirt: 1, shoes: '#c04070', beret: '#40a0a0' }, crown: 'rose', robe: '#f8b8d0' },
  fields: { name: 'MRS. FIELDS', god: 'DEMETER', pitch: 340, col: '#b0e070', look: { skin: '#b87850', hair: '#d8b060', style: 'bun', shirt: '#78984a', pants: '#806038', skirt: 1, shoes: '#504020', apron: '#d8c898' }, crown: 'wheat', robe: '#98b050' },
  june: { name: 'PRINCIPAL KING', god: 'HERA', pitch: 330, col: '#70e0d0', look: { skin: '#e8b898', hair: '#502818', style: 'updo', shirt: '#106878', pants: '#106878', skirt: 1, shoes: '#101820', pearls: 1 }, crown: 'crown', robe: '#187890' },
  dylan: { name: 'MR. KING', god: 'POSEIDON', pitch: 200, col: '#60b8f8', look: { skin: '#d09870', hair: '#288890', style: 'wavy', beard: '#288890', shirt: '#2868b8', pants: '#184878', shoes: '#d0a878', whistle: 1, wide: 1 }, crown: 'coral', robe: '#2868b8' },
  theo: { name: 'SUPT. KING', god: 'ZEUS', pitch: 160, col: '#f8f0a0', look: { skin: '#e0a880', hair: '#f0f0f0', style: 'wavy', beard: '#f0f0f0', shirt: '#686880', pants: '#686880', shoes: '#181818', tie: '#f0c020', wide: 1 }, crown: 'laurel', robe: '#f0f0f8' },
  aidan: { name: 'MR. KING', god: 'HADES', pitch: 140, col: '#b0a0d8', look: { skin: '#d8d0d8', hair: '#181420', style: 'short', shirt: '#201c28', pants: '#201c28', shoes: '#080808', tie: '#6838a0', keys: 1 }, crown: 'dark', robe: '#281c38' },
};
// Remy's outfit grows with the story: 0 school clothes, 1 winged sneakers, 2 leather bracers and belt, 3 bronze breastplate, 4 cape, 5 gold laurel, 6 cape in the parent's colour.
const FITS = ['', 'WINGED SNEAKERS', 'LEATHER BRACERS', 'BRONZE ARMOUR', 'RED CAPE', 'GOLD LAUREL'], fitFor = n => n >= 12 ? 5 : n >= 10 ? 4 : n >= 7 ? 3 : n >= 4 ? 2 : n >= 2 ? 1 : 0;
const remyFit = () => G.fit !== undefined ? G.fit : !G.path || G.stripped ? 0 : fitFor(G.next);
const capeCol = f => f < 6 ? '#b01c30' : { zeus: '#e8b020', poseidon: '#2870d0', hades: '#6838a8' }[G.path] || '#b01c30';
const castName = k => k === 'REMY' ? 'REMY' : G.un[k] ? CAST[k].god : CAST[k].name;

function outline(c, col = '#080810') {
  const g = c.getContext('2d'), w = c.width, h = c.height, d = g.getImageData(0, 0, w, h), a = d.data, o = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) o[i] = a[i * 4 + 3] > 0 ? 1 : 0;
  g.fillStyle = col;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!o[y * w + x] && ((x && o[y * w + x - 1]) || (x < w - 1 && o[y * w + x + 1]) || (y && o[(y - 1) * w + x]) || (y < h - 1 && o[(y + 1) * w + x]))) g.fillRect(x, y, 1, 1);
  return c;
}
function shade(hex, f) { const n = parseInt(hex.slice(1), 16), q = s => clamp(Math.round((n >> s & 255) * f), 0, 255); return '#' + ((1 << 24) + (q(16) << 16) + (q(8) << 8) + q(0)).toString(16).slice(1); }

const pcache = {};
// dir: 0 down, 1 up, 2 left, 3 right. fr: 0 stand, 1/2 walk.
function personSprite(L, id, dir, fr, god, tint) {
  const fit = id === 'REMY' ? remyFit() : 0, key = id + dir + fr + (god ? 'g' : '') + (tint || '') + (fit ? 'f' + fit + (fit > 5 ? G.path : '') : ''); if (pcache[key]) return pcache[key];
  const [c, g] = mk(28, 36), ox = 14, oy = 33, left = dir === 2; if (left) { g.translate(28, 0); g.scale(-1, 1); }
  const P = (col, x, y, w, h) => { g.fillStyle = tint ? (tint === 'dark' ? '#181028' : tint === 'stone' ? ({ [L.skin]: '#a8a8a8', [L.hair]: '#787878' }[col] || '#909090') : col) : col; g.fillRect(ox + x, oy + y, w, h); };
  const side = dir >= 2, up = dir === 1, sk = L.skin, ha = L.hair, sh = god ? god.robe : L.shirt, pa = god ? god.robe : L.pants, sh2 = shade(sh, .75), wd = L.wide ? 1 : 0;
  const a = fr === 1 ? 1 : 0, b = fr === 2 ? 1 : 0;
  const cape = capeCol(fit); if (fit > 3 && !up) { if (side) { P(cape, -7 - a, -14, 5, 11); P(shade(cape, .7), -7 - a, -4, 5, 1); } else { P(cape, -6, -13, 12, 10); P(shade(cape, .7), -6, -4, 12, 1); } }
  // legs
  if (L.skirt || god) { P(shade(pa, .85), -4 - wd, -9, 8 + wd * 2, 6); P(sk, -3, -3, 2, 1 - 0); P(sk, 1, -3, 2, 1); P(L.shoes, -3, -2 - a, 2, 2); P(L.shoes, 1, -2 - b, 2, 2); }
  else if (side) { P(pa, -2 - a * 2 + b, -7, 3, 5); P(shade(pa, .8), 0 + a * 2 - b * 2, -7, 3, 5); P(L.shoes, -2 - a * 2 + b, -2, 4, 2); P(L.shoes, 0 + a * 2 - b * 2, -2, 4, 2); }
  else { P(pa, -4, -7, 3, 5 - a); P(pa, 1, -7, 3, 5 - b); P(L.shoes, -4, -2 - a, 3, 2); P(L.shoes, 1, -2 - b, 3, 2); }
  // body and arms
  if (side) { P(sh, -3 - wd, -14, 6 + wd * 2, 7); P(sh2, -1, -13, 3, L.sleeve ? 3 : 5); P(sk, -1 + a - b, L.sleeve ? -10 : -8, 3, L.sleeve ? 3 : 2); }
  else { P(sh, -4 - wd, -14, 8 + wd * 2, 7); P(sh2, -6 - wd, -14, 2, L.sleeve ? 3 : 6); P(sh2, 4 + wd, -14, 2, L.sleeve ? 3 : 6); P(sk, -6 - wd, L.sleeve ? -11 : -8, 2, (L.sleeve ? 4 : 2) - a); P(sk, 4 + wd, L.sleeve ? -11 : -8, 2, (L.sleeve ? 4 : 2) - b); }
  if (fit > 0) { const wg = '#f8f8f8'; if (side) { P(wg, -4 - a * 2 + b, -4, 2, 1); P(wg, -3 - a * 2 + b, -3, 1, 1); } else { P(wg, -6, -4 - a, 2, 1); P(wg, -5, -3 - a, 1, 1); P(wg, 4, -4 - b, 2, 1); P(wg, 4, -3 - b, 1, 1); } }
  if (fit > 1) { const le = '#6a3a1c'; if (side) { P(le, -1 + a - b, -9, 3, 1); P(le, -3, -8, 6, 1); P('#f0c040', 2, -8, 1, 1); } else { P(le, -6, -9 - 0, 2, 1); P(le, 4, -9, 2, 1); P(le, -4, -8, 8, 1); if (!up) P('#f0c040', -1, -8, 2, 1); } }
  if (fit > 2 && !(up && fit > 3)) { const br = '#c88838', hb = '#f0c068', db = '#8a5820'; if (side) { P(br, -3, -14, 6, 6); P(db, -3, -9, 6, 1); P(hb, 1, -13, 1, 3); P(L.shirt, -1, -13, 3, 3); P(sk, -1 + a - b, -10, 3, 1); } else { P(br, -4, -14, 8, 6); P(hb, -3, -13, 2, 2); P(hb, 1, -13, 2, 2); P(db, 0, -13, 1, 4); P(db, -4, -9, 8, 1); if (!up) P(sk, -1, -14, 2, 1); } }
  if (fit > 3) { if (up) { P(cape, -5, -14, 10, 11); P(shade(cape, .8), -2, -12, 1, 9); P(shade(cape, .8), 2, -12, 1, 9); P(shade(cape, .7), -5, -4, 10, 1); } else if (side) { P(cape, -3, -14, 3, 2); P('#f8d840', 1, -14, 1, 1); } else { P(cape, -5, -14, 3, 1); P(cape, 2, -14, 3, 1); P('#f8d840', -3, -14, 1, 1); P('#f8d840', 2, -14, 1, 1); } }
  if (!god) {
    if (L.apron && !up) P(L.apron, side ? 0 : -3, -13, side ? 3 : 6, 8);
    if (L.tie && !up) P(L.tie, side ? 2 : -1, -14, side ? 1 : 2, 5);
    if (L.whistle && !up) P('#f0e060', side ? 2 : -1, -12, 2, 2);
    if (L.strap) for (let i = 0; i < 7; i++) P(L.strap, -3 + i - (side ? 1 : 0), -14 + i, 1, 1);
    if (L.pearls && !up) P('#f8f8f8', side ? 1 : -2, -14, side ? 2 : 4, 1);
    if (L.keys) P('#e0c040', side ? 0 : 3, -8, 2, 3);
  } else if (!up) for (let i = 0; i < 6; i++) P(shade(sh, 1.25), -3 + i, -14 + i, 2, 1);
  // head
  P(sk, -4, -23, 8, 9);
  if (!up) { const ec = L.eyes ? shade(L.eyes, .5) : '#101018'; if (side) { P(ec, 2, -19, 1, 2); P(shade(sk, .8), 4, -18, 1, 1); } else { P(ec, -3, -19, 1, 2); P(ec, 2, -19, 1, 2); } }
  const st = L.style;
  if (up) { P(ha, -4, -24, 8, st === 'buzz' || st === 'bald' ? 6 : 9); }
  else {
    P(ha, -4, -25, 8, st === 'bald' ? 0 : 3);
    if (st !== 'bald' && st !== 'buzz') { P(ha, -5, -24, side ? 4 : 1, 5); if (!side) P(ha, 4, -24, 1, 5); if (st === 'short') { P(ha, side ? 0 : -4, -22, side ? 4 : 5, 1); P(ha, -2, -26, 5, 1); } }
    if (st === 'bald') { P(shade(sk, 1.1), -3, -24, 6, 1); P(ha, -5, -21, 1, 3); if (!side) P(ha, 4, -21, 1, 3); }
  }
  if (st === 'long') { P(ha, -5, -23, 2, 12); if (!side || up) P(ha, 3, -23, 2, 12); if (up) P(ha, -5, -23, 10, 12); }
  if (st === 'wavy') { P(ha, -5, -25, 10, 3); P(ha, -5, -23, 2, 7); if (!side) P(ha, 3, -23, 2, 7); }
  if (st === 'curly') { P(ha, -5, -26, 10, 4); P(ha, -6, -24, 2, 6); if (!side) P(ha, 4, -24, 2, 6); }
  if (st === 'curls') { // short, tight curls: a bumpy outline with small glints
    const hi = tint ? ha : '#4c4250'; P(ha, -5, -26, 10, up ? 9 : 4); P(ha, -4, -27, 2, 1); P(ha, -1, -27, 2, 1); P(ha, 2, -27, 2, 1); P(ha, -6, -25, 1, 2); P(ha, 5, -25, 1, 2); P(ha, -5, -22, side ? 3 : 1, 2); if (!side) P(ha, 4, -22, 1, 2); if (!up) { P(ha, -3, -22, 1, 1); P(ha, 0, -22, 2, 1); }
    for (const q of up ? [[-4, -25], [-1, -26], [2, -25], [-3, -22], [0, -23], [3, -22], [-1, -20], [2, -19], [-4, -19]] : [[-4, -25], [-1, -26], [2, -25], [-2, -23], [1, -24], [4, -24]]) P(hi, q[0], q[1], 1, 1);
  }
  if (fit > 4) { const go = '#f8d840', gd = '#c89020'; if (up) { P(go, -5, -23, 10, 1); P(gd, -1, -22, 2, 1); } else if (side) { P(go, -4, -23, 5, 1); P(gd, -2, -24, 1, 1); P(gd, 0, -24, 1, 1); P(go, 2, -24, 1, 1); } else { P(go, -5, -23, 3, 1); P(go, 2, -23, 3, 1); P(gd, -5, -24, 1, 1); P(gd, -3, -24, 1, 1); P(gd, 2, -24, 1, 1); P(gd, 4, -24, 1, 1); } }
  if (st === 'bun') P(ha, -2, -28, 4, 3); if (st === 'updo') { P(ha, -4, -28, 8, 4); P(ha, -3, -29, 6, 1); }
  if (st === 'pony') { P(ha, side ? -7 : 4, -22, 3, 9); }
  if (st === 'cap') { P(L.cap, -4, -26, 8, 3); if (!up) P(L.cap, side ? 3 : -5, -23, side ? 4 : 10, 1); }
  if (st === 'scarf') { P(L.scarf, -5, -26, 10, 5); P(L.scarf, -5, -22, side ? 4 : 2, 8); if (!side) P(L.scarf, 3, -22, 2, 8); if (up) P(L.scarf, -5, -24, 10, 10); }
  if (L.beret && !god) { P(L.beret, -5, -27, 9, 3); P(L.beret, -6, -26, 3, 2); }
  if (!up) {
    if (L.beard) { P(L.beard, side ? 0 : -4, -16, side ? 4 : 8, 3); P(L.beard, side ? 0 : -3, -13, side ? 3 : 6, 1); }
    if (L.shades) P('#080808', side ? 1 : -4, -20, side ? 4 : 8, 3);
    if (L.glasses) { P('#f0e8c0', side ? 1 : -4, -20, side ? 4 : 8, 1); P('#f0e8c0', side ? 1 : -4, -17, side ? 4 : 8, 1); P('#f0e8c0', 0, -20, 1, 2); }
    if (L.goggles) { P('#604020', -4, -23, 8, 1); P('#80d0f0', side ? 1 : -3, -23, 2, 2); P('#80d0f0', side ? 3 : 1, -23, 2, 2); }
  }
  if (god) crownPx(P, god.crown, side, up);
  g.setTransform(1, 0, 0, 1, 0, 0); outline(c, god ? '#201808' : '#080810'); return pcache[key] = c;
}
function crownPx(P, k, side, up) {
  const G1 = '#f8d840', gr = '#58c048';
  if (k === 'vines') { P(gr, -5, -25, 10, 2); P('#a050d0', -5, -23, 2, 2); P('#a050d0', 3, -24, 2, 2); P('#a050d0', -1, -27, 2, 2); }
  else if (k === 'wings') { P('#f0f0f0', -7, -26, 3, 3); P('#f0f0f0', 4, -26, 3, 3); P(G1, -4, -24, 8, 1); }
  else if (k === 'helm') { P('#d0a030', -5, -26, 10, 4); P('#e03020', -1, -30, 2, 5); P('#d0a030', -5, -22, 2, 6); if (!side) P('#d0a030', 3, -22, 2, 6); }
  else if (k === 'forge') { P('#f88030', -4, -26, 8, 2); P('#f8d840', -2, -28, 1, 2); P('#f8d840', 2, -27, 1, 1); }
  else if (k === 'rays') { P(G1, -5, -26, 10, 1); [[-6, -29], [-3, -30], [0, -31], [3, -30], [6, -29]].forEach(q => P(G1, q[0], q[1], 1, 3)); }
  else if (k === 'moon') { P('#f0f0ff', -4, -26, 8, 1); P('#f0f0ff', -3, -29, 1, 3); P('#f0f0ff', 2, -29, 1, 3); P('#f0f0ff', -2, -27, 4, 1); }
  else if (k === 'crest') { P('#d8c060', -5, -26, 10, 4); P('#4860c0', -1, -31, 3, 6); }
  else if (k === 'rose') { P('#f84878', -5, -25, 2, 2); P('#f84878', -1, -27, 2, 2); P('#f84878', 3, -25, 2, 2); P(gr, -3, -25, 6, 1); }
  else if (k === 'wheat') { P('#f0d060', -5, -26, 10, 2); P('#f0d060', -5, -29, 1, 3); P('#f0d060', -2, -30, 1, 4); P('#f0d060', 1, -30, 1, 4); P('#f0d060', 4, -29, 1, 3); }
  else if (k === 'crown') { P(G1, -4, -30, 8, 2); [-4, -1, 3].forEach(x => P(G1, x, -32, 1, 2)); P('#30d0c0', -1, -30, 2, 1); }
  else if (k === 'coral') { P('#f08870', -5, -26, 10, 1); P('#f08870', -4, -29, 1, 3); P('#f08870', 0, -30, 1, 4); P('#f08870', 3, -29, 1, 3); }
  else if (k === 'laurel') { P(G1, -5, -25, 10, 1); P(G1, -6, -24, 2, 2); P(G1, 4, -24, 2, 2); P(G1, -3, -27, 1, 2); P(G1, 2, -27, 1, 2); }
  else if (k === 'dark') { P('#483868', -5, -27, 10, 5); P('#8060c0', -5, -23, 10, 1); P('#483868', -5, -30, 1, 3); P('#483868', 4, -30, 1, 3); P('#483868', -1, -30, 2, 3); }
}
function drawPerson(id, x, y, dir = 0, fr = 0, o = {}) {
  const C = CAST[id], god = (o.god !== undefined ? o.god : G.un[id]) && C.crown ? C : null;
  const s = personSprite(C.look, id, dir, fr, god, o.tint);
  if (!o.noShadow) { cx.globalAlpha = .3 * (o.alpha ?? 1); R('#000', x - 6, y - 2, 12, 3); }
  cx.globalAlpha = o.alpha ?? 1; const k = o.scale || 1;
  cx.drawImage(s, Math.round(x - 14 * k), Math.round(y - 33 * k), 28 * k, 36 * k);
  if (o.flash) { cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = .7; cx.drawImage(whiteOf(s), Math.round(x - 14 * k), Math.round(y - 33 * k), 28 * k, 36 * k); }
  cx.globalAlpha = 1;
}
const wc = new Map();
function whiteOf(s) { if (wc.has(s)) return wc.get(s); const [c, g] = mk(s.width, s.height); g.drawImage(s, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); wc.set(s, c); return c; }

function drawPortrait(id, x, y, talk) {
  const C = CAST[id], L = C.look, god = G.un[id] && C.crown, fit = id === 'REMY' ? remyFit() : 0, key = 'P' + id + (god ? 'g' : '') + (talk ? 't' : '') + (fit > 2 ? 'f' + fit + (fit > 5 ? G.path : '') : '');
  if (!pcache[key]) {
    const [c, g] = mk(48, 48); const P = (col, a, b, w, h) => { g.fillStyle = col; g.fillRect(a, b, w, h); };
    const sk = L.skin, sk2 = shade(sk, .82), ha = L.hair, ha2 = shade(ha, 1.35), st = L.style, sh = god ? C.robe : L.shirt, wd = L.wide ? 3 : 0;
    if (st === 'long' || st === 'wavy') { P(ha, 10, 14, 28, st === 'long' ? 30 : 20); }
    if (st === 'pony') P(ha, 34, 14, 7, 24); if (st === 'scarf') P(L.scarf, 10, 10, 28, 32);
    P(sh, 8 - wd, 38, 32 + wd * 2, 10); P(shade(sh, .75), 8 - wd, 38, 5, 10); P(sk2, 20, 34, 8, 6);
    P(sk, 14, 13, 20, 20); P(sk, 16, 33, 16, 3); P(sk2, 12, 21, 2, 5); P(sk2, 34, 21, 2, 5);
    // hair
    if (st === 'bald') { P(shade(sk, 1.08), 16, 11, 16, 3); P(ha, 12, 16, 2, 8); P(ha, 34, 16, 2, 8); }
    else if (st === 'buzz') { P(ha, 14, 10, 20, 5); }
    else if (st === 'short') { P(ha, 12, 8, 24, 8); P(ha, 16, 6, 16, 3); P(ha, 12, 14, 3, 7); P(ha, 33, 14, 3, 7); P(ha, 15, 15, 9, 3); P(ha2, 18, 8, 8, 1); }
    else if (st === 'curly') { P(ha, 10, 7, 28, 9); for (let i = 0; i < 7; i++) P(i % 2 ? ha : ha2, 9 + i * 4, 5 + i % 2 * 2, 4, 4); P(ha, 9, 14, 5, 12); P(ha, 34, 14, 5, 12); }
    else if (st === 'curls') { P(ha, 11, 7, 26, 8); P(ha, 10, 11, 4, 9); P(ha, 34, 11, 4, 9); for (let i = 0; i < 6; i++) P(ha, 12 + i * 4, 4 + (i === 0 || i === 5 ? 2 : i % 2), 4, 4); for (let i = 0; i < 5; i++) P(ha, 15 + i * 4, 14 + i % 2, 3, 2);
      for (const q of [[13, 8], [18, 6], [23, 7], [28, 6], [33, 8], [15, 12], [21, 11], [26, 12], [31, 11], [11, 14], [35, 14]]) { P('#4c4250', q[0], q[1], 2, 1); P('#4c4250', q[0] - 1, q[1] + 1, 1, 1); } }
    else if (st === 'cap') { P(ha, 12, 16, 3, 8); P(ha, 33, 16, 3, 8); P(L.cap, 12, 7, 24, 9); P(shade(L.cap, .7), 10, 15, 28, 2); }
    else if (st === 'scarf') { P(L.scarf, 11, 7, 26, 9); P(shade(L.scarf, .75), 11, 14, 26, 2); P(shade(L.scarf, 1.2), 15, 9, 12, 1); }
    else { P(ha, 12, 8, 24, 8); P(ha, 12, 14, 3, 10); P(ha, 33, 14, 3, 10); P(ha2, 17, 9, 10, 1); }
    if (st === 'bun') P(ha, 19, 2, 10, 7); if (st === 'updo') { P(ha, 14, 2, 20, 8); P(ha2, 18, 4, 8, 1); }
    if (fit > 2) { P('#c88838', 14, 40, 20, 8); P('#f0c068', 16, 42, 6, 2); P('#f0c068', 26, 42, 6, 2); P('#8a5820', 23, 41, 2, 7); P('#8a5820', 14, 39, 3, 9); P('#8a5820', 31, 39, 3, 9); }
    if (fit > 3) { const q = capeCol(fit); P(q, 6, 37, 11, 11); P(q, 31, 37, 11, 11); P(shade(q, .75), 6, 37, 3, 11); P(shade(q, .75), 39, 37, 3, 11); P('#f8d840', 14, 38, 4, 4); P('#f8d840', 30, 38, 4, 4); }
    if (fit > 4) for (let i = 0; i < 4; i++) for (const m of [1, -1]) { const X = m > 0 ? 11 + i * 3 : 34 - i * 3; P(i % 2 ? '#c89020' : '#f8d840', X, 13 - i, 3, 2); P('#f8e880', X + 1, 11 - i, 1, 2); }
    if (L.beret && !god) { P(L.beret, 9, 5, 26, 7); P(shade(L.beret, .75), 11, 11, 22, 2); }
    // face
    const ey = '#f8f8f8', pu = L.eyes || '#181820';
    if (L.shades && !G.un[id]) { P('#080808', 13, 20, 22, 7); P('#404858', 16, 21, 4, 1); P('#404858', 27, 21, 4, 1); }
    else { P(ey, 17, 21, 5, 4); P(ey, 26, 21, 5, 4); P(pu, 19, 21, 2, 4); P(pu, 28, 21, 2, 4); if (L.eyes) { P('#100808', 19, 22, 1, 2); P('#100808', 28, 22, 1, 2); } P(shade(ha, .8), 16, 18, 6, 1); P(shade(ha, .8), 26, 18, 6, 1); }
    if (L.shades && G.un[id]) { P(sk, 17, 21, 5, 4); P(sk, 26, 21, 5, 4); P(pu, 17, 23, 5, 1); P(pu, 26, 23, 5, 1); }
    P(sk2, 23, 24, 2, 4);
    if (L.beard) { P(L.beard, 14, 28, 20, 9); P(L.beard, 17, 37, 14, 3); P(L.beard, 14, 24, 2, 5); P(L.beard, 32, 24, 2, 5); }
    if (talk) { P('#601818', 21, 30, 6, 3); P('#f8f8f8', 21, 30, 6, 1); } else P(L.beard ? '#601818' : shade(sk, .6), 20, 31, 8, 1);
    if (L.glasses) { [[15, 19], [25, 19]].forEach(q => { P('#f0e0a0', q[0], q[1], 8, 1); P('#f0e0a0', q[0], q[1] + 7, 8, 1); P('#f0e0a0', q[0], q[1], 1, 8); P('#f0e0a0', q[0] + 7, q[1], 1, 8); }); P('#f0e0a0', 23, 21, 2, 1); }
    if (L.goggles) { P('#604020', 13, 14, 22, 2); P('#80d0f0', 16, 12, 6, 5); P('#80d0f0', 26, 12, 6, 5); P('#e0f8f8', 17, 13, 2, 1); P('#e0f8f8', 27, 13, 2, 1); }
    if (!god) {
      if (L.tie) { P('#f8f8f8', 20, 38, 8, 3); P(L.tie, 22, 39, 4, 9); } if (L.whistle) { P('#f0e060', 22, 42, 5, 4); P('#f8f8f8', 18, 38, 1, 4); P('#f8f8f8', 29, 38, 1, 4); }
      if (L.apron) P(L.apron, 16, 41, 16, 7); if (L.pearls) for (let i = 0; i < 6; i++) P('#f8f8f8', 17 + i * 2.5 | 0, 38 + (i > 1 && i < 4 ? 2 : 1), 2, 2); if (L.strap) for (let i = 0; i < 9; i++) P(L.strap, 14 + i * 2, 39 + i, 3, 1);
    } else {
      for (let i = 0; i < 9; i++) P(shade(sh, 1.3), 12 + i * 2, 39 + i, 3, 1);
      const p2 = (col, a, b, w, h) => P(col, 24 + a * 2, 62 + b * 2, w * 2, h * 2); crownPx(p2, C.crown);
    }
    pcache[key] = outline(c);
  }
  R('#283050', x, y, 48, 48); R('#384470', x, y, 48, 24); cx.drawImage(pcache[key], x, y);
  R('#f8f8f8', x - 1, y - 1, 50, 1); R('#f8f8f8', x - 1, y + 48, 50, 1); R('#f8f8f8', x - 1, y - 1, 1, 50); R('#f8f8f8', x + 48, y - 1, 1, 50);
}

// ---------- small pixel sprites ----------
const PAL = { k: '#101018', w: '#f8f8f8', g: '#909098', G: '#585868', y: '#f8d840', o: '#e08830', r: '#d83038', R: '#801820', b: '#4878d8', B: '#203878', c: '#60d0f0', n: '#905830', N: '#583418', t: '#e8b878', l: '#70c850', L: '#307030', p: '#f090b8', v: '#9050c0', V: '#482868', s: '#c8c8d8' };
const PX = {
  eagle: ['..........kk....', '.........kwwk...', '........kwwwyk..', '.kk....knnwkyy..', 'knnkk.knnnnk.y..', 'knNnnknnnnnk....', '.knNnnnnnNnk....', '..knNNnnNNnk....', '...kknnNNnk.....', '.....knnnk......', '....knnkyk......', '...kkkk.yy......'],
  horse: ['..........kk.k..', '.........kckck..', '........kccsssk.', '.......kccsskssk', '.......kcsssssk.', '.k.kkkkkcssskkk.', 'kckssssssssk....', 'kcksssssssk.....', 'kc.ksssssssk....', '.k.kskkkkskk....', '...ksk..ksk.....', '...kGk..kGk.....'],
  dog: ['...........k.k..', '..........kGkGk.', '..........kGGGGk', '.k........kGrGGG', 'kGk.kkkkkkGGGGk.', '.kGkGGGGGGGGk...', '..kGGGGGGGGGk...', '...kGGGGGGGk....', '...kGkkkkGGk....', '...kGk..kGk.....', '...kGGk.kGGk....', '....kk...kk.....'],
  shadow: ['....kkkkkk......', '...kkkkkkkk.....', '..kkkkkkkkkk....', '..kkwkkkwkkk....', '..kkkkkkkkkk....', '...kkkkkkkk.....', '..kkkkkkkkkk....', '.kkkkkkkkkkkk...'],
  deer: ['..........y..y..', '.........y.yy.y.', '..........yyyy..', '.........kyyyyk.', '.........kykyyyk', '.kk...kkkyyyyyk.', 'kwykkkyyyyykkk..', '.kyyyyyyyyyk....', '.kyyyowoyyyk....', '..kyyyyyyyk.....', '..kykkkkkyk.....', '..kyk...kyk.....', '..kok...kok.....'],
  hound: ['...........kk...', '..........ksskk.', '.k........kskssk', 'ksk.kkkkkksssssk', '.kskssssssskkkk.', '..kssssssssk....', '..ksskkkssk.....', '..ksk..kksk.....', '..kkk...kkk.....'],
  owl: ['.kk....kk.', '.knkkkknk.', 'knnnnnnnnk', 'knyknnyknk', 'knyynnyynk', 'knnnoonnnk', 'knwnwnwnnk', 'kNnwnwnwNk', 'kNNnwnwNNk', '.kkknnkkk.', '...o..o...'],
  bird: ['..kk....kk..', '.kGGk..kGGk.', 'kGGGGkkGGGGk', '.kkGGGGGGkk.', '...krGGrk...', '....kyyk....'],
  lion: ['....kkkkkkkk........', '..kkoooooookk.......', '.kooonnnnoookk......', '.koonttttnooKkkkkkk.', 'koonttttttnooyyyyyyk', 'koontkttktnooyyyyyyk', 'koonttNNttnooyyyyyyk', 'koontwkkwtnooyyyyyyk', '.koonttttnoooyyyyyyk', '.kooonnnnoookyyyyyyk', '..kkoooooookyyyyyyyk', '....kkkkkkkkykkkykky', '........kyyk.kyk.kyk', '........kook.kok.kok'],
  hydra: ['...kkkkkk...', '..klllllLk..', '.klylllylLk.', '.klklllklLk.', 'kllllllllLLk', 'klLllllLllLk', '.kllllllLLk.', '.kwkwkwkwk..', '..krrrrrk...', '...kkkkk....'],
  dummy: ['....kkkk....', '...kyyyyk...', '..kyyyyyyk..', '..kykyyyky..', '..kyyyyyyk..', '...kttttk...', '.kkttttttkk.', 'kttktrrtkttk', 'kttktrrtkttk', '.kkttttttkk.', '...kttttk...', '....kNNk....', '....kNNk....', '..kkNNNNkk..'],
  robot: ['......kkkkkk......', '.....koooooook....', '....kookyyykook...', '....koooooooook...', '.kkkkkokkkokkkkkk.', 'koookooooooookoook', 'koNokoorrrooooNook', 'koookorryrrookoook', 'koNokoorrroookoNok', 'koookooooooookoook', '.kkkkNNNNNNNNkkkk.', '....koook.koook...', '....koook.koook...', '...kNNNNk.kNNNNk..'],
  seahorse: ['.....kk....', '....kcck...', '...kcccck..', '..kccckcck.', '.kcccccccck', '..kkkccckk.', '....kccck..', '..k.kcccck.', '.kckkccccck', '..kccccccck', '....kccccck', '....kcccck.', '.....kcck..', '...kkcck...', '...kcck....', '....kk.....'],
  skeleton: ['...kkkkkk...', '..kwwwwwwk..', '..kwkwwkwk..', '..kwwkkwwk..', '...kwwwwk...', '..kkwkwkkk..', '.kwkwwwwkwk.', '.kwkkwwkkwk.', '.kwkwwwwkwk.', '..kkkwwkkk..', '...kwkkwk...', '...kwkkwk...', '..kwwkkwwk..'],
  eyeO: ['..kkkkkk..', '.kbbbbbbk.', 'kbcwwwwcbk', 'kbwwkkwwbk', 'kbwwkkwwbk', 'kbcwwwwcbk', '.kbbbbbbk.', '..kkkkkk..'],
  eyeC: ['..kkkkkk..', '.kbbbbbbk.', 'kbbbbbbbbk', 'kbkkkkkkbk', 'kbbbbbbbbk', 'kbbbbbbbbk', '.kbbbbbbk.', '..kkkkkk..'],
  sprout: ['.kk..kk.', 'kllkkllk', '.klllLk.', '..klLk..', '...lL...', '...lL...'],
  mask: ['.kkkkkkkk.', 'kwwwwwwwwk', 'kwkkwwkkwk', 'kwwwwwwwwk', 'kwkwwwwkwk', '.kwkkkkwk.', '..kwwwwk..', '...kkkk...'],
};
const pxc = {};
function px(name, x, y, o = {}) {
  const key = name + (o.flip ? 'f' : '') + (o.sil || ''); let c = pxc[key];
  if (!c) {
    const m = PX[name], w = Math.max(...m.map(r => r.length)), [cc, g] = mk(w, m.length); if (o.flip) { g.translate(w, 0); g.scale(-1, 1); }
    m.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') { g.fillStyle = o.sil && !(name !== 'shadow' && /[wyr]/.test(r[i]) && o.eyes) ? o.sil : PAL[r[i].toLowerCase() === 'k' ? 'k' : r[i]] || '#f0f'; g.fillRect(i, j, 1, 1); } }); c = pxc[key] = cc;
  }
  const k = o.k || 1, w = c.width * k, h = c.height * k; cx.globalAlpha = o.alpha ?? 1;
  cx.drawImage(o.flash ? whiteOf(c) : c, Math.round(x - w / 2), Math.round(y - h / 2), w, h); cx.globalAlpha = 1;
}
function drawSword(x, y, a, len, col = '#e8f0f8') { const c = Math.cos(a), s = Math.sin(a); line('#805020', x + c * 4, y + s * 4, x + c * 7, y + s * 7, 2); line('#f0c040', x + c * 7 - s * 3, y + s * 7 + c * 3, x + c * 7 + s * 3, y + s * 7 - c * 3, 2); line(col, x + c * 9, y + s * 9, x + c * len, y + s * len, 2); }
function drawTrident(x, y, a, len, col = '#f0d060') { const c = Math.cos(a), s = Math.sin(a), ex = x + c * len, ey = y + s * len; line('#a07830', x - c * 8, y - s * 8, ex, ey, 2); line(col, ex - s * 5, ey + c * 5, ex + s * 5, ey - c * 5, 2);[-5, 0, 5].forEach(k => line(col, ex - s * k, ey + c * k, ex - s * k + c * 7, ey + c * k + s * 7, 1)); }

// ---------- rooms ----------
const TOP = 48; // wall height, including the 16 pixel status bar
const ROOMS = {
  bedroom: { a: '#a87848', b: '#986838', w: '#6888b0', t: '#485878' }, yard: { a: '#68a850', b: '#60a048', w: '#b06048', t: '#804030', out: 1 },
  hall: { a: '#d8d0b8', b: '#c8c0a8', w: '#88b0a0', t: '#507068' }, stage: { a: '#a86038', b: '#985030', w: '#781838', t: '#500c20' },
  gym: { a: '#d8a058', b: '#d09850', w: '#a8b8c8', t: '#c03028' }, shop: { a: '#706860', b: '#686058', w: '#584840', t: '#302820' },
  music: { a: '#806090', b: '#785888', w: '#f0d890', t: '#c09040' }, field: { a: '#305848', b: '#2c5444', w: '#182848', t: '#101830', out: 1 },
  library: { a: '#785038', b: '#704830', w: '#503020', t: '#301810' }, art: { a: '#e8d8d0', b: '#d8c8c8', w: '#f0a8b8', t: '#c06888' },
  green: { a: '#907048', b: '#886840', w: '#a8d8c8', t: '#588858' }, office: { a: '#386068', b: '#305860', w: '#184048', t: '#d0a840' },
  pool: { a: '#d0e0e8', b: '#c0d4e0', w: '#5890c0', t: '#305880' }, sea: { a: '#2868b0', b: '#2460a8', w: '#384868', t: '#202c48', out: 1 },
  roof: { a: '#808898', b: '#788090', w: '#283058', t: '#181c38', out: 1 }, sky: { a: '#384880', b: '#384880', w: '#283468', t: '#202850', out: 1 },
  under: { a: '#383040', b: '#342c3c', w: '#201828', t: '#100c18' }, dark: { a: '#100c18', b: '#100c18', w: '#080610', t: '#080610' }
};
const roomc = {};
function drawRoom(name) {
  if (!roomc[name]) roomc[name] = paintRoom(name); cx.drawImage(roomc[name], 0, 0);
}
function paintRoom(name) {
  const [c, g] = mk(SW, SH), m = ROOMS[name], P = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  let sd = 7; const rr = n => { sd = (sd * 1103515245 + 12345) & 0x7fffffff; return (sd >> 8) % n; };
  for (let y = TOP; y < SH; y += 16) for (let x = 0; x < SW; x += 16) P((x + y) / 16 & 1 ? m.a : m.b, x, y, 16, 16);
  P(m.w, 0, 0, SW, TOP); P(m.t, 0, TOP - 4, SW, 4); P(shade(m.w, 1.12), 0, 18, SW, 2);
  if (['bedroom', 'stage', 'gym', 'library', 'shop'].includes(name)) for (let y = TOP; y < SH; y += 8) { P(shade(m.b, .88), 0, y, SW, 1); for (let x = (y / 8 % 2) * 32; x < SW; x += 64) P(shade(m.b, .88), x, y, 1, 8); }
  if (['yard', 'field', 'green'].includes(name)) for (let i = 0; i < 160; i++) { const x = rr(SW), y = TOP + rr(SH - TOP); P(shade(m.a, i % 2 ? 1.2 : .8), x, y, 1, 3); P(shade(m.a, 1.15), x + 2, y + 1, 1, 2); }
  const win = (x, y = 20, w = 32, h = 20, col = '#90c8f0') => { P('#f0f0e8', x - 2, y - 2, w + 4, h + 4); P(col, x, y, w, h); P('#f0f0e8', x + w / 2 - 1, y, 2, h); P('#ffffff', x + 3, y + 3, 5, 1); };
  if (name === 'yard') { P('#a05040', 0, 0, SW, 44); for (let y = 16; y < 44; y += 6) for (let x = (y % 12 ? 6 : 0); x < SW; x += 14) P('#88402f', x, y, 13, 1); for (let i = 0; i < 6; i++) win(14 + i * 52); P('#c8c0b0', 130, TOP, 60, SH); for (let y = TOP; y < SH; y += 12) P('#b0a898', 130, y, 60, 1); }
  if (name === 'hall') { for (let i = 0; i < 4; i++) { } P('#f0f0e8', 0, 44, SW, 2); }
  if (name === 'bedroom') { win(150, 20, 40, 22); P('#e8d8c0', 40, 22, 20, 18); P('#d04848', 44, 25, 12, 10); P('#704020', 14, 70, 48, 74); P('#f8f8f8', 18, 74, 40, 18); P('#4870c0', 18, 92, 40, 48); P('#5880d0', 18, 92, 40, 6); P('#704020', 240, 56, 64, 26); P('#905830', 242, 58, 60, 20); P('#303848', 262, 44, 22, 16); P('#60a0d0', 264, 46, 18, 11); P('#c05050', 110, 120, 90, 60); P('#d87060', 116, 126, 78, 48); }
  if (name === 'stage') { for (let x = 0; x < SW; x += 12) { P('#a02048', x, 0, 6, 44); P('#580c28', x + 9, 0, 3, 44); } P('#f0c040', 0, 40, SW, 3); }
  if (name === 'gym') { P('#f8f8f8', 159, TOP, 2, SH); g.strokeStyle = '#f8f8f8'; g.lineWidth = 2; g.beginPath(); g.arc(160, 144, 32, 0, 7); g.stroke(); P('#f0f0f0', 60, 18, 28, 18); P('#d03028', 68, 24, 12, 8); P('#f0f0f0', 232, 18, 28, 18); P('#d03028', 240, 24, 12, 8); }
  if (name === 'shop') { for (let i = 0; i < 9; i++) { P('#807060', 20 + i * 34, 20, 3, 16); P(i % 2 ? '#c0c0c8' : '#d08030', 16 + i * 34, 20, 11, 5); } }
  if (name === 'music') { for (let i = 0; i < 5; i++) P('#b08838', 20, 22 + i * 4, 280, 1); for (let i = 0; i < 9; i++) { const x = 34 + i * 30, y = 20 + (i * 7) % 14; P('#604820', x, y + 4, 4, 3); P('#604820', x + 3, y - 4, 1, 9); } }
  if (name === 'field' || name === 'roof' || name === 'sea' || name === 'sky') for (let i = 0; i < 40; i++) P(i % 3 ? '#8898c8' : '#ffffff', rr(SW), 16 + rr(26), 1, 1);
  if (name === 'field') { g.fillStyle = '#f0f0d8'; g.beginPath(); g.arc(268, 30, 10, 0, 7); g.fill(); g.fillStyle = '#182848'; g.beginPath(); g.arc(273, 27, 8, 0, 7); g.fill(); }
  if (name === 'library') for (let x = 4; x < SW; x += 5) { P(['#a83838', '#3858a0', '#388050', '#b08830', '#704890'][rr(5)], x, 19 + rr(4), 4, 22); }
  if (name === 'art') for (let i = 0; i < 5; i++) { P('#a07030', 18 + i * 62, 18, 34, 24); P(['#80b8e0', '#f0d080', '#a8d890', '#e8a0a0', '#b0a0e0'][i], 21 + i * 62, 21, 28, 18); P(['#f8f8f8', '#d06040', '#508040', '#803050', '#403880'][i], 30 + i * 62, 27, 9, 9); }
  if (name === 'green') for (let i = 0; i < 10; i++) { win(4 + i * 32, 18, 26, 24, '#c8e8f0'); }
  if (name === 'office') { P('#d0a840', 0, 16, SW, 2); for (let i = 0; i < 6; i++) { const x = 20 + i * 54; P('#d0a840', x, 21, 18, 18); P('#1090a0', x + 2, 23, 14, 14); P('#203080', x + 6, 27, 6, 6); } }
  if (name === 'pool') { for (let y = 16; y < 44; y += 7) P('#4880b0', 0, y, SW, 1); for (let x = 0; x < SW; x += 12) P('#4880b0', x, 16, 1, 28); win(30); win(260); }
  if (name === 'roof') { for (let x = 0; x < SW; x += 20) { P('#505868', x, 38, 12, 10); } P('#606878', 0, 44, SW, 4); }
  if (name === 'under') { for (let i = 0; i < 7; i++) { P('#302438', 10 + i * 46, 16, 14, 32); P('#40304a', 10 + i * 46, 16, 3, 32); } P('#204038', 110, 18, 100, 22); P('#604830', 108, 16, 104, 2); P('#604830', 108, 40, 104, 2); g.fillStyle = '#80a090';[[118, 24, 30], [118, 29, 46], [118, 34, 20], [170, 24, 26]].forEach(q => g.fillRect(q[0], q[1], q[2], 1)); }
  return c;
}
const ANIMAL = { zeus: 'eagle', poseidon: 'horse', hades: 'dog' };
function drawWatcher(x, y, o = {}) { const k = G.path ? ANIMAL[G.path] : 'shadow'; if (G.frames % 260 < 8) o = { ...o, sil: '#101018' }; px(k, x, y, o); }

// item icons 10x10
const ITEMS = [
  { id: 'soda', n: 'GRAPE SODA', g: 'VINE CUP', d: 'Press Q to refill your health. Once per trial. The bottle is never empty.', key: 'Q' },
  { id: 'laces', n: 'NEW LACES', g: 'WINGED SNEAKERS', d: 'Your dodge goes farther and crosses gaps.' },
  { id: 'javelin', n: 'TRACK JAVELIN', g: 'SPEAR OF ARES', d: 'Hold attack, then let go: a long thrust that breaks guards.' },
  { id: 'lid', n: 'HAMMERED LID', g: 'BRONZE SHIELD', d: 'Hold F or U to block. Block at the last moment to send a shot back.' },
  { id: 'laser', n: 'LASER POINTER', g: 'SUN ARROW', d: 'Your small spell is now a burning long-range shot.' },
  { id: 'notes', n: 'FIELD NOTES', g: "HUNTER'S BREATH", d: 'Dodge at the very last moment to slow time.' },
  { id: 'marker', n: 'HIGHLIGHTER', g: "OWL'S EYE", d: 'Enemies flash yellow just before they attack.' },
  { id: 'ribbon', n: 'GOLD RIBBON', g: 'GOLDEN SASH', d: 'Press E to charm one enemy per trial. The proud are only dazed.', key: 'E' },
  { id: 'seed', n: 'RED SEED', g: 'POMEGRANATE SEED', d: 'Does nothing. (You also feel healthier: +1 heart.)' },
  { id: 'pass', n: 'HALL PASS', g: 'HALL PASS', d: 'Cancels the first hit of every trial. It is signed: Hera.' },
  { id: 'marble', n: 'LOST MARBLE', g: 'SEA PEARL', d: 'Stand on water. Your spells leave puddles that carry lightning.' },
  { id: 'bolt', n: 'SPARK OF THE THUNDERBOLT', g: 'THUNDERBOLT', d: 'Press R to strike every enemy on screen. Once per fight.', key: 'R' }
];
function drawItem(id, x, y, k = 1, god) {
  const P = (c, a, b, w, h) => R(c, x + a * k, y + b * k, w * k, h * k);
  const S = {
    soda: () => god ? (P('#f0c030', 1, 1, 8, 4), P('#8038a0', 2, 1, 6, 2), P('#f0c030', 4, 5, 2, 3), P('#f0c030', 2, 8, 6, 1)) : (P('#8038a0', 3, 2, 4, 7), P('#c080e0', 3, 4, 4, 2), P('#c0c0c8', 4, 0, 2, 2)),
    laces: () => (P('#f8f8f8', 1, 5, 7, 3), P('#f8f8f8', 1, 3, 3, 3), P('#2f9a5c', 1, 8, 8, 1), god ? (P('#f0d860', 4, 1, 5, 1), P('#f0d860', 4, 2, 4, 1), P('#f0d860', 4, 3, 2, 1)) : P('#3878d0', 3, 4, 3, 1)),
    javelin: () => { for (let i = 0; i < 9; i++) P(i > 6 ? (god ? '#f04030' : '#e8e8f0') : '#b07838', i, 8 - i, 2, 1); },
    lid: () => (P(god ? '#e0a040' : '#98a0a8', 2, 1, 6, 8), P(god ? '#e0a040' : '#98a0a8', 1, 2, 8, 6), P(god ? '#f8d880' : '#d0d8e0', 4, 4, 2, 2)),
    laser: () => god ? (P('#f8d840', 0, 5, 7, 1), P('#f88030', 7, 3, 2, 5), P('#f8f8a0', 9, 5, 1, 1)) : (P('#383848', 0, 4, 6, 3), P('#f03030', 6, 5, 4, 1)),
    notes: () => god ? (P('#c0d8f8', 3, 1, 5, 2), P('#c0d8f8', 2, 2, 2, 6), P('#c0d8f8', 3, 7, 5, 2)) : (P('#589050', 1, 1, 7, 8), P('#f0f0e0', 2, 2, 6, 6), P('#8090a0', 3, 3, 4, 1), P('#8090a0', 3, 5, 4, 1)),
    marker: () => god ? (P('#f0c840', 1, 2, 3, 4), P('#f0c840', 6, 2, 3, 4), P('#101018', 2, 3, 1, 2), P('#101018', 7, 3, 1, 2), P('#e08030', 4, 5, 2, 2)) : (P('#f0f040', 3, 0, 3, 2), P('#e0e020', 2, 2, 5, 7), P('#404040', 2, 3, 5, 1)),
    ribbon: () => (P('#f0c840', 0, 2, 4, 4), P('#f0c840', 6, 2, 4, 4), P('#d09020', 4, 3, 2, 3), P('#f0c840', 2, 6, 2, 3), P('#f0c840', 6, 6, 2, 3)),
    seed: () => (P('#c01828', 3, 2, 4, 6), P('#c01828', 2, 4, 6, 3), P('#f87080', 4, 3, 1, 2), god && P('#f8d840', 4, 0, 2, 2)),
    pass: () => (P('#f0e8c0', 0, 2, 10, 6), P('#187890', 2, 4, 6, 1), P('#187890', 5, 5, 4, 1)),
    marble: () => (P('#3888d8', 2, 1, 6, 8), P('#3888d8', 1, 2, 8, 6), P(god ? '#f8f8f8' : '#80d8f0', 3, 3, 3, 3)),
    bolt: () => (P('#f8e040', 5, 0, 3, 3), P('#f8e040', 3, 3, 4, 2), P('#f8e040', 4, 5, 3, 1), P('#f8e040', 3, 6, 2, 2), P('#f8e040', 2, 8, 2, 1))
  }; if (S[id]) S[id]();
}
