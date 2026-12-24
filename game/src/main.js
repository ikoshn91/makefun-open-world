// Nusantara Sails — titik masuk: loop permainan, klik waypoint/tombol, status aksesibilitas.
import { createWorld, updateWorld, tryInteract, currentMission, dist } from './world.js';
import { render, buttons } from './render.js';
import { createInput } from './input.js';
import { applyShot } from './shots.js';
import { unlockAudio, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1) || 1;
let state = createWorld(seed);
const frozen = applyShot(state, params.get('shot'));

function resize(){
  canvas.width = Math.min(window.innerWidth, 1600);
  canvas.height = Math.min(window.innerHeight, 1000);
}
window.addEventListener('resize', resize); resize();

function startGame(){
  unlockAudio(); sfx.click();
  if (state.screen === 'win') state = createWorld(seed);
  state.screen = 'play';
  state.toast = 'Ambil Peti Rempah di pasar, lalu naik perahu di dok!';
  state.toastUntil = state.time + 4;
}
function onAction(action){
  unlockAudio();
  if (action === 'confirm' && state.screen !== 'play') startGame();
  else if (action === 'map' && state.screen === 'play'){ state.showMap = !state.showMap; sfx.click(); }
  else if (action === 'interact' && state.screen === 'play') tryInteract(state);
}
function onClick(x, y){
  unlockAudio();
  for (const b of buttons){
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h){
      if (b.id === 'start' || b.id === 'again') startGame();
      else if (b.id === 'map' || b.id === 'close-map'){ state.showMap = !state.showMap; sfx.click(); }
      else if (b.id === 'missions'){ state.showMissions = !state.showMissions; sfx.click(); }
      return;
    }
  }
  if (state.screen !== 'play' || state.showMap) return;
  // Klik dekat perahu/dok = interaksi; klik lain = waypoint yang diikuti pemain/perahu.
  const cam = state.camera;
  const wx = cam.x + (x - canvas.width / 2) / cam.zoom;
  const wy = cam.y + (y - canvas.height / 2) / cam.zoom;
  if (state.player.mode === 'foot' && dist({ x: wx, y: wy }, state.boat) < 130){ tryInteract(state); return; }
  state.waypoint = { x: wx, y: wy }; sfx.click();
}
const input = createInput(canvas, onAction, onClick);

let last = performance.now(), statusTick = 0;
function frame(now){
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!frozen) updateWorld(state, input, dt);
  render(ctx, state, { w: canvas.width, h: canvas.height });
  if (++statusTick % 30 === 0){
    const m = currentMission(state);
    status.textContent = state.screen === 'title'
      ? 'Nusantara Sails. Tekan Enter atau klik Mulai Berlayar.'
      : m ? `Misi: ${state.carrying ? 'antar' : 'ambil'} ${m.cargo}. Koin ${state.coins}.`
          : 'Semua misi selesai.';
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
