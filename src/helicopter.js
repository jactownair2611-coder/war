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
 // Rounded, tapered central fuselage and sculpted nose.
 ellipsoid(fuselage,[2.05,.88,.78],[-.05,1.48,0],m.body,32);
 ellipsoid(fuselage,[1.30,.60,.68],[1.13,1.37,0],m.body,28);
 ellipsoid(fuselage,[.78,.48,.56],[1.94,1.28,0],m.body,28);
 ellipsoid(fuselage,[.78,.50,.65],[-1.43,1.48,0],m.body,28);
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
 // Tapered tail boom, dorsal ridge and fin.
 tube(fuselage,[[-1.65,1.55,0],[-2.35,1.64,0],[-3.25,1.82,0],[-4.18,2.04,0],[-4.75,2.10,0]],.24,m.body,false,48);
 tube(fuselage,[[-2.1,1.78,0],[-3.2,2.02,0],[-4.5,2.23,0]],.055,m.edge,false,32);
 panel(fuselage,[[-4.55,1.9],[-4.8,2.8],[-4.34,2.65],[-4.12,2.04]],.16,m.body);
 box(fuselage,[.54,.07,.11],[-4.38,2.38,0],m.edge);
 // Main rotor mast, swashplate-like visual rings and five broad tapered blades.
 cyl(fuselage,.34,.42,.20,[-.15,2.36,0],m.dark,[0,0,0],32);
 cyl(fuselage,.24,.26,.24,[-.15,2.56,0],m.metal,[0,0,0],32);
 cyl(fuselage,.12,.14,.46,[-.15,2.82,0],m.edge,[0,0,0],24);
 const rotor=new THREE.Group();rotor.position.set(-.15,3.04,0);fuselage.add(rotor);
 cyl(rotor,.26,.31,.13,[0,0,0],m.dark,[0,0,0],32);
 for(let i=0;i<5;i++){
  const a=i*Math.PI*2/5;
  const blade=panel(rotor,[[.20,-.10],[2.95,-.02],[3.35,.08],[.25,.13]],.075,m.body);
  blade.rotation.z=a;
  box(rotor,[.55,.055,.085],[2.72,0,0],m.edge,[0,0,a]);
  for(let j=0;j<3;j++)box(rotor,[.09,.018,.085],[1.15+j*.52,0,0],m.dark,[0,0,a]);
 }
 // Tail rotor, vertical axis with four rounded blades and protective tip markings.
 const tailRotor=new THREE.Group();tailRotor.position.set(-4.62,2.16,.22);fuselage.add(tailRotor);
 cyl(tailRotor,.17,.20,.16,[0,0,0],m.metal,[0,0,0],24);
 for(let i=0;i<4;i++){
  const a=i*Math.PI/2;
  const blade=box(tailRotor,[.95,.12,.065],[.48,0,0],m.body,[0,0,a]);
  box(tailRotor,[.12,.13,.075],[.88,0,0],m.edge,[0,0,a]);
 }
 // Antennas, navigation lamps and nonfunctional exterior access details.
 for(const p of [[-1.7,2.1,.18],[-1.8,2.1,-.18],[1.2,2.16,.2]])tube(fuselage,[p,[p[0],p[1]+.28,p[2]]],.018,m.metal,false,8);
 ellipsoid(fuselage,[.10,.08,.10],[2.32,1.58,.52],m.lamp);
 ellipsoid(fuselage,[.10,.08,.10],[2.32,1.58,-.52],m.red);
 // No weapons, weapon stations, launchers, targeting systems or firing mechanics.
 group.scale.setScalar(.92);
 return {
  group,name:'AH-01 KESTREL ATTACK HELICOPTER',paint:options.paint||'field',
  setTurretRotation(){},updateFirstPerson(time=0){
   const t=Number(time)||0;rotor.rotation.y=t*1.6;tailRotor.rotation.x=t*2.2;
  },
  dispose(){group.traverse(o=>{if(o.geometry)o.geometry.dispose();});}
 };
}
