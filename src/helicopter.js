import * as THREE from 'three';

const PAINT = {
  field:  { body: '#53634c', dark: '#303a31', edge: '#849078', glass: '#1d353a', metal: '#4a554e', rubber: '#252b27', dust: '#6b6348' },
  desert: { body: '#9a825d', dark: '#5d513e', edge: '#c3aa7c', glass: '#243a3b', metal: '#51493b', rubber: '#28251f', dust: '#a38d68' },
  winter: { body: '#929d98', dark: '#4e5b57', edge: '#c4cec7', glass: '#263b42', metal: '#4c5955', rubber: '#292e2b', dust: '#a7aaa1' },
  urban:  { body: '#46504d', dark: '#272f2d', edge: '#7e8983', glass: '#1d3035', metal: '#3c4642', rubber: '#202522', dust: '#686e66' }
};

const mat = (c, r = 0.72, m = 0.18) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });

function box(g, s, p, m, r = [0, 0, 0]) {
  const o = new THREE.Mesh(new THREE.BoxGeometry(...s), m);
  o.position.set(...p); o.rotation.set(...r); o.castShadow = o.receiveShadow = true; g.add(o); return o;
}
function ellipsoid(g, s, p, m, detail = 24) {
  const o = new THREE.Mesh(new THREE.SphereGeometry(1, detail, 16), m);
  o.scale.set(...s); o.position.set(...p); o.castShadow = o.receiveShadow = true; g.add(o); return o;
}
function tube(g, pts, r, m, closed = false, segments = 32) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), closed, 'centripetal');
  const o = new THREE.Mesh(new THREE.TubeGeometry(curve, segments, r, 8, closed), m);
  o.castShadow = o.receiveShadow = true; g.add(o); return o;
}
function loftX(g, sections, m, radial = 36) {
  const vertices = [], indices = [];
  for (const [x, cy, ry, rz] of sections) {
    for (let j = 0; j < radial; j++) {
      const a = j / radial * Math.PI * 2;
      vertices.push(x, cy + Math.cos(a) * ry, Math.sin(a) * rz);
    }
  }
  for (let i = 0; i < sections.length - 1; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * radial + j, b = i * radial + (j + 1) % radial;
      const c = (i + 1) * radial + j, d = (i + 1) * radial + (j + 1) % radial;
      indices.push(a, c, b, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geo.setIndex(indices); geo.computeVertexNormals(); geo.computeBoundingSphere();
  const mesh = new THREE.Mesh(geo, m); mesh.castShadow = mesh.receiveShadow = true; g.add(mesh); return mesh;
}
function cyl(g, r1, r2, d, p, m, rot = [0, 0, 0], n = 24) {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, d, n), m);
  o.position.set(...p); o.rotation.set(...rot); o.castShadow = o.receiveShadow = true; g.add(o); return o;
}
function panel(g, pts, depth, m) {
  const sh = new THREE.Shape();
  sh.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts.slice(1)) sh.lineTo(p[0], p[1]);
  sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.03, bevelThickness: 0.03 });
  geo.translate(0, 0, -depth / 2);
  const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; g.add(o); return o;
}
function rivetRow(g, start, end, count, m, r = 0.012) {
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1 || 1);
    const x = start[0] + (end[0] - start[0]) * t;
    const y = start[1] + (end[1] - start[1]) * t;
    const z = start[2] + (end[2] - start[2]) * t;
    cyl(g, r, r, 0.018, [x, y, z], m, [Math.PI / 2, 0, 0], 8);
  }
}
function panelLine(g, pts, m, r = 0.012) {
  tube(g, pts, r, m, false, 24);
}

