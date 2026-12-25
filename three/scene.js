// scene.js: "Suara Hati" (53.46 s, 1604 frames @ 30 fps)
// 100% pure Three.js + 15 AI-generated 2D textures (zero forma/GLB).
// Non-overlapping Z-up ground layering:
//   Sidewalks / plaza      : top z =  0.00
//   Classroom / interiors  : top z =  0.02
//   Asphalt main road      : top z = -0.04 (dashes at -0.026)
//   Park grass lawn        : top z = -0.06
import { createEngine, PI, THREE, b2t, lensFov } from './lib/engine.js';
import { createKit } from './lib/kit.js';
import { createAvatarKit, EXPR } from './lib/avatar.js';
import { actor, cameraCuts, headingTo, createRipples, track, at } from './lib/anim.js';
import { createCrowd, clearPath } from './lib/crowd.js';
import { createBuildings } from './lib/buildings.js';
import { createCreature } from './lib/creature.js';
import { createSky } from './lib/sky.js';
import { createCinematic } from './lib/cinematic.js';
import { createTown } from './lib/town.js';
import * as CT from './lib/codetex.js';

const E = createEngine({ sky: '#A8DAFF', ao: 0.72 });
const sky = createSky(E, {
  time: 'day', clouds: 20, size: [22, 46], seed: 7,
  sun: { dir: [-24, 65, 30], size: 2.6, color: '#FFF5D0', glow: 1.35 },
});
const { mat, box, panel } = createKit(E);
const AV = createAvatarKit(E);
const B = createBuildings(E);
const T = createTown(E, { mat, box, panel }, B);
const ripples = createRipples(E);

// ---------------------------------------------------------------- Materials (AI textures + clean reusable town textures)
const mAsphalt = mat('asphalt', { map: 'textures/road_asphalt.png', tile: 0.45, rough: 0.92 });
const mCobble = mat('cobble', { map: 'textures/sidewalk_cobble.png', tile: 0.55, rough: 0.85 });
const mGrass = mat('grass', { map: 'textures/park_grass.png', tile: 0.35, rough: 0.95 });
const mWallRumah = mat('wallRumah', { map: 'textures/sh_wall_rumah.png', tile: 0.5, rough: 0.88 });
const mWallKelas = mat('wallKelas', { map: 'textures/sh_wall_kelas.png', tile: 0.42, rough: 0.86 });
const mFloorKelas = mat('floorKelas', { map: 'textures/sh_floor_kelas.png', tile: 0.6, rough: 0.48 });
const mWoodOak = mat('woodOak', { map: 'textures/wood_warm_oak.png', tile: 0.65, rough: 0.68 });
const mCurb = mat('curb', { color: '#CEC7B8', rough: 0.85 });
const mDash = mat('dash', { color: '#F8F4EA', rough: 0.9 });
const mRed = mat('red', { color: '#D93B32', rough: 0.5 });
const mCream = mat('cream', { color: '#FFF6E2', rough: 0.65 });
const mMetal = mat('metal', { color: '#BFC6CE', rough: 0.35 });
const mDark = mat('dark', { color: '#28262B', rough: 0.78 });
const mGlow = mat('glow', { color: '#FF7B2E', rough: 0.4, emit: 2.2 });
const mChalk = mat('chalk', { color: '#1F4B3B', rough: 0.88 });

// ---------------------------------------------------------------- Non-Overlapping Z-up Ground Layers
// North town square plaza (top z = 0.00, herringbone paving, x in [-24, 18.5])
box('plaza_main', [42.5, 26.0, 0.2], [-2.75, 12.8, -0.10], T.mats.pavingPlaza, 0, false);
// South sidewalk (top z = 0.00)
box('sidewalk_south', [50.0, 10.5, 0.2], [0.0, -11.05, -0.10], mCobble, 0, false);
// Asphalt main road (top z = -0.04, y in [-5.8, -0.2])
box('main_road', [56.0, 5.6, 0.2], [0.0, -3.0, -0.14], mAsphalt, 0, false);
// Curbs along road edges (top z = +0.02)
box('curb_north', [44.0, 0.28, 0.08], [0.0, -0.14, -0.02], mCurb, 0.01, false);
box('curb_south', [50.0, 0.28, 0.08], [0.0, -5.86, -0.02], mCurb, 0.01, false);
// Road dashed lane line (z = -0.026)
for (let x = -24; x <= 24; x += 2.6) {
  box('dash_' + x, [1.3, 0.16, 0.014], [x, -3.0, -0.033], mDash, 0, false);
}
// Park grass lawn east of plaza (top z = -0.06, x in [18.5, 32.5]) + stone garden pathway (top z = -0.045)
box('park_lawn', [14.0, 22.0, 0.2], [25.5, 10.8, -0.16], mGrass, 0, false);
box('park_walk', [3.2, 16.0, 0.03], [21.2, 8.8, -0.06], T.mats.parkPath, 0, false);

// ---------------------------------------------------------------- Alun-Alun & Distrik Ruko Ramai (Pure Three.js + AI 2D Textures)
// North shopfront boulevard (y = 11.8)
T.shopBuilding({
  at: [-13.8, 11.8, 0], w: 5.4, d: 3.8, h: 5.4,
  frontMap: 'textures/town_brick_red.png', sideMap: 'textures/town_brick_red.png',
  roofStyle: 'gable', roofMap: 'textures/town_roof_shingle_blue.png',
});
T.shopBuilding({
  at: [-6.8, 11.8, 0], w: 5.8, d: 4.0, h: 5.2,
  frontMap: 'textures/town_shop_bakery.png', sideMap: 'textures/town_brick_red.png',
  roofStyle: 'flat',
});
T.cafeSet({ at: [-6.6, 8.1, 0], umbrellaColor: '#E8533F' });
T.cafeSet({ at: [-4.2, 8.1, 0], umbrellaColor: '#2B7A78' });
T.shopBuilding({
  at: [1.0, 11.8, 0], w: 5.8, d: 4.0, h: 4.9,
  frontMap: 'textures/town_shop_warung.png', sideMap: 'textures/town_clocktower_stone.png',
  roofStyle: 'gable', roofMap: 'textures/town_roof_shingle_blue.png',
});
T.shopBuilding({
  at: [8.5, 11.8, 0], w: 7.2, d: 4.0, h: 4.6,
  frontMap: 'textures/town_shop_minimarket.png', sideMap: 'textures/town_brick_red.png',
  roofStyle: 'flat',
});
T.vendingMachine({ at: [12.8, 10.2, 0], rot: 0 });
T.shopBuilding({
  at: [15.8, 11.8, 0], w: 5.2, d: 3.8, h: 4.8,
  frontMap: 'textures/town_wood_siding.png', sideMap: 'textures/town_wood_siding.png',
  roofStyle: 'gable', roofMap: 'textures/town_roof_shingle_blue.png',
});
// Landmark clock tower behind plaza flanked by modern apartments + billboards
T.clockTower({ at: [0.5, 19.2, 0], w: 3.4, h: 12.2 });
T.apartmentBlock({ at: [-11.5, 20.5, 0], w: 6.2, d: 4.4, h: 8.8, billboardMap: 'textures/town_billboard_1.png' });
T.apartmentBlock({ at: [12.5, 20.5, 0], w: 6.2, d: 4.4, h: 9.2, billboardMap: 'textures/town_billboard_2.png' });

// Textured butter-yellow accent wall behind town plaza rule sign
box('plaza_yellow_wall', [5.6, 0.25, 2.8], [-1.5, 8.7, 1.4], mWallRumah, 0.02, true);

