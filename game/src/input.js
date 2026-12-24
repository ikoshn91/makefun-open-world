// Keyboard WASD/panah + klik mouse (waypoint / tombol HUD).
export function createInput(canvas, onAction, onClick){
  const keys = new Set();
  const input = { x: 0, y: 0 };
  function refresh(){
    input.x = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
    input.y = (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0);
  }
  window.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)) e.preventDefault();
    if (!e.repeat){
      if (k === 'e' || k === ' ') onAction('interact');
      if (k === 'm') onAction('map');
      if (k === 'enter') onAction('confirm');
    }
    keys.add(k); refresh();
  });
  window.addEventListener('keyup', e => { keys.delete(e.key.toLowerCase()); refresh(); });
  canvas.addEventListener('pointerdown', e => {
    const r = canvas.getBoundingClientRect();
    onClick((e.clientX - r.left) * (canvas.width / r.width), (e.clientY - r.top) * (canvas.height / r.height));
  });
  return input;
}
