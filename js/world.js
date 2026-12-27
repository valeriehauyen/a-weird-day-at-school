'use strict';
// World: one room of action. Player, foes, shots, telegraphed zones, items.
let W = null;
// Ease. Index 0 is the first try, then one step per loss. EZ: foe speed. SLOWER: warning time. HPX: boss health. HEARTS: extra hearts.
const EASE = { EZ: [.82, .52, .44, .38], SLOWER: [1.25, 2, 2.4, 2.8], HPX: [.85, .4, .3, .22], HEARTS: [0, 7, 9, 11] }, BASE_HEARTS = 7;
// The child of Zeus gets a harder game. HEARTS can be below zero: fewer hearts than usual on the first try.
const HARD = { EZ: [.98, .72, .54, .42], SLOWER: [1, 1.45, 2, 2.5], HPX: [1.1, .7, .42, .28], HEARTS: [-1, 4, 7, 10] };
let EZ, SLOWER, HPX; const setEase = lost => { const i = Math.min(lost, 3), e = G.path === 'zeus' ? HARD : EASE; EZ = e.EZ[i]; SLOWER = e.SLOWER[i]; HPX = e.HPX[i]; G.pity = e.HEARTS[i]; }; setEase(0);
const has = id => !!G.items[id];
const maxHp = () => BASE_HEARTS + (has('seed') ? 1 : 0) + (G.pity || 0);
function resetTrial() { G.tr = { soda: 1, pass: 1, ribbon: 1, bolt: 1 }; }