// South houses & shops across road (y = -9.4, facing +Y)
T.shopBuilding({ at: [-9.0, -9.4, 0], rot: PI, w: 5.6, d: 3.8, h: 4.8, frontMap: 'textures/town_shop_warung.png', sideMap: 'textures/town_brick_red.png', roofStyle: 'gable' });
T.shopBuilding({ at: [1.5, -9.4, 0], rot: PI, w: 5.6, d: 3.8, h: 5.2, frontMap: 'textures/town_shop_bakery.png', sideMap: 'textures/town_brick_red.png', roofStyle: 'flat' });
B.house({ at: [11.5, -9.2, 0], rot: PI, w: 5.0, d: 3.4, floors: 2, walls: 'brick', wall: '#EBD3B5', roof: 'gable', roofLook: 'tiles', roofColor: '#C2562E', lit: true });
T.busStop({ at: [-12.5, -6.7, 0], rot: PI });

// Crosswalks, traffic light, festoon lights & skyline backdrop
T.zebraCross({ x: -1.5, y: -3.0, width: 2.5, roadW: 5.2, stripes: 6 });
T.zebraCross({ x: 12.0, y: -3.0, width: 2.5, roadW: 5.2, stripes: 6 });
T.trafficLight({ at: [10.2, 0.25, 0], rot: 0, active: 'green' });
T.festoonLights({ from: [-8.5, 6.2], to: [8.5, 6.2], z: 5.1, sag: 0.65, count: 11 });
T.festoonLights({ from: [-10.5, 1.2], to: [10.5, 1.2], z: 5.4, sag: 0.75, count: 13 });
T.skylineBackdrop({ seed: 11, northY: 22.0, southY: -18.0 });

// Town square sign board (procedural Canvas2D)
function makeRuleSign() {
  const cv = document.createElement('canvas'); cv.width = 768; cv.height = 512;
  const c = cv.getContext('2d');
  c.fillStyle = '#FFF5D8'; c.fillRect(0, 0, 768, 512);
  c.strokeStyle = '#6E472B'; c.lineWidth = 22; c.strokeRect(14, 14, 740, 484);
  c.fillStyle = '#E84A5F'; c.fillRect(44, 42, 680, 96);
  c.fillStyle = '#FFFFFF'; c.font = 'bold 54px sans-serif'; c.textAlign = 'center';
  c.fillText('KOTA SUARA HATI', 384, 108);
  c.fillStyle = '#2B2420'; c.font = 'bold 44px sans-serif';
  c.fillText('HATI SEMUA ORANG', 384, 240);
  c.fillStyle = '#D93B32'; c.font = 'bold 52px sans-serif';
  c.fillText('KEDENGERAN KERAS!', 384, 322);
  c.fillStyle = '#4A372F'; c.font = 'bold 34px sans-serif';
  c.fillText('Nggak ada yang bisa bohong', 384, 412);
  return cv;
}
box('sign_post_L', [0.14, 0.14, 2.3], [1.4, 5.2, 1.15], mWoodOak, 0.01);
box('sign_post_R', [0.14, 0.14, 2.3], [3.6, 5.2, 1.15], mWoodOak, 0.01);
box('sign_board', [2.6, 0.12, 1.72], [2.5, 5.12, 2.02], mWoodOak, 0.02);
panel('sign_face', makeRuleSign(), [2.42, 1.56], [2.5, 5.04, 2.02], 0, { glow: 0.22 });

// Pure Three.js Gerobak Sate (at [-9.2, 2.5, 0], facing -y)
const gerobak = new THREE.Group();
gerobak.name = 'gerobak_sate';
gerobak.position.set(-9.2, 2.5, 0);
E.SET.add(gerobak);
const gBox = (name, size, loc, m, bevel = 0.015) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), m);
  mesh.position.set(...loc); mesh.castShadow = true; mesh.receiveShadow = true; gerobak.add(mesh); return mesh;
};
gBox('cart_body', [1.85, 0.88, 0.82], [0, 0, 0.72], mWoodOak);
gBox('cart_trim_top', [1.96, 0.96, 0.08], [0, 0, 1.15], mRed);
gBox('cart_front_panel', [1.62, 0.06, 0.62], [0, -0.44, 0.72], mCream);
gBox('grill_box', [0.76, 0.42, 0.16], [0.35, -0.08, 1.24], mDark);
gBox('grill_ember', [0.64, 0.28, 0.04], [0.35, -0.08, 1.32], mGlow);
for (let i = 0; i < 6; i++) {
  gBox('skewer_' + i, [0.05, 0.34, 0.05], [0.12 + i * 0.095, -0.08, 1.39], mWoodOak);
  gBox('meat_' + i, [0.08, 0.18, 0.07], [0.12 + i * 0.095, -0.1, 1.40], mat('meat', { color: '#7D3B1D', rough: 0.7 }));
}
// Awning poles + striped roof
for (const sx of [-0.88, 0.88]) for (const sy of [-0.38, 0.38]) {
  gBox('pole', [0.07, 0.07, 1.18], [sx, sy, 1.72], mMetal);
}
for (let i = 0; i < 5; i++) {
  const aw = gBox('awning_' + i, [0.42, 1.22, 0.09], [-0.84 + i * 0.42, -0.05, 2.34], i % 2 === 0 ? mRed : mCream);
  aw.rotation.x = -0.18;
}
// Upright wheels in Z-up space (rotation.x = PI/2)
const wGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.12, 20);
for (const sx of [-0.72, 0.72]) {
  const wh = new THREE.Mesh(wGeo, mDark);
  wh.rotation.x = 0; // wait: Cylinder axis is Y in Three.js -> rotateZ(PI/2) rolls along X!
  wh.rotation.z = PI / 2;
  wh.position.set(sx, 0, 0.32);
  wh.castShadow = true; gerobak.add(wh);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.14, 12), mMetal);
  hub.rotation.z = PI / 2;
  hub.position.set(sx, 0, 0.32);
  gerobak.add(hub);
}
// Wait: we want the wheel disc facing outward along +-Y? No, cart travels along X -> axle along Y!
// So default CylinderGeometry (axis along Y!) is ALREADY upright facing X! Wait let's double check inside E.SET:
// E.SET has rotation.x = -PI/2, local axes: x right, y depth, z up.
// Three CylinderGeometry axis is local Y -> upright wheel rolling along X!
// Rotating by PI/2 on Z made its axle along X (rolling along Y). Let's fix both wheels right now!
gerobak.children.forEach((ch) => {
  if (ch.geometry && ch.geometry.type === 'CylinderGeometry') {
    ch.rotation.set(0, 0, 0);
  }
});

// Cart sign
function makeSateSign() {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 192;
  const c = cv.getContext('2d');
  c.fillStyle = '#D93B32'; c.fillRect(0, 0, 512, 192);
  c.strokeStyle = '#FFE26A'; c.lineWidth = 10; c.strokeRect(10, 10, 492, 172);
  c.fillStyle = '#FFF9E6'; c.font = 'bold 58px sans-serif'; c.textAlign = 'center';
  c.fillText('SATE MADURA', 256, 98);
  c.fillStyle = '#FFE26A'; c.font = 'bold 34px sans-serif';
  c.fillText('Utang Dilarang!', 256, 150);
  return cv;
}
panel('sate_banner', makeSateSign(), [1.62, 0.56], [-9.2, 2.02, 0.72], 0, { glow: 0.25 });
const updateSataySmoke = B.smoke([-8.85, 2.42, 1.48], { n: 8, color: '#EAEFF5', rise: 2.0, drift: [0.42, 0.14], period: 70, size: 0.17 });

// Fish bowl & cat spot near Narator's porch (x=-5.8, y=2.6, z=0)
const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.13, 20), mat('bowl', { color: '#45A9E6', rough: 0.3 }));
bowl.rotation.x = PI / 2; // cylinder Y -> upright cup along Z!
bowl.position.set(-5.7, 2.5, 0.065);
bowl.castShadow = true; bowl.receiveShadow = true; E.SET.add(bowl);
const bowlInner = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.15, 0.05, 18), mDark);
bowlInner.rotation.x = PI / 2; bowlInner.position.set(-5.7, 2.5, 0.12); E.SET.add(bowlInner);

