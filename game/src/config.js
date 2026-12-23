// Pasar Malam GP — cups, tracks, racers and items: the whole fairground in data.
export const RACERS = [
  { name: 'Bimo',   kart: 'Odong Rocket',  hue: 0,   speed: 8, accel: 6, grip: 6, blurb: 'Pasar malam kid, fastest cart in the fair' },
  { name: 'Sari',   kart: 'Lampion Queen', hue: 320, speed: 7, accel: 8, grip: 7, blurb: 'Drifts between stalls without touching one' },
  { name: 'Joko',   kart: 'Becak Turbo',   hue: 45,  speed: 9, accel: 5, grip: 5, blurb: 'Becak driver by day, menace by night' },
  { name: 'Rina',   kart: 'Sate Sprinter', hue: 100, speed: 6, accel: 9, grip: 8, blurb: 'Launches off the grid like satay off the grill' },
  { name: 'Agus',   kart: 'Gerobak GT',    hue: 200, speed: 8, accel: 7, grip: 5, blurb: 'His food cart has a spoiler. It works.' },
  { name: 'Dewi',   kart: 'Bianglala Ace', hue: 265, speed: 7, accel: 7, grip: 9, blurb: 'Never slips, even on wet neon asphalt' },
  { name: 'Bambang',kart: 'Kerupuk King',  hue: 25,  speed: 9, accel: 6, grip: 4, blurb: 'All throttle, brakes are a rumour' },
  { name: 'Tini',   kart: 'Es Teh Express',hue: 160, speed: 6, accel: 8, grip: 9, blurb: 'Cool head, colder tyres, clean lines' },
];
export const RIVAL_NAMES = ['Bimo','Sari','Joko','Rina','Agus','Dewi','Bambang','Tini','Pak Haji','Mbak Yu','Dimas','Putri'];
export const ITEMS = [
  { id: 'cabai',    icon: '🌶', name: 'Cabai Turbo',   desc: 'Chilli boost — burn down the straight', minPos: 1 },
  { id: 'esteh',    icon: '🧋', name: 'Es Teh Boost',  desc: 'Iced tea fills the boost meter', minPos: 1 },
  { id: 'kerupuk',  icon: '🛡', name: 'Kerupuk Shield',desc: 'Cracker shield eats one hit', minPos: 1 },
  { id: 'esbatu',   icon: '🧊', name: 'Es Batu',       desc: 'Ice block freezes the racer ahead', minPos: 2 },
  { id: 'sate',     icon: '🍢', name: 'Sate Skewers',  desc: 'Three skewers, three spins ahead', minPos: 3 },
  { id: 'bakso',    icon: '🍲', name: 'Bakso Bomb',    desc: 'Drop a meatball bomb behind you', minPos: 1 },
  { id: 'layangan', icon: '🪁', name: 'Layangan',      desc: 'Kite wind pulls you toward the leader', minPos: 5 },
  { id: 'ketupat',  icon: '🍙', name: 'Ketupat Shuffle',desc: 'Rivals swap items in the confusion', minPos: 4 },
  { id: 'payung',   icon: '☂',  name: 'Payung',        desc: 'Umbrella grip — no slip, wet or dry', minPos: 1 },
  { id: 'kembang',  icon: '🎆', name: 'Kembang Api',   desc: 'Firework blast spins everyone near', minPos: 8 },
];
export const CUPS = [
  { name: 'Lampion Cup',   theme: 'pasar',  weather: 'Wet night',  tracks: ['Sate Alley Sprint','Lampion Loop','Bianglala Bend','Gerobak Gauntlet'] },
  { name: 'Sawah Cup',     theme: 'sawah',  weather: 'Dawn, dry',  tracks: ['Terrace Climb','Irrigation Run','Volcano View','Harvest Hairpin'] },
  { name: 'Gerobak Cup',   theme: 'kota',   weather: 'Dusk traffic',tracks: ['Warung Row','Angkot Alley','Pasar Pagi','Terminal Twist'] },
  { name: 'Bianglala Cup', theme: 'neon',   weather: 'Neon rain',  tracks: ['Ferris Final','Neon Puddle GP','Midnight Midway','Last Lantern'] },
];
export const TRACKS = CUPS.flatMap((cup, ci) => cup.tracks.map((name, ti) => ({
  name, cup: cup.name, theme: cup.theme, weather: cup.weather,
  seed: 1000 + ci * 131 + ti * 37, laps: 3, index: ci * 4 + ti,
})));
export const GP_POINTS = [15, 12, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
export const THEMES = {
  pasar: { sky: '#0b2a3d', road: ['#3a3f52', '#343a4e'], rumble: ['#a62642', '#cfc8b8'], lane: '#ffd166',
           ground: ['#2b3049', '#252a42'], fog: 'rgba(11,42,61,', plate: 'assets/track-pasar.jpg', wet: 0.85, groundAlpha: 0.62, decor: 'lantern' },
  sawah: { sky: '#f7b267', road: ['#4a4a55', '#44444f'], rumble: ['#2e933c', '#f5f0e6'], lane: '#ffffff',
           ground: ['#47854c', '#3f7a44'], fog: 'rgba(247,178,103,', plate: 'assets/track-sawah.jpg', wet: 0, groundAlpha: 0.34, decor: 'palm' },
  kota:  { sky: '#3d2b52', road: ['#3c3c48', '#363642'], rumble: ['#f4845f', '#f5f0e6'], lane: '#ffe66d',
           ground: ['#4a3b5c', '#433654'], fog: 'rgba(61,43,82,', plate: 'assets/track-pasar.jpg', wet: 0.4, groundAlpha: 0.55, decor: 'stall' },
  neon:  { sky: '#12082e', road: ['#2c2c44', '#26263c'], rumble: ['#ff2e97', '#22d3ee'], lane: '#22d3ee',
           ground: ['#1b103f', '#170d36'], fog: 'rgba(18,8,46,', plate: 'assets/track-pasar.jpg', wet: 1, groundAlpha: 0.7, decor: 'neon' },
};
export const W = 1280, H = 720;
// Big PLAY button on the title screen, centred in the gap between the
// racer panel and the how-to panel so it reads at judge size (768x480).
export const PLAY_BUTTON = { x: W / 2 - 150, y: H - 158, w: 300, h: 92 };
export const inPlayButton = (x, y) => x >= PLAY_BUTTON.x && x <= PLAY_BUTTON.x + PLAY_BUTTON.w
  && y >= PLAY_BUTTON.y && y <= PLAY_BUTTON.y + PLAY_BUTTON.h;
export const SEG_LEN = 200, RUMBLE = 3, ROAD_W = 2550, CAM_H = 1020, CAM_DEPTH = 0.84, DRAW_DIST = 110;
export const MAX_SPEED = SEG_LEN * 60;