class World {
  constructor(d) {
    this.d = d; this.room = d.room; this.foes = []; this.shots = []; this.zones = []; this.fx = []; this.solids = []; this.pits = []; this.puddles = []; this.gens = [];
    this.t = 0; this.slow = 0; this.result = null; this.L = d.L ?? 10; this.R = d.R ?? 310; this.T = d.T ?? TOP + 8; this.B = d.B ?? 234; this.msg = null; this.watch = d.watch || (d.room === 'field' ? [84, 34] : [30, 34]);
    this.P = { x: d.px ?? 160, y: d.py ?? 200, r: 5, dir: 1, a: -Math.PI / 2, hp: maxHp(), inv: 0, atk: 0, cd: 0, dash: 0, dcd: 0, da: 0, ch: 0, thr: 0, scd: 0, pw: 480, shade: 0, blk: 0, stun: 0, kx: 0, ky: 0, walk: 0, safe: null, set: null, moving: false, type: '' };
  }
  add(f) { f = Object.assign({ x: 160, y: 100, r: 8, hp: 1, flash: 0, t: 0, dmg: 1, stun: 0, tell: 0, vuln: true, dead: false }, f); if (f.boss && f.hp > 20) f.hp = Math.round(f.hp * HPX); else if (!f.boss && f.hp > 2 && f.hp < 90) f.hp = Math.max(1, Math.round(f.hp * (HPX + .25))); f.max = f.hp; this.foes.push(f); if (f.ai) f.gen = f.ai(f, this); return f; }
  shot(x, y, a, sp, o = {}) { sp *= EZ; const s = Object.assign({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 3, dmg: 1, own: 'foe', life: 300, col: '#f85858', refl: true }, o); this.shots.push(s); return s; }
  zone(o) { const z = Object.assign({ s: 'c', warn: 45, on: 10, dmg: 1, col: '#f8e060', t: 0, hit: false }, o); z.warn = Math.round(z.warn * SLOWER); this.zones.push(z); return z; }
  run(g) { this.gens.push(g); return g; }
  say(s, n = 110, col) { this.msg = { s, n, col }; }
  puff(x, y, col = '#fff', n = 8, sp = 1.6) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(.3, sp); this.fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: ri(10, 24), c: col, z: ri(1, 3) }); } }
  num(x, y, s, col = '#fff') { this.fx.push({ x, y, vx: 0, vy: -.5, l: 32, c: col, txt: s }); }
  win() { if (!this.result) { this.result = 'win'; this.shots = []; this.zones = []; } }
  boss() { return this.foes.find(f => f.boss && !f.dead); }

  step() {
    this.t++; const p = this.P;
    if (this.slow > 0) this.slow--;
    this.stepPlayer(p);
    const go = !(this.slow > 0 && this.t % 3);
    if (go) {
      for (const g of this.gens) if (!g.fin) { const r = g.next(); if (r.done) g.fin = true; } this.gens = this.gens.filter(g => !g.fin);
      if (this.d.tick) this.d.tick(this);
      for (const f of this.foes) {
        if (f.dead) continue; f.t++; if (f.flash) f.flash--; if (f.tell) f.tell--;
        if (f.stun > 0) { f.stun--; continue; } if (f.kx || f.ky) { f.x += f.kx || 0; f.y += f.ky || 0; f.kx = (f.kx || 0) * .8; f.ky = (f.ky || 0) * .8; if (Math.abs(f.kx) + Math.abs(f.ky) < .1) f.kx = f.ky = 0; }
        if (f.charm > 0) { this.ally(f); } else if (f.gen) { if (f.gen.next().done) f.gen = null; } else if (f.up) f.up(f, this);
        if (!f.free) { f.x = clamp(f.x, this.L, this.R); f.y = clamp(f.y, this.T, this.B); }
        if (f.touch !== false && f.dmg && !f.charm && !f.harmless && !(f.stun > 0) && dist(f, p) < f.r + p.r - 1) this.hurt(f.dmg, f, 'melee');
      }
      this.foes = this.foes.filter(f => !f.dead);
      for (const z of this.zones) {
        z.t++; if (z.t === z.warn) { z.fire && z.fire(z); if (!z.quiet) sfx(z.sfx || 'zap'); }
        if (z.t >= z.warn && z.t < z.warn + z.on && !z.hit && z.dmg && this.inZone(z, p)) { if (this.hurt(z.dmg, z, z.kind || 'zone')) z.hit = true; }
      }
      this.zones = this.zones.filter(z => z.t < z.warn + z.on && !z.gone);
    }
    for (const s of this.shots) {
      if (s.own === 'foe' && !go) continue; if (s.up) s.up(s, this); s.x += s.vx; s.y += s.vy; s.life--;
      if (!s.ghost && (s.x < -8 || s.x > SW + 8 || s.y < TOP - 10 || s.y > SH + 8)) s.life = 0;
      if (!s.ghost && !s.fly) for (const b of this.solids) if (s.x > b.x && s.x < b.x + b.w && s.y > b.y && s.y < b.y + b.h) { s.life = 0; b.hit && b.hit(s); this.puff(s.x, s.y, s.col, 3); }
      if (s.life <= 0) { s.end && s.end(s); continue; }
      if (s.own === 'foe') {
        const d = Math.hypot(s.x - p.x, s.y - (p.y - 6));
        if (d < s.r + 6) {
          if (p.blk > 0 && p.shade <= 0) { if (p.blk <= 12 && s.refl) this.parry(s); else { s.life = 0; sfx('ding'); this.puff(s.x, s.y, '#d0d8e0', 4); } }
          else if (this.hurt(s.dmg, s, 'shot')) s.life = 0;
        }
      } else for (const f of this.foes) if (!f.dead && !f.charm && f.vuln && !s.set.has(f) && Math.hypot(s.x - f.x, s.y - (f.y - (f.hh || 8))) < s.r + f.r + 2) { s.set.add(f); this.hitFoe(f, s.dmg, s.type || 'spell', Math.atan2(s.vy, s.vx)); if (!s.pierce) { s.life = 0; break; } }
    }
    this.shots = this.shots.filter(s => s.life > 0);
    for (const f of this.fx) { f.x += f.vx; f.y += f.vy; f.l--; } this.fx = this.fx.filter(f => f.l > 0);
    for (const q of this.puddles) q.l--; this.puddles = this.puddles.filter(q => q.l > 0);
    if (this.msg && --this.msg.n <= 0) this.msg = null;
  }
  inZone(z, p) {
    if (z.s === 'c') return Math.hypot(p.x - z.x, p.y - z.y) < z.r + 2;
    if (z.s === 'r') return p.x > z.x - 2 && p.x < z.x + z.w + 2 && p.y > z.y - 1 && p.y < z.y + z.h + 3;
    if (z.s === 'l') { const dx = z.x2 - z.x, dy = z.y2 - z.y, L = dx * dx + dy * dy || 1, k = clamp(((p.x - z.x) * dx + (p.y - 4 - z.y) * dy) / L, 0, 1); return Math.hypot(p.x - z.x - dx * k, p.y - 4 - z.y - dy * k) < (z.w || 6) + 3; }
    if (z.s === 'f') return z.f(p, z); return false;
  }
  parry(s) {
    sfx('parry'); this.puff(s.x, s.y, '#f8f8a0', 10); s.own = 'me'; s.set = new Set(); s.type = 'parry'; s.dmg = s.pdmg || 2; s.life = 200; s.col = '#f8f8a0'; s.up = null; s.fly = true;
    let b = null, bd = 1e9; for (const f of this.foes) if (f.vuln && !f.charm) { const d = dist(f, s) - (f.boss ? 60 : 0); if (d < bd) { bd = d; b = f; } }
    const v = Math.max(3.4, Math.hypot(s.vx, s.vy) * 1.4), a = b ? Math.atan2(b.y - (b.hh || 8) - s.y, b.x - s.x) : Math.atan2(-s.vy, -s.vx); s.vx = Math.cos(a) * v; s.vy = Math.sin(a) * v; if (s.onparry) s.onparry(s);
  }
  hurt(d, src, kind) {
    const p = this.P; if (this.result || p.inv > 0 || p.dash > 0 || p.shade > 0 || p.hp <= 0) return false;
    if (kind === 'melee' && p.blk > 0) { const a = ang(src, p); p.kx = Math.cos(a) * 3; p.ky = Math.sin(a) * 3; p.inv = 14; sfx('ding'); if (src.stun !== undefined && !src.boss) src.stun = 24; return false; }
    if (G.god) { p.inv = 30; this.hits = (this.hits || 0) + 1; return true; }
    if (has('pass') && G.tr.pass && !G.stripped) { G.tr.pass = 0; p.inv = 70; this.num(p.x, p.y - 34, 'HALL PASS', '#f0e8c0'); sfx('parry'); return true; }
    p.hp -= Math.min(d, 1); p.inv = 120; p.ch = 0; G.shake = 8; sfx('hurt'); this.puff(p.x, p.y - 8, '#f84848', 12, 2.2);
    if (src && src.x !== undefined) { const a = src.s ? 0 : ang(src, p); if (!src.s) { p.kx = Math.cos(a) * 2.6; p.ky = Math.sin(a) * 2.6; } }
    if (p.hp <= 0 && this.d.revive && this.d.revive(this)) return true;
    return true;
  }
  hitFoe(f, d, type, a) {
    if (f.dead || this.result) return false; if (f.stone) return false;
    if (f.guard && f.guard(type, a, f)) { sfx('ding'); this.puff(f.x - Math.cos(a) * f.r, f.y - 8 - Math.sin(a) * f.r, '#d0d8e0', 5); f.onguard && f.onguard(type); return false; }
    if (this.P.empower > 0 && type !== 'power') { d *= 2; this.P.empower = 0; }
    f.hp -= d; f.flash = 5; sfx('hit'); this.puff(f.x, f.y - 8, f.blood || '#f8f8f8', 7); if (!f.boss && !f.heavy) { f.kx = Math.cos(a) * 3; f.ky = Math.sin(a) * 3; }
    if (f.onhit) f.onhit(d, type, a);
    if (f.hp <= 0) { f.dead = true; if (f.die) f.die(f, this); else { this.puff(f.x, f.y - 6, '#f0f0f0', 14, 2); } }
    return true;
  }
  ally(f) {
    f.charm--; let b = null, bd = 1e9; for (const o of this.foes) if (o !== f && !o.dead && o.vuln) { const d = dist(o, f); if (d < bd) { bd = d; b = o; } }
    if (b) { const a = ang(f, b); f.x += Math.cos(a) * 1.5; f.y += Math.sin(a) * 1.5; if (bd < f.r + b.r + 4 && f.t % 24 === 0) this.hitFoe(b, 1, 'ally', a); } if (f.t % 10 === 0) this.fx.push({ x: f.x, y: f.y - 18, vx: 0, vy: -.4, l: 20, c: '#f880b0', z: 2 });
    if (f.charm <= 0) { f.dead = true; this.puff(f.x, f.y, '#f8c0d8', 10); }
  }
  move(o, dx, dy) {
    const r = o.r || 5;
    const bad = (x, y) => { for (const b of this.solids) if (x + r > b.x && x - r < b.x + b.w && y + 2 > b.y && y - r + 1 < b.y + b.h) return true; return false; };
    if (!bad(o.x + dx, o.y)) o.x += dx; else o.bumped = true; if (!bad(o.x, o.y + dy)) o.y += dy; else o.bumped = true;
  }
  pitAt(x, y) { for (const q of this.pits) if (x > q.x && x < q.x + q.w && y > q.y && y < q.y + q.h && !(q.off)) return q; return null; }

  stepPlayer(p) {
    const d = this.d; if (p.inv > 0) p.inv--; if (p.cd > 0) p.cd--; if (p.dcd > 0) p.dcd--; if (p.scd > 0) p.scd--; if (p.shade > 0) p.shade--; if (p.empower > 0) p.empower--; if (p.pw < 480) p.pw += G.allout ? 6 : 1;
    if (p.stun > 0) { p.stun--; return; }
    let ix = (K.down.right ? 1 : 0) - (K.down.left ? 1 : 0), iy = (K.down.down ? 1 : 0) - (K.down.up ? 1 : 0);
    if (this.flipx) ix = -ix; if (this.flipy) iy = -iy; if (d.fixed) { if (ix) iy = 0; }
    p.moving = !!(ix || iy); const aiming = p.atk > 0;
    if (p.moving && !aiming && p.dash <= 0) { p.a = Math.atan2(iy, ix); p.dir = iy < 0 && !ix ? 1 : iy > 0 && !ix ? 0 : ix < 0 ? 2 : 3; }
    // block
    if (has('lid') && !G.stripped && K.down.block && p.dash <= 0 && p.atk <= 0 && !d.noact) p.blk++; else p.blk = 0;
    const n = ix && iy ? .7071 : 1; let sp = (d.speed || 1.55) * (p.blk ? .45 : p.ch > 12 ? .6 : p.atk > 0 ? .35 : 1);
    if (p.dash > 0) { p.dash--; const v = (has('laces') && !G.stripped ? 4.1 : 3.3) * (d.dashMul || 1); if (!d.fixed) this.move(p, Math.cos(p.da) * v, Math.sin(p.da) * v); if (p.dash % 3 === 0) this.fx.push({ x: p.x, y: p.y, vx: 0, vy: 0, l: 10, ghost: 1, dir: p.dir, c: '#fff' }); }
    else if (!d.fixed) {
      let vx = ix * n * sp, vy = iy * n * sp;
      if (d.ice) { p.vx = (p.vx || 0) * .93 + vx * .11; p.vy = (p.vy || 0) * .93 + vy * .11; vx = p.vx; vy = p.vy; }
      if (p.moving) p.walk++; if (vx || vy) this.move(p, vx, vy);
    }
    if (p.kx || p.ky) { this.move(p, p.kx, p.ky); p.kx *= .8; p.ky *= .8; if (Math.abs(p.kx) + Math.abs(p.ky) < .1) p.kx = p.ky = 0; }
    p.x = clamp(p.x, this.L, this.R); p.y = clamp(p.y, this.T, this.B);
    // pits
    const pit = this.pitAt(p.x, p.y);
    if (pit) { if (p.dash <= 0 && !(pit.water && has('marble') && !G.stripped)) { if (++p.over > 5) { p.over = 0; sfx('hurt'); p.inv = 0; if (!G.god) { p.hp -= 1; G.shake = 6; } this.puff(p.x, p.y, pit.water ? '#80c8f8' : '#a0a0b0', 12); if (p.safe) { p.x = p.safe.x; p.y = p.safe.y; } p.inv = 80; p.kx = p.ky = 0; if (p.hp <= 0 && d.revive) d.revive(this); } } }
    else { p.over = 0; if (this.t % 8 === 0 && p.dash <= 0) { const m = 6; if (![[-m, 0], [m, 0], [0, -m], [0, m]].some(q => this.pitAt(p.x + q[0], p.y + q[1]))) p.safe = { x: p.x, y: p.y }; } }
    if (d.act) d.act(this, p); if (d.noact) { return; }
    // dodge
    if (K.hit.dodge && p.dcd <= 0 && p.dash <= 0) {
      p.dash = has('laces') && !G.stripped ? 14 : 12; p.dcd = 34; p.da = p.a; p.atk = 0; p.ch = 0; sfx('dodge');
      if (has('notes') && !G.stripped) {
        const near = this.shots.some(s => s.own === 'foe' && Math.hypot(s.x - p.x, s.y - p.y + 6) < 26) || this.zones.some(z => z.warn - z.t < 14 && z.t < z.warn + z.on && this.inZone(z, p)) || this.foes.some(f => !f.harmless && f.dmg && (f.lunge || f.tell > 0) && dist(f, p) < f.r + 24);
        if (near) { this.slow = 75; this.num(p.x, p.y - 32, G.trueNames ? 'BREATHE' : 'SLOW!', '#a0d8f8'); sfx('flip'); }
      }
    }
    // sword and charged thrust
    if (K.hit.atk && p.cd <= 0 && p.dash <= 0 && !p.blk) { p.atk = 10; p.thr = 0; p.cd = G.allout ? 11 : 17; p.set = new Set(); p.type = 'sword'; sfx('sword'); d.onswing && d.onswing(this); }
    if (has('javelin') && !G.stripped) {
      if (K.down.atk && p.dash <= 0 && !p.blk) { p.ch++; if (p.ch === 34) sfx('spell'); } else { if (p.ch >= 34 && p.dash <= 0) { p.atk = 12; p.thr = 1; p.cd = 20; p.set = new Set(); p.type = 'thrust'; sfx('sword'); sfx('spell'); this.move(p, Math.cos(p.a) * 6, Math.sin(p.a) * 6); d.onswing && d.onswing(this); } p.ch = 0; }
    }
    if (p.atk > 0) {
      p.atk--; const cs = Math.cos(p.a), sn = Math.sin(p.a), pts = p.thr ? [[14, 9], [28, 9], [42, 9]] : [[13, 13]];
      if (p.atk > 1) {
        for (const f of this.foes) if (!f.dead && !f.charm && f.vuln && !p.set.has(f) && pts.some(q => Math.hypot(p.x + cs * q[0] - f.x, p.y - 6 + sn * q[0] - (f.y - (f.hh || 8))) < q[1] + f.r)) { p.set.add(f); this.hitFoe(f, p.thr ? 3 : 1, p.type, p.a); }
        for (const s of this.shots) if (s.own === 'foe' && s.cut && pts.some(q => Math.hypot(p.x + cs * q[0] - s.x, p.y - 6 + sn * q[0] - s.y) < q[1] + s.r)) { s.life = 0; this.puff(s.x, s.y, s.col, 5); sfx('hit'); s.oncut && s.oncut(); }
        for (const b of this.solids) if (b.strike && !p.set.has(b) && pts.some(q => { const x = p.x + cs * q[0], y = p.y - 6 + sn * q[0]; return x > b.x - 6 && x < b.x + b.w + 6 && y > b.y - 6 && y < b.y + b.h + 6; })) { p.set.add(b); b.strike(b); }
      }
    }
    // spell
    if (K.hit.spell && p.scd <= 0) {
      const L = has('laser') && !G.stripped; p.scd = G.allout ? 9 : L ? 34 : 44; sfx(L ? 'laser' : 'spell');
      this.shots.push({ x: p.x + Math.cos(p.a) * 8, y: p.y - 8 + Math.sin(p.a) * 8, vx: Math.cos(p.a) * (L ? 6 : 3), vy: Math.sin(p.a) * (L ? 6 : 3), r: L ? 4 : 3, dmg: L ? 2 : 1, own: 'me', life: L ? 70 : 26, col: L ? '#f84020' : '#a0e0f8', type: 'spell', burn: L, set: new Set(), long: L });
      if (has('marble') && !G.stripped) { this.puddles.push({ x: p.x, y: p.y, l: 600 }); if (this.puddles.length > 6) this.puddles.shift(); }
    }
    if (K.hit.power && G.path && !d.nopower) { if (p.pw >= 480) { p.pw = 0; this.power(p); } else sfx('bad'); }
    if (K.hit.soda && has('soda') && !G.stripped) { if ((G.tr.soda || G.allout) && p.hp < maxHp()) { G.tr.soda = 0; p.hp = maxHp(); sfx('heal'); this.puff(p.x, p.y - 10, '#c080e0', 16); } else sfx('bad'); }
    if (K.hit.ribbon && has('ribbon') && !G.stripped) {
      let b = null, bd = 1e9; for (const f of this.foes) if (!f.dead && !f.charm && f.vuln) { const q = dist(f, p) + (f.boss ? 1000 : 0); if (q < bd) { bd = q; b = f; } }
      if (b && (G.tr.ribbon || G.allout)) { G.tr.ribbon = 0; sfx('power'); this.puff(b.x, b.y - 8, '#f8a0c8', 20); if (b.boss || b.heavy) { b.stun = 100; this.num(b.x, b.y - 34, 'DAZED', '#f8a0c8'); } else { b.charm = 700; b.hp = 99; this.num(b.x, b.y - 24, 'CHARMED', '#f8a0c8'); } } else sfx('bad');
    }
    if (K.hit.bolt && has('bolt') && !G.stripped) { if (G.tr.bolt || G.allout && this.t - (this.lb || -99) > 50) { G.tr.bolt = 0; this.lb = this.t; sfx('boom'); sfx('zap'); G.shake = 14; for (const f of this.foes.slice()) if (f.vuln && !f.charm) { this.fx.push({ bolt: 1, x: f.x, y: f.y, vx: 0, vy: 0, l: 14 }); this.hitFoe(f, 6, 'bolt', 0); } this.shots = this.shots.filter(s => s.own !== 'foe'); } else sfx('bad'); }
  }
  power(p) {
    sfx('power'); const d = this.d; if (d.onpower) d.onpower(this);
    if (G.path === 'zeus') {
      let from = { x: p.x, y: p.y - 8 }, left = this.foes.filter(f => f.vuln && !f.charm); sfx('zap'); let n = 0;
      while (left.length && n < 6) { left.sort((a, b) => dist(a, from) - dist(b, from)); const f = left.shift(); if (dist(f, from) > 115) break; this.fx.push({ arc: 1, x: from.x, y: from.y, x2: f.x, y2: f.y - 8, vx: 0, vy: 0, l: 14 }); if (this.hitFoe(f, 3, 'power', ang(from, f)) && !f.boss) f.stun = 50; from = { x: f.x, y: f.y }; n++; }
      this.lit = 200; if (!n) for (let i = 0; i < 6; i++) this.fx.push({ arc: 1, x: p.x, y: p.y - 8, x2: p.x + Math.cos(i) * 50, y2: p.y - 8 + Math.sin(i) * 50, vx: 0, vy: 0, l: 12 });
    } else if (G.path === 'poseidon') {
      this.fx.push({ wave: 1, x: p.x, y: p.y, vx: 0, vy: 0, l: 30 }); this.wet = 260;
      for (const s of this.shots) if (s.own === 'foe' && Math.hypot(s.x - p.x, s.y - p.y) < 110) { s.life = 0; this.puff(s.x, s.y, '#80c8f8', 3); }
      for (const f of this.foes) if (f.vuln && !f.charm && dist(f, p) < 95) { const a = ang(p, f); if (this.hitFoe(f, 2, 'power', a)) { f.stun = f.boss ? 20 : 45; if (!f.anchored) { f.kx = Math.cos(a) * 5; f.ky = Math.sin(a) * 5; } } }
    } else { p.shade = 110; p.empower = 200; this.puff(p.x, p.y - 8, '#6040a0', 24, 2); }
  }

  draw() {
    const p = this.P, d = this.d; drawRoom(this.room); if (d.watch !== null) drawWatcher(this.watch[0], this.watch[1], this.watch[2]);
    if (d.under) d.under(this);
    for (const q of this.pits) if (!q.off && !q.nodraw) { R(q.water ? '#2060b0' : '#080810', q.x, q.y, q.w, q.h); if (q.water) for (let i = 0; i < q.w * q.h / 300; i++) R('#60a8e0', q.x + (i * 37 + this.t * .2) % (q.w - 6), q.y + (i * 23) % Math.max(1, q.h - 2) + 1, 6, 1); else R('#202030', q.x, q.y, q.w, 3); }
    for (const q of this.puddles) { cx.globalAlpha = Math.min(1, q.l / 60) * .8; disc('#4098e0', q.x, q.y, 9); disc('#80c8f8', q.x - 2, q.y - 1, 4); cx.globalAlpha = 1; }
    for (const z of this.zones) this.drawZone(z);
    const L = [];
    for (const b of this.solids) if (b.draw) L.push([b.y + b.h, () => b.draw(b)]); for (const f of this.foes) L.push([f.y, () => this.drawFoe(f)]); L.push([p.y, () => this.drawPlayer(p)]);
    if (d.items) for (const it of d.items(this)) L.push(it);
    L.sort((a, b) => a[0] - b[0]).forEach(e => e[1]());
    for (const s of this.shots) { if (s.draw) s.draw(s); else if (s.long) line(s.col, s.x - s.vx * 2, s.y - s.vy * 2, s.x, s.y, 3); else { disc(s.col, s.x, s.y, s.r); disc('#fff', s.x, s.y, Math.max(1, s.r - 2)); } }
    for (const f of this.fx) {
      if (f.txt) TC(f.txt, f.y, f.c, '#000', clamp(f.x, 30, 290)); else if (f.ghost) drawPerson('REMY', f.x, f.y, f.dir, 0, { alpha: .3, noShadow: 1 });
      else if (f.bolt) this.bolt(f.x, 16, f.x, f.y); else if (f.arc) this.bolt(f.x, f.y, f.x2, f.y2); else if (f.wave) { ring('#80c8f8', f.x, f.y, (30 - f.l) * 3.4); ring('#e0f8ff', f.x, f.y, (30 - f.l) * 3.4 - 2); } else R(f.c, f.x, f.y, f.z, f.z);
    }
    if (d.over) d.over(this); this.hud();
  }
  bolt(x, y, x2, y2, c = '#f8f8a0') { let a = x, b = y; const n = 7; for (let i = 1; i <= n; i++) { const u = i === n ? x2 : x + (x2 - x) * i / n + rnd(-6, 6), v = i === n ? y2 : y + (y2 - y) * i / n + rnd(-4, 4); line(c, a, b, u, v, 2); a = u; b = v; } }
  drawZone(z) {
    if (z.draw) return z.draw(z); const hot = z.t >= z.warn, bl = z.warn - z.t < 14 || z.t % 10 < 5;
    if (z.s === 'c') { if (hot) disc(z.col, z.x, z.y, z.r); else { ring(bl ? '#f8f8f8' : z.col, z.x, z.y, z.r); ring(z.col, z.x, z.y, z.r * z.t / z.warn); } }
    else if (z.s === 'r') { if (hot) R(z.col, z.x, z.y, z.w, z.h); else { cx.globalAlpha = bl ? .45 : .25; R(z.col, z.x, z.y, z.w, z.h); cx.globalAlpha = 1; } }
    else if (z.s === 'l') { if (hot) { line(z.col, z.x, z.y, z.x2, z.y2, (z.w || 6) * 1.6); line('#fff', z.x, z.y, z.x2, z.y2, 2); } else line(bl ? '#f8f8f8' : z.col, z.x, z.y, z.x2, z.y2, 1); }
  }
  drawFoe(f) {
    if (f.draw) f.draw(f, this); else if (f.px) { cx.globalAlpha = .3; R('#000', f.x - 6, f.y - 1, 12, 3); cx.globalAlpha = 1; px(f.px, f.x, f.y - 7, { flash: f.flash, flip: f.flip, k: f.k }); } else if (f.cast) drawPerson(f.cast, f.x, f.y, f.dir ?? 0, f.moving ? 1 + (this.t >> 3 & 1) : 0, { flash: f.flash, alpha: f.alpha, scale: f.scale });
    if (f.tell > 0 && has('marker') && !G.stripped && f.tell % 6 < 4) { T('!', f.x - 4, f.y - (f.hh2 || 40), '#f8f040', '#000'); } if (f.stun > 0) for (let i = 0; i < 3; i++) R('#f8e060', f.x + Math.cos(this.t / 8 + i * 2.1) * 9, f.y - (f.hh2 || 36) + 6 + Math.sin(this.t / 8 + i * 2.1) * 2, 2, 2);
  }
  drawPlayer(p) {
    if (this.d.hideP) return; if (p.inv > 0 && this.t % 6 < 2 && p.hp > 0) return; const al = p.shade > 0 ? .28 : 1, cs = Math.cos(p.a), sn = Math.sin(p.a), up = sn < -.4;
    const sw = () => { if (p.atk > 0) { if (p.thr) { drawSword(p.x, p.y - 8, p.a, 46 - Math.abs(p.atk - 6) * 3, '#f8e0a0'); } else { const k = p.a + (p.atk - 5) * .26; drawSword(p.x, p.y - 8, k, 23); for (let i = 1; i < 4; i++) { const q = k + i * .22; R('#c0d8f8', p.x + Math.cos(q) * 20, p.y - 8 + Math.sin(q) * 20, 2, 2); } } } else if (p.ch > 12) drawSword(p.x, p.y - 8, p.a + 2.6, 18, p.ch >= 34 && p.ch % 6 < 3 ? '#f8f040' : '#e8f0f8'); };
    if (up) sw(); if (this.d.mount) this.d.mount(p); drawPerson('REMY', p.x, p.y - (p.dash > 0 ? 2 : 0) - (this.d.mount ? 6 : 0), p.dir, p.moving && !this.d.fixed ? 1 + (p.walk >> 3 & 1) : 0, { alpha: al }); if (!up) sw();
    if (p.blk > 0) { const X = p.x + cs * 9, Y = p.y - 9 + sn * 7; disc('#080810', X, Y, 7); disc(p.blk <= 12 ? '#f8f8a0' : '#98a0a8', X, Y, 6); disc('#d0d8e0', X, Y, 2); }
  }
  hud() {
    const p = this.P, mh = maxHp(), many = mh > 11, hs = 9; // too many hearts to draw: show one and a number R('#000', 0, 0, SW, 16);
    if (many) T('x' + Math.max(0, p.hp) + '/' + mh, 15, 4, '#f8f8f8'); for (let i = 0; i < (many ? 1 : mh); i++) { const x = 4 + i * hs, c = i < p.hp ? '#f03848' : '#402028'; R(c, x, 4, 3, 3); R(c, x + 5, 4, 3, 3); R(c, x, 6, 8, 2); R(c, x + 1, 8, 6, 1); R(c, x + 2, 9, 4, 1); R(c, x + 3, 10, 2, 1); if (i < p.hp) R('#f8b0b8', x + 1, 5, 1, 1); }
    let x = many ? 70 : 8 + mh * hs; if (G.path) { const k = p.pw / 480, c = { zeus: '#f8e040', poseidon: '#50a8f8', hades: '#9060d8' }[G.path]; R('#303040', x, 5, 34, 6); R(k >= 1 ? c : shade(c, .6), x + 1, 6, 32 * k, 4); T('V', x + 37, 4, k >= 1 ? c : '#606070'); x += 50; }
    if (!this.d.noitems) for (const it of ITEMS) if (has(it.id)) { const used = it.key && !G.tr[it.id] && !G.allout || it.id === 'pass' && !G.tr.pass; cx.globalAlpha = G.stripped || used ? .25 : 1; drawItem(it.id, x, 3, 1, G.trueNames); cx.globalAlpha = 1; x += 13; }
    const b = this.foes.find(f => f.bar); if (b) { const low = this.room === 'yard' || this.d.allout, w = 130, bx = 95, by = low ? 225 : 18; cx.globalAlpha = low && p.y > 196 ? .35 : 1; R('#000', bx - 2, by - 1, w + 4, 14); R('#401018', bx, by + 9, w, 3); R('#f04040', bx, by + 9, w * clamp(b.hp / b.max, 0, 1), 3); TC(b.bar === true ? castName(b.cast) : b.bar, by, '#f8f8f8'); cx.globalAlpha = 1; }
    if (this.d.goal) { const s = this.d.goal(this); if (s) T(s, SW - plain(s).length * 8 - 4, 20, '#f8f8f8', '#000'); }
    if (this.msg) { const l = wrap(this.msg.s, 34); l.forEach((s, i) => TC(s, 78 + i * 11, this.msg.col || '#f8f8a0', '#000')); }
  }
}