// Trees, lamps, benches, parked cars
B.lamp({ at: [-3.8, 0.25, 0], h: 3.3 });
B.lamp({ at: [3.6, 0.25, 0], h: 3.3 });
B.lamp({ at: [-13.5, 0.25, 0], h: 3.3 });
B.bench({ at: [-3.2, 5.4, 0], rot: 0, color: '#8C5A33' });
B.bench({ at: [3.2, 4.2, 0], rot: 0, color: '#8C5A33' });
B.tree({ at: [-16.0, 9.2, 0], kind: 'round', h: 3.9, color: '#4E9440', seed: 11 });
B.tree({ at: [13.0, 8.8, 0], kind: 'round', h: 4.1, color: '#3F863B', seed: 19 });
B.tree({ at: [18.5, 4.8, -0.06], kind: 'pine', h: 4.0, color: '#2F6644', seed: 25 });
B.tree({ at: [19.8, 9.8, -0.06], kind: 'round', h: 4.2, color: '#539A46', seed: 31 });
B.pot({ at: [-10.0, 9.2, 0], color: '#B5654A', flower: '#E8533F' });
B.pot({ at: [4.5, 9.2, 0], color: '#B5654A', flower: '#F6C744' });
B.hydrant({ at: [-2.8, 0.4, 0], color: '#D7263D' });
B.bin({ at: [5.0, 0.5, 0], color: '#2F7A52' });
B.car({ at: [5.5, -1.65, -0.04], rot: PI, color: '#3F7FD8' });
B.car({ at: [-14.8, -4.3, -0.04], rot: 0, color: '#E8533F' });
B.car({ at: [16.5, -4.3, -0.04], rot: 0, color: '#F2B134' });

// ---------------------------------------------------------------- Pure Three.js Classroom (centered at x=40, y=6, z=0.02)
const CX = 40.0, CY = 6.0;
box('class_floor', [10.4, 8.6, 0.08], [CX, CY - 0.3, -0.02], mFloorKelas, 0, false); // top z = +0.02
box('class_wall_back', [10.4, 0.24, 3.8], [CX, CY + 3.9, 1.92], mWallKelas, 0, false);
box('class_wall_L', [0.24, 8.6, 3.8], [CX - 5.1, CY - 0.3, 1.92], mWallKelas, 0, false);
box('class_wall_R', [0.24, 8.6, 3.8], [CX + 5.1, CY - 0.3, 1.92], mWallKelas, 0, false);
// Chalkboard with AI math doodles texture
box('chalk_frame', [4.6, 0.10, 1.96], [CX, CY + 3.74, 2.02], mWoodOak, 0.02, false);
const chalkMat = new THREE.MeshStandardMaterial({ map: E.texture('textures/sh_papan_tulis.png'), roughness: 0.9 });
const chalkPlane = new THREE.Mesh(new THREE.PlaneGeometry(4.32, 1.72).rotateX(PI / 2), chalkMat);
chalkPlane.position.set(CX, CY + 3.68, 2.02); E.SET.add(chalkPlane);
box('chalk_tray', [4.4, 0.18, 0.08], [CX, CY + 3.62, 1.06], mWoodOak, 0.01, false);
// Classroom window on left wall (bright sky glow)
box('win_sky', [0.06, 2.4, 1.4], [CX - 4.94, CY + 1.0, 1.95], mat('winSky', { color: '#C8ECFF', rough: 1.0, emit: 1.8 }), 0, false);
box('win_frame_b', [0.12, 2.55, 0.10], [CX - 4.92, CY + 1.0, 1.24], mCream, 0.01, false);
box('win_frame_t', [0.12, 2.55, 0.10], [CX - 4.92, CY + 1.0, 2.66], mCream, 0.01, false);
// Teacher desk
box('teacher_desk', [1.9, 0.72, 0.78], [CX - 0.2, CY + 2.45, 0.41], mWoodOak, 0.02, true);
// Student desks (2 rows x 3 columns; Narator sits front-left/center, Gebetan beside him!)
const deskPos = [
  [CX - 1.15, CY + 0.15], [CX + 0.35, CY + 0.15], [CX + 2.05, CY + 0.15],
  [CX - 1.15, CY - 1.55], [CX + 0.35, CY - 1.55], [CX + 2.05, CY - 1.55],
];
deskPos.forEach(([dx, dy], idx) => {
  box('desk_top_' + idx, [1.18, 0.62, 0.06], [dx, dy, 0.74], mWoodOak, 0.015);
  for (const sx of [-0.52, 0.52]) for (const sy of [-0.25, 0.25]) {
    box('desk_leg_' + idx + sx + sy, [0.05, 0.05, 0.72], [dx + sx, dy + sy, 0.38], mMetal, 0);
  }
  box('chair_' + idx, [0.56, 0.48, 0.06], [dx, dy - 0.46, 0.44], mat('ch' + idx, { color: '#4A89B8', rough: 0.55 }), 0.012);
  box('chair_b_' + idx, [0.56, 0.06, 0.42], [dx, dy - 0.68, 0.64], mat('ch' + idx, { color: '#4A89B8', rough: 0.55 }), 0.012);
});

// ---------------------------------------------------------------- Cast (Using All 11 AI Character Textures!)
const pNarator = AV.buildAvatar('Narator', {
  skin: '#E6B28B', scale: 0.92,
  faces: CT.faceSheet({ eyes: 'wide', eyeSize: 1.05, brows: 'normal', blush: true }),
  hair: { color: '#2F1D14', back: 'short', sides: 'short', fringe: 'spiky', top: 'messy', seed: 12 },
  outfit: {
    front: 'textures/sh_narator_front.png',
    back: CT.tshirt({ color: '#6FB7E3', graphic: 'none' }),
    sleeve: CT.sleeve({ color: '#FFFFFF' }),
    leg: 'textures/sh_narator_leg.png',
  },
});

const pGebetan = AV.buildAvatar('Gebetan', {
  skin: '#F2CBB0', scale: 0.90,
  faces: CT.faceSheet({ eyes: 'wide', eyeSize: 1.08, brows: 'normal', blush: true }),
  hair: { color: '#422519', back: 'shoulder', sides: 'long', fringe: 'curtain', top: 'flat', seed: 28 },
  outfit: {
    front: 'textures/sh_gebetan_front.png',
    back: CT.tshirt({ color: '#F5BAC7', graphic: 'none' }),
    sleeve: CT.sleeve({ color: '#F5BAC7' }),
    leg: 'textures/sh_gebetan_leg.png',
  },
});

const pSate = AV.buildAvatar('TukangSate', {
  skin: '#C98E64', scale: 1.15,
  faces: CT.faceSheet({ eyes: 'oval', brows: 'thick', mustache: 'handlebar' }),
  hair: { color: '#1E1612', back: 'short', sides: 'short', fringe: 'side', part: 1, top: 'flat', seed: 33 },
  outfit: {
    front: 'textures/sh_tukangsate_front.png',
    back: CT.tshirt({ color: '#C83B32', graphic: 'none' }),
    sleeve: CT.sleeve({ color: '#C83B32' }),
    leg: 'textures/sh_tukangsate_leg.png',
  },
});

const pGuru = AV.buildAvatar('PakGuru', {
  skin: '#D49A6A', scale: 1.14,
  faces: CT.faceSheet({ eyes: 'oval', brows: 'normal', glasses: 'square', mustache: 'thin' }),
  hair: { color: '#261C16', back: 'short', sides: 'short', fringe: 'side', part: -1, top: 'flat', seed: 41 },
  outfit: {
    front: 'textures/sh_guru_front.png',
    back: CT.tshirt({ color: '#294894', graphic: 'none' }),
    sleeve: CT.sleeve({ color: '#294894' }),
    leg: 'textures/sh_guru_leg.png',
  },
});

