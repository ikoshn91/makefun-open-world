// Keadaan & simulasi dunia: pemain jalan kaki / berlayar, misi, NPC, perahu lain.
import { ISLANDS, MISSIONS, WORLD, islandById, dockPoint, marketPoint } from './config.js';
import { sfx } from './audio.js';

export function mulberry32(seed){
  let a = seed >>> 0;
  return function(){
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export function insideIsland(p, isle, pad = 0){
  const dx = (p.x - isle.x) / (isle.rx + pad), dy = (p.y - isle.y) / (isle.ry + pad);
  return dx * dx + dy * dy < 1;
}
export function islandAt(p, pad = 0){ return ISLANDS.find(i => insideIsland(p, i, pad)) || null; }

export function createWorld(seed = 1){
  const rnd = mulberry32(seed * 7919 + 13);
  const start = islandById('pinisi'), dock = dockPoint(start);
  const state = {
    seed, time: 0, screen: 'title', // title | play | win
    showMap: false, showMissions: false,
    coins: 0, missionIndex: 0, carrying: false, delivered: 0,
    toast: '', toastUntil: 0, waypoint: null,
    player: { x: start.x + 40, y: start.y + 55, angle: -0.4, mode: 'foot', moving: false, walkPhase: 0 },
    boat: { x: dock.x, y: dock.y, angle: start.dockAngle, wake: [] },
    camera: { x: WORLD.w / 2, y: WORLD.h / 2, zoom: 0.42 },
    decor: [], npcs: [], traffic: [], birds: [], clouds: [],
  };
  // Dekorasi deterministik per pulau: pohon, rumah, bunga, batu.
  for (const isle of ISLANDS){
    const r = mulberry32(seed * 1000 + isle.x);
    for (let k = 0; k < 26; k++){
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.82;
      state.decor.push({ isle: isle.id, kind: k % 3 === 0 ? 'palm' : (k % 3 === 1 ? 'tree' : 'flower'),
        x: isle.x + Math.cos(a) * isle.rx * d, y: isle.y + Math.sin(a) * isle.ry * d, s: 0.8 + r() * 0.55, hue: r() });
    }
    for (let k = 0; k < 7; k++){
      const a = (k / 7) * Math.PI * 2 + r() * 0.5, d = 0.42 + r() * 0.34;
      const hx = isle.x + Math.cos(a) * isle.rx * d, hy = isle.y + Math.sin(a) * isle.ry * d;
      if (Math.hypot(hx - isle.x, hy - (isle.y - isle.ry * 0.25)) < 95) continue; // jaga landmark
      state.decor.push({ isle: isle.id, kind: 'house', x: hx, y: hy, s: 0.85 + r() * 0.4, hue: r() });
    }
    for (let k = 0; k < 4; k++){
      state.npcs.push({ isle: isle.id, cx: isle.x + (r() - 0.5) * isle.rx, cy: isle.y + (r() - 0.5) * isle.ry,
        phase: r() * 9, color: ['#ef476f', '#118ab2', '#ffd166', '#06d6a0', '#9b5de5'][k % 5], x: isle.x, y: isle.y });
    }
  }
  const routes = [['pinisi','rempah'],['rempah','api'],['mercusuar','kuil'],['pelangi','rempah'],['kuil','koral']];
  routes.forEach(([a, b], i) => state.traffic.push({ a, b, t: rnd(), speed: 0.008 + rnd() * 0.006,
    color: ['#e63946', '#118ab2', '#ff8c00', '#7b2d8b', '#06d6a0'][i], x: 0, y: 0, angle: 0 }));
  for (let i = 0; i < 14; i++) state.birds.push({ x: rnd() * WORLD.w, y: rnd() * WORLD.h, phase: rnd() * 9, speed: 22 + rnd() * 20 });
  for (let i = 0; i < 9; i++) state.clouds.push({ x: rnd() * WORLD.w, y: rnd() * WORLD.h, s: 90 + rnd() * 150, speed: 6 + rnd() * 8 });
  return state;
}

export function currentMission(state){ return MISSIONS[state.missionIndex] || null; }
export function missionTarget(state){
  const m = currentMission(state); if (!m) return null;
  const isle = islandById(state.carrying ? m.to : m.from);
  return { isle, point: marketPoint(isle), dock: dockPoint(isle) };
}
function toast(state, text){ state.toast = text; state.toastUntil = state.time + 3.4; }

export function tryInteract(state){
  const p = state.player;
  if (p.mode === 'foot'){
    if (dist(p, state.boat) < 120){
      p.mode = 'boat'; p.x = state.boat.x; p.y = state.boat.y; p.angle = state.boat.angle;
      state.waypoint = null; toast(state, 'Naik perahu! Berlayar dengan WASD / klik tujuan.'); sfx.splash(); return true;
    }
    toast(state, 'Pergi ke dok kayu untuk naik perahu (E).'); return false;
  }
  // Di perahu: turun bila dekat dok pulau mana pun.
  for (const isle of ISLANDS){
    const d = dockPoint(isle);
    if (dist(p, d) < 150){
      p.mode = 'foot'; state.boat.x = d.x; state.boat.y = d.y; state.boat.angle = isle.dockAngle;
      p.x = isle.x + Math.cos(isle.dockAngle) * isle.rx * 0.86;
      p.y = isle.y + Math.sin(isle.dockAngle) * isle.ry * 0.86;
      state.waypoint = null; toast(state, `Turun di ${isle.name}.`); sfx.splash(); return true;
    }
  }
  toast(state, 'Dekati dok pulau dulu untuk turun (E).'); return false;
}

function checkMission(state){
  const m = currentMission(state); if (!m || state.player.mode !== 'foot') return;
  const target = missionTarget(state);
  if (dist(state.player, target.point) > 78) return;
  if (!state.carrying){
    state.carrying = true; sfx.pickup();
    toast(state, `${m.cargo} diambil! Antar ke ${islandById(m.to).name}.`);
  } else {
    state.carrying = false; state.delivered++; state.coins += m.reward; state.missionIndex++; sfx.deliver();
    const next = currentMission(state);
    if (!next){ state.screen = 'win'; sfx.win(); }
    else toast(state, `Terkirim! +${m.reward} koin. Misi berikut: ${next.cargo}.`);
  }
}

export function updateWorld(state, input, dt){
  state.time += dt;
  const p = state.player;
  if (state.screen === 'play'){
    let mx = input.x, my = input.y;
    if ((mx || my)) state.waypoint = null;
    if (!mx && !my && state.waypoint){
      const dx = state.waypoint.x - p.x, dy = state.waypoint.y - p.y, d = Math.hypot(dx, dy);
      if (d < 26) state.waypoint = null; else { mx = dx / d; my = dy / d; }
    }
    p.moving = !!(mx || my);
    if (p.moving){
      const len = Math.hypot(mx, my) || 1; mx /= len; my /= len;
      p.angle = Math.atan2(my, mx);
      const speed = p.mode === 'boat' ? 265 : 185;
      const nx = p.x + mx * speed * dt, ny = p.y + my * speed * dt;
      if (p.mode === 'foot'){
        // Jalan kaki: tetap di darat (boleh sampai ujung dok).
        if (islandAt({ x: nx, y: ny }, 26) || dist({ x: nx, y: ny }, state.boat) < 95){ p.x = nx; p.y = ny; }
        p.walkPhase += dt * 11;
      } else {
        // Berlayar: jangan menabrak darat, kecuali area dok.
        const hit = islandAt({ x: nx, y: ny }, -6);
        const nearDock = ISLANDS.some(i => dist({ x: nx, y: ny }, dockPoint(i)) < 105);
        if (!hit || nearDock){ p.x = nx; p.y = ny; }
        state.boat.x = p.x; state.boat.y = p.y; state.boat.angle = p.angle;
        state.boat.wake.push({ x: p.x - Math.cos(p.angle) * 42, y: p.y - Math.sin(p.angle) * 42, born: state.time });
        if (state.boat.wake.length > 70) state.boat.wake.shift();
      }
      p.x = Math.max(40, Math.min(WORLD.w - 40, p.x));
      p.y = Math.max(40, Math.min(WORLD.h - 40, p.y));
    }
    checkMission(state);
  }
  // NPC berkeliaran di pulaunya, perahu lalu lintas antar pulau, camar & bayangan awan.
  for (const n of state.npcs){
    n.x = n.cx + Math.cos(state.time * 0.35 + n.phase) * 55;
    n.y = n.cy + Math.sin(state.time * 0.5 + n.phase * 1.7) * 34;
  }
  for (const t of state.traffic){
    t.t = (t.t + dt * t.speed) % 2;
    const a = dockPoint(islandById(t.a)), b = dockPoint(islandById(t.b));
    const k = t.t < 1 ? t.t : 2 - t.t;
    const bend = Math.sin(k * Math.PI) * 130;
    const px = -(b.y - a.y), py = (b.x - a.x), pl = Math.hypot(px, py) || 1;
    t.x = a.x + (b.x - a.x) * k + (px / pl) * bend;
    t.y = a.y + (b.y - a.y) * k + (py / pl) * bend;
    t.angle = Math.atan2(b.y - a.y, b.x - a.x) + (t.t < 1 ? 0 : Math.PI);
  }
  for (const b of state.birds){ b.x += b.speed * dt; if (b.x > WORLD.w + 60){ b.x = -60; b.y = (b.y + 317) % WORLD.h; } }
  for (const c of state.clouds){ c.x += c.speed * dt; if (c.x - c.s > WORLD.w) c.x = -c.s; }
  state.boat.wake = state.boat.wake.filter(w => state.time - w.born < 2.6);
  // Kamera mengikuti pemain; layar judul menampilkan seluruh kepulauan.
  const cam = state.camera;
  if (state.screen === 'title'){ cam.x += (WORLD.w / 2 - cam.x) * 0.04; cam.y += (WORLD.h / 2 - cam.y) * 0.04; cam.zoom += (0.42 - cam.zoom) * 0.04; }
  else { cam.x += (p.x - cam.x) * 0.08; cam.y += (p.y - cam.y) * 0.08; cam.zoom += (0.78 - cam.zoom) * 0.05; }
}