// Run one phase. Losing restarts it at once. Every loss makes the next try easier, and G.ck keeps finished rounds.
function* phase(d) {
  let lost = 0; G.ck = G.replay && d.ck0 || 0; const snap = { ...G.tr };
  for (;;) {
    setEase(lost); G.tr = { ...snap }; const w = W = new World(d); G.allout = !!d.allout; d.setup(w); if (d.start && !lost) d.start(w); G.draw = () => w.draw(); G.canPause = true;
    while (!w.result && w.P.hp > 0) { yield; w.step(); }
    G.canPause = false; G.allout = false;
    if (w.result === 'win') { setEase(0); for (let i = 0; i < 34; i++) { yield; for (const f of w.fx) { f.x += f.vx; f.y += f.vy; f.l--; } w.fx = w.fx.filter(f => f.l > 0); } return w; }
    G.deaths++; lost++; sfx('die'); w.puff(w.P.x, w.P.y - 8, '#f8f8f8', 30, 3); w.d = { ...d, hideP: true, tick: null }; for (let i = 0; i < 40; i++) { yield; for (const f of w.fx) { f.x += f.vx; f.y += f.vy; f.l--; } }
    yield* fadeTo(1, 10); if (lost < 4) toast('EXTRA CREDIT: MORE HEARTS, SLOWER FOES'); UI.fade = 0;
  }
}
// Ready-made pieces for foe behaviour, used as generators.
function* goTo(f, x, y, sp) { let n = 400; while (Math.hypot(f.x - x, f.y - y) > sp + 1 && n--) { const a = Math.atan2(y - f.y, x - f.x); f.x += Math.cos(a) * sp; f.y += Math.sin(a) * sp; f.moving = true; f.dir = Math.abs(Math.cos(a)) > .6 ? (Math.cos(a) < 0 ? 2 : 3) : Math.sin(a) < 0 ? 1 : 0; yield; } f.moving = false; }
function* tell(f, n) { n = Math.round(n * SLOWER); f.tell = n; sfx('warn'); f.moving = false; for (let i = 0; i < n; i++) { yield; } }
function* lunge(f, a, sp, n, w, wall) { sp *= EZ; f.lunge = true; f.moving = true; f.bumped = false; for (let i = 0; i < n; i++) { const r = f.r; f.r = 7; w.move(f, Math.cos(a) * sp, Math.sin(a) * sp); f.r = r; if (f.bumped || f.x <= w.L || f.x >= w.R || f.y <= w.T || f.y >= w.B) { if (wall) { f.lunge = f.moving = false; return true; } } yield; } f.lunge = false; f.moving = false; return false; }
const face = (f, p) => { const a = ang(f, p); f.dir = Math.abs(Math.cos(a)) > .7 ? (Math.cos(a) < 0 ? 2 : 3) : Math.sin(a) < 0 ? 1 : 0; return a; };
function chaser(o = {}) { // simple melee foe: approach, wind up, lunge, rest
  return function* (f, w) { for (;;) { let n = ri(20, 70); while (dist(f, w.P) > (o.reach || 38) || n > 0) { n--; const a = w.P.shade > 0 ? f.t / 30 : face(f, w.P); f.flip = Math.cos(a) < 0; f.x += Math.cos(a) * (o.sp || .7); f.y += Math.sin(a) * (o.sp || .7); for (const q of w.foes) if (q !== f && !q.boss && dist(q, f) < 13) { const b = ang(q, f); f.x += Math.cos(b) * .5; f.y += Math.sin(b) * .5; } f.moving = true; yield; } const a = face(f, w.P); yield* tell(f, o.wind || 26); yield* lunge(f, a, o.lsp || 3, o.ln || 14, w); yield* wait(o.rest || 52); } };
}