// Classroom extras (using AI sh_murid1_front & sh_murid2_front!)
const pMurid1 = AV.buildAvatar('Murid1', {
  skin: '#E0AC84', scale: 0.90,
  faces: CT.faceSheet({ eyes: 'round', brows: 'normal' }),
  hair: { color: '#1F1815', back: 'short', sides: 'short', fringe: 'straight', top: 'flat', seed: 51 },
  outfit: { front: 'textures/sh_murid1_front.png', back: CT.tshirt({ color: '#F6F7F9', graphic: 'none' }), sleeve: CT.sleeve({ color: '#FFFFFF' }), leg: 'textures/sh_narator_leg.png' },
});
const pMurid2 = AV.buildAvatar('Murid2', {
  skin: '#D99E76', scale: 0.91,
  faces: CT.faceSheet({ eyes: 'wide', brows: 'normal', blush: true }),
  hair: { color: '#4B2E1E', back: 'short', sides: 'short', fringe: 'side', top: 'curly', seed: 52 },
  outfit: { front: 'textures/sh_murid2_front.png', back: CT.tshirt({ color: '#78CFB8', graphic: 'none' }), sleeve: CT.sleeve({ color: '#78CFB8' }), leg: 'textures/sh_narator_leg.png' },
});
const pMurid3 = AV.buildAvatar('Murid3', {
  skin: '#E2B08C', scale: 0.89,
  faces: CT.faceSheet({ eyes: 'oval', brows: 'normal' }),
  hair: { color: '#332219', back: 'neck', sides: 'short', fringe: 'straight', top: 'flat', seed: 53 },
  outfit: { front: 'textures/sh_murid1_front.png', back: CT.tshirt({ color: '#F6F7F9', graphic: 'none' }), sleeve: CT.sleeve({ color: '#FFFFFF' }), leg: 'textures/sh_narator_leg.png' },
});
// Town featured extra using sh_warga_front
const pWarga = AV.buildAvatar('WargaYellow', {
  skin: '#DC9F74', scale: 1.04,
  faces: CT.faceSheet({ eyes: 'wide', brows: 'normal', blush: true }),
  hair: { color: '#2B1B12', back: 'short', sides: 'short', fringe: 'side', top: 'quiff', seed: 61 },
  outfit: { front: 'textures/sh_warga_front.png', back: CT.tshirt({ color: '#E8B23A', graphic: 'none' }), sleeve: CT.sleeve({ color: '#E8B23A' }), leg: 'textures/sh_guru_leg.png' },
});

// Sculpted orange cat
const cat = createCreature(E, {
  at: [-5.0, 2.5, 0], scale: 0.36, color: '#F28E36', muzzle: '#FCE5C8', belly: '#FCE5C8',
  fur: { length: 0.04, density: 58, layers: 10 },
  body: { w: 0.56, d: 0.62, h: 0.68 }, head: { r: 0.46, wide: 1.12, z: 0.24 }, snout: 0.85,
  eyes: { count: 2, size: 1.05, gap: 0.19, iris: '#4EC259', pupil: 'slit', glow: 0.05 },
  mouth: { teeth: 'small' }, horns: false, ears: 'pointy', tail: { length: 1.3 },
  arms: { length: 0.72, thick: 0.85 }, shadows: true,
});

// Town crowd (14 extras)
const crowd = createCrowd(E, AV, {
  count: 14,
  area: [-6.5, 0.9, 7.2, 6.8],
  seed: 23,
  minGap: 0.95,
  avoid: [
    [2.5, 5.1, 2.3],
    [-9.2, 2.5, 2.6],
    [-5.0, 2.5, 1.8],
    [-1.2, 3.2, 2.0],
    ...clearPath([[-6, 2.4], [4, 2.4]], 1.4),
  ],
});

// ---------------------------------------------------------------- Actor Choreography (with strict holdPose)
const nar = actor(pNarator);
const geb = actor(pGebetan);
const sate = actor(pSate);
const guru = actor(pGuru);
const m1 = actor(pMurid1);
const m2 = actor(pMurid2);
const m3 = actor(pMurid3);
const warga = actor(pWarga);

function holdPose(A, f0, f1, loc, rot = [0, 0, 0]) {
  A.loc(f0, loc).loc(f1, loc).rot(f0, rot).rot(f1, rot);
}

// Supporting stations
holdPose(sate, 1, 1442, [-9.2, 3.28, 0], [0, 0, 0]);
sate.expr(1, EXPR.smile)
  .pose(1, { armR: [-1.0, 0, 0.1], armL: [-0.4, 0, -0.1] })
  .pose(165, { armR: [-1.5, 0.25, 0.15], armL: [-0.5, 0, -0.1] }).expr(165, EXPR.laugh)
  .pose(237, { armR: [-2.2, 0.1, 0.3], armL: [-1.9, 0, -0.25] }).expr(237, EXPR.mischief)
  .pose(330, { armR: [-1.0, 0, 0.1], armL: [-0.4, 0, -0.1] }).expr(330, EXPR.smile);

holdPose(guru, 1, 1442, [CX - 0.1, CY + 2.95, 0.02], [0, 0, 0]);
guru.expr(1, EXPR.smile)
  .pose(338, { armR: [-0.8, 0, 0.1], armL: [-0.4, 0, -0.1] })
  .pose(415, { armR: [-2.0, 0, 0.25], armL: [-0.5, 0, -0.1] })
  .pose(469, { armR: [-1.4, 0.2, 0.2], armL: [-1.4, -0.2, -0.2], neck: [0.18, 0, -0.2] }).expr(469, EXPR.scared)
  .pose(570, { armR: [-0.6, 0, 0.1], armL: [-0.4, 0, -0.1] }).expr(570, EXPR.smile);

holdPose(warga, 1, 1442, [1.2, 2.5, 0], [0, 0, -0.35]);
warga.expr(1, EXPR.smile).pose(55, { armR: [-2.3, 0, 0.25] }).expr(55, EXPR.laugh);

// Classroom extras sit at desks (feet flush at z=0.02, face teacher +y -> rot PI, turn toward Narator at S12!)
const sitPose = { legL: [-PI / 2, 0, 0], legR: [-PI / 2, 0, 0] };
holdPose(m1, 1, 959, [CX + 2.05, CY - 0.30, 0.02], [0, 0, PI]);
holdPose(m1, 960, 1058, [CX + 2.05, CY - 0.30, 0.02], [0, 0, PI * 0.55]);
holdPose(m1, 1059, 1442, [CX + 2.05, CY - 0.30, 0.02], [0, 0, PI]);
m1.pose(1, sitPose).expr(1, EXPR.smile).expr(960, EXPR.surprised);

holdPose(m2, 1, 959, [CX - 1.15, CY - 2.00, 0.02], [0, 0, PI]);
holdPose(m2, 960, 1058, [CX - 1.15, CY - 2.00, 0.02], [0, 0, PI * 0.98]);
holdPose(m2, 1059, 1442, [CX - 1.15, CY - 2.00, 0.02], [0, 0, PI]);
m2.pose(1, sitPose).expr(1, EXPR.smile).expr(960, EXPR.surprised);

holdPose(m3, 1, 959, [CX + 0.35, CY - 2.00, 0.02], [0, 0, PI]);
holdPose(m3, 960, 1058, [CX + 0.35, CY - 2.00, 0.02], [0, 0, PI * 0.72]);
holdPose(m3, 1059, 1442, [CX + 0.35, CY - 2.00, 0.02], [0, 0, PI]);
m3.pose(1, sitPose).expr(1, EXPR.smile).expr(960, EXPR.surprised);

// S01 (1..99) & S02 (100..140): Narator introduces town square
holdPose(nar, 1, 140, [-1.1, 2.2, 0], [0, 0, 0]);
nar.expr(1, EXPR.smile)
  .pose(1, { armR: [-2.2, 0, 0.25], armL: [-0.3, 0, -0.1] })
  .pose(100, { armR: [-1.1, 0, 0.55], armL: [-1.1, 0, -0.55], neck: [0.05, 0, -0.12] }).expr(100, EXPR.smirk);

  // S03 (141..236) & S04 (237..337): At gerobak sate!
