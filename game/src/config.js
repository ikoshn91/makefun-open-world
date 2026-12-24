// Nusantara Sails — data dunia: kepulauan, landmark, dan rantai misi antar pulau.
export const WORLD = { w: 2700, h: 1750 };
export const COLORS = {
  deep: '#087f9e', sea: '#12b5c9', shallow: '#54e0d2', foam: '#eafffb',
  sand: '#ffd968', ink: '#12324a', gold: '#ffb400', cream: '#fff7df',
};

// dockAngle: arah dok dari pusat pulau (radian). Setiap pulau warna & landmark sendiri.
export const ISLANDS = [
  { id:'pinisi', name:'PELABUHAN PINISI', landmark:'MENARA JAM', x:450, y:1220, rx:285, ry:185,
    grass:'#37c978', dark:'#1e9e57', roof:'#e63946', dockAngle:-0.5, kind:'clock' },
  { id:'pelangi', name:'PULAU PELANGI', landmark:'JEMBATAN PELANGI', x:520, y:430, rx:270, ry:175,
    grass:'#ff8fab', dark:'#e75480', roof:'#7b2d8b', dockAngle:0.9, kind:'rainbow' },
  { id:'rempah', name:'PASAR REMPAH', landmark:'KEDAI REMPAH', x:1080, y:650, rx:320, ry:205,
    grass:'#ffb703', dark:'#f08c00', roof:'#c1121f', dockAngle:2.6, kind:'market' },
  { id:'api', name:'GUNUNG API', landmark:'KAWAH API', x:1720, y:430, rx:295, ry:205,
    grass:'#8ac926', dark:'#5a8f1c', roof:'#6a4c93', dockAngle:1.9, kind:'volcano' },
  { id:'mercusuar', name:'KARANG MERCUSUAR', landmark:'MERCUSUAR', x:1420, y:1280, rx:255, ry:170,
    grass:'#2ec4b6', dark:'#15917f', roof:'#ff6b35', dockAngle:-2.2, kind:'lighthouse' },
  { id:'kuil', name:'KUIL BATU', landmark:'GAPURA BATU', x:2180, y:980, rx:310, ry:200,
    grass:'#06d6a0', dark:'#04936e', roof:'#118ab2', dockAngle:3.0, kind:'temple' },
  { id:'koral', name:'TELUK KORAL', landmark:'KARANG KORAL', x:2330, y:1520, rx:265, ry:160,
    grass:'#ffcf56', dark:'#e0a100', roof:'#ef476f', dockAngle:-2.6, kind:'coral' },
];

export const MISSIONS = [
  { from:'pinisi', to:'rempah', cargo:'Peti Rempah', reward:120 },
  { from:'rempah', to:'api', cargo:'Karung Kopi', reward:150 },
  { from:'api', to:'kuil', cargo:'Gulungan Kain', reward:180 },
  { from:'kuil', to:'mercusuar', cargo:'Minyak Kelapa', reward:160 },
  { from:'mercusuar', to:'pelangi', cargo:'Kotak Mutiara', reward:200 },
  { from:'pelangi', to:'koral', cargo:'Bunga Anggrek', reward:240 },
];

export function islandById(id){ return ISLANDS.find(i => i.id === id); }
export function dockPoint(isle){
  return { x: isle.x + Math.cos(isle.dockAngle) * (isle.rx + 55),
           y: isle.y + Math.sin(isle.dockAngle) * (isle.ry + 55) };
}
export function marketPoint(isle){ return { x: isle.x + isle.rx * 0.34, y: isle.y + isle.ry * 0.30 }; }