export function createAH01(options = {}) {
  const paint = PAINT[options.paint] || PAINT.field;
  const m = {
    body: mat(paint.body, 0.76, 0.22),
    dark: mat(paint.dark, 0.88, 0.12),
    edge: mat(paint.edge, 0.62, 0.28),
    glass: new THREE.MeshPhysicalMaterial({
      color: paint.glass, roughness: 0.12, metalness: 0.35,
      clearcoat: 1, clearcoatRoughness: 0.06, transparent: true, opacity: 0.82
    }),
    metal: mat(paint.metal, 0.42, 0.68),
    rubber: mat(paint.rubber, 0.96, 0.03),
    lamp: new THREE.MeshStandardMaterial({ color: '#d9e4c9', emissive: '#b7d49b', emissiveIntensity: 0.55 }),
    red: new THREE.MeshStandardMaterial({ color: '#a94b3c', emissive: '#5d1710', emissiveIntensity: 0.32 }),
    black: mat('#151c1b', 0.92, 0.05),
    dust: mat(paint.dust, 0.97, 0.04),
    seat: mat('#2a322c', 0.95, 0.02)
  };

  const group = new THREE.Group();
  group.name = 'AH-01 Kestrel Attack Helicopter';
  const fuselage = new THREE.Group();
  group.add(fuselage);

  // === MAIN FUSELAGE (Apache-inspired tandem proportions) ===
  // Longer nose, deeper tandem cabin, strong engine deck, tapered tail boom root
  loftX(fuselage, [
    [3.05, 1.18, 0.04, 0.08],
    [2.85, 1.22, 0.22, 0.28],
    [2.45, 1.28, 0.42, 0.48],
    [1.95, 1.38, 0.58, 0.62],
    [1.35, 1.48, 0.70, 0.72],
    [0.65, 1.55, 0.78, 0.76],
    [-0.15, 1.56, 0.80, 0.76],
    [-0.95, 1.52, 0.74, 0.70],
    [-1.65, 1.48, 0.58, 0.56],
    [-2.15, 1.50, 0.34, 0.36],
    [-2.45, 1.54, 0.12, 0.16]
  ], m.body, 42);

  // Belly keel + chin fairing
  ellipsoid(fuselage, [1.55, 0.22, 0.36], [-0.05, 0.88, 0], m.dark, 32);
  ellipsoid(fuselage, [0.85, 0.14, 0.28], [1.45, 0.90, 0], m.body, 28);

  // === TANDEM COCKPIT (gunner forward, pilot aft) ===
  // Forward gunner canopy
  ellipsoid(fuselage, [0.68, 0.58, 0.52], [1.55, 1.82, 0], m.glass, 32);
  // Aft pilot canopy
  ellipsoid(fuselage, [0.72, 0.62, 0.54], [0.55, 1.88, 0], m.glass, 32);

  // Heavy armored canopy frames and center bow
  const framePts = (cx, cy, rx, ry, rz) => {
    const pts = [];
    for (let j = 0; j <= 24; j++) {
      const a = Math.PI * 2 * j / 24;
      pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a), rz * Math.cos(a)]);
    }
    return pts;
  };
  tube(fuselage, framePts(1.55, 1.82, 0.70, 0.60, 0.54), 0.038, m.edge, true, 48);
  tube(fuselage, framePts(0.55, 1.88, 0.74, 0.64, 0.56), 0.040, m.edge, true, 48);
  // Center bow / windshield sill
  tube(fuselage, [[1.05, 1.55, -0.48], [1.12, 1.72, 0], [1.05, 1.55, 0.48]], 0.042, m.dark, false, 20);
  tube(fuselage, [[0.20, 2.15, -0.42], [0.28, 2.32, 0], [0.20, 2.15, 0.42]], 0.048, m.dark, false, 20);
  // Lower windshield sill
  tube(fuselage, [[0.35, 1.48, -0.52], [0.35, 1.50, 0], [0.35, 1.48, 0.52]], 0.032, m.edge, false, 16);

  // Tandem cockpit interior: seats, restraint belts, consoles and instrument displays.
  for (const seatX of [1.52, 0.48]) {
    box(fuselage, [0.62, 0.14, 0.58], [seatX, 1.31, 0], m.seat);
    box(fuselage, [0.18, 0.64, 0.54], [seatX - 0.22, 1.66, 0], m.seat, [0, 0, -0.10]);
    box(fuselage, [0.20, 0.18, 0.42], [seatX - 0.29, 2.02, 0], m.dark);
    for (const side of [-1, 1]) {
      tube(fuselage, [[seatX - 0.02, 1.80, side * 0.22], [seatX - 0.10, 1.49, side * 0.22]], 0.018, m.edge, false, 10);
    }
  }
  box(fuselage, [0.36, 0.22, 1.02], [2.10, 1.48, 0], m.dark, [0, 0, -0.12]);
  box(fuselage, [0.055, 0.15, 0.80], [2.30, 1.57, 0], m.edge, [0, 0, -0.12]);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) box(fuselage, [0.025, 0.075, 0.18], [2.34, 1.61, side * (0.28 + i * 0.20)], m.glass);
    box(fuselage, [0.58, 0.10, 0.22], [0.95, 1.43, side * 0.40], m.dark);
    for (let i = 0; i < 4; i++) cyl(fuselage, 0.055, 0.055, 0.025, [0.82 + i * 0.13, 1.50, side * 0.49], m.edge, [Math.PI / 2, 0, 0], 16);
    tube(fuselage, [[1.62, 1.42, side * 0.18], [1.72, 1.68, side * 0.18], [1.76, 1.87, side * 0.18]], 0.025, m.metal, false, 14);
    ellipsoid(fuselage, [0.07, 0.07, 0.07], [1.76, 1.90, side * 0.18], m.edge, 12);
  }
  box(fuselage, [1.95, 0.06, 0.86], [0.95, 1.17, 0], m.dark);
  tube(fuselage, [[0.10, 1.20, -0.42], [0.95, 1.20, -0.42], [1.85, 1.20, -0.42]], 0.022, m.metal, false, 16);
  tube(fuselage, [[0.10, 1.20, 0.42], [0.95, 1.20, 0.42], [1.85, 1.20, 0.42]], 0.022, m.metal, false, 16);

  // Chin sensor turret (sealed visual only)
  ellipsoid(fuselage, [0.48, 0.28, 0.42], [2.72, 0.92, 0], m.dark, 28);
  ellipsoid(fuselage, [0.28, 0.20, 0.30], [2.82, 0.72, 0], m.edge, 24);
  ellipsoid(fuselage, [0.12, 0.10, 0.14], [2.90, 0.72, 0.02], m.glass, 16);
  // Small EO/IR window fairings
  box(fuselage, [0.08, 0.12, 0.18], [2.88, 0.95, 0.18], m.black);
  box(fuselage, [0.08, 0.12, 0.18], [2.88, 0.95, -0.18], m.black);

  // === SIDE DETAILS, PANELS, RIVETS ===
  for (const side of [-1, 1]) {
    const z = side * 0.78;

    // Access panels with rivet rows
    for (let i = 0; i < 5; i++) {
      const px = -0.95 + i * 0.48;
      box(fuselage, [0.38, 0.22, 0.032], [px, 1.32, z], i % 2 ? m.edge : m.dark, [0, 0, side * 0.015]);
      rivetRow(fuselage, [px - 0.15, 1.40, z + side * 0.02], [px + 0.15, 1.40, z + side * 0.02], 5, m.metal, 0.011);
      rivetRow(fuselage, [px - 0.15, 1.24, z + side * 0.02], [px + 0.15, 1.24, z + side * 0.02], 5, m.metal, 0.011);
    }

    // Cabin side windows with frames
    ellipsoid(fuselage, [0.38, 0.30, 0.04], [-0.55, 1.68, z], m.glass, 20);
    box(fuselage, [0.08, 0.38, 0.06], [-0.95, 1.55, side * 0.82], m.edge);

    // Exhaust / heat-shield area
    ellipsoid(fuselage, [0.68, 0.26, 0.28], [-0.45, 2.18, side * 0.42], m.dark, 28);
    cyl(fuselage, 0.16, 0.20, 0.36, [-0.55, 2.20, side * 0.44], m.metal, [Math.PI / 2, 0, 0], 24);
    for (let k = 0; k < 6; k++) {
      box(fuselage, [0.07, 0.16, 0.04], [-0.90 + k * 0.14, 2.20, side * 0.66], m.edge);
    }

    // Tailplane
    box(fuselage, [0.95, 0.10, 0.18], [-3.05, 1.68, side * 0.42], m.body, [0, 0, -0.05]);
    ellipsoid(fuselage, [0.14, 0.08, 0.14], [-3.05, 1.68, side * 0.52], m.edge);

    // Weathering / dust streaks (subtle)
    box(fuselage, [1.8, 0.04, 0.03], [0.4, 0.95, side * 0.72], m.dust, [0, 0, side * 0.08]);
  }

  // === SHORT STUB WINGS + OPTIONAL UTILITY EQUIPMENT ===
  const stubWings = new THREE.Group();
  fuselage.add(stubWings);
  for (const side of [-1, 1]) {
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0.35, 0);
    wingShape.lineTo(0.18, 0.85);
    wingShape.lineTo(-0.05, 1.75);
    wingShape.quadraticCurveTo(-0.12, 2.15, -0.38, 2.28);
    wingShape.lineTo(-0.95, 2.28);
    wingShape.quadraticCurveTo(-0.82, 1.65, -0.68, 0.85);
    wingShape.lineTo(-0.78, 0);
    wingShape.closePath();
    const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
      depth: 0.14, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.04, bevelThickness: 0.035, steps: 1
    });
    wingGeo.rotateX(Math.PI / 2);
    const wing = new THREE.Mesh(wingGeo, m.body);
    wing.position.set(0.05, 1.32, side * 0.68);
    wing.scale.z = side;
    wing.castShadow = wing.receiveShadow = true;
    stubWings.add(wing);
    ellipsoid(stubWings, [0.48, 0.18, 0.28], [-0.15, 1.22, side * 0.85], m.dark, 24);
    tube(stubWings, [[0.30, 1.35, side * 0.82], [0.12, 1.35, side * 1.55], [-0.12, 1.35, side * 2.65]], 0.032, m.edge, false, 28);
    tube(stubWings, [[-0.72, 1.35, side * 0.82], [-0.62, 1.35, side * 1.55], [-0.48, 1.35, side * 2.62]], 0.020, m.dark, false, 26);
    ellipsoid(stubWings, [0.14, 0.08, 0.12], [-0.68, 1.28, side * 2.72], m.edge, 18);
    for (let i = 0; i < 3; i++) {
      box(stubWings, [0.28, 0.035, 0.18], [-0.18 - i * 0.12, 1.24, side * (1.10 + i * 0.45)], m.dark);
      for (let j = 0; j < 3; j++) {
        cyl(stubWings, 0.012, 0.012, 0.018, [-0.29 - i * 0.12 + j * 0.07, 1.27, side * (1.15 + i * 0.45)], m.metal, [Math.PI / 2, 0, 0], 8);
      }
    }
  }
  const utilityFit = options.fit || 'clean';
  if (utilityFit === 'survey') {
    for (const side of [-1, 1]) {
      ellipsoid(stubWings, [0.40, 0.16, 0.20], [-0.55, 0.97, side * 1.48], m.dark, 24);
      ellipsoid(stubWings, [0.16, 0.11, 0.13], [-0.55, 0.94, side * 1.66], m.glass, 16);
      box(stubWings, [0.22, 0.045, 0.27], [-0.55, 1.10, side * 1.48], m.edge);
    }
  } else if (utilityFit === 'rescue') {
    for (const side of [-1, 1]) {
      ellipsoid(stubWings, [0.44, 0.18, 0.23], [-0.55, 0.94, side * 1.48], m.body, 24);
      box(stubWings, [0.30, 0.055, 0.34], [-0.55, 1.08, side * 1.48], m.edge);
      box(stubWings, [0.10, 0.20, 0.25], [-0.55, 0.94, side * 1.48], m.dark);
    }
  }

  // === TAIL BOOM ===
  loftX(fuselage, [
    [-2.15, 1.62, 0.34, 0.34],
    [-2.70, 1.72, 0.28, 0.28],
    [-3.45, 1.88, 0.22, 0.22],
    [-4.20, 2.02, 0.16, 0.17],
    [-4.85, 2.12, 0.11, 0.12],
    [-5.15, 2.14, 0.06, 0.08]
  ], m.body, 32);

  // Dorsal ridge / cable fairing
  tube(fuselage, [[-2.25, 1.92, 0], [-3.25, 2.10, 0], [-4.70, 2.28, 0]], 0.042, m.edge, false, 40);
  // Inspection panels
  for (let k = 0; k < 6; k++) {
    box(fuselage, [0.12, 0.05, 0.03], [-2.85 - k * 0.35, 1.95 + k * 0.07, 0.24], m.edge);
  }
  // Vertical fin
  panel(fuselage, [[-4.85, 1.95], [-5.15, 2.95], [-4.65, 2.80], [-4.40, 2.10]], 0.18, m.body);
  box(fuselage, [0.58, 0.08, 0.12], [-4.65, 2.45, 0], m.edge);

  // === MAIN ROTOR (4-blade, detailed hub) ===
  cyl(fuselage, 0.42, 0.46, 0.24, [-0.10, 2.32, 0], m.dark, [0, 0, 0], 36);
  cyl(fuselage, 0.30, 0.32, 0.22, [-0.10, 2.52, 0], m.metal, [0, 0, 0], 32);
  const swash = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.048, 10, 40), m.edge);
  swash.rotation.x = Math.PI / 2; swash.position.set(-0.10, 2.68, 0); fuselage.add(swash);
  cyl(fuselage, 0.14, 0.16, 0.52, [-0.10, 2.88, 0], m.metal, [0, 0, 0], 24);

  const rotor = new THREE.Group();
  rotor.position.set(-0.10, 3.15, 0);
  fuselage.add(rotor);
  cyl(rotor, 0.30, 0.34, 0.18, [0, 0, 0], m.dark, [0, 0, 0], 36);
  cyl(rotor, 0.20, 0.24, 0.20, [0, 0.14, 0], m.metal, [0, 0, 0], 28);
  ellipsoid(rotor, [0.24, 0.14, 0.24], [0, 0.26, 0], m.edge, 24);

  for (let i = 0; i < 4; i++) {
    const az = i * Math.PI / 2;
    const bladeAssembly = new THREE.Group();
    bladeAssembly.rotation.y = az;
    rotor.add(bladeAssembly);
    const blade = panel(bladeAssembly, [
      [0.22, -0.22], [0.75, -0.27], [1.85, -0.24], [3.05, -0.17], [3.55, -0.08],
      [3.50, 0.08], [2.95, 0.17], [1.70, 0.24], [0.70, 0.24], [0.22, 0.18]
    ], 0.07, m.body);
    blade.rotation.x = -Math.PI / 2;
    box(bladeAssembly, [0.55, 0.05, 0.22], [0.48, 0.02, 0], m.dark);
    box(bladeAssembly, [0.25, 0.04, 0.20], [3.35, 0.01, 0], m.edge);
    // Pitch links
    tube(bladeAssembly, [[0.15, 0.12, 0], [0.40, 0.28, 0], [0.65, 0.32, 0]], 0.022, m.metal, false, 10);
    tube(bladeAssembly, [[0.15, -0.12, 0], [0.40, -0.28, 0], [0.65, -0.32, 0]], 0.022, m.metal, false, 10);
  }

  // === TAIL ROTOR (side-mounted) ===
  const tailRotor = new THREE.Group();
  tailRotor.position.set(-4.95, 2.18, 0.48);
  fuselage.add(tailRotor);
  cyl(tailRotor, 0.20, 0.22, 0.32, [0, 0, 0.02], m.dark, [Math.PI / 2, 0, 0], 28);
  cyl(tailRotor, 0.12, 0.14, 0.20, [0, 0, 0.22], m.metal, [Math.PI / 2, 0, 0], 24);
  ellipsoid(tailRotor, [0.16, 0.16, 0.11], [0, 0, 0.35], m.edge, 20);
  for (let i = 0; i < 4; i++) {
    const bladeAssembly = new THREE.Group();
    bladeAssembly.rotation.z = i * Math.PI / 2;
    tailRotor.add(bladeAssembly);
    panel(bladeAssembly, [
      [0.16, -0.10], [0.68, -0.13], [1.05, -0.08], [1.12, 0], [1.05, 0.08], [0.68, 0.13], [0.16, 0.10]
    ], 0.055, m.body);
    box(bladeAssembly, [0.14, 0.04, 0.08], [0.95, 0, 0.01], m.edge);
  }
  // Guard struts
  ellipsoid(fuselage, [0.26, 0.28, 0.24], [-4.88, 2.14, 0.18], m.body, 24);
  tube(fuselage, [[-5.10, 1.85, 0.14], [-5.18, 2.18, 0.14], [-5.05, 2.50, 0.14]], 0.032, m.metal, false, 16);

  // === LANDING GEAR (more realistic trailing-arm style) ===
  for (const side of [-1, 1]) {
    // Main gear
    tube(fuselage, [[-1.15, 1.10, side * 0.55], [-1.35, 0.55, side * 0.85], [-1.38, 0.28, side * 0.90]], 0.055, m.metal);
    tube(fuselage, [[0.95, 1.05, side * 0.55], [1.20, 0.55, side * 0.88], [1.25, 0.28, side * 0.92]], 0.055, m.metal);
    // Cross braces
    tube(fuselage, [[-1.30, 0.55, side * 0.70], [-0.20, 0.48, side * 0.25], [1.15, 0.55, side * 0.70]], 0.028, m.metal, false, 12);
    // Wheels
    cyl(fuselage, 0.26, 0.26, 0.18, [-1.38, 0.24, side * 0.90], m.rubber, [Math.PI / 2, 0, 0], 28);
    cyl(fuselage, 0.12, 0.12, 0.20, [-1.38, 0.24, side * 0.90], m.edge, [Math.PI / 2, 0, 0], 20);
    cyl(fuselage, 0.26, 0.26, 0.18, [1.25, 0.24, side * 0.92], m.rubber, [Math.PI / 2, 0, 0], 28);
    cyl(fuselage, 0.12, 0.12, 0.20, [1.25, 0.24, side * 0.92], m.edge, [Math.PI / 2, 0, 0], 20);
  }
  // Tail wheel
  tube(fuselage, [[-4.60, 1.85, 0], [-4.75, 1.15, 0], [-4.78, 0.55, 0]], 0.035, m.metal);
  cyl(fuselage, 0.14, 0.14, 0.10, [-4.78, 0.48, 0], m.rubber, [Math.PI / 2, 0, 0], 20);
  cyl(fuselage, 0.06, 0.06, 0.12, [-4.78, 0.48, 0], m.edge, [Math.PI / 2, 0, 0], 14);

  // Raised intake lips, dark recesses, protective grille bars and gear-door fairings.
  for (const side of [-1, 1]) {
    ellipsoid(fuselage, [0.58, 0.20, 0.30], [-0.92, 2.34, side * 0.48], m.dark, 28);
    ellipsoid(fuselage, [0.40, 0.12, 0.24], [-0.88, 2.40, side * 0.48], m.black, 24);
    for (let i = 0; i < 5; i++) box(fuselage, [0.035, 0.13, 0.28], [-1.18 + i * 0.14, 2.40, side * 0.49], m.metal);
    cyl(fuselage, 0.075, 0.075, 0.14, [-1.35, 0.58, side * 0.82], m.edge, [0, 0, 0], 16);
    cyl(fuselage, 0.075, 0.075, 0.14, [1.20, 0.58, side * 0.84], m.edge, [0, 0, 0], 16);
    box(fuselage, [0.48, 0.09, 0.28], [-1.37, 0.86, side * 0.80], m.body);
    box(fuselage, [0.48, 0.09, 0.28], [1.22, 0.86, side * 0.82], m.body);
  }

  // === ENGINE DECK / INTAKES ===
  for (const side of [-1, 1]) {
    ellipsoid(fuselage, [0.72, 0.26, 0.32], [-0.55, 2.10, side * 0.46], m.dark, 28);
    ellipsoid(fuselage, [0.48, 0.16, 0.28], [-0.48, 2.20, side * 0.46], m.body, 24);
    ellipsoid(fuselage, [0.24, 0.13, 0.20], [-0.10, 2.12, side * 0.52], m.black, 24);
    tube(fuselage, [[-0.95, 2.25, side * 0.60], [-0.60, 2.35, side * 0.62], [-0.25, 2.25, side * 0.60]], 0.022, m.edge, false, 16);
  }

  // === ANTENNAS, LIGHTS, MISC DETAILS ===
  // Blade antennas
  for (const p of [[-1.55, 2.15, 0.22], [-1.65, 2.15, -0.22], [1.35, 2.22, 0.25], [-3.80, 2.25, 0.12]]) {
    tube(fuselage, [p, [p[0], p[1] + 0.32, p[2]]], 0.015, m.metal, false, 6);
  }
  // Nav lights
  ellipsoid(fuselage, [0.09, 0.07, 0.09], [2.65, 1.62, 0.55], m.lamp);
  ellipsoid(fuselage, [0.09, 0.07, 0.09], [2.65, 1.62, -0.55], m.red);
  // Formation lights
  ellipsoid(fuselage, [0.06, 0.05, 0.06], [-2.20, 1.85, 0.55], m.lamp);
  ellipsoid(fuselage, [0.06, 0.05, 0.06], [-2.20, 1.85, -0.55], m.red);

  // Small access panels and static ports
  box(fuselage, [0.55, 0.04, 0.30], [-0.35, 0.78, 0], m.dark);
  box(fuselage, [0.30, 0.03, 0.22], [0.95, 0.82, 0], m.edge);

  // Final scale
  group.scale.setScalar(0.90);

  return {
    group,
    name: 'AH-01 KESTREL HELICOPTER',
    paint: options.paint || 'field',
    fit: utilityFit,
    setTurretRotation() {},
    updateFirstPerson(time = 0) {
      const t = Number(time) || 0;
      rotor.rotation.y = t * 1.65;
      tailRotor.rotation.z = -t * 2.40;
    },
    dispose() {
      group.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    }
  };
}