holdPose(nar, 141, 337, [-7.95, 1.45, 0], [0, 0, 2.45]);
nar.expr(141, EXPR.smile)
  .pose(141, { armR: [-1.2, 0, 0.15] })
  .expr(237, EXPR.scared).pose(237, { armL: [-1.8, 0.2, -0.3], armR: [-1.8, -0.2, 0.3], neck: [-0.15, 0, 0] });

// S05 (338..468) & S06 (469..574): Classroom teacher shots (Narator sits back-left out of teacher's sightline)
holdPose(nar, 338, 574, [CX - 1.15, CY - 0.30, 0.02], [0, 0, PI]);
nar.pose(338, sitPose).expr(338, EXPR.smile).expr(469, EXPR.surprised);

// S07 (575..667) & S08 (668..722): Cat begging "lapar, lapar, lapar!"
holdPose(nar, 575, 722, [-4.0, 1.85, 0], [0, 0, -1.0]);
nar.expr(575, EXPR.surprised).pose(575, { neck: [0.28, 0, 0], armL: [-0.5, 0, -0.2] });

// S09 (723..815): Narator secretly crushing on Gebetan in classroom
holdPose(nar, 723, 959, [CX - 1.15, CY - 0.30, 0.02], [0, 0, -0.2]);
nar.expr(723, EXPR.smile).pose(723, { ...sitPose, armR: [-1.2, 0, 0.12] });
holdPose(geb, 723, 815, [CX + 0.65, CY + 1.1, 0.02], [0, 0, -0.3]);
geb.expr(723, EXPR.smile).pose(723, { armL: [-0.4, 0, -0.1], armR: [-0.5, 0, 0.1] });

// S10 (816..914): Gebetan walks across classroom front window!
geb.walk(816, 914, [CX - 3.6, CY + 1.4], [CX + 1.8, CY + 1.4], { step: 7, amp: 0.42, z: 0.02 });
geb.expr(816, EXPR.smile);

// S11 (915..959): "cantik banget hari ini!" Narator explodes with heart joy
nar.expr(915, EXPR.laugh).pose(915, { ...sitPose, armL: [-2.4, 0, -0.3], armR: [-2.4, 0, 0.3], neck: [-0.1, 0, 0] });
holdPose(geb, 915, 959, [CX + 1.8, CY + 1.4, 0.02], [0, 0, -0.5]);

// S12 (960..1058): Whole class turns to stare; Narator shrinks sweating!
holdPose(nar, 960, 1058, [CX - 1.15, CY - 0.30, 0.02], [0, 0, 0]);
nar.expr(960, EXPR.scared).pose(960, { ...sitPose, armL: [-1.8, 0.3, -0.2], armR: [-1.8, -0.3, 0.2], neck: [0.35, 0, 0] });
holdPose(geb, 960, 1058, [CX + 0.35, CY - 0.30, 0.02], [0, 0, -1.2]);
geb.expr(960, EXPR.surprised).pose(960, sitPose);

// S13..S17 (1059..1377): Sitting right next to each other!
holdPose(nar, 1059, 1377, [CX - 1.15, CY - 0.30, 0.02], [0, 0, 0]);
holdPose(geb, 1059, 1377, [CX + 0.35, CY - 0.30, 0.02], [0, 0, -0.28]);
geb.pose(1059, sitPose).expr(1059, EXPR.smile)
  .expr(1134, EXPR.surprised).pose(1134, { ...sitPose, armR: [-1.2, 0, 0.2] })
  .expr(1244, EXPR.smile).pose(1244, { ...sitPose, armL: [-1.6, 0.2, -0.2], armR: [-1.6, -0.2, 0.2] })
  .expr(1322, EXPR.laugh).pose(1322, { ...sitPose, armL: [-2.2, 0, -0.25], armR: [-2.2, 0, 0.25] });
nar.pose(1059, { ...sitPose, armL: [-0.3, 0, -0.1], armR: [-0.3, 0, 0.1] }).expr(1059, EXPR.scared)
  .expr(1170, EXPR.surprised).pose(1170, { ...sitPose, armL: [-2.5, 0, -0.35], armR: [-2.5, 0, 0.35] })
  .expr(1206, EXPR.scared).pose(1206, { ...sitPose, armL: [-1.8, 0.3, -0.15], armR: [-1.8, -0.3, 0.15] })
  .expr(1322, EXPR.laugh).pose(1322, { ...sitPose, armL: [-2.3, 0, -0.25], armR: [-2.3, 0, 0.25] });

// S18 (1378..1442): Both walk out happily side by side in sunny town square
nar.walk(1378, 1442, [-1.0, 5.2], [-0.85, 2.8], { step: 7, amp: 0.48, z: 0 });
geb.walk(1378, 1442, [0.35, 5.2], [0.45, 2.8], { step: 7, amp: 0.45, z: 0 });
nar.expr(1378, EXPR.laugh); geb.expr(1378, EXPR.laugh);

// S19 (1443..1604): Full cast cheerful finale
holdPose(nar, 1443, 1604, [-0.55, 3.0, 0], [0, 0, 0]);
holdPose(geb, 1443, 1604, [0.55, 3.0, 0], [0, 0, 0]);
holdPose(sate, 1443, 1604, [-1.55, 3.55, 0], [0, 0, 0.2]);
holdPose(guru, 1443, 1604, [1.55, 3.55, 0], [0, 0, -0.2]);
holdPose(warga, 1443, 1604, [2.35, 4.15, 0], [0, 0, -0.3]);
nar.expr(1443, EXPR.laugh).pose(1443, { armL: [-2.5, 0, -0.3], armR: [-2.5, 0, 0.3] });
geb.expr(1443, EXPR.laugh).pose(1443, { armL: [-2.5, 0, -0.3], armR: [-2.5, 0, 0.3] });
sate.expr(1443, EXPR.laugh).pose(1443, { armL: [-2.2, 0, -0.25], armR: [-2.2, 0, 0.25] });
guru.expr(1443, EXPR.laugh).pose(1443, { armL: [-2.2, 0, -0.25], armR: [-2.2, 0, 0.25] });
warga.expr(1443, EXPR.laugh).pose(1443, { armL: [-2.2, 0, -0.25], armR: [-2.2, 0, 0.25] });

for (const A of [nar, geb, sate, guru, m1, m2, m3, warga]) {
  A.build();
  if (A.build().loc) A.build().loc.mode = 'linear';
}

// ---------------------------------------------------------------- Ripples (Sound Wave Pulses)
ripples.add(237, [-9.2, 3.1, 1.4], [PI / 2, 0, 0], 2.2, 24);
ripples.add(915, [CX - 1.15, CY - 0.3, 1.3], [PI / 2, 0, 0], 3.8, 22);
ripples.add(1170, [CX - 0.4, CY - 0.3, 1.3], [PI / 2, 0, 0], 4.6, 26);
ripples.add(1244, [CX + 0.35, CY - 0.3, 1.3], [PI / 2, 0, 0], 3.6, 26);

// ---------------------------------------------------------------- Lights
E.lights.hemi('#B8DEFF', '#D9CBB5', 0.88);
E.lights.sun({ target: [0, 4, 1.2], euler: [52, 16, -26], intensity: 2.5, color: [1.0, 0.96, 0.88], size: 22, mapSize: 2048 });
E.lights.area([0, 2, 4], [0, 7, 1.2], 0.9, 10, 6, [1.0, 0.97, 0.92]);
E.lights.area([CX, CY - 1.0, 3.4], [CX, CY + 0.8, 1.1], 2.3, 9, 6, [1.0, 0.98, 0.95]);

