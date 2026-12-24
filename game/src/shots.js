// Adegan screenshot deterministik: ?shot=cover|sail|play|map&seed=1 (waktu dibekukan).
import { islandById, dockPoint, marketPoint } from './config.js';

export function applyShot(state, shot){
  if (!shot) return false;
  state.time = 12.3;
  const rempah = islandById('rempah'), pinisi = islandById('pinisi');
  if (shot === 'cover'){
    state.screen = 'title';
    // Zoom out: ketujuh pulau utuh di bingkai, label tengah bebas dari panel judul,
    // label TELUK KORAL di atas bilah bawah.
    state.camera = { x: 1370, y: 935, zoom: 0.37 };
    // Perahu pemain terlihat berlayar di tengah kepulauan.
    state.player.mode = 'boat'; state.player.x = 740; state.player.y = 1090; state.player.angle = -0.55;
    state.boat.x = 740; state.boat.y = 1090; state.boat.angle = -0.55;
    state.carrying = true;
  } else if (shot === 'sail'){
    state.screen = 'play'; state.carrying = true; state.coins = 120; state.missionIndex = 0;
    state.player.mode = 'boat'; state.player.x = 780; state.player.y = 1020; state.player.angle = -0.62;
    state.boat.x = 780; state.boat.y = 1020; state.boat.angle = -0.62;
    for (let i = 1; i <= 14; i++)
      state.boat.wake.push({ x: 780 - Math.cos(-0.62) * i * 26, y: 1020 - Math.sin(-0.62) * i * 26, born: state.time - i * 0.12 });
    state.camera = { x: 905, y: 930, zoom: 0.64 };
    state.toast = 'Berlayar mengantar Peti Rempah!'; state.toastUntil = state.time + 99;
  } else if (shot === 'play' || shot === 'port'){
    state.screen = 'play'; state.carrying = false; state.coins = 0; state.missionIndex = 0;
    const m = marketPoint(pinisi), d = dockPoint(pinisi);
    state.player.mode = 'foot'; state.player.x = m.x - 130; state.player.y = m.y + 34; state.player.angle = 0.2;
    state.boat.x = d.x; state.boat.y = d.y; state.boat.angle = pinisi.dockAngle;
    state.camera = { x: pinisi.x + 110, y: pinisi.y - 10, zoom: 0.95 };
    void rempah;
  } else if (shot === 'map'){
    state.screen = 'play'; state.showMap = true; state.carrying = true; state.coins = 270; state.missionIndex = 1;
    state.player.mode = 'boat'; state.player.x = 1330; state.player.y = 700; state.player.angle = -0.4;
    state.boat.x = 1330; state.boat.y = 700;
    state.camera = { x: 1350, y: 875, zoom: 0.44 };
  } else return false;
  // Bekukan NPC/perahu lalu lintas pada posisi tetap yang kaya.
  state.npcs.forEach((n, i) => { n.x = n.cx + Math.cos(i * 2.1) * 48; n.y = n.cy + Math.sin(i * 1.7) * 30; });
  if (shot === 'play' || shot === 'port'){
    const spots = [[-170, 60], [-155, -92], [150, 110], [-210, -40]];
    let k = 0;
    for (const n of state.npcs) if (n.isle === 'pinisi' && k < 4){ n.x = pinisi.x + spots[k][0]; n.y = pinisi.y + spots[k][1]; k++; }
  }
  return true;
}
