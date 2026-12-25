// town.js: Reusable pure-Three.js city builder (Z-up set coordinates, E.SET).
// Non-overlapping ground layering convention:
//   Sidewalks / plaza       : top z =  0.00
//   Interiors               : top z =  0.02
//   Road markings / zebra   : top z = -0.028 .. -0.032
//   Asphalt main road       : top z = -0.04
//   Park stone pathway      : top z = -0.045
//   Park grass lawn         : top z = -0.06
import { THREE, PI } from './engine.js';
import { projBoxGeo } from './kit.js';

function mulberry32(a) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createTown(E, kit, B) {
  const matCache = new Map();

  function tileMat(name, path, { tile = 0.35, rough = 0.85, color = '#FFFFFF' } = {}) {
    const key = `tile:${name}:${path}:${tile}:${rough}:${color}`;
    if (matCache.has(key)) return matCache.get(key);
    const m = new THREE.MeshStandardMaterial({
      color: path ? 0xffffff : new THREE.Color(color),
      roughness: rough,
    });
    if (path) m.map = E.texture(path, { repeat: true });
    m.userData.tile = path ? tile : 0;
    matCache.set(key, m);
    return m;
  }

  function panelMat(path, { glow = 0.14, rough = 0.65 } = {}) {
    const key = `panel:${path}:${glow}:${rough}`;
    if (matCache.has(key)) return matCache.get(key);
    const t = E.texture(path, { repeat: false });
    const m = new THREE.MeshStandardMaterial({
      map: t,
      roughness: rough,
      emissive: 0xffffff,
      emissiveMap: t,
      emissiveIntensity: glow,
    });
    matCache.set(key, m);
    return m;
  }

  function solidMat(name, color, { rough = 0.65, metal = 0.0, emit = 0 } = {}) {
    const key = `solid:${name}:${color}:${rough}:${metal}:${emit}`;
    if (matCache.has(key)) return matCache.get(key);
    const m = new THREE.MeshStandardMaterial({
      color: new THREE.Color(color),
      roughness: rough,
      metalness: metal,
    });
    if (emit > 0) {
      m.emissive = new THREE.Color(color);
      m.emissiveIntensity = emit;
    }
    matCache.set(key, m);
    return m;
  }

  // Pre-warm shared town materials
  const mBrickRed = tileMat('brickRed', 'textures/town_brick_red.png', { tile: 0.42, rough: 0.88 });
  const mWoodSiding = tileMat('woodSiding', 'textures/town_wood_siding.png', { tile: 0.42, rough: 0.84 });
  const mClockStone = tileMat('clockStone', 'textures/town_clocktower_stone.png', { tile: 0.36, rough: 0.88 });
  const mRoofBlue = tileMat('roofBlue', 'textures/town_roof_shingle_blue.png', { tile: 0.45, rough: 0.78 });
  const mAptModern = tileMat('aptModern', 'textures/town_apt_modern.png', { tile: 0.22, rough: 0.58 });
  const mPavingPlaza = tileMat('pavingPlaza', 'textures/town_paving_plaza.png', { tile: 0.35, rough: 0.86 });
  const mParkPath = tileMat('parkPath', 'textures/town_park_path.png', { tile: 0.48, rough: 0.88 });
  const mPlinth = solidMat('plinth', '#C8C1B4', { rough: 0.9 });
  const mTrim = solidMat('trim', '#F4EFE4', { rough: 0.62 });
  const mRoofCap = solidMat('roofCap', '#4F5B69', { rough: 0.8 });
  const mMetal = solidMat('metal', '#B8C2CC', { rough: 0.35, metal: 0.25 });
  const mPole = solidMat('pole', '#353A44', { rough: 0.45, metal: 0.2 });
  const mWhite = solidMat('white', '#F7F8FA', { rough: 0.65 });
  const mWood = solidMat('wood', '#9C683D', { rough: 0.72 });
  const mGold = solidMat('gold', '#F4C44E', { rough: 0.3, metal: 0.4 });
  const mRedBody = solidMat('redBody', '#D93B32', { rough: 0.42 });

  function addBox(parent, size, loc, m, cast = true) {
    const [w, d, h] = size;
    const geo = m.userData?.tile ? projBoxGeo(w, d, h, 0, m.userData.tile) : new THREE.BoxGeometry(w, d, h);
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(...loc);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function addFrontPlane(parent, w, h, loc, path, { glow = 0.12, rotZ = 0, rough = 0.6 } = {}) {
    const g = new THREE.PlaneGeometry(w, h);
    g.rotateX(PI / 2); // faces -Y in Z-up E.SET
    const mesh = new THREE.Mesh(g, panelMat(path, { glow, rough }));
    mesh.position.set(...loc);
    mesh.rotation.z = rotZ;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function addRooftopBillboard(parent, path, { w = 4.2, h = 2.6, zBase = 5.0, y = 0.0 } = {}) {
    const g = new THREE.Group();
    g.position.set(0, y, zBase);
    for (const sx of [-w * 0.36, w * 0.36]) {
      addBox(g, [0.14, 0.14, 1.35], [sx, 0, 0.65], mPole);
      addBox(g, [0.1, 0.9, 0.1], [sx, 0.4, 0.35], mPole);
    }
    addBox(g, [w + 0.24, 0.18, h + 0.24], [0, 0, 1.35 + h / 2], mPole);
    addFrontPlane(g, w, h, [0, -0.105, 1.35 + h / 2], path, { glow: 0.36, rough: 0.45 });
    parent.add(g);
    return g;
  }

  function shopBuilding({
    at = [0, 0, 0], w = 5.6, d = 3.8, h = 4.6, rot = 0,
    frontMap = 'textures/town_shop_bakery.png',
    sideMap = 'textures/town_brick_red.png',
    roofStyle = 'flat', roofColor = '#4F6D8A',
    roofMap = 'textures/town_roof_shingle_blue.png',
    billboardMap = null, billboardW = 4.0, billboardH = 2.5,
  } = {}) {
    const g = new THREE.Group();
    g.name = 'shopBuilding';
    g.position.set(...at);
    g.rotation.z = rot;
    const mSide = sideMap === 'textures/town_brick_red.png' ? mBrickRed
      : sideMap === 'textures/town_wood_siding.png' ? mWoodSiding
      : sideMap === 'textures/town_clocktower_stone.png' ? mClockStone
      : sideMap === 'textures/town_apt_modern.png' ? mAptModern
      : tileMat('side_' + sideMap, sideMap, { tile: 0.42, rough: 0.85 });
    const mRoof = roofMap === 'textures/town_roof_shingle_blue.png' ? mRoofBlue
      : roofMap ? tileMat('roof_' + roofMap, roofMap, { tile: 0.45, rough: 0.78 })
      : solidMat('roofCol_' + roofColor, roofColor, { rough: 0.78 });

    // Plinth & main body
    addBox(g, [w + 0.14, d + 0.14, 0.22], [0, 0, 0.11], mPlinth);
    addBox(g, [w, d, h], [0, 0, 0.22 + h / 2], mSide);
    // Front facade panel (edge-to-edge crisp image facing -Y)
    addFrontPlane(g, w - 0.10, h - 0.10, [0, -d / 2 - 0.025, 0.22 + h / 2], frontMap, { glow: 0.14 });
    // Cornice trim
    const zTop = 0.22 + h;
    addBox(g, [w + 0.24, d + 0.24, 0.22], [0, 0, zTop + 0.11], mTrim);

    let roofTop = zTop + 0.22;
    if (roofStyle === 'gable') {
      // Pitched roof built with two angled slabs + triangle end filler
      const rise = Math.min(2.1, d * 0.42);
      const halfD = d / 2 + 0.34;
      const slopeLen = Math.hypot(halfD, rise);
      const angle = Math.atan2(rise, halfD);
      for (const s of [-1, 1]) {
        const slab = addBox(g, [w + 0.44, slopeLen, 0.16], [0, s * halfD * 0.5, zTop + 0.22 + rise * 0.5], mRoof);
        slab.rotation.x = -s * angle;
      }
      // Ridge cap
      addBox(g, [w + 0.48, 0.22, 0.18], [0, 0, zTop + 0.22 + rise + 0.05], mRoofCap);
      // Gable side triangles
      const tri = new THREE.Shape();
      tri.moveTo(-d / 2, 0);
      tri.lineTo(d / 2, 0);
      tri.lineTo(0, rise - 0.05);
      tri.closePath();
      const triGeo = new THREE.ExtrudeGeometry(tri, { depth: w - 0.04, bevelEnabled: false });
      triGeo.rotateY(PI / 2);
      triGeo.rotateX(PI / 2);
      const triMesh = new THREE.Mesh(triGeo, mSide);
      triMesh.position.set(-w / 2 + 0.02, 0, zTop + 0.20);
      triMesh.castShadow = true;
      triMesh.receiveShadow = true;
      g.add(triMesh);
      roofTop = zTop + 0.22 + rise;
    } else {
      // Flat parapet roof + AC unit details
      addBox(g, [w + 0.06, 0.24, 0.45], [0, -d / 2 + 0.12, roofTop + 0.22], mTrim);
      addBox(g, [w + 0.06, 0.24, 0.45], [0, d / 2 - 0.12, roofTop + 0.22], mTrim);
      addBox(g, [0.24, d - 0.2, 0.45], [-w / 2 + 0.12, 0, roofTop + 0.22], mTrim);
      addBox(g, [0.24, d - 0.2, 0.45], [w / 2 - 0.12, 0, roofTop + 0.22], mTrim);
      addBox(g, [w - 0.3, d - 0.3, 0.1], [0, 0, roofTop + 0.05], mRoofCap, false);
      addBox(g, [0.95, 0.72, 0.56], [w * 0.24, 0.35, roofTop + 0.32], mMetal);
      addBox(g, [0.65, 0.55, 0.42], [-w * 0.22, 0.4, roofTop + 0.25], mRoofCap);
      roofTop += 0.35;
    }

    if (billboardMap) {
      addRooftopBillboard(g, billboardMap, { w: billboardW, h: billboardH, zBase: roofTop, y: -d * 0.18 });
    }
    E.SET.add(g);
    return g;
  }

  function apartmentBlock({
    at = [0, 0, 0], w = 5.6, d = 4.2, h = 8.4, rot = 0, billboardMap = null,
  } = {}) {
    const g = new THREE.Group();
    g.name = 'apartmentBlock';
    g.position.set(...at);
    g.rotation.z = rot;
    addBox(g, [w + 0.2, d + 0.2, 0.35], [0, 0, 0.175], mPlinth);
    addBox(g, [w, d, h], [0, 0, 0.35 + h / 2], mAptModern);
    const zTop = 0.35 + h;
    addBox(g, [w + 0.26, d + 0.26, 0.26], [0, 0, zTop + 0.13], mTrim);
    // Parapet + water tank + stairwell penthouse
    const zRoof = zTop + 0.26;
    addBox(g, [w + 0.08, 0.24, 0.5], [0, -d / 2 + 0.12, zRoof + 0.25], mTrim);
    addBox(g, [w + 0.08, 0.24, 0.5], [0, d / 2 - 0.12, zRoof + 0.25], mTrim);
    addBox(g, [w - 0.2, d - 0.2, 0.1], [0, 0, zRoof + 0.05], mRoofCap, false);
    addBox(g, [1.8, 1.5, 1.4], [-w * 0.22, 0.4, zRoof + 0.72], mTrim);
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.0, 14), solidMat('tank', '#5DA9E9', { rough: 0.38 }));
    tank.rotation.x = PI / 2;
    tank.position.set(w * 0.24, 0.3, zRoof + 0.75);
    tank.castShadow = true;
    g.add(tank);
    if (billboardMap) {
      addRooftopBillboard(g, billboardMap, { w: Math.min(w * 0.88, 5.2), h: 3.1, zBase: zRoof + 0.2, y: -d * 0.22 });
    }
    E.SET.add(g);
    return g;
  }

  function clockTower({ at = [0, 0, 0], w = 3.2, h = 11.2, rot = 0 } = {}) {
    const g = new THREE.Group();
    g.name = 'clockTower';
    g.position.set(...at);
    g.rotation.z = rot;
    // Stepped base
    addBox(g, [w + 1.0, w + 1.0, 0.6], [0, 0, 0.3], mPlinth);
    addBox(g, [w + 0.45, w + 0.45, 1.6], [0, 0, 1.4], mClockStone);
    // Main shaft
    const shaftH = h - 4.0;
    addBox(g, [w, w, shaftH], [0, 0, 2.2 + shaftH / 2], mClockStone);
    // Arch door on front (-Y)
    addBox(g, [1.15, 0.14, 1.75], [0, -(w + 0.45) / 2 - 0.03, 1.45], mWood);
    // Mid-cornice
    const zClockBase = 2.2 + shaftH;
    addBox(g, [w + 0.48, w + 0.48, 0.28], [0, 0, zClockBase], mTrim);
    // Clock housing
    const clockH = w * 0.92;
    addBox(g, [w + 0.18, w + 0.18, clockH], [0, 0, zClockBase + 0.14 + clockH / 2], mClockStone);
    const zFace = zClockBase + 0.14 + clockH / 2;
    const faceSize = w * 0.72;
    const faceOff = (w + 0.18) / 2 + 0.03;
    // 4-sided glowing clock face
    addFrontPlane(g, faceSize, faceSize, [0, -faceOff, zFace], 'textures/town_clock_face.png', { glow: 0.45, rotZ: 0 });
    addFrontPlane(g, faceSize, faceSize, [0, faceOff, zFace], 'textures/town_clock_face.png', { glow: 0.45, rotZ: PI });
    addFrontPlane(g, faceSize, faceSize, [faceOff, 0, zFace], 'textures/town_clock_face.png', { glow: 0.45, rotZ: PI / 2 });
    addFrontPlane(g, faceSize, faceSize, [-faceOff, 0, zFace], 'textures/town_clock_face.png', { glow: 0.45, rotZ: -PI / 2 });
    // Upper cornice + pyramidal slate-blue spire + gold finial
    const zSpireBase = zClockBase + 0.14 + clockH;
    addBox(g, [w + 0.52, w + 0.52, 0.28], [0, 0, zSpireBase + 0.14], mTrim);
    const spireH = 3.2;
    const spire = new THREE.Mesh(
      new THREE.ConeGeometry(w * 0.78, spireH, 4),
      solidMat('spireBlue', '#3E5C76', { rough: 0.58 })
    );
    spire.rotation.x = PI / 2;
    spire.rotation.y = PI / 4;
    spire.position.set(0, 0, zSpireBase + 0.28 + spireH / 2);
    spire.castShadow = true;
    g.add(spire);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), mGold);
    finial.position.set(0, 0, zSpireBase + 0.28 + spireH + 0.12);
    g.add(finial);
    E.SET.add(g);
    return g;
  }

  function busStop({ at = [0, 0, 0], rot = 0 } = {}) {
    const g = new THREE.Group();
    g.name = 'busStop';
    g.position.set(...at);
    g.rotation.z = rot;
    // Platform strip
    addBox(g, [3.4, 1.45, 0.08], [0, 0, 0.04], mPlinth, false);
    // Metal posts
    for (const sx of [-1.45, 0, 1.45]) {
      addBox(g, [0.09, 0.09, 2.25], [sx, 0.5, 1.15], mPole);
    }
    // Back panel + transit map
    const mGlass = new THREE.MeshStandardMaterial({ color: '#CBE8FF', transparent: true, opacity: 0.45, roughness: 0.15 });
    addBox(g, [1.36, 0.06, 1.55], [0.72, 0.5, 1.1], mGlass, false);
    addBox(g, [1.38, 0.08, 1.56], [-0.72, 0.5, 1.1], mPole);
    addFrontPlane(g, 1.24, 1.24, [-0.72, 0.445, 1.12], 'textures/town_busstop_map.png', { glow: 0.35 });
    // Bench
    addBox(g, [2.1, 0.42, 0.08], [0.15, 0.15, 0.48], mWood);
    addBox(g, [0.08, 0.36, 0.44], [-0.75, 0.15, 0.24], mPole);
    addBox(g, [0.08, 0.36, 0.44], [1.05, 0.15, 0.24], mPole);
    // Translucent blue canopy
    const mCanopy = new THREE.MeshStandardMaterial({ color: '#2B6CB0', roughness: 0.32 });
    addBox(g, [3.65, 1.55, 0.12], [0, -0.05, 2.28], mCanopy);
    addBox(g, [3.72, 1.62, 0.06], [0, -0.05, 2.36], mMetal);
    // Bus stop sign pole on right
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.55, 10), mPole);
    pole.rotation.x = PI / 2;
    pole.position.set(1.95, -0.35, 1.28);
    pole.castShadow = true;
    g.add(pole);
    const sign = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 18), solidMat('busBlue', '#2563EB', { rough: 0.35, emit: 0.25 }));
    sign.position.set(1.95, -0.35, 2.55);
    g.add(sign);
    E.SET.add(g);
    return g;
  }

  function vendingMachine({ at = [0, 0, 0], rot = 0 } = {}) {
    const g = new THREE.Group();
    g.name = 'vendingMachine';
    g.position.set(...at);
    g.rotation.z = rot;
    addBox(g, [0.96, 0.66, 1.76], [0, 0, 0.88], mRedBody);
    addBox(g, [1.00, 0.70, 0.08], [0, 0, 1.79], mWhite);
    addFrontPlane(g, 0.90, 1.66, [0, -0.338, 0.88], 'textures/town_vending_front.png', { glow: 0.34, rough: 0.32 });
    E.SET.add(g);
    return g;
  }

  function trafficLight({ at = [0, 0, 0], rot = 0, active = 'red' } = {}) {
    const g = new THREE.Group();
    g.name = 'trafficLight';
    g.position.set(...at);
    g.rotation.z = rot;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 4.3, 12), mPole);
    pole.rotation.x = PI / 2;
    pole.position.set(0, 0, 2.15);
    pole.castShadow = true;
    g.add(pole);
    // Horizontal cantilever arm toward -Y (over the road)
    addBox(g, [0.10, 2.4, 0.10], [0, -1.15, 4.15], mPole);
    // Vertical signal head on pole + horizontal head on arm
    addBox(g, [0.34, 0.28, 0.92], [0, -0.22, 3.25], mPole);
    const lamps = [
      ['red', '#FF3B30', 3.53],
      ['yellow', '#FFD43B', 3.25],
      ['green', '#34C759', 2.97],
    ];
    for (const [name, col, lz] of lamps) {
      const lit = name === active;
      const lm = new THREE.Mesh(
        new THREE.SphereGeometry(0.095, 12, 10),
        solidMat(`tl_${name}_${lit ? 1 : 0}`, lit ? col : '#262930', { rough: 0.2, emit: lit ? 3.2 : 0 })
      );
      lm.position.set(0, -0.36, lz);
      g.add(lm);
    }
    E.SET.add(g);
    return g;
  }

  function zebraCross({ x = 0, y = -3.0, width = 2.5, roadW = 5.0, stripes = 6 } = {}) {
    const g = new THREE.Group();
    g.name = 'zebraCross';
    const gap = roadW / stripes;
    for (let i = 0; i < stripes; i++) {
      const sy = y - roadW / 2 + gap * (i + 0.5);
      addBox(g, [width, gap * 0.55, 0.016], [x, sy, -0.031], mWhite, false);
    }
    E.SET.add(g);
    return g;
  }

  function cafeSet({ at = [0, 0, 0], umbrellaColor = '#E8533F' } = {}) {
    const g = new THREE.Group();
    g.name = 'cafeSet';
    g.position.set(...at);
    // Round table
    const tLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.72, 10), mPole);
    tLeg.rotation.x = PI / 2;
    tLeg.position.z = 0.36;
    g.add(tLeg);
    const tTop = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.06, 18), mWhite);
    tTop.rotation.x = PI / 2;
    tTop.position.z = 0.74;
    tTop.castShadow = true;
    g.add(tTop);
    // 2 stools
    for (const sx of [-0.74, 0.74]) {
      const sLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.44, 8), mPole);
      sLeg.rotation.x = PI / 2;
      sLeg.position.set(sx, 0, 0.22);
      g.add(sLeg);
      const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 14), mWood);
      seat.rotation.x = PI / 2;
      seat.position.set(sx, 0, 0.46);
      seat.castShadow = true;
      g.add(seat);
    }
    // Parasol pole & canopy
    const pPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.25, 8), mPole);
    pPole.rotation.x = PI / 2;
    pPole.position.z = 1.12;
    g.add(pPole);
    const umb = new THREE.Mesh(
      new THREE.ConeGeometry(1.18, 0.52, 8),
      solidMat('umb_' + umbrellaColor, umbrellaColor, { rough: 0.65 })
    );
    umb.rotation.x = PI / 2;
    umb.position.z = 2.28;
    umb.castShadow = true;
    g.add(umb);
    E.SET.add(g);
    return g;
  }

  function fountain({ at = [0, 0, 0], r = 1.8 } = {}) {
    const g = new THREE.Group();
    g.name = 'fountain';
    g.position.set(...at);
    // Outer stone octagonal basin
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.06, 0.62, 8), mClockStone);
    basin.rotation.x = PI / 2;
    basin.position.z = 0.31;
    basin.castShadow = true;
    basin.receiveShadow = true;
    g.add(basin);
    // Cyan water disc
    const water = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 0.84, r * 0.84, 0.14, 16),
      solidMat('fWater', '#38BDF8', { rough: 0.12, emit: 0.25 })
    );
    water.rotation.x = PI / 2;
    water.position.z = 0.58;
    g.add(water);
    // Tiered center pedestal
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 1.35, 12), mTrim);
    ped.rotation.x = PI / 2;
    ped.position.z = 0.92;
    ped.castShadow = true;
    g.add(ped);
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.38, 0.24, 12), mTrim);
    dish.rotation.x = PI / 2;
    dish.position.z = 1.56;
    dish.castShadow = true;
    g.add(dish);
    // Splash droplets
    const mSplash = solidMat('splash', '#E0F7FF', { rough: 0.15, emit: 0.55 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * PI * 2;
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), mSplash);
      d.position.set(Math.cos(a) * 0.52, Math.sin(a) * 0.52, 1.88);
      g.add(d);
    }
    const topJet = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), mSplash);
    topJet.position.set(0, 0, 2.02);
    g.add(topJet);
    E.SET.add(g);
    return g;
  }

  function festoonLights({ from = [-8, 3], to = [8, 3], z = 4.6, sag = 0.55, count = 9 } = {}) {
    const g = new THREE.Group();
    g.name = 'festoonLights';
    const [x0, y0] = from, [x1, y1] = to;
    const pts = [];
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      const pz = z - 4 * sag * t * (1 - t);
      pts.push(new THREE.Vector3(x, y, pz));
    }
    const mBulb = solidMat('festoonBulb', '#FFF1A8', { rough: 0.2, emit: 2.8 });
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const len = a.distanceTo(b);
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, len, 6), mPole);
      seg.position.copy(a).add(b).multiplyScalar(0.5);
      seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
      g.add(seg);
      if (i > 0) {
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), mBulb);
        bulb.position.copy(a).add(new THREE.Vector3(0, 0, -0.09));
        g.add(bulb);
      }
    }
    E.SET.add(g);
    return g;
  }

  // Multi-row skyline backdrop + rolling hills.
  // STRICT interior safety: inside y in [-13, +15], nothing is placed outside x in [-25, +25].
  function skylineBackdrop({ seed = 1, northY = 20.5, southY = -17.5, hills = true } = {}) {
    const rnd = mulberry32(seed);
    const walls = ['#F8DE7E', '#B8DCED', '#F6CFA8', '#E2F0CB', '#F2D7EE', '#D8E2DC'];
    const roofs = ['#B84A28', '#4F6D8A', '#3E5C76', '#9E4735', '#5C6F68'];

    // Far continuous ground skirt (z = -0.12, strictly below grass -0.06, road -0.04, plaza 0.00, interiors +0.02)
    const skirt = new THREE.Mesh(
      new THREE.PlaneGeometry(240, 140),
      solidMat('groundSkirt', '#62A84A', { rough: 0.96 })
    );
    skirt.position.set(0, 4.0, -0.12);
    skirt.receiveShadow = true;
    E.SET.add(skirt);

    // North 2nd & 3rd skyline rows (y >= 20.5, safe for interior rooms at y in [1.4, 10.6])
    for (let x = -34; x <= 34; x += 7.4) {
      if (Math.abs(x) < 3.8 && northY < 22) continue; // keep center open for landmark (clock tower etc.)
      const jitterX = (rnd() - 0.5) * 1.4;
      const jitterY = northY + (rnd() * 3.8);
      if (rnd() < 0.58) {
        apartmentBlock({
          at: [x + jitterX, jitterY, 0],
          w: 5.2 + rnd() * 1.4,
          d: 4.0 + rnd() * 0.8,
          h: 6.8 + rnd() * 5.2,
        });
      } else {
        B.house({
          at: [x + jitterX, jitterY, 0],
          w: 4.8 + rnd() * 1.0,
          d: 3.6,
          floors: rnd() < 0.5 ? 2 : 3,
          floorH: 2.35,
          walls: rnd() < 0.5 ? 'stucco' : 'brick',
          wall: walls[Math.floor(rnd() * walls.length)],
          roof: rnd() < 0.5 ? 'gable' : 'hip',
          roofLook: 'tiles',
          roofColor: roofs[Math.floor(rnd() * roofs.length)],
          lit: true,
        });
      }
      if (rnd() < 0.7) {
        B.tree({
          at: [x + 3.4, northY - 2.6 + rnd() * 1.2, 0],
          kind: rnd() < 0.35 ? 'pine' : 'round',
          h: 3.6 + rnd() * 1.6,
          color: rnd() < 0.5 ? '#4E9440' : '#3F863B',
          seed: Math.floor(rnd() * 999),
        });
      }
    }

    // South 2nd row behind south sidewalk houses (y <= -17.5, safe for interiors)
    for (let x = -32; x <= 32; x += 8.2) {
      const jitterX = (rnd() - 0.5) * 1.2;
      const jitterY = southY - rnd() * 3.4;
      if (rnd() < 0.45) {
        apartmentBlock({
          at: [x + jitterX, jitterY, 0],
          w: 5.4 + rnd() * 1.2,
          d: 4.0,
          h: 6.2 + rnd() * 4.4,
          rot: PI,
        });
      } else {
        B.house({
          at: [x + jitterX, jitterY, 0],
          rot: PI,
          w: 5.0,
          d: 3.6,
          floors: 2,
          walls: 'stucco',
          wall: walls[Math.floor(rnd() * walls.length)],
          roof: 'hip',
          roofLook: 'shingles',
          roofColor: roofs[Math.floor(rnd() * roofs.length)],
          lit: true,
        });
      }
    }

    // Far rolling stylized green hills
    if (hills) {
      const hillMat1 = solidMat('hill1', '#6AB04C', { rough: 0.95 });
      const hillMat2 = solidMat('hill2', '#529B44', { rough: 0.95 });
      const specs = [
        [-38, 40, 18, 9.5, hillMat1],
        [-12, 44, 22, 11.5, hillMat2],
        [16, 42, 20, 10.5, hillMat1],
        [42, 39, 18, 9.0, hillMat2],
        [-34, -36, 18, 8.5, hillMat2],
        [0, -39, 24, 10.0, hillMat1],
        [34, -37, 19, 9.0, hillMat2],
      ];
      for (const [hx, hy, hr, hh, hm] of specs) {
        const hill = new THREE.Mesh(new THREE.SphereGeometry(hr, 18, 12), hm);
        hill.scale.set(1.3, 0.85, hh / hr);
        hill.position.set(hx, hy, -2.0);
        hill.receiveShadow = true;
        E.SET.add(hill);
      }
    }
  }

  return {
    mats: {
      brickRed: mBrickRed,
      woodSiding: mWoodSiding,
      clockStone: mClockStone,
      roofBlue: mRoofBlue,
      aptModern: mAptModern,
      pavingPlaza: mPavingPlaza,
      parkPath: mParkPath,
    },
    shopBuilding,
    apartmentBlock,
    clockTower,
    busStop,
    vendingMachine,
    trafficLight,
    zebraCross,
    cafeSet,
    fountain,
    festoonLights,
    skylineBackdrop,
  };
}
