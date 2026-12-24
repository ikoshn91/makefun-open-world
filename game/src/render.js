// Semua gambar canvas 2D: laut, pulau, landmark, perahu, HUD, minimap, peta, layar judul/menang.
import { ISLANDS, MISSIONS, WORLD, COLORS, islandById, dockPoint, marketPoint } from './config.js';
import { currentMission, missionTarget, dist } from './world.js';

const FONT = 'Arial, Helvetica, sans-serif';
export const buttons = []; // {id,x,y,w,h} diisi tiap frame untuk klik mouse

function rr(ctx, x, y, w, h, r){
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function label(ctx, text, x, y, size, fill = '#fff', stroke = 'rgba(10,45,70,.85)'){
  ctx.font = `900 ${size}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(3, size / 6); ctx.strokeStyle = stroke; ctx.strokeText(text, x, y);
  ctx.fillStyle = fill; ctx.fillText(text, x, y);
}
function pill(ctx, text, x, y, size, bg){
  ctx.font = `900 ${size}px ${FONT}`;
  const w = ctx.measureText(text).width + 26;
  ctx.fillStyle = bg; rr(ctx, x - w / 2, y - size * 0.78, w, size * 1.56, size * 0.78); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.stroke();
  label(ctx, text, x, y + 1, size, '#fff', 'rgba(0,0,0,0)');
  return w;
}

function drawSea(ctx, state, view){
  const g = ctx.createLinearGradient(0, 0, view.w, view.h);
  g.addColorStop(0, '#19c2d8'); g.addColorStop(0.55, COLORS.sea); g.addColorStop(1, COLORS.deep);
  ctx.fillStyle = g; ctx.fillRect(0, 0, view.w, view.h);
  // Gelombang kecil deterministik di kisi dunia.
  ctx.strokeStyle = 'rgba(255,255,255,.34)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  const step = 150, t = state.time;
  const x0 = Math.floor((state.camera.x - view.w / state.camera.zoom / 2) / step) * step;
  const y0 = Math.floor((state.camera.y - view.h / state.camera.zoom / 2) / step) * step;
  for (let x = x0; x < x0 + view.w / state.camera.zoom + step; x += step)
    for (let y = y0; y < y0 + view.h / state.camera.zoom + step; y += step){
      const o = Math.sin(x * 0.013 + y * 0.021 + t * 1.4) * 12;
      ctx.beginPath(); ctx.arc(x + o, y + ((x * 7 + y * 13) % 60), 26, Math.PI * 1.12, Math.PI * 1.72); ctx.stroke();
      ctx.beginPath(); ctx.arc(x + 70 - o, y + 82, 19, Math.PI * 1.12, Math.PI * 1.72); ctx.stroke();
    }
  // Bayangan awan bergerak.
  ctx.fillStyle = 'rgba(6,80,110,.16)';
  for (const c of state.clouds){
    ctx.beginPath(); ctx.ellipse(c.x, c.y, c.s, c.s * 0.34, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(c.x + c.s * 0.5, c.y + 16, c.s * 0.62, c.s * 0.26, 0.2, 0, Math.PI * 2); ctx.fill();
  }
}

function drawRoute(ctx, state){
  const m = currentMission(state); if (!m) return;
  const from = dockPoint(islandById(m.from)), to = dockPoint(islandById(m.to));
  const p = state.player;
  const start = state.carrying ? p : (p.mode === 'boat' ? p : from);
  const end = state.carrying ? to : from;
  ctx.save();
  ctx.strokeStyle = COLORS.gold; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.setLineDash([26, 20]); ctx.lineDashOffset = -state.time * 70;
  ctx.shadowColor = 'rgba(255,180,0,.8)'; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.moveTo(start.x, start.y);
  const mx = (start.x + end.x) / 2, my = (start.y + end.y) / 2 - 90;
  ctx.quadraticCurveTo(mx, my, end.x, end.y); ctx.stroke();
  ctx.setLineDash([]); ctx.shadowBlur = 0;
  // Cincin target berdenyut + bendera.
  const pulse = 30 + Math.sin(state.time * 4) * 8;
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(end.x, end.y, pulse + 16, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#e63946'; ctx.beginPath(); ctx.arc(end.x, end.y, pulse, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  if (state.waypoint){
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(state.waypoint.x, state.waypoint.y, 20, 0, Math.PI * 2); ctx.stroke();
    label(ctx, '✕', state.waypoint.x, state.waypoint.y, 30, '#fff');
  }
}

function drawDock(ctx, isle){
  const d = dockPoint(isle);
  const bx = isle.x + Math.cos(isle.dockAngle) * isle.rx * 0.8, by = isle.y + Math.sin(isle.dockAngle) * isle.ry * 0.8;
  ctx.save(); ctx.translate(bx, by); ctx.rotate(isle.dockAngle);
  const len = Math.hypot(d.x - bx, d.y - by);
  ctx.fillStyle = '#9a5b2e'; ctx.fillRect(0, -17, len, 34);
  ctx.fillStyle = '#c47f42';
  for (let x = 4; x < len; x += 26) ctx.fillRect(x, -17, 15, 34);
  ctx.fillStyle = '#6f3f1d';
  for (let x = 10; x < len; x += 52){ ctx.beginPath(); ctx.arc(x, -24, 7, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(x, 24, 7, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

function drawHouse(ctx, d, isle){
  ctx.save(); ctx.translate(d.x, d.y); ctx.scale(d.s, d.s);
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(4, 26, 42, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = ['#fff3d6', '#ffe0ec', '#dff6ff', '#fff7df'][Math.floor(d.hue * 4) % 4];
  ctx.fillRect(-34, -16, 68, 42);
  ctx.fillStyle = isle.roof;
  ctx.beginPath(); ctx.moveTo(-44, -14); ctx.lineTo(0, -52); ctx.lineTo(44, -14); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7a4a21'; ctx.fillRect(-9, 2, 18, 24);
  ctx.fillStyle = '#ffd166'; ctx.fillRect(-27, -6, 14, 14); ctx.fillRect(14, -6, 14, 14);
  ctx.restore();
}
function drawPalm(ctx, d){
  ctx.save(); ctx.translate(d.x, d.y); ctx.scale(d.s, d.s);
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 22); ctx.quadraticCurveTo(8, -8, 18, -34); ctx.stroke();
  ctx.strokeStyle = '#159947'; ctx.lineWidth = 7;
  for (let i = 0; i < 6; i++){
    const a = -Math.PI * 0.95 + i * 0.42;
    ctx.beginPath(); ctx.moveTo(18, -34);
    ctx.quadraticCurveTo(18 + Math.cos(a) * 34, -34 + Math.sin(a) * 26 - 8, 18 + Math.cos(a) * 54, -34 + Math.sin(a) * 40 + 16);
    ctx.stroke();
  }
  ctx.fillStyle = '#6f3f1d'; ctx.beginPath(); ctx.arc(13, -30, 6, 0, Math.PI * 2); ctx.arc(24, -28, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function drawTree(ctx, d){
  ctx.save(); ctx.translate(d.x, d.y); ctx.scale(d.s, d.s);
  ctx.fillStyle = '#7a4a21'; ctx.fillRect(-5, 4, 10, 26);
  ctx.fillStyle = d.hue > 0.6 ? '#ff8fab' : '#1e9e57';
  for (const [x, y, r] of [[0, -22, 30], [-24, -4, 22], [24, -4, 22]]){
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  ctx.beginPath(); ctx.arc(-10, -32, 12, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Posisi layar titik dunia; dipakai agar label yang setengah tertutup HUD/tepi tidak digambar.
function screenPos(state, view, x, y){
  return { x: view.w / 2 + (x - state.camera.x) * state.camera.zoom,
           y: view.h / 2 + (y - state.camera.y) * state.camera.zoom };
}

function drawLandmark(ctx, isle, state, view){
  const x = isle.x, y = isle.y - isle.ry * 0.28, t = state.time;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(6, 58, 92, 22, 0, 0, Math.PI * 2); ctx.fill();
  if (isle.kind === 'lighthouse'){
    for (let i = 0; i < 5; i++){ ctx.fillStyle = i % 2 ? '#fff' : '#e63946'; ctx.fillRect(-26 + i * 2, 52 - (i + 1) * 30, 52 - i * 4, 30); }
    ctx.fillStyle = '#12324a'; ctx.fillRect(-30, -112, 60, 16);
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(0, -122, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,230,120,.35)';
    ctx.beginPath(); ctx.moveTo(0, -122);
    ctx.arc(0, -122, 240, t * 0.7 - 0.16, t * 0.7 + 0.16); ctx.closePath(); ctx.fill();
  } else if (isle.kind === 'volcano'){
    ctx.fillStyle = '#6d597a'; ctx.beginPath(); ctx.moveTo(-118, 58); ctx.lineTo(-34, -92); ctx.lineTo(38, -92); ctx.lineTo(122, 58); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8d7aa8'; ctx.beginPath(); ctx.moveTo(-60, 58); ctx.lineTo(-10, -70); ctx.lineTo(30, 58); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ff5400'; ctx.beginPath(); ctx.ellipse(2, -92, 38, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ff8500'; ctx.lineWidth = 11; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(8, -84); ctx.quadraticCurveTo(34, -20, 18, 52); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    for (let i = 0; i < 3; i++){ ctx.beginPath(); ctx.arc(-8 + i * 24 + Math.sin(t + i) * 6, -128 - i * 24, 20 - i * 3, 0, Math.PI * 2); ctx.fill(); }
  } else if (isle.kind === 'temple'){
    const cols = ['#b08968', '#9c6644', '#7f5539'];
    for (let i = 0; i < 3; i++){
      const w = 190 - i * 44, yy = 56 - i * 38;
      ctx.fillStyle = cols[i]; ctx.fillRect(-w / 2, yy - 34, w, 34);
      ctx.fillStyle = '#e6ccb2'; for (let k = -2; k <= 2; k++) ctx.fillRect(k * w / 5 - 7, yy - 30, 14, 26);
    }
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.moveTo(-26, -58); ctx.lineTo(0, -112); ctx.lineTo(26, -58); ctx.closePath(); ctx.fill();
  } else if (isle.kind === 'market'){
    for (let i = -1; i <= 1; i++){
      ctx.fillStyle = '#fff3d6'; ctx.fillRect(i * 86 - 38, -6, 76, 58);
      const c = ['#e63946', '#ff8c00', '#118ab2'][i + 1];
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(i * 86 - 48, -4); ctx.lineTo(i * 86, -58); ctx.lineTo(i * 86 + 48, -4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff'; for (let k = -2; k <= 2; k++) ctx.fillRect(i * 86 + k * 18 - 5, -34 + Math.abs(k) * 7, 10, 26);
      ctx.fillStyle = ['#ff5400', '#ffd166', '#06d6a0'][i + 1];
      for (let k = 0; k < 4; k++){ ctx.beginPath(); ctx.arc(i * 86 - 24 + k * 16, 34, 9, 0, Math.PI * 2); ctx.fill(); }
    }
  } else if (isle.kind === 'clock'){
    ctx.fillStyle = '#f4f1de'; ctx.fillRect(-34, -96, 68, 152);
    ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.moveTo(-48, -94); ctx.lineTo(0, -148); ctx.lineTo(48, -94); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -58, 27, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = COLORS.ink; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -58); ctx.lineTo(0, -78); ctx.moveTo(0, -58); ctx.lineTo(15, -50); ctx.stroke();
    ctx.fillStyle = '#118ab2'; ctx.fillRect(-15, 8, 30, 48);
  } else if (isle.kind === 'rainbow'){
    const cols = ['#e63946', '#ff8c00', '#ffd166', '#06d6a0', '#118ab2', '#7b2d8b'];
    cols.forEach((c, i) => {
      ctx.strokeStyle = c; ctx.lineWidth = 17;
      ctx.beginPath(); ctx.arc(0, 56, 128 - i * 16, Math.PI, Math.PI * 2); ctx.stroke();
    });
    ctx.fillStyle = '#fff';
    for (const sx of [-128, 128]) for (const [ox, oy, r] of [[0, 48, 30], [-26, 58, 22], [26, 58, 22]]){
      ctx.beginPath(); ctx.arc(sx + ox, oy, r, 0, Math.PI * 2); ctx.fill();
    }
  } else { // coral
    const cols = ['#ef476f', '#ff8fab', '#ff6b35', '#ffd166'];
    for (let i = 0; i < 7; i++){
      ctx.strokeStyle = cols[i % 4]; ctx.lineWidth = 15; ctx.lineCap = 'round';
      const bx = -84 + i * 28;
      ctx.beginPath(); ctx.moveTo(bx, 56); ctx.quadraticCurveTo(bx + (i % 2 ? 22 : -22), 6, bx + (i % 2 ? 34 : -30), -38 - (i % 3) * 16); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bx, 24); ctx.lineTo(bx + (i % 2 ? -26 : 26), -8); ctx.stroke();
    }
  }
  ctx.restore();
  const lp = screenPos(state, view, x, y - isle.ry * 0.62);
  if (lp.y > 64 && lp.y < view.h - 70 && lp.x > 70 && lp.x < view.w - 70)
    pill(ctx, isle.landmark, x, y - isle.ry * 0.62, 25, 'rgba(10,55,85,.88)');
}

function drawIsland(ctx, state, isle, view){
  // Busa + air dangkal + pasir + rumput berlapis.
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  ctx.beginPath(); ctx.ellipse(isle.x, isle.y, isle.rx + 42, isle.ry + 42, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(84,224,210,.75)';
  ctx.beginPath(); ctx.ellipse(isle.x, isle.y, isle.rx + 26, isle.ry + 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = COLORS.sand;
  ctx.beginPath(); ctx.ellipse(isle.x, isle.y, isle.rx + 8, isle.ry + 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = isle.grass;
  ctx.beginPath(); ctx.ellipse(isle.x, isle.y, isle.rx - 26, isle.ry - 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = isle.dark;
  ctx.beginPath(); ctx.ellipse(isle.x - isle.rx * 0.24, isle.y + isle.ry * 0.3, isle.rx * 0.55, isle.ry * 0.42, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.20)';
  ctx.beginPath(); ctx.ellipse(isle.x + isle.rx * 0.3, isle.y - isle.ry * 0.34, isle.rx * 0.42, isle.ry * 0.3, -0.3, 0, Math.PI * 2); ctx.fill();
  // Jalan tanah dari dok ke pasar/landmark.
  const d = dockPoint(isle), m = marketPoint(isle);
  ctx.strokeStyle = '#e8c07d'; ctx.lineWidth = 30; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(isle.x + Math.cos(isle.dockAngle) * isle.rx * 0.8, isle.y + Math.sin(isle.dockAngle) * isle.ry * 0.8);
  ctx.quadraticCurveTo(isle.x, isle.y + 30, m.x, m.y); ctx.stroke();
  drawDock(ctx, isle);
  const items = state.decor.filter(v => v.isle === isle.id).sort((a, b) => a.y - b.y);
  for (const it of items){
    if (it.kind === 'house') drawHouse(ctx, it, isle);
    else if (it.kind === 'palm') drawPalm(ctx, it);
    else if (it.kind === 'tree') drawTree(ctx, it);
    else {
      ctx.fillStyle = ['#fff', '#ffd166', '#ff8fab'][Math.floor(it.hue * 3) % 3];
      for (let k = 0; k < 5; k++){ ctx.beginPath(); ctx.arc(it.x + (k % 3 - 1) * 13, it.y + Math.floor(k / 3) * 12, 6, 0, Math.PI * 2); ctx.fill(); }
    }
  }
  drawLandmark(ctx, isle, state, view);
  const np = screenPos(state, view, isle.x, isle.y + isle.ry + 34);
  if (np.y < view.h - 58 && np.x > 80 && np.x < view.w - 80)
    pill(ctx, isle.name, isle.x, isle.y + isle.ry + 34, 27, 'rgba(10,55,85,.92)');
  void d;
}

export function drawPerson(ctx, x, y, color, hat, phase, scale = 1){
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(2, 24, 20, 7, 0, 0, Math.PI * 2); ctx.fill();
  const step = Math.sin(phase) * 7;
  ctx.strokeStyle = '#264653'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, 8); ctx.lineTo(-6 + step, 24); ctx.moveTo(5, 8); ctx.lineTo(7 - step, 24); ctx.stroke();
  ctx.fillStyle = color; rr(ctx, -14, -18, 28, 30, 10); ctx.fill();
  ctx.strokeStyle = '#f2c094'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-13, -8); ctx.lineTo(-20, 8 - step * 0.6); ctx.moveTo(13, -8); ctx.lineTo(20, 8 + step * 0.6); ctx.stroke();
  ctx.fillStyle = '#f2c094'; ctx.beginPath(); ctx.arc(0, -30, 14, 0, Math.PI * 2); ctx.fill();
  if (hat === 'captain'){
    ctx.fillStyle = '#12324a'; ctx.beginPath(); ctx.ellipse(0, -40, 19, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-13, -54, 26, 15);
    ctx.fillStyle = COLORS.gold; ctx.fillRect(-13, -43, 26, 5);
  } else {
    ctx.fillStyle = hat; ctx.beginPath(); ctx.arc(0, -36, 15, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillRect(-17, -38, 34, 5);
  }
  ctx.fillStyle = '#12324a';
  ctx.beginPath(); ctx.arc(-5, -30, 2.2, 0, Math.PI * 2); ctx.arc(5, -30, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#12324a'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(0, -25, 6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.restore();
}

export function drawBoat(ctx, x, y, angle, sailColor, cargo, scale = 1){
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(255,255,255,.5)';
  ctx.beginPath(); ctx.ellipse(-8, 0, 74, 30, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a4b1f';
  ctx.beginPath(); ctx.moveTo(-58, -24); ctx.quadraticCurveTo(28, -34, 72, 0); ctx.quadraticCurveTo(28, 34, -58, 24);
  ctx.quadraticCurveTo(-70, 0, -58, -24); ctx.fill();
  ctx.fillStyle = '#c47f42';
  ctx.beginPath(); ctx.moveTo(-48, -16); ctx.quadraticCurveTo(24, -24, 58, 0); ctx.quadraticCurveTo(24, 24, -48, 16);
  ctx.quadraticCurveTo(-56, 0, -48, -16); ctx.fill();
  ctx.strokeStyle = '#6f3f1d'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(-4, -6); ctx.stroke();
  // Layar besar putih + layar warna.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(0, -6); ctx.quadraticCurveTo(34, -88, 4, -128); ctx.quadraticCurveTo(-34, -80, -40, -8); ctx.closePath(); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(18,50,74,.35)'; ctx.stroke();
  ctx.fillStyle = sailColor;
  ctx.beginPath(); ctx.moveTo(6, -10); ctx.quadraticCurveTo(52, -58, 66, -4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e63946';
  ctx.beginPath(); ctx.moveTo(4, -128); ctx.lineTo(38, -118); ctx.lineTo(4, -106); ctx.closePath(); ctx.fill();
  if (cargo){
    ctx.fillStyle = '#a9713a'; ctx.fillRect(-46, -15, 30, 30);
    ctx.strokeStyle = '#6f3f1d'; ctx.lineWidth = 4; ctx.strokeRect(-46, -15, 30, 30);
    ctx.beginPath(); ctx.moveTo(-46, -15); ctx.lineTo(-16, 15); ctx.moveTo(-16, -15); ctx.lineTo(-46, 15); ctx.stroke();
  }
  ctx.restore();
}

function drawCrate(ctx, x, y, t){
  const bob = Math.sin(t * 3.4) * 5;
  ctx.save(); ctx.translate(x, y + bob);
  ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(0, 34 - bob, 36, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b07a3f'; ctx.fillRect(-30, -30, 60, 60);
  ctx.strokeStyle = '#6f3f1d'; ctx.lineWidth = 6; ctx.strokeRect(-30, -30, 60, 60);
  ctx.beginPath(); ctx.moveTo(-30, -30); ctx.lineTo(30, 30); ctx.moveTo(30, -30); ctx.lineTo(-30, 30); ctx.stroke();
  ctx.fillStyle = COLORS.gold; ctx.beginPath(); ctx.arc(0, -52, 17, 0, Math.PI * 2); ctx.fill();
  label(ctx, '!', 0, -51, 26, '#12324a', 'rgba(0,0,0,0)');
  ctx.restore();
}

function drawWorld(ctx, state, view){
  drawSea(ctx, state, view);
  ctx.save();
  ctx.translate(view.w / 2, view.h / 2); ctx.scale(state.camera.zoom, state.camera.zoom);
  ctx.translate(-state.camera.x, -state.camera.y);
  drawRoute(ctx, state);
  for (const isle of ISLANDS) drawIsland(ctx, state, isle, view);
  // Jejak air perahu pemain.
  for (const w of state.boat.wake){
    const age = state.time - w.born;
    ctx.fillStyle = `rgba(255,255,255,${Math.max(0, 0.55 - age * 0.2)})`;
    ctx.beginPath(); ctx.ellipse(w.x, w.y, 16 + age * 22, 8 + age * 10, 0, 0, Math.PI * 2); ctx.fill();
  }
  for (const t of state.traffic) drawBoat(ctx, t.x, t.y, t.angle, t.color, false, 0.82);
  // Peti misi / penerima di pasar tujuan.
  const target = missionTarget(state);
  if (target && state.screen !== 'win'){
    drawCrate(ctx, target.point.x, target.point.y, state.time);
    drawPerson(ctx, target.point.x + 62, target.point.y + 8, '#9b5de5', '#ffd166', state.time * 2, 1.05);
    pill(ctx, state.carrying ? 'ANTAR KE SINI' : 'AMBIL BARANG', target.point.x, target.point.y - 96, 24, '#e63946');
  }
  for (const n of state.npcs) drawPerson(ctx, n.x, n.y, n.color, '#fff3d6', state.time * 5 + n.phase, 0.92);
  const p = state.player;
  if (p.mode === 'boat'){
    drawBoat(ctx, p.x, p.y, p.angle, '#e63946', state.carrying, 1.12);
    drawPerson(ctx, p.x - Math.cos(p.angle) * 26, p.y - Math.sin(p.angle) * 26 - 8, '#118ab2', 'captain', 0, 0.95);
  } else {
    drawBoat(ctx, state.boat.x, state.boat.y, state.boat.angle, '#e63946', state.carrying, 1.05);
    if (dist(p, state.boat) < 150) pill(ctx, 'E — NAIK PERAHU', state.boat.x, state.boat.y - 118, 25, '#118ab2');
    drawPerson(ctx, p.x, p.y, '#118ab2', 'captain', p.moving ? p.walkPhase : 0, 1.18);
    label(ctx, 'KAPTEN', p.x, p.y - 78, 24, '#ffd166');
    if (state.carrying) drawCrate(ctx, p.x + 42, p.y - 6, state.time);
  }
  // Camar.
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (const b of state.birds){
    const flap = Math.sin(state.time * 7 + b.phase) * 9;
    ctx.beginPath();
    ctx.moveTo(b.x - 20, b.y + flap); ctx.quadraticCurveTo(b.x - 6, b.y - 8, b.x, b.y);
    ctx.quadraticCurveTo(b.x + 6, b.y - 8, b.x + 20, b.y + flap); ctx.stroke();
  }
  ctx.restore();
}

function drawMinimap(ctx, state, x, y, w, h, big = false){
  ctx.save();
  ctx.fillStyle = 'rgba(8,90,120,.92)'; rr(ctx, x, y, w, h, 18); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke();
  ctx.beginPath(); rr(ctx, x, y, w, h, 18); ctx.clip();
  const sx = v => x + (v / WORLD.w) * w, sy = v => y + (v / WORLD.h) * h;
  for (const isle of ISLANDS){
    ctx.fillStyle = COLORS.sand;
    ctx.beginPath(); ctx.ellipse(sx(isle.x), sy(isle.y), (isle.rx / WORLD.w) * w + 4, (isle.ry / WORLD.h) * h + 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = isle.grass;
    ctx.beginPath(); ctx.ellipse(sx(isle.x), sy(isle.y), (isle.rx / WORLD.w) * w, (isle.ry / WORLD.h) * h, 0, 0, Math.PI * 2); ctx.fill();
  }
  const m = currentMission(state);
  if (m){
    const a = islandById(m.from), b = islandById(m.to);
    const route = () => {
      ctx.beginPath(); ctx.moveTo(sx(a.x), sy(a.y));
      ctx.quadraticCurveTo(sx((a.x + b.x) / 2), sy((a.y + b.y) / 2 - 90), sx(b.x), sy(b.y)); ctx.stroke();
    };
    ctx.lineCap = 'round'; ctx.setLineDash(big ? [24, 14] : [14, 9]);
    ctx.strokeStyle = 'rgba(10,45,70,.85)'; ctx.lineWidth = big ? 15 : 12; route();
    ctx.strokeStyle = COLORS.gold; ctx.lineWidth = big ? 10 : 8; route();
    ctx.setLineDash([]);
    // Titik target jelas: cincin emas + titik merah berbingkai putih.
    ctx.strokeStyle = COLORS.gold; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(sx(b.x), sy(b.y), big ? 17 : 13, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.arc(sx(b.x), sy(b.y), big ? 12 : 9, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke();
  }
  if (big) for (const isle of ISLANDS)
    pill(ctx, isle.name, sx(isle.x), Math.min(y + h - 20, sy(isle.y) + (isle.ry / WORLD.h) * h + 22), 19, 'rgba(10,45,70,.78)');
  const p = state.player;
  ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.arc(sx(p.x), sy(p.y), big ? 13 : 9, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke();
  ctx.restore();
  ctx.fillStyle = 'rgba(10,45,70,.85)'; rr(ctx, x + w / 2 - 118, y + 6, 236, 36, 12); ctx.fill();
  label(ctx, 'PETA KEPULAUAN', x + w / 2, y + 25, big ? 24 : 20, '#ffd166', 'rgba(0,0,0,0)');
}

function hudButton(ctx, id, text, x, y, w, h, bg){
  ctx.fillStyle = bg; rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke();
  label(ctx, text, x + w / 2, y + h / 2 + 1, 23);
  buttons.push({ id, x, y, w, h });
}

function drawHud(ctx, state, view, titleMode = false){
  const m = currentMission(state), target = missionTarget(state);
  // Panel misi kiri atas (di cover: kompak di kiri bawah, tidak menutupi pulau).
  const py = titleMode ? view.h - 152 : 18;
  ctx.fillStyle = 'rgba(10,45,70,.90)'; rr(ctx, 18, py, titleMode ? 470 : 500, titleMode ? 132 : 148, 20); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#ffd166'; ctx.stroke();
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = `900 34px ${FONT}`; ctx.fillStyle = '#fff';
  ctx.fillText(titleMode ? 'MISI PERTAMA' : 'NUSANTARA SAILS', 42, py + 34);
  ctx.font = `900 25px ${FONT}`; ctx.fillStyle = '#ffd166';
  ctx.fillText(`● ${state.coins} koin   •   Misi ${Math.min(state.missionIndex + 1, 6)}/6`, 42, py + 76);
  ctx.font = `700 22px ${FONT}`; ctx.fillStyle = '#eafffb';
  let line = 'Semua misi selesai!';
  if (m && target){
    const d = Math.round(dist(state.player, target.point) / 10);
    line = state.carrying
      ? `Antar ${m.cargo} → ${target.isle.name} (${d} m)`
      : `Ambil ${m.cargo} di ${target.isle.name} (${d} m)`;
  }
  let fs = 22; ctx.font = `700 ${fs}px ${FONT}`;
  while (ctx.measureText(line).width > (titleMode ? 422 : 452) && fs > 16){ fs -= 1; ctx.font = `700 ${fs}px ${FONT}`; }
  ctx.fillText(line, 42, py + (titleMode ? 106 : 114));
  if (titleMode){ drawMinimap(ctx, state, view.w - 338, 18, 320, 192); return; }
  // Kompas tengah atas: U T S B + panah target mengorbit elips di dalam panel.
  const cx = view.w / 2 + 40;
  ctx.fillStyle = 'rgba(10,45,70,.88)'; rr(ctx, cx - 150, 18, 300, 54, 16); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke();
  for (const [letter, dx] of [['U', -60], ['T', -20], ['S', 20], ['B', 60]])
    label(ctx, letter, cx + dx, 46, 24, '#eafffb', 'rgba(0,0,0,0)');
  if (target){
    const a = Math.atan2(target.point.y - state.player.y, target.point.x - state.player.x);
    ctx.save();
    ctx.translate(cx + Math.cos(a) * 124, 46 + Math.sin(a) * 16); ctx.rotate(a);
    ctx.fillStyle = '#e63946';
    ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-8, -9); ctx.lineTo(-8, 9); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  drawMinimap(ctx, state, view.w - 338, 18, 320, 192);
  hudButton(ctx, 'map', 'PETA (M)', view.w - 338, 248, 152, 52, '#118ab2');
  hudButton(ctx, 'missions', 'MISI', view.w - 172, 248, 154, 52, '#e63946');
  // Panel daftar pulau & misi.
  if (state.showMissions){
    ctx.fillStyle = 'rgba(10,45,70,.94)'; rr(ctx, view.w - 430, 310, 412, 372, 20); ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#ffd166'; ctx.stroke();
    ctx.textAlign = 'left'; ctx.font = `900 27px ${FONT}`; ctx.fillStyle = '#ffd166';
    ctx.fillText('DAFTAR MISI ANTAR PULAU', view.w - 404, 348);
    ctx.font = `700 23px ${FONT}`;
    MISSIONS.forEach((mm, i) => {
      const done = i < state.missionIndex, now = i === state.missionIndex;
      ctx.fillStyle = done ? '#7bf1a8' : now ? '#fff' : 'rgba(234,255,251,.72)';
      ctx.fillText(`${done ? '✓' : now ? '▶' : '○'} ${mm.cargo}`, view.w - 404, 392 + i * 46);
      ctx.font = `700 20px ${FONT}`; ctx.fillStyle = 'rgba(234,255,251,.8)';
      ctx.fillText(`${islandById(mm.from).name} → ${islandById(mm.to).name}`, view.w - 372, 414 + i * 46);
      ctx.font = `700 23px ${FONT}`;
    });
  }
  // Bilah kontrol bawah.
  ctx.fillStyle = 'rgba(10,45,70,.92)'; rr(ctx, 18, view.h - 54, view.w - 36, 44, 16); ctx.fill();
  label(ctx, 'WASD / Panah: bergerak   •   E: naik-turun perahu   •   Klik: waypoint   •   M: peta besar   •   Ikuti rute emas!',
    view.w / 2, view.h - 31, 23, '#fff', 'rgba(0,0,0,0)');
  if (state.toast && state.time < state.toastUntil){
    ctx.font = `900 27px ${FONT}`;
    const w = ctx.measureText(state.toast).width + 52;
    ctx.fillStyle = 'rgba(230,57,70,.95)'; rr(ctx, view.w / 2 - w / 2, view.h - 150, w, 54, 18); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke();
    label(ctx, state.toast, view.w / 2, view.h - 122, 27, '#fff', 'rgba(0,0,0,0)');
  }
}

function drawMapOverlay(ctx, state, view){
  ctx.fillStyle = 'rgba(6,45,70,.72)'; ctx.fillRect(0, 0, view.w, view.h);
  ctx.fillStyle = 'rgba(10,55,85,.97)'; rr(ctx, 46, 40, view.w - 92, view.h - 110, 26); ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = '#ffd166'; ctx.stroke();
  label(ctx, 'PETA BESAR — KEPULAUAN NUSANTARA', view.w / 2, 88, 40, '#ffd166', 'rgba(0,0,0,0)');
  drawMinimap(ctx, state, 84, 138, view.w - 520, view.h - 270, true);
  const x = view.w - 404;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = `900 28px ${FONT}`; ctx.fillStyle = '#ffd166';
  ctx.fillText('MISI ANTAR BARANG', x, 152);
  MISSIONS.forEach((mm, i) => {
    const done = i < state.missionIndex, now = i === state.missionIndex;
    const head = `${done ? '✓' : now ? '▶' : '○'} ${i + 1}. ${mm.cargo}  •  ${mm.reward} koin`;
    let fs = 24; ctx.font = `900 ${fs}px ${FONT}`;
    while (ctx.measureText(head).width > view.w - 64 - x && fs > 17){ fs -= 1; ctx.font = `900 ${fs}px ${FONT}`; }
    ctx.fillStyle = done ? '#7bf1a8' : now ? '#fff' : 'rgba(234,255,251,.75)';
    ctx.fillText(head, x, 196 + i * 62);
    ctx.font = `700 16px ${FONT}`; ctx.fillStyle = 'rgba(234,255,251,.85)';
    ctx.fillText(`${islandById(mm.from).name} → ${islandById(mm.to).name}`, x + 34, 222 + i * 62);
  });
  hudButton(ctx, 'close-map', 'TUTUP PETA (M)', x, view.h - 196, 320, 56, '#e63946');
}

function drawTitle(ctx, state, view){
  // Pita judul ringkas di atas: dua kata besar, tidak menutupi label pulau tengah.
  const tx = view.w / 2 - 80;
  const g = ctx.createLinearGradient(0, 0, 0, 215);
  g.addColorStop(0, 'rgba(8,60,95,.72)'); g.addColorStop(1, 'rgba(8,60,95,0)');
  ctx.fillStyle = g; rr(ctx, tx - 420, 0, 840, 215, 40); ctx.fill();
  label(ctx, 'NUSANTARA', tx, 52, 78, '#fff');
  label(ctx, 'SAILS', tx, 126, 78, '#ffd166');
  pill(ctx, 'OPEN WORLD KEPULAUAN • ANTAR BARANG', tx, 186, 22, 'rgba(230,57,70,.95)');
  hudButton(ctx, 'start', 'MULAI BERLAYAR  ▶', view.w / 2 - 140, view.h - 152, 380, 64, '#e63946');
  ctx.font = `900 22px ${FONT}`;
  const text = 'Jalan kaki di 7 pulau • Naik perahu • Selesaikan 6 misi';
  const w = ctx.measureText(text).width + 44;
  ctx.fillStyle = 'rgba(10,45,70,.9)'; rr(ctx, view.w - 18 - w, view.h - 76, w, 48, 16); ctx.fill();
  label(ctx, text, view.w - 18 - w / 2, view.h - 51, 22, '#fff', 'rgba(0,0,0,0)');
  void state;
}

function drawWin(ctx, state, view){
  ctx.fillStyle = 'rgba(8,60,95,.62)'; ctx.fillRect(0, 0, view.w, view.h);
  ctx.fillStyle = 'rgba(255,247,223,.97)'; rr(ctx, view.w / 2 - 430, view.h / 2 - 250, 860, 500, 30); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = COLORS.gold; ctx.stroke();
  label(ctx, '★ KAPTEN LEGENDARIS! ★', view.w / 2, view.h / 2 - 160, 58, '#e63946', 'rgba(0,0,0,0)');
  label(ctx, 'Semua 6 misi antar pulau selesai.', view.w / 2, view.h / 2 - 76, 32, COLORS.ink, 'rgba(0,0,0,0)');
  label(ctx, `Total ${state.coins} koin dari 7 pulau Nusantara.`, view.w / 2, view.h / 2 - 22, 32, COLORS.ink, 'rgba(0,0,0,0)');
  hudButton(ctx, 'again', 'MAIN LAGI  ▶', view.w / 2 - 190, view.h / 2 + 60, 380, 72, '#118ab2');
}

export function render(ctx, state, view){
  buttons.length = 0;
  drawWorld(ctx, state, view);
  if (state.screen === 'title'){
    drawTitle(ctx, state, view);
    drawHud(ctx, state, view, true); // HUD misi + minimap tetap terlihat di cover
  } else {
    drawHud(ctx, state, view);
    if (state.showMap) drawMapOverlay(ctx, state, view);
    if (state.screen === 'win') drawWin(ctx, state, view);
  }
}
