import * as THREE from 'three';

const PAINT={
 field:{body:'#53634c',dark:'#303a31',edge:'#849078',glass:'#1d353a',metal:'#4a554e',rubber:'#252b27'},
 desert:{body:'#9a825d',dark:'#5d513e',edge:'#c3aa7c',glass:'#243a3b',metal:'#51493b',rubber:'#28251f'},
 winter:{body:'#929d98',dark:'#4e5b57',edge:'#c4cec7',glass:'#263b42',metal:'#4c5955',rubber:'#292e2b'},
 urban:{body:'#46504d',dark:'#272f2d',edge:'#7e8983',glass:'#1d3035',metal:'#3c4642',rubber:'#202522'}
};
const mat=(c,r=.72,m=.18)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
function box(g,s,p,m,r=[0,0,0],bevel=.04){
 const geo=new THREE.BoxGeometry(...s);
 const o=new THREE.Mesh(geo,m);o.position.set(...p);o.rotation.set(...r);o.castShadow=o.receiveShadow=true;g.add(o);return o;
}
function ellipsoid(g,s,p,m,detail=24){
 const o=new THREE.Mesh(new THREE.SphereGeometry(1,detail,16),m);o.scale.set(...s);o.position.set(...p);o.castShadow=o.receiveShadow=true;g.add(o);return o;
}
function tube(g,pts,r,m,closed=false,segments=32){
 const curve=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)),closed,'centripetal');
 const o=new THREE.Mesh(new THREE.TubeGeometry(curve,segments,r,8,closed),m);o.castShadow=o.receiveShadow=true;g.add(o);return o;
}
function loftX(g,sections,m,radial=32){
 const vertices=[],indices=[];
 for(const [x,cy,ry,rz] of sections){
  for(let j=0;j<radial;j++){
   const a=j/radial*Math.PI*2;
   vertices.push(x,cy+Math.cos(a)*ry,Math.sin(a)*rz);
  }
 }
 for(let i=0;i<sections.length-1;i++){
  for(let j=0;j<radial;j++){
   const a=i*radial+j,b=i*radial+(j+1)%radial,c=(i+1)*radial+j,d=(i+1)*radial+(j+1)%radial;
   indices.push(a,c,b,b,c,d);
  }
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
 geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere();
 const mesh=new THREE.Mesh(geo,m);mesh.castShadow=mesh.receiveShadow=true;g.add(mesh);return mesh;
}

function cyl(g,r1,r2,d,p,m,rot=[0,0,0],n=24){
 const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,d,n),m);o.position.set(...p);o.rotation.set(...rot);o.castShadow=o.receiveShadow=true;g.add(o);return o;
}
function panel(g,pts,depth,m){
 const sh=new THREE.Shape();sh.moveTo(pts[0][0],pts[0][1]);for(const p of pts.slice(1))sh.lineTo(p[0],p[1]);sh.closePath();
 const geo=new THREE.ExtrudeGeometry(sh,{depth,bevelEnabled:true,bevelSegments:3,bevelSize:.035,bevelThickness:.035});
 geo.translate(0,0,-depth/2);const o=new THREE.Mesh(geo,m);o.castShadow=o.receiveShadow=true;g.add(o);return o;
}
export function createAH01(options={}){
 const paint=PAINT[options.paint]||PAINT.field;
 const m={
  body:mat(paint.body,.78,.2),dark:mat(paint.dark,.88,.1),edge:mat(paint.edge,.64,.25),
  glass:new THREE.MeshPhysicalMaterial({color:paint.glass,roughness:.16,metalness:.42,clearcoat:1,clearcoatRoughness:.08,transparent:true,opacity:.88}),
  metal:mat(paint.metal,.5,.62),rubber:mat(paint.rubber,.96,.03),
  lamp:new THREE.MeshStandardMaterial({color:'#d9e4c9',emissive:'#b7d49b',emissiveIntensity:.55}),
  red:new THREE.MeshStandardMaterial({color:'#a94b3c',emissive:'#5d1710',emissiveIntensity:.3}),
  black:mat('#151c1b',.92,.05),seat:mat('#333b35',.95,.02)
 };
 const group=new THREE.Group();group.name='AH-01 Kestrel Attack Helicopter';
 const fuselage=new THREE.Group();group.add(fuselage);
 // One continuous lofted fuselage with a tapered nose, deeper cabin and narrowed aft section.
 loftX(fuselage,[
  [2.66,1.24,.035,.07],[2.48,1.27,.18,.24],[2.18,1.31,.34,.40],
  [1.72,1.40,.48,.52],[1.12,1.49,.60,.62],[.35,1.53,.70,.69],
  [-.52,1.51,.73,.68],[-1.20,1.48,.68,.63],[-1.74,1.47,.52,.51],
  [-2.05,1.49,.28,.32],[-2.20,1.52,.08,.12]
 ],m.body,40);
 // Subtle belly keel and lower centerline fairing.
 ellipsoid(fuselage,[1.35,.20,.32],[-.18,.91,0],m.dark,32);
 ellipsoid(fuselage,[.78,.13,.25],[1.22,.91,0],m.body,28);
 // Two-seat tandem canopy: separate curved glass bubbles and armored frames.
 for(let i=0;i<2;i++){
  const x=.72+i*.72;
  ellipsoid(fuselage,[.61,.53,.48],[x,1.76,0],m.glass,28);
  const rim=[];
  for(let j=0;j<=20;j++){const a=Math.PI*2*j/20;rim.push([x+.63*Math.cos(a),1.76+.54*Math.sin(a),.485*Math.cos(a)]);}
  tube(fuselage,rim,.035,m.edge,true,40);
 }
 tube(fuselage,[[.16,1.42,0],[.24,1.75,0],[.34,2.08,0]],.045,m.dark,false,16);
 // Lower chin fairing and sealed sensor turret (purely visual, no targeting function).
 ellipsoid(fuselage,[.40,.25,.36],[2.35,.91,0],m.dark);
 ellipsoid(fuselage,[.22,.17,.24],[2.43,.73,0],m.edge);
 ellipsoid(fuselage,[.105,.09,.12],[2.48,.73,.02],m.glass);
 // Side access panels, hinges, vents, handles and protective glazing.
 for(const side of [-1,1]){
  const z=side*.72;
  for(let i=0;i<4;i++){
   box(fuselage,[.30,.19,.035],[-.85+i*.46,1.34,z],i%2?m.edge:m.dark,[0,0,.02]);
   for(let j=0;j<3;j++)box(fuselage,[.045,.035,.025],[-.94+i*.46+j*.09,1.34,z+side*.025],m.metal);
  }
  ellipsoid(fuselage,[.34,.27,.045],[-.62,1.65,z],m.glass);
  box(fuselage,[.06,.32,.08],[-1.10,1.50,side*.76],m.edge);
  for(let i=0;i<3;i++)box(fuselage,[.055,.035,.06],[-1.0+i*.12,1.05,side*.76],m.dark);
  // Compact side sponsons are smooth sealed aerodynamic fairings, not weapon mounts.
  ellipsoid(fuselage,[.88,.22,.24],[-.25,1.02,side*1.02],m.body);
  box(fuselage,[1.22,.045,.12],[-.28,.84,side*1.06],m.edge);
  // Landing gear struts, cross-braces and wheels.
  tube(fuselage,[[-1.1,1.08,side*.53],[-1.28,.52,side*.80],[-1.30,.28,side*.84]],.055,m.metal);
  tube(fuselage,[[.95,1.02,side*.54],[1.22,.52,side*.82],[1.25,.28,side*.85]],.055,m.metal);
  cyl(fuselage,.23,.23,.16,[-1.30,.24,side*.84],m.rubber,[Math.PI/2,0,0],24);
  cyl(fuselage,.105,.105,.18,[-1.30,.24,side*.84],m.edge,[Math.PI/2,0,0],20);
  cyl(fuselage,.23,.23,.16,[1.25,.24,side*.85],m.rubber,[Math.PI/2,0,0],24);
  cyl(fuselage,.105,.105,.18,[1.25,.24,side*.85],m.edge,[Math.PI/2,0,0],20);
  // Exhaust housings and heat-shield panels.
  ellipsoid(fuselage,[.60,.23,.25],[-.55,2.13,side*.38],m.dark);
  cyl(fuselage,.15,.19,.32,[-.65,2.15,side*.39],m.metal,[Math.PI/2,0,0],24);
  for(let k=0;k<5;k++)box(fuselage,[.06,.14,.035],[-.96+k*.13,2.15,side*.60],m.edge);
  // Tailplane stabilizers with rounded tips.
  box(fuselage,[.82,.09,.16],[-2.68,1.62,side*.40],m.body,[0,0,-.04]);
  ellipsoid(fuselage,[.12,.07,.13],[-2.68,1.62,side*.48],m.edge);
 }
 // Short, tapered lateral stub wings with a rounded tip and visible hinge line.
 const stubWings=new THREE.Group();fuselage.add(stubWings);
 for(const side of [-1,1]){
  const wingShape=new THREE.Shape();
  wingShape.moveTo(.30,0);
  wingShape.lineTo(.12,.72);
  wingShape.lineTo(-.10,1.55);
  wingShape.quadraticCurveTo(-.17,1.91,-.43,2.04);
  wingShape.lineTo(-.92,2.04);
  wingShape.quadraticCurveTo(-.80,1.47,-.66,.72);
  wingShape.lineTo(-.76,0);
  wingShape.closePath();
  const wingGeo=new THREE.ExtrudeGeometry(wingShape,{
   depth:.13,bevelEnabled:true,bevelSegments:3,bevelSize:.045,bevelThickness:.04,steps:1
  });
  wingGeo.rotateX(Math.PI/2);
  const wing=new THREE.Mesh(wingGeo,m.body);
  wing.position.set(0,1.28,side*.62);wing.scale.z=side;
  wing.castShadow=wing.receiveShadow=true;stubWings.add(wing);
  // Reinforced wing root, leading edge and trailing-edge control-surface seam.
  ellipsoid(stubWings,[.42,.15,.25],[-.22,1.20,side*.78],m.dark,24);
  tube(stubWings,[[.24,1.31,side*.76],[.08,1.31,side*1.36],[-.16,1.31,side*2.52]],.035,m.edge,false,28);
  tube(stubWings,[[-.72,1.31,side*.76],[-.63,1.31,side*1.40],[-.48,1.31,side*2.49]],.022,m.dark,false,26);
  tube(stubWings,[[-.59,1.31,side*1.20],[-.53,1.31,side*1.72],[-.48,1.31,side*2.02]],.018,m.edge,false,18);
  ellipsoid(stubWings,[.12,.07,.11],[-.68,1.24,side*2.56],m.edge,18);
 }
 // Selectable, sealed utility fittings only: sensor housings or rescue-supply capsules.
 const utilityFit=options.fit||'clean';
 if(utilityFit==='survey'){
  for(const side of [-1,1]){
   ellipsoid(stubWings,[.42,.15,.19],[-.43,1.02,side*1.62],m.dark,28);
   ellipsoid(stubWings,[.17,.12,.15],[-.43,.98,side*1.82],m.glass,20);
   ellipsoid(stubWings,[.08,.07,.09],[-.43,.98,side*1.94],m.edge,16);
   box(stubWings,[.16,.035,.22],[-.43,1.16,side*1.57],m.edge);
  }
 }else if(utilityFit==='rescue'){
  for(const side of [-1,1]){
   ellipsoid(stubWings,[.48,.20,.24],[-.43,.98,side*1.62],m.body,28);
   box(stubWings,[.34,.055,.36],[-.43,1.08,side*1.62],m.edge);
   box(stubWings,[.08,.22,.26],[-.43,.98,side*1.62],m.dark);
   box(stubWings,[.18,.045,.27],[-.43,.82,side*1.62],m.edge);
  }
 }
 // Tapered tail boom, dorsal ridge and fin.
 loftX(fuselage,[
  [-1.86,1.62,.31,.31],[-2.30,1.70,.27,.27],[-3.10,1.86,.22,.22],
  [-3.90,2.02,.17,.18],[-4.55,2.12,.125,.14],[-4.82,2.14,.075,.09]
 ],m.body,28);
 tube(fuselage,[[-2.05,1.88,0],[-3.05,2.08,0],[-4.48,2.27,0]],.045,m.edge,false,36);
 // Tail boom inspection panels and small dorsal fairing.
 ellipsoid(fuselage,[.58,.11,.16],[-3.10,2.05,0],m.dark,24);
 for(let k=0;k<5;k++)box(fuselage,[.10,.045,.025],[-2.65-k*.32,1.91+k*.075,.225],m.edge);
 panel(fuselage,[[-4.55,1.9],[-4.8,2.8],[-4.34,2.65],[-4.12,2.04]],.16,m.body);
 box(fuselage,[.54,.07,.11],[-4.38,2.38,0],m.edge);
 // Main rotor mast and layered display-only hub. Four blades sit in a horizontal XZ disk.
 cyl(fuselage,.38,.42,.22,[-.15,2.29,0],m.dark,[0,0,0],32);
 cyl(fuselage,.28,.30,.22,[-.15,2.49,0],m.metal,[0,0,0],32);
 const swash=new THREE.Mesh(new THREE.TorusGeometry(.35,.045,8,36),m.edge);
 swash.rotation.x=Math.PI/2;swash.position.set(-.15,2.62,0);fuselage.add(swash);
 const mast=cyl(fuselage,.13,.15,.46,[-.15,2.78,0],m.metal,[0,0,0],24);
 const rotor=new THREE.Group();rotor.position.set(-.15,3.02,0);fuselage.add(rotor);
 cyl(rotor,.28,.31,.16,[0,0,0],m.dark,[0,0,0],32);
 cyl(rotor,.18,.22,.18,[0,.12,0],m.metal,[0,0,0],28);
 ellipsoid(rotor,[.22,.12,.22],[0,.22,0],m.edge,24);
 for(let i=0;i<4;i++){
  const az=i*Math.PI/2;
  const bladeAssembly=new THREE.Group();bladeAssembly.rotation.y=az;rotor.add(bladeAssembly);
  const blade=panel(bladeAssembly,[
   [.18,-.20],[.66,-.245],[1.65,-.225],[2.72,-.16],[3.22,-.075],
   [3.18,.075],[2.70,.16],[1.55,.22],[.62,.22],[.18,.16]
  ],.065,m.body);
  blade.rotation.x=-Math.PI/2;
  box(bladeAssembly,[.48,.045,.20],[.43,.015,0],m.dark);
  box(bladeAssembly,[.22,.035,.18],[3.04,.01,0],m.edge);
  // Root grip and pitch-link details are stationary visual dressing.
  tube(bladeAssembly,[[.12,.10,0],[.34,.25,0],[.58,.30,0]],.025,m.metal,false,10);
  tube(bladeAssembly,[[.12,-.10,0],[.34,-.25,0],[.58,-.30,0]],.025,m.metal,false,10);
 }
 // Side-mounted tail rotor: vertical disk, lateral shaft, and four blades.
 const tailRotor=new THREE.Group();tailRotor.position.set(-4.63,2.16,.43);fuselage.add(tailRotor);
 cyl(tailRotor,.18,.20,.30,[0,0,.02],m.dark,[Math.PI/2,0,0],28);
 cyl(tailRotor,.11,.13,.19,[0,0,.20],m.metal,[Math.PI/2,0,0],24);
 ellipsoid(tailRotor,[.15,.15,.10],[0,0,.32],m.edge,20);
 for(let i=0;i<4;i++){
  const bladeAssembly=new THREE.Group();bladeAssembly.rotation.z=i*Math.PI/2;tailRotor.add(bladeAssembly);
  panel(bladeAssembly,[
   [.14,-.09],[.60,-.12],[.94,-.075],[1.02,0],[.94,.075],[.60,.12],[.14,.09]
  ],.055,m.body);
  box(bladeAssembly,[.13,.035,.07],[.88,0,.01],m.edge);
 }
 // Small tail-rotor guard struts and gearbox fairing.
 ellipsoid(fuselage,[.24,.25,.22],[-4.56,2.12,.16],m.body,24);
 tube(fuselage,[[-4.77,1.84,.12],[-4.83,2.15,.12],[-4.72,2.45,.12]],.035,m.metal,false,18);
 // Engine deck, raised intake lips and turbine exhaust fairings on both sides.
 for(const side of [-1,1]){
  ellipsoid(fuselage,[.67,.24,.29],[-.66,2.05,side*.43],m.dark,28);
  ellipsoid(fuselage,[.43,.15,.25],[-.58,2.15,side*.43],m.body,24);
  ellipsoid(fuselage,[.22,.12,.19],[-.19,2.08,side*.48],m.black,24);
  tube(fuselage,[[-.99,2.20,side*.56],[-.69,2.29,side*.58],[-.36,2.20,side*.57]],.025,m.edge,false,18);
  // Flush cabin access-door outlines and recessed service panels.
  tube(fuselage,[[-1.46,1.20,side*.61],[-1.42,1.86,side*.59],[-.87,1.96,side*.65],[-.78,1.22,side*.66]],.018,m.dark,true,32);
  for(let j=0;j<5;j++)ellipsoid(fuselage,[.025,.025,.018],[-1.29+j*.10,1.15,side*.68],m.edge,10);
  // Two compact cabin glazing panels with distinct armored frames.
  ellipsoid(fuselage,[.22,.16,.035],[-1.28,1.72,side*.64],m.glass,24);
  ellipsoid(fuselage,[.18,.14,.035],[-.96,1.70,side*.66],m.glass,24);
  box(fuselage,[.035,.28,.035],[-1.10,1.70,side*.69],m.edge);
  // Nonfunctional aerodynamic stub fairings with clean tips, not equipment stations.
  ellipsoid(fuselage,[.70,.13,.28],[-.45,1.10,side*1.04],m.body,28);
  ellipsoid(fuselage,[.16,.09,.12],[-.98,1.10,side*1.00],m.edge,20);
 }
 // Reinforced canopy brow, center bow and lower windshield sill.
 tube(fuselage,[[.12,2.02,-.39],[.22,2.18,0],[.12,2.02,.39]],.045,m.dark,false,20);
 tube(fuselage,[[.20,1.54,-.46],[.20,1.55,0],[.20,1.54,.46]],.035,m.edge,false,16);
 // Small flush belly access panels and static aerial fairings.
 box(fuselage,[.62,.035,.34],[-.42,.76,0],m.dark);
 box(fuselage,[.34,.03,.24],[.86,.80,0],m.edge);
 ellipsoid(fuselage,[.18,.08,.13],[-1.75,1.82,0],m.dark,20);
 // Antennas, navigation lamps and nonfunctional exterior access details.
 for(const p of [[-1.7,2.1,.18],[-1.8,2.1,-.18],[1.2,2.16,.2]])tube(fuselage,[p,[p[0],p[1]+.28,p[2]]],.018,m.metal,false,8);
 ellipsoid(fuselage,[.10,.08,.10],[2.32,1.58,.52],m.lamp);
 ellipsoid(fuselage,[.10,.08,.10],[2.32,1.58,-.52],m.red);
 // No weapons, weapon stations, launchers, targeting systems or firing mechanics; utility fittings are sealed visual props.
 group.scale.setScalar(.92);
 return {
  group,name:'AH-01 KESTREL HELICOPTER',paint:options.paint||'field',fit:utilityFit,
  setTurretRotation(){},updateFirstPerson(time=0){
   const t=Number(time)||0;rotor.rotation.y=t*1.65;tailRotor.rotation.z=-t*2.35;
  },
  dispose(){group.traverse(o=>{if(o.geometry)o.geometry.dispose();});}
 };
}