// ---------------------------------------------------------------- Energetic ("Heboh") Camera Choreography
const cam = cameraCuts(E, [
  { from: 1, keys: [[1, [-6.8, -9.8, 9.2, 0.4, 3.8, 1.6]], [99, [-2.2, -3.2, 2.2, 0.0, 2.8, 1.2]]], roll: [[1, -0.04], [99, 0.03]] },
  { from: 100, keys: [[100, [-1.4, -0.8, 1.5, -1.1, 2.2, 1.22]], [140, [-1.1, -0.1, 1.35, -1.1, 2.2, 1.25]]], roll: [[100, 0.06], [140, -0.04]] },
  { from: 141, whipIn: 4, keys: [[141, [-6.4, -1.6, 2.05, -9.1, 2.85, 1.42]], [236, [-6.6, -1.0, 1.9, -9.1, 2.95, 1.45]]], roll: [[141, -0.05], [236, 0.03]] },
  { from: 237, keys: [[237, [-6.5, -1.2, 1.9, -8.85, 2.6, 1.38]], [280, [-6.2, -0.5, 1.78, -8.85, 2.6, 1.38]], [337, [-6.4, -1.0, 1.85, -8.75, 2.5, 1.35]]], roll: [[237, 0.09], [285, -0.06], [337, 0.04]] },
  { from: 338, whipIn: 4, keys: [[338, [CX - 1.2, CY - 1.8, 1.85, CX, CY + 2.9, 1.6]], [468, [CX + 0.5, CY - 1.1, 1.72, CX - 0.1, CY + 2.95, 1.55]]], roll: [[338, -0.04], [468, 0.04]] },
  { from: 469, keys: [[469, [CX + 0.2, CY - 0.4, 1.78, CX - 0.1, CY + 2.95, 1.65]], [574, [CX - 0.2, CY + 0.35, 1.62, CX - 0.1, CY + 2.95, 1.68]]], roll: [[469, -0.09], [520, 0.09], [574, -0.05]] },
  { from: 575, whipIn: 4, keys: [[575, [-4.3, 0.0, 0.85, -5.1, 2.5, 0.55]], [667, [-4.7, 0.65, 0.72, -5.0, 2.5, 0.52]]], roll: [[575, 0.05], [667, -0.04]] },
  { from: 668, keys: [[668, [-4.8, 0.8, 0.68, -5.0, 2.5, 0.55]], [722, [-4.6, 0.4, 0.75, -5.0, 2.5, 0.62]]], roll: [[668, -0.08], [685, 0.08], [700, -0.10], [722, 0.04]] },
  { from: 723, whipIn: 4, keys: [[723, [CX - 2.3, CY - 2.6, 1.7, CX + 0.1, CY + 0.6, 1.15]], [815, [CX - 1.6, CY - 1.9, 1.55, CX + 0.4, CY + 0.9, 1.18]]], roll: [[723, 0.03], [815, -0.03]] },
  { from: 816, keys: [[816, [CX - 3.6, CY - 2.2, 1.65, CX - 2.5, CY + 1.4, 1.2]], [914, [CX + 1.8, CY - 2.0, 1.6, CX + 1.6, CY + 1.4, 1.2]]], roll: [[816, -0.04], [914, 0.04]] },
  { from: 915, keys: [[915, [CX - 1.15, CY - 1.82, 1.65, CX - 1.15, CY - 0.3, 1.22]], [959, [CX - 1.15, CY - 1.55, 1.58, CX - 1.15, CY - 0.3, 1.25]]], roll: [[915, 0.08], [959, -0.06]] },
  { from: 960, whipIn: 4, keys: [[960, [CX - 1.2, CY - 4.2, 2.25, CX - 0.4, CY - 0.6, 1.15]], [1058, [CX + 2.8, CY - 3.2, 2.15, CX - 1.0, CY - 0.3, 1.15]]], roll: [[960, -0.08], [1058, 0.06]] },
  { from: 1059, keys: [[1059, [CX - 0.4, CY - 3.4, 1.45, CX - 0.4, CY - 0.3, 1.15]], [1133, [CX - 0.4, CY - 2.5, 1.32, CX - 0.4, CY - 0.3, 1.18]]], roll: [[1059, 0.04], [1133, -0.05]] },
  { from: 1134, keys: [[1134, [CX - 0.4, CY - 3.65, 1.62, CX - 0.4, CY - 0.3, 1.22]], [1180, [CX - 0.4, CY - 3.35, 1.58, CX - 0.4, CY - 0.3, 1.22]], [1205, [CX - 0.4, CY - 3.85, 1.68, CX - 0.4, CY - 0.3, 1.22]]], roll: [[1134, -0.06], [1175, 0.07], [1205, -0.04]] },
  { from: 1206, keys: [[1206, [CX - 1.1, CY - 2.2, 1.35, CX - 1.15, CY - 0.3, 1.15]], [1243, [CX - 1.1, CY - 1.9, 1.32, CX - 1.15, CY - 0.3, 1.15]]], roll: [[1206, 0.09], [1243, -0.09]] },
  { from: 1244, keys: [[1244, [CX + 0.8, CY - 2.7, 1.48, CX + 0.3, CY - 0.3, 1.18]], [1321, [CX + 0.25, CY - 2.2, 1.38, CX + 0.25, CY - 0.3, 1.18]]], roll: [[1244, -0.05], [1321, 0.04]] },
  { from: 1322, keys: [[1322, [CX - 0.35, CY - 3.1, 1.48, CX - 0.35, CY - 0.3, 1.18]], [1377, [CX - 0.35, CY - 2.6, 1.4, CX - 0.35, CY - 0.3, 1.2]]], roll: [[1322, 0.06], [1377, -0.04]] },
  { from: 1378, whipIn: 4, keys: [[1378, [-0.3, 0.2, 1.65, -0.2, 4.9, 1.1]], [1442, [-0.3, -1.6, 1.55, -0.2, 2.8, 1.1]]], roll: [[1378, -0.04], [1442, 0.04]] },
  { from: 1443, keys: [[1443, [0.3, -4.4, 2.25, 0.3, 3.4, 1.28]], [1604, [0.35, -5.4, 2.65, 0.35, 3.4, 1.35]]], roll: [[1443, 0.03], [1604, -0.02]] },
]);
E.setBlur((f) => (cam.whipping(f) ? 14 : null));

// ---------------------------------------------------------------- setFrame
function setFrame(f) {
  for (const A of [nar, geb, sate, guru, m1, m2, m3, warga]) A.apply(f, AV);
  updateSataySmoke(f);
  // Subtle cat idle + excited hop on "lapar, lapar, lapar"
  const catHop = (f >= 668 && f <= 720) ? Math.abs(Math.sin((f - 668) * 0.42)) * 0.22 : 0;
  cat.root.position.set(-5.0, 2.5, catHop);
  cat.root.rotation.z = f >= 575 && f <= 722 ? -0.45 : -0.15;
  cat.pose({ look: Math.sin(f * 0.08) * 0.2, lean: Math.sin(f * 0.12) * 0.05 });
  cat.setExpr((f >= 668 && f <= 722) ? 'angry' : 'smile');

  // Hide Gebetan during S01..S08 and show crowd cleanly outside finale
  pGebetan.root.visible = f >= 723;
  pMurid1.root.visible = pMurid2.root.visible = pMurid3.root.visible = (f >= 338 && f <= 1377 && !(f >= 915 && f <= 959));
  crowd.apply(f);
  for (const m of crowd.people) {
    if (f >= 1443) m.P.root.visible = false;
    else if (f >= 100 && f <= 140) m.P.root.visible = m.pos[1] > 2.8 || Math.abs(m.pos[0] + 1.1) > 2.4;
    else m.P.root.visible = true;
  }

  ripples.apply(f);
  cam(f);

  // Dynamic FOV punch + deterministic shake
  let mm = 36;
  if (f >= 469 && f < 575) mm = 40;
  else if (f >= 915 && f < 960) mm = 29;
  else if (f >= 1170 && f < 1206) mm = 28;
  else if (f >= 1206 && f < 1244) mm = 42;
  const beats = [55, 237, 469, 669, 681, 695, 915, 1175, 1322, 1557];
  let bp = 0;
  for (const b of beats) {
    if (f >= b && f < b + 10) bp = Math.max(bp, Math.pow(1 - (f - b) / 10, 2));
  }
  mm -= 2.2 * bp;
  if (Math.abs(E.camera.fov - lensFov(mm)) > 0.01) {
    E.camera.fov = lensFov(mm);
    E.camera.updateProjectionMatrix();
  }
  let shake = bp * 0.02;
  if (f >= 237 && f < 258) shake = Math.max(shake, 0.03 * (1 - (f - 237) / 21));
  if (f >= 960 && f < 982) shake = Math.max(shake, 0.035 * (1 - (f - 960) / 22));
  if (f >= 1170 && f < 1196) shake = Math.max(shake, 0.048 * (1 - (f - 1170) / 26));
  if (f >= 1206 && f < 1236) shake = Math.max(shake, 0.028);
  const sx = shake * Math.sin(f * 3.8);
  const sy = shake * Math.cos(f * 5.2);
  const sz = shake * 0.8 * Math.sin(f * 4.1);
  if (sx || sy || sz) {
    E.camera.rotateX(sx); E.camera.rotateY(sy); E.camera.rotateZ(sz);
    E.camera.updateMatrixWorld(true);
  }
}

// ---------------------------------------------------------------- Expressive Comic Vector Overlays
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const _v = new THREE.Vector3();
function projSet(x, y, z, W, H) {
  _v.copy(b2t(x, y, z)).project(E.camera);
  if (_v.z > 1 || _v.z < -1) return null;
  return { x: (_v.x * 0.5 + 0.5) * W, y: (-_v.y * 0.5 + 0.5) * H };
}
function headPos(P, zOff = 1.6) {
  return [P.root.position.x, P.root.position.y, P.root.position.z + zOff];
}
function drawHeart(ctx, x, y, s, color = '#FF4D79', rot = 0, a = 1) {
  if (a <= 0.01) return;
  ctx.save(); ctx.globalAlpha = clamp(a, 0, 1); ctx.translate(x, clamp(y, 70, 1080)); ctx.rotate(rot);
  ctx.beginPath();
  ctx.moveTo(0, s * 0.35);
  ctx.bezierCurveTo(-s * 0.65, -s * 0.2, -s * 0.55, -s * 0.85, 0, -s * 0.32);
  ctx.bezierCurveTo(s * 0.55, -s * 0.85, s * 0.65, -s * 0.2, 0, s * 0.35);
  ctx.fillStyle = color; ctx.fill();
  ctx.lineWidth = Math.max(3, s * 0.09); ctx.strokeStyle = '#2A1019'; ctx.stroke();
  ctx.restore();
}
function drawMegaphone(ctx, x, y, s, color = '#FFE047', pulse = 0) {
  ctx.save(); ctx.translate(clamp(x, 80, 1000), clamp(y, 90, 1060));
  ctx.scale(1 + pulse * 0.14, 1 + pulse * 0.14);
  ctx.fillStyle = color; ctx.strokeStyle = '#1E1A22'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-s * 0.5, -s * 0.16); ctx.lineTo(s * 0.35, -s * 0.5); ctx.lineTo(s * 0.35, s * 0.5); ctx.lineTo(-s * 0.5, s * 0.16); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#E84545'; ctx.fillRect(-s * 0.3, s * 0.18, s * 0.18, s * 0.32);
  ctx.strokeRect(-s * 0.3, s * 0.18, s * 0.18, s * 0.32);
  // Sound arcs
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (let i = 1; i <= 2; i++) {
    ctx.beginPath(); ctx.arc(s * 0.35, 0, s * (0.28 + i * 0.22 + pulse * 0.12), -0.65, 0.65); ctx.stroke();
  }
  ctx.restore();
}
function drawThoughtBubble(ctx, x, y, text, bg = '#FFFFFF', fg = '#D93B32', size = 44) {
  ctx.save();
  ctx.font = `900 ${size}px sans-serif`;
  const w = Math.max(150, ctx.measureText(text).width + 54);
  const h = size + 38;
  const cx = clamp(x, w / 2 + 24, 1080 - w / 2 - 24);
  const cy = clamp(y, h / 2 + 60, 1050);
  ctx.fillStyle = bg; ctx.strokeStyle = '#1E1A22'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 26); ctx.fill(); ctx.stroke();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy + 2);
  ctx.restore();
}
function drawSweat(ctx, x, y, s, a = 1) {
  ctx.save(); ctx.globalAlpha = clamp(a, 0, 1); ctx.translate(clamp(x, 40, 1040), clamp(y, 70, 1070));
  ctx.beginPath(); ctx.moveTo(0, -s * 0.6);
  ctx.quadraticCurveTo(s * 0.45, s * 0.05, 0, s * 0.48);
  ctx.quadraticCurveTo(-s * 0.45, s * 0.05, 0, -s * 0.6);
  ctx.fillStyle = '#7CE2FF'; ctx.fill(); ctx.strokeStyle = '#17374D'; ctx.lineWidth = 5; ctx.stroke();
  ctx.restore();
}
function drawQuestion(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(clamp(x, 70, 1010), clamp(y, 90, 1040)); ctx.rotate(rot);
  ctx.font = `900 ${Math.round(s)}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 10; ctx.strokeStyle = '#1E1A22'; ctx.strokeText('?', 0, 0);
  ctx.fillStyle = '#FFE24A'; ctx.fillText('?', 0, 0);
  ctx.restore();
}
function drawSpeedLines(ctx, W, H, a = 0.65, color = '#FFFFFF') {
  ctx.save(); ctx.globalAlpha = clamp(a, 0, 1); ctx.strokeStyle = color; ctx.lineCap = 'round';
  for (let i = 0; i < 20; i++) {
    const ang = (i / 20) * PI * 2;
    const r0 = 330 + (i % 3) * 45, r1 = 980;
    ctx.lineWidth = 4 + (i % 3) * 3;
    ctx.beginPath();
    ctx.moveTo(W * 0.5 + Math.cos(ang) * r0, H * 0.44 + Math.sin(ang) * r0);
    ctx.lineTo(W * 0.5 + Math.cos(ang) * r1, H * 0.44 + Math.sin(ang) * r1);
    ctx.stroke();
  }
  ctx.restore();
}
function drawStarburst(ctx, x, y, r, color, rot, a = 0.85) {
  if (a <= 0.01) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 20; i++) {
    const rad = i % 2 === 0 ? r : r * 0.56;
    const ang = (i / 20) * PI * 2;
    if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
  }
  ctx.closePath(); ctx.fill(); ctx.restore();
}
function drawConfetti(ctx, W, H, f, f0, f1, count = 48, seed = 1) {
  if (f < f0 || f > f1) return;
  const cols = ['#FF4D79', '#FFE047', '#48CAE4', '#70E000', '#FF9F2E', '#C77DFF'];
  for (let i = 0; i < count; i++) {
    const r1 = ((i * 73 + seed * 31) % 100) / 100;
    const r2 = ((i * 41 + seed * 17) % 100) / 100;
    const x = r1 * W + Math.sin((f - f0) * 0.1 + i) * 35;
    const y = ((f - f0) * (9 + r2 * 9) + i * 28) % 1120;
    ctx.save(); ctx.translate(x, y); ctx.rotate((f * 0.09 + i));
    ctx.fillStyle = cols[i % cols.length];
    ctx.fillRect(-10, -6, 20, 12);
    ctx.restore();
  }
}

E.overlay((ctx, f, W, H) => {
  // S01: Sound wave megaphones popping above town crowd
  if (f >= 20 && f <= 98) {
    const p1 = projSet(-1.1, 2.2, 1.95, W, H);
    const p2 = projSet(1.2, 2.5, 2.05, W, H);
    const pulse = 0.5 + 0.5 * Math.sin(f * 0.35);
    if (p1) drawMegaphone(ctx, p1.x - 105, p1.y - 40, 58, '#FFE047', pulse);
    if (p2) drawMegaphone(ctx, p2.x + 85, p2.y - 60, 52, '#FF758F', 1 - pulse);
  }
  // S04: Tukang Sate inner voice "UTANG!" + flying Rp coin icons
  if (f >= 237 && f <= 337) {
    const sp = projSet(...headPos(pSate, 1.85), W, H);
    if (sp) {
      drawThoughtBubble(ctx, sp.x, sp.y - 120, 'UTANG BELUM BAYAR!!', '#FFF0F0', '#D92626', 40);
      for (let i = 0; i < 4; i++) {
        const t = ((f - 237 + i * 8) % 36) / 36;
        const cx = sp.x + Math.cos(i * 1.6 + t * 2) * (90 + t * 130);
        const cy = clamp(sp.y - 180 - t * 120, 90, 980);
        ctx.save(); ctx.translate(cx, cy); ctx.fillStyle = '#FFD43B'; ctx.strokeStyle = '#6B4800'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0, 0, 26, 0, PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#5C3D00'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('Rp', 0, 1); ctx.restore();
      }
    }
    const np = projSet(...headPos(pNarator, 1.2), W, H);
    if (np) drawSweat(ctx, np.x + 95, np.y - 20 + ((f % 18) * 2), 42);
  }
  // S06: Pak Guru confused "?" + temple sweat drops
  if (f >= 469 && f <= 574) {
    const gp = projSet(...headPos(pGuru, 1.9), W, H);
    if (gp) {
      drawThoughtBubble(ctx, gp.x, gp.y - 110, 'AKU GAK NGERTI...', '#FFF8E1', '#C8522E', 40);
      drawQuestion(ctx, gp.x - 160, gp.y - 10, 96, -0.18 + Math.sin(f * 0.2) * 0.12);
      drawSweat(ctx, gp.x + 125, gp.y + 85 + ((f % 20) * 2.2), 46);
    }
  }
  // S08: Cat triple "LAPAR!" pops
  if (f >= 668 && f <= 722) {
    const cp = projSet(-5.0, 2.5, 1.1, W, H);
    if (cp) {
      const n = f >= 695 ? 3 : f >= 681 ? 2 : 1;
      for (let i = 0; i < n; i++) {
        drawThoughtBubble(ctx, cp.x + (i - 1) * 145, cp.y - 170 - i * 85, 'LAPAR!', '#FFF5D6', '#E8533F', 46);
      }
    }
  }
  // S09-S10: Pastel hearts around Gebetan
  if (f >= 723 && f <= 914) {
    const gp = projSet(...headPos(pGebetan, 1.5), W, H);
    if (gp) {
      for (let i = 0; i < 4; i++) {
        const t = ((f - 723 + i * 15) % 60) / 60;
        drawHeart(ctx, gp.x + Math.sin(t * PI * 2 + i) * 90, gp.y - 80 - t * 180, 44, i % 2 ? '#FF8FAB' : '#FF4D79', Math.sin(t * 4) * 0.2, Math.sin(t * PI));
      }
    }
  }
  // S11: Explosive "CANTIK BANGET!!" hearts + starburst + speed lines
  if (f >= 915 && f <= 959) {
    drawSpeedLines(ctx, W, H, 0.55, '#FFD6E0');
    const np = projSet(...headPos(pNarator, 1.4), W, H) || { x: W * 0.5, y: H * 0.48 };
    drawStarburst(ctx, np.x, clamp(np.y - 180, 210, 740), 195 + Math.sin(f * 0.5) * 18, '#FF8FAB', f * 0.04, 0.8);
    drawThoughtBubble(ctx, np.x, clamp(np.y - 190, 220, 760), 'CANTIK BANGET!!', '#FFF0F5', '#E0245E', 46);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * PI * 2 + (f - 915) * 0.04;
      const r = 135 + ((f - 915) * 4.5) % 240;
      drawHeart(ctx, clamp(np.x + Math.cos(a) * r, 50, W - 50), clamp(np.y - 90 + Math.sin(a) * r * 0.8, 80, 1020), 48, i % 2 ? '#FF4D79' : '#FFB3C6', a * 0.2, 0.95);
    }
  }
  // S12: Everyone stares -> "!" above classmates + sweat on Narator
  if (f >= 960 && f <= 1058) {
    for (const P of [pMurid1, pMurid2, pMurid3, pGebetan]) {
      const p = projSet(...headPos(P, 1.6), W, H);
      if (p) drawThoughtBubble(ctx, p.x, p.y - 75, '!', '#FFE047', '#1E1A22', 52);
    }
    const np = projSet(...headPos(pNarator, 1.2), W, H);
    if (np) drawSweat(ctx, np.x + 88, np.y + ((f % 16) * 2.5), 46);
  }
  // S13: Triple temple sweat drops while sitting beside Gebetan
  if (f >= 1059 && f <= 1133) {
    const np = projSet(...headPos(pNarator, 1.2), W, H);
    if (np) {
      drawSweat(ctx, np.x - 105, np.y - 25 + ((f % 20) * 2), 42);
      drawSweat(ctx, np.x - 135, np.y + 15 + (((f + 10) % 20) * 2), 34);
    }
  }
  // S14: "AKU SUKA KAMU!" giant heart explosion
  if (f >= 1170 && f <= 1205) {
    drawSpeedLines(ctx, W, H, 0.65, '#FFF0F5');
    const mp = projSet(CX - 0.4, CY - 0.3, 1.6, W, H) || { x: W * 0.5, y: H * 0.4 };
    drawStarburst(ctx, mp.x, clamp(mp.y - 165, 220, 740), 215, '#FF4D79', f * 0.05, 0.85);
    drawThoughtBubble(ctx, mp.x, clamp(mp.y - 175, 220, 760), 'AKU SUKA KAMU!', '#FFFFFF', '#E0245E', 50);
  }
  // S15: Panic radial lines
  if (f >= 1206 && f <= 1243) {
    drawSpeedLines(ctx, W, H, 0.5, '#7CE2FF');
  }
  // S16-S17: Gebetan inner voice replies warmly!
  if (f >= 1280 && f <= 1377) {
    const gp = projSet(...headPos(pGebetan, 1.5), W, H);
    if (gp) {
      drawThoughtBubble(ctx, gp.x, gp.y - 135, 'AKHIRNYA BERANI!', '#FFF0F5', '#D92662', 44);
      for (let i = 0; i < 6; i++) {
        const t = ((f - 1280 + i * 7) % 42) / 42;
        drawHeart(ctx, gp.x + Math.cos(i * 1.1) * (90 + t * 140), gp.y - 90 - t * 170, 44, i % 2 ? '#FF4D79' : '#FFD43B', 0, Math.sin(t * PI));
      }
    }
  }
  // S19: Finale confetti + rising hearts
  if (f >= 1443 && f <= 1604) {
    drawConfetti(ctx, W, H, f, 1443, 1604, 52, 9);
    for (let i = 0; i < 6; i++) {
      const t = ((f - 1443 + i * 11) % 66) / 66;
      drawHeart(ctx, 180 + i * 145, 760 - t * 520, 42, i % 2 ? '#FF4D79' : '#FF8FAB', Math.sin(t * 5) * 0.2, Math.sin(t * PI));
    }
  }
});

const cine = createCinematic(E, {
  sky,
  avatars: [pNarator.root, pGebetan.root, pSate.root, pGuru.root, pMurid1.root, pMurid2.root, pMurid3.root, pWarga.root],
});

E.start({
  first: 1, last: 1604, label: 'Suara Hati', setFrame,
  extra: { cineInfo: () => cine.info() },
});

const qaList = new URLSearchParams(location.search).get('qa');
if (qaList) {
  (async () => {
    await E.ready;
    for (const s of qaList.split(',')) {
      const f = Number(s);
      if (!f) continue;
      window.mp.setFrame(f);
      await window.mp.saveStill(f);
    }
    await fetch('/done', { method: 'POST', body: JSON.stringify({ qa: 'ok' }) });
  })();
}
