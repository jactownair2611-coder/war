import * as THREE from 'three';
import { TANK_PAINTS } from './tank.js';

const mat=(c,r=.78,m=.16)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
function materials(key='field'){
 const p=TANK_PAINTS[key]||TANK_PAINTS.field;
 return {
  hull:mat(p.hull,.8,.18),dark:mat(p.dark,.9,.1),armor:mat(p.armor,.72,.2),edge:mat(p.edge,.62,.28),
  metal:mat(p.metal,.48,.6),rubber:mat(p.rubber,.96,.02),glass:new THREE.MeshPhysicalMaterial({color:p.glass,roughness:.16,metalness:.25,clearcoat:.9,transparent:true,opacity:.84}),
  track:mat('#252c28',.98,.05),trackAlt:mat('#485149',.91,.14),wheel:mat('#303833',.92,.08),hub:mat('#879080',.62,.35),
  bolt:mat('#a4ad99',.5,.62),lamp:new THREE.MeshStandardMaterial({color:'#d9ddc7',emissive:'#a9bd8a',emissiveIntensity:.5}),
  red:new THREE.MeshStandardMaterial({color:'#ad4c3e',emissive:'#561b14',emissiveIntensity:.28}),white:mat('#d5d8cc',.78,.08),rubberTrim:mat('#171d1a',.96,.02)
 };
}
function box(g,s,p,m,r=[0,0,0]){
 const o=new THREE.Mesh(new THREE.BoxGeometry(...s),m);o.position.set(...p);o.rotation.set(...r);o.castShadow=o.receiveShadow=true;g.add(o);return o;
}
function sphere(g,s,p,m,detail=20){
 const o=new THREE.Mesh(new THREE.SphereGeometry(1,detail,14),m);o.scale.set(...s);o.position.set(...p);o.castShadow=o.receiveShadow=true;g.add(o);return o;
}
function cyl(g,r1,r2,d,p,m,rot=[Math.PI/2,0,0],segments=24){
 const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,d,segments),m);o.position.set(...p);o.rotation.set(...rot);o.castShadow=o.receiveShadow=true;g.add(o);return o;
}
function tube(g,pts,r,m,closed=false,segments=24){
 const curve=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)),closed,'centripetal');
 const o=new THREE.Mesh(new THREE.TubeGeometry(curve,segments,r,7,closed),m);o.castShadow=o.receiveShadow=true;g.add(o);return o;
}
function profile(g,pts,depth,m,bevel=.05){
 const shape=new THREE.Shape();shape.moveTo(pts[0][0],pts[0][1]);for(const p of pts.slice(1))shape.lineTo(p[0],p[1]);shape.closePath();
 const geo=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelSegments:3,bevelSize:bevel,bevelThickness:bevel,steps:1});
 geo.translate(0,0,-depth/2);geo.computeVertexNormals();
 const o=new THREE.Mesh(geo,m);o.castShadow=o.receiveShadow=true;g.add(o);return o;
}
function fasteners(g,x0,x1,y,z,side,m,count=8){
 for(let i=0;i<count;i++)cyl(g,.022,.022,.025,[x0+(x1-x0)*i/(count-1),y,z+side*.025],m.bolt,[Math.PI/2,0,0],8);
}
function handle(g,a,b,m){
 tube(g,[a,[a[0],a[1]+.08,a[2]],[(a[0]+b[0])/2,(a[1]+b[1])/2+.1,(a[2]+b[2])/2],[b[0],b[1]+.08,b[2]],b],.018,m.metal,false,12);
}
function treadLoop(g,side,m,halfLength=2.62,zOffset=1.58){
 const z=side*zOffset;
 const pts=[[-halfLength,.68,z],[-halfLength+.12,.34,z],[-halfLength+.46,.16,z],[halfLength-.46,.16,z],[halfLength-.12,.34,z],[halfLength,.68,z],[halfLength-.12,1.06,z],[halfLength-.46,1.19,z],[-halfLength+.46,1.19,z],[-halfLength+.12,1.06,z]];
 const curve=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)),true,'centripetal');
 const belt=new THREE.Mesh(new THREE.TubeGeometry(curve,112,.16,9,true),m.track);belt.castShadow=belt.receiveShadow=true;g.add(belt);
 for(let i=0;i<44;i++){
  const t=i/44,p=curve.getPointAt(t),v=curve.getTangentAt(t);
  const shoe=box(g,[.27,.105,.57],[p.x,p.y,z+side*.018],i%4===0?m.trackAlt:m.track,[0,0,Math.atan2(v.y,v.x)]);
  shoe.userData.cosmeticOnly=true;
 }
 const n=6;
 for(let i=0;i<n;i++){
  const x=-2.05+i*.82,r=i===0||i===n-1?.40:.43;
  cyl(g,r,r,.22,[x,.66,z+side*.08],m.wheel);
  cyl(g,r*.67,r*.67,.24,[x,.66,z+side*.20],m.hub);
  cyl(g,r*.20,r*.20,.26,[x,.66,z+side*.23],m.bolt);
  for(let j=0;j<8;j++){const a=j*Math.PI/4;sphere(g,[.027,.027,.018],[x+Math.cos(a)*r*.48,.66+Math.sin(a)*r*.48,z+side*.25],m.bolt,8);}
 }
}
function trackedBase(g,m,variant='heavy'){
 const L=variant==='light'?2.9:3.05;
 box(g,[6.12,.40,2.72],[0,.83,0],m.dark);
 profile(g,[[-3.42,.72],[-3.22,1.42],[-2.62,1.84],[-1.72,1.96],[2.18,1.88],[3.12,1.46],[3.45,.78]],3.08,m.hull,.09);
 for(const side of [-1,1]){
  const z=side*1.56;
  box(g,[5.18,.28,.18],[-.05,1.24,z],m.dark);
  box(g,[4.55,.16,.12],[-.02,1.42,z],m.edge);
  for(let i=0;i<8;i++){
   const x=-2.18+i*.62;
   box(g,[.48,.43,.14],[x,1.12,z+side*.10],i%2?m.hull:m.armor,[0,0,(i===0?-.09:i===7?.09:0)]);
   fasteners(g,x-.16,x+.16,1.30,z+side*.18,side,m,2);
  }
  for(let i=0;i<5;i++)box(g,[.46,.035,.018],[-1.80+i*.87,.92,side*1.76],m.dark,[0,0,(i%2?1:-1)*.04]);
  box(g,[.5,.30,.20],[-2.93,.91,side*1.32],m.rubberTrim);
  box(g,[.5,.30,.20],[2.93,.91,side*1.32],m.rubberTrim);
  treadLoop(g,side,m,L,1.62);
 }
 box(g,[1.25,.12,2.28],[-2.24,1.90,0],m.dark);
 for(const side of [-1,1]){
  for(let i=0;i<7;i++)box(g,[.78,.035,.06],[-2.24,1.98,side*(.22+i*.07)],m.metal);
  sphere(g,[.16,.11,.11],[2.92,1.42,side*1.19],m.lamp,14);
  sphere(g,[.12,.09,.09],[-3.18,1.22,side*1.45],m.red,14);
 }
}
function hatch(g,p,r,m){
 cyl(g,r,r,.11,p,m.dark,[0,0,0],28);
 cyl(g,r*.82,r*.82,.07,[p[0],p[1]+.07,p[2]],m.armor,[0,0,0],28);
 handle(g,[p[0]-r*.34,p[1]+.12,p[2]+r*.6],[p[0]+r*.34,p[1]+.12,p[2]+r*.6],m);
}
function forwardObservationPod(p,m,scale=1){
 // Long, fully sealed optical/survey fairing: no bore, muzzle or firing hardware.
 const s=scale;
 box(p,[.58*s,.24*s,.56*s],[.64*s,1.08*s,0],m.dark);
 sphere(p,[.92*s,.25*s,.31*s],[1.38*s,1.17*s,0],m.armor,32);
 sphere(p,[.57*s,.16*s,.25*s],[1.79*s,1.19*s,0],m.edge,28);
 // Prominent closed optical face makes this an observation module, not a cannon.
 sphere(p,[.13*s,.14*s,.17*s],[2.22*s,1.17*s,0],m.glass,24);
 for(const side of [-1,1]){
  box(p,[.54*s,.045*s,.035*s],[1.35*s,1.40*s,side*.18*s],m.dark);
  box(p,[.24*s,.12*s,.045*s],[1.80*s,1.19*s,side*.245*s],m.glass);
  box(p,[.18*s,.045*s,.07*s],[1.55*s,1.31*s,side*.255*s],m.metal);
  detailBolt(p,[.91*s,1.18*s,side*.285*s],m,.014*s);
 }
 // Top service hatch and cable guards.
 box(p,[.34*s,.035*s,.22*s],[1.32*s,1.43*s,0],m.dark);
 for(const side of [-1,1]){
  tube(p,[[.87*s,1.20*s,side*.27*s],[.95*s,1.37*s,side*.29*s],[1.34*s,1.37*s,side*.29*s]],.014*s,m.metal,false,12);
 }
}

function createTankTop(g,m,type){
 const pivot=new THREE.Group();pivot.position.set(-.05,1.88,0);g.add(pivot);
 cyl(pivot,1.27,1.32,.18,[0,.03,0],m.dark,[0,0,0],40);
 cyl(pivot,1.16,1.2,.12,[0,.16,0],m.edge,[0,0,0],40);
 if(type==='bulwark'){
  profile(pivot,[[-1.52,.20],[-1.30,.74],[-.78,1.04],[.82,1.02],[1.42,.64],[1.58,.22]],2.32,m.hull,.12);
  box(pivot,[1.72,.16,1.42],[-.02,1.04,0],m.armor,[0,0,-.02]);
  for(const side of [-1,1]){
   profile(pivot,[[-1.0,.28],[-.72,.80],[.82,.82],[1.25,.34]],.18,m.edge,.025).position.z=side*1.12;
   box(pivot,[.45,.34,.15],[.80,.68,side*1.20],m.dark);
   sphere(pivot,[.22,.12,.08],[.80,.68,side*1.30],m.glass,16);
  }
  hatch(pivot,[-.78,1.17,-.22],.43,m);
  hatch(pivot,[-1.18,.91,.64],.32,m);
  forwardObservationPod(pivot,m,1.0);
 }else{
  profile(pivot,[[-1.43,.18],[-1.18,.66],[-.66,.96],[.65,.94],[1.34,.63],[1.52,.19]],2.08,m.armor,.10);
  box(pivot,[1.48,.13,1.22],[-.02,.94,0],m.hull);
  sphere(pivot,[.46,.35,.42],[-.56,1.10,0],m.dark,24);
  sphere(pivot,[.28,.19,.28],[-.56,1.36,0],m.edge,20);
  for(const side of [-1,1]){
   box(pivot,[.42,.24,.12],[.63,.77,side*.98],m.dark);
   box(pivot,[.22,.12,.055],[.63,.81,side*1.06],m.glass);
  }
  hatch(pivot,[-.92,1.04,0],.38,m);
  forwardObservationPod(pivot,m,.84);
 }
 for(const side of [-1,1]){
  for(let i=0;i<7;i++)cyl(pivot,.018,.018,.022,[-.9+i*.28,.40,side*1.20],m.bolt,[Math.PI/2,0,0],8);
  tube(pivot,[[-1.65,.48,side*.88],[-1.68,.82,side*.88],[-1.10,.82,side*.88]],.022,m.metal,false,14);
 }
 return pivot;
}
function wheel(g,x,z,side,m,r=.48){
 cyl(g,r,r,.25,[x,.63,z],m.rubber,[Math.PI/2,0,0],30);
 cyl(g,r*.78,r*.78,.28,[x,.63,z+side*.025],m.dark,[Math.PI/2,0,0],28);
 cyl(g,r*.55,r*.55,.30,[x,.63,z+side*.04],m.hub,[Math.PI/2,0,0],24);
 cyl(g,r*.18,r*.18,.32,[x,.63,z+side*.055],m.bolt,[Math.PI/2,0,0],16);
 for(let i=0;i<18;i++){
  const a=i*Math.PI/9;
  box(g,[.11,.07,.24],[x+Math.cos(a)*(r+.015),.63+Math.sin(a)*(r+.015),z+side*.02],m.rubberTrim,[0,0,a+Math.PI/2]);
 }
}
function wheeledChassis(g,m,axles=[-2.0,-.75,.75,2.0],bodyHalf=3.05,width=2.7){
 box(g,[bodyHalf*2+.5,.35,width],[0,.70,0],m.dark);
 for(const side of [-1,1]){
  const z=side*(width*.52);
  for(const x of axles){
   wheel(g,x,z,side,m,axles.length===4?.47:.50);
   tube(g,[[x-.18,.45,side*.65],[x-.02,.66,side*.92],[x+.20,.84,side*1.12]],.045,m.metal,false,12);
  }
 }
}
function sideCross(g,x,y,z,side,m,size=.32){
 box(g,[size,.065,.035],[x,y,z+side*.04],m.white);
 box(g,[.065,size,.036],[x,y,z+side*.04],m.white);
}

function detailBolt(g,p,m,r=.016){
 cyl(g,r,r,.024,p,m.bolt,[Math.PI/2,0,0],8);
}
function sideArmorPanel(g,x,y,z,w,h,side,m){
 box(g,[w,h,.065],[x,y,z],m.dark);
 box(g,[w-.07,h-.07,.035],[x,y,z+side*.04],m.armor);
 box(g,[.045,h-.09,.035],[x-w*.5+.045,y,z+side*.065],m.edge);
 box(g,[.045,h-.09,.035],[x+w*.5-.045,y,z+side*.065],m.edge);
 for(const dx of [-w*.5+.07,w*.5-.07]){
  for(const dy of [-h*.5+.055,h*.5-.055])detailBolt(g,[x+dx,y+dy,z+side*.075],m);
 }
}
function sideVentBank(g,x,y,z,w,side,m,count=6){
 box(g,[w,.28,.065],[x,y,z],m.dark);
 box(g,[w-.05,.22,.025],[x,y,z+side*.04],m.hull);
 for(let i=0;i<count;i++){
  const yy=y-.085+i*(.17/(count-1));
  box(g,[w-.10,.022,.035],[x,yy,z+side*.065],m.metal,[0,0,(i%2?-.025:.025)]);
 }
 for(const dx of [-w*.43,w*.43])detailBolt(g,[x+dx,y,z+side*.08],m,.014);
}
function wheelDetailPass(g,m,axles,width){
 const outerZ=width*.52+.22;
 for(const side of [-1,1]){
  const z=side*outerZ;
  for(const x of axles){
   const pts=[];
   for(let i=0;i<=16;i++){
    const a=Math.PI*i/16;
    pts.push([x+Math.cos(a)*.53,.64+Math.sin(a)*.53,z]);
   }
   tube(g,pts,.052,m.dark,false,32);
   tube(g,[[x-.38,.43,side*(width*.25)],[x-.12,.58,side*(width*.39)],[x+.24,.82,side*(width*.50)]],.045,m.metal,false,14);
   for(const a of [.35,.88,1.42,1.75,2.28,2.82]){
    detailBolt(g,[x+Math.cos(a)*.55,.64+Math.sin(a)*.55,z+side*.035],m,.013);
   }
   box(g,[.16,.07,.12],[x-.34,.38,side*(outerZ-.02)],m.rubber);
  }
  // Reinforced side sill and non-slip access steps.
  box(g,[5.2,.13,.12],[0,1.02,side*(width*.53)],m.dark);
  box(g,[.96,.09,.30],[.15,.88,side*(width*.58)],m.edge);
  for(let i=0;i<5;i++)box(g,[.15,.025,.21],[-.25+i*.20,.94,side*(width*.59)],m.dark);
  // Rear mudflap and the paired recovery/tow fittings.
  box(g,[.22,.42,.08],[axles[0]-.40,.47,side*(outerZ+.02)],m.rubber);
  tube(g,[[axles[0]-.42,.70,side*(width*.48)],[axles[0]-.50,.45,side*(outerZ+.02)],[axles[0]-.34,.32,side*(outerZ+.02)]],.032,m.metal,false,12);
 }
}
function trackedDetailPass(g,m){
 for(const side of [-1,1]){
  const z=side*1.82;
  for(let i=0;i<5;i++){
   const x=-2.18+i*1.08;
   sideArmorPanel(g,x,1.27,z,.72,.27,side,m);
   if(i%2===0){
    handle(g,[x-.17,1.48,side*1.69],[x+.17,1.48,side*1.69],m.metal,.014);
   }
  }
  sideVentBank(g,-2.38,1.72,side*1.46,.78,side,m,5);
  for(const x of [-2.82,2.82]){
   box(g,[.13,.34,.16],[x,.90,side*1.62],m.rubber);
   detailBolt(g,[x,.92,side*1.73],m,.018);
  }
 }
 // Deck lifting eyes and flush service covers.
 for(const x of [-2.75,-1.70,1.72,2.68]){
  for(const side of [-1,1]){
   tube(g,[[x-.10,1.98,side*.92],[x,2.10,side*.92],[x+.10,1.98,side*.92]],.018,m.metal,false,12);
  }
 }
}
function tankObservationDetailPass(p,m,variant='heavy'){
 const half=variant==='heavy'?1.18:1.08;
 for(const side of [-1,1]){
  sideArmorPanel(p,-.05,.62,side*half,.72,.25,side,m);
  // Recessed observation glass, armored surrounds and small brow pieces.
  box(p,[.34,.22,.12],[.73,.82,side*(half-.03)],m.dark);
  box(p,[.23,.12,.055],[.75,.83,side*(half+.045)],m.glass);
  box(p,[.38,.045,.15],[.73,.96,side*(half-.01)],m.edge);
  for(const x of [-.22,.02,.26])detailBolt(p,[x,.98,side*.72],m,.014);
  handle(p,[-.55,.79,side*(half-.02)],[-.22,.79,side*(half-.02)],m.metal,.014);
  // Small sealed periscope housings; no aiming or engagement functionality.
  box(p,[.20,.10,.20],[-.42,1.09,side*.48],m.dark);
  box(p,[.11,.04,.11],[-.42,1.15,side*.48],m.glass);
 }
 // Rear equipment bustle with louvered covers and reinforced corners.
 box(p,[1.08,.34,1.34],[-1.28,.50,0],m.dark);
 box(p,[.98,.10,1.24],[-1.28,.72,0],m.edge);
 for(const side of [-1,1]){
  for(let i=0;i<5;i++)box(p,[.055,.035,.44],[-1.28,.53,side*(.37+i*.075)],m.metal);
  for(const x of [-1.72,-.84])detailBolt(p,[x,.68,side*.64],m,.016);
  box(p,[.16,.18,.12],[-1.78,.55,side*.72],m.armor);
 }
 // Roof service module and observation cupola cap.
 box(p,[.62,.16,.50],[.35,1.08,0],m.dark);
 box(p,[.48,.07,.36],[.35,1.19,0],m.edge);
 for(const side of [-1,1]){
  box(p,[.22,.09,.12],[.35,1.25,side*.12],m.glass);
  tube(p,[[.05,1.04,side*.30],[.05,1.28,side*.34],[.20,1.32,side*.34]],.014,m.metal,false,12);
 }
}
function addFrontGrille(g,m,x,y,width){
 box(g,[.085,.42,width],[x,y,0],m.dark);
 for(let i=0;i<8;i++){
  box(g,[.035,.028,width*.86],[x+.052,y-.16+i*.046,0],m.metal);
 }
 for(const side of [-1,1]){
  box(g,[.16,.24,.12],[x+.04,y-.20,side*(width*.42)],m.edge);
  box(g,[.08,.14,.065],[x+.10,y-.20,side*(width*.43)],m.lamp);
  cyl(g,.085,.085,.16,[x+.12,y-.38,side*(width*.39)],m.metal,[0,0,Math.PI/2],16);
 }
}
function addHingeSet(g,x,y,z,side,m,count=3){
 for(let i=0;i<count;i++){
  const yy=y+(i-(count-1)/2)*.22;
  box(g,[.08,.13,.055],[x,yy,z],m.metal);
  detailBolt(g,[x+.035,yy,z+side*.035],m,.014);
 }
}
function expansionTankSideDetails(g,m){
 for(const side of [-1,1]){
  for(const x of [-2.30,-1.12,.10,1.28]){
   sideArmorPanel(g,x,1.30,side*1.45,.74,.27,side,m);
  }
  sideVentBank(g,-2.50,1.74,side*1.36,.62,side,m,5);
  for(const x of [-2.65,-1.55,-.45,.65,1.65]){
   handle(g,[x-.11,1.79,side*1.37],[x+.11,1.79,side*1.37],m.metal,.014);
  }
 }
}

function makeResult(group,name,key,pivot=null,update=null){
 const ownedMaterials=new Set();
 group.traverse(o=>{
  if(o.isMesh){
   o.userData.gameAssetPart=true;o.userData.cosmeticOnly=true;o.frustumCulled=true;
   if(Array.isArray(o.material))o.material.forEach(material=>ownedMaterials.add(material));
   else if(o.material)ownedMaterials.add(o.material);
  }
 });
 return {
  group,name,paint:key,turretPivot:pivot,
  setTurretRotation(degrees){if(pivot)pivot.rotation.y=THREE.MathUtils.degToRad(degrees);},
  updateFirstPerson: update||undefined,
  dispose(){group.traverse(o=>{if(o.isMesh)o.geometry?.dispose();});ownedMaterials.forEach(material=>material.dispose());}
 };
}

// MBT-03 Bulwark: tracked heavy vehicle with a sealed, nonfunctional observation turret.
export function createMBT03(options={}){
 const key=options.paint||'field',m=materials(key),g=new THREE.Group();g.name='MBT-03 Bulwark';
 trackedBase(g,m,'heavy');
 trackedDetailPass(g,m);
 profile(g,[[-3.30,1.36],[-2.90,2.03],[-2.35,2.25],[2.28,2.17],[3.18,1.60],[3.42,1.32]],3.02,m.armor,.07);
 box(g,[4.95,.14,2.82],[-.02,2.08,0],m.dark);
 for(const side of [-1,1]){
  for(let i=0;i<6;i++)box(g,[.56,.16,.11],[-1.74+i*.65,1.92,side*1.54],i%2?m.edge:m.dark);
  fasteners(g,-2.10,2.10,1.78,side*1.57,side,m,18);
  box(g,[.82,.16,.45],[-2.56,2.16,side*1.10],m.hull);
 }
 const pivot=createTankTop(g,m,'bulwark');
 tankObservationDetailPass(pivot,m,'heavy');
 return makeResult(g,'MBT-03 “BULWARK”',key,pivot);
}

// MBT-05 Lynx: lower, compact tracked reconnaissance vehicle with sealed sensor cupola.
export function createMBT05(options={}){
 const key=options.paint||'field',m=materials(key),g=new THREE.Group();g.name='MBT-05 Lynx';
 trackedBase(g,m,'light');
 trackedDetailPass(g,m);
 profile(g,[[-3.24,1.30],[-2.90,1.90],[-2.32,2.05],[2.24,1.98],[3.10,1.48],[3.35,1.26]],2.84,m.hull,.09);
 box(g,[4.72,.13,2.66],[-.02,1.92,0],m.dark);
 for(const side of [-1,1]){
  box(g,[4.45,.22,.14],[-.04,1.58,side*1.50],m.armor);
  for(let i=0;i<6;i++)box(g,[.46,.12,.08],[-1.88+i*.72,1.68,side*1.61],m.edge);
  sphere(g,[.14,.10,.11],[2.95,1.55,side*1.30],m.lamp,14);
 }
 const pivot=createTankTop(g,m,'lynx');
 tankObservationDetailPass(pivot,m,'compact');
 pivot.scale.set(.84,.88,.84);
 return makeResult(g,'MBT-05 “LYNX”',key,pivot);
}

// APC-06 Badger: 8x8 protected troop transport with detailed passenger compartment.
export function createAPC06(options={}){
 const key=options.paint||'field',m=materials(key),g=new THREE.Group();g.name='APC-06 Badger';
 wheeledChassis(g,m,[-2.34,-.78,.78,2.34],3.25,2.82);
 profile(g,[[-3.62,.78],[-3.48,1.65],[-2.70,2.12],[-1.20,2.25],[2.26,2.22],[3.25,1.70],[3.56,.82]],2.74,m.hull,.11);
 box(g,[5.92,.28,2.56],[-.04,1.16,0],m.dark);
 profile(g,[[1.02,1.70],[1.54,2.46],[2.75,2.42],[3.32,1.72]],2.58,m.armor,.06);
 // Divided forward windscreen, protective brow and recessed wipers.
 for(const side of [-1,1]){
  box(g,[.08,.54,.94],[2.84,2.05,side*.66],m.glass,[0,0,.22]);
  box(g,[.08,.08,1.04],[2.93,2.34,side*.66],m.dark);
  tube(g,[[2.78,1.78,side*.20],[2.85,1.83,side*.62],[2.89,1.82,side*1.08]],.022,m.metal,false,12);
  // Passenger windows, armor surrounds, door seams, handles and steps.
  for(let i=0;i<5;i++){
   const x=1.30-i*.83;
   box(g,[.58,.43,.07],[x,1.92,side*1.385],m.dark);
   box(g,[.48,.32,.035],[x,1.93,side*1.43],m.glass);
   box(g,[.64,.055,.08],[x,2.17,side*1.39],m.edge);
   box(g,[.045,.39,.06],[x-.32,1.94,side*1.39],m.edge);
   box(g,[.16,.035,.04],[x+.18,1.62,side*1.43],m.metal);
  }
  box(g,[2.22,.14,.12],[-.58,1.36,side*1.42],m.edge);
  for(let i=0;i<5;i++)box(g,[.16,.025,.20],[-1.72+i*.32,.92,side*1.50],m.dark);
  // Headlamp pods and side marker lamps.
  box(g,[.24,.22,.15],[3.27,1.20,side*1.08],m.dark);
  box(g,[.14,.13,.06],[3.36,1.22,side*1.15],m.lamp);
  box(g,[.20,.22,.12],[-3.20,1.15,side*1.28],m.dark);
  box(g,[.12,.15,.06],[-3.29,1.16,side*1.33],m.red);
 }
 wheelDetailPass(g,m,[-2.34,-.78,.78,2.34],2.82);
 expansionTankSideDetails(g,m);
 addFrontGrille(g,m,3.52,1.34,1.62);
 // Rear split access door and ramp hardware.
 box(g,[.08,.98,1.17],[-3.57,1.34,0],m.dark);
 box(g,[.035,.78,.52],[-3.63,1.34,-.28],m.armor);
 box(g,[.035,.78,.52],[-3.63,1.34,.28],m.armor);
 for(const z of [-.62,.62])for(let i=0;i<3;i++)cyl(g,.055,.055,.08,[-3.67,1.08+i*.23,z],m.metal,[0,Math.PI/2,0],12);
 // Roof hatches are closed cosmetic details; no weapon station.
 for(const z of [-.62,.62])hatch(g,[-.55,2.31,z],.34,m);
 for(const side of [-1,1])addHingeSet(g,-3.60,1.36,side*.54,side,m,4);
 box(g,[1.16,.10,1.08],[-2.22,2.22,0],m.edge);
 return makeResult(g,'APC-06 “BADGER” 8x8 TROOP CARRIER',key);
}

// IFV-07 Marten: six-wheel infantry carrier with a closed observation/sensor cupola.
export function createIFV07(options={}){
 const key=options.paint||'field',m=materials(key),g=new THREE.Group();g.name='IFV-07 Marten';
 wheeledChassis(g,m,[-1.94,0,1.94],2.94,2.78);
 profile(g,[[-3.25,.77],[-3.05,1.58],[-2.45,2.00],[1.94,2.08],[2.96,1.64],[3.20,.80]],2.66,m.hull,.10);
 box(g,[5.38,.25,2.48],[-.02,1.12,0],m.dark);
 for(const side of [-1,1]){
  box(g,[4.6,.17,.12],[-.08,1.40,side*1.40],m.edge);
  for(let i=0;i<4;i++){
   const x=1.0-i*.88;
   box(g,[.56,.42,.06],[x,1.80,side*1.34],m.dark);
   box(g,[.46,.30,.035],[x,1.81,side*1.39],m.glass);
   box(g,[.06,.44,.07],[x-.30,1.80,side*1.40],m.edge);
   box(g,[.16,.04,.06],[x+.17,1.51,side*1.42],m.metal);
  }
  tube(g,[[-2.78,1.08,side*1.42],[-2.98,.93,side*1.48],[-2.74,.91,side*1.48]],.04,m.metal,false,12);
  box(g,[.24,.22,.12],[2.90,1.23,side*1.1],m.dark);
  box(g,[.14,.14,.06],[2.98,1.24,side*1.14],m.lamp);
 }
 for(const z of [-.56,.56])hatch(g,[-.28,2.13,z],.33,m);
 wheelDetailPass(g,m,[-1.94,0,1.94],2.78);
 expansionTankSideDetails(g,m);
 addFrontGrille(g,m,3.22,1.30,1.52);
 const sensor=new THREE.Group();sensor.position.set(-.20,2.10,0);g.add(sensor);
 cyl(sensor,.52,.55,.16,[0,.06,0],m.dark,[0,0,0],32);
 cyl(sensor,.44,.46,.10,[0,.17,0],m.edge,[0,0,0],32);
 sphere(sensor,[.54,.28,.47],[0,.32,0],m.armor,24);
 box(sensor,[.48,.22,.18],[.16,.40,.32],m.dark);
 box(sensor,[.25,.12,.06],[.16,.42,.42],m.glass);
 for(const side of [-1,1]){
  box(sensor,[.22,.14,.08],[-.22,.42,side*.43],m.dark);
  box(sensor,[.13,.07,.04],[-.22,.43,side*.48],m.glass);
  detailBolt(sensor,[.42,.40,side*.24],m,.014);
 }
 for(const side of [-1,1])tube(sensor,[[-.42,.26,side*.32],[-.48,.52,side*.34],[-.30,.65,side*.34]],.022,m.edge,false,12);
 return makeResult(g,'IFV-07 “MARTEN” INFANTRY CARRIER',key,sensor);
}

// MED-08 Lifeline: protected 6x6 evacuation and medical support vehicle.
export function createMED08(options={}){
 const key=options.paint||'winter',m=materials(key),g=new THREE.Group();g.name='MED-08 Lifeline';
 wheeledChassis(g,m,[-2.05,0,2.05],3.02,2.76);
 profile(g,[[-3.36,.78],[-3.20,1.55],[-2.58,2.05],[-1.12,2.20],[2.14,2.20],[3.05,1.70],[3.34,.80]],2.72,m.hull,.10);
 box(g,[5.64,.24,2.5],[-.02,1.14,0],m.dark);
 // Raised patient compartment with high roof, framed windows and sealed doors.
 profile(g,[[-1.40,1.50],[-1.18,2.55],[-.86,2.72],[2.18,2.70],[2.82,2.10],[2.80,1.52]],2.52,m.armor,.075);
 for(const side of [-1,1]){
  for(let i=0;i<3;i++){
   const x=-.72+i*.88;
   box(g,[.54,.46,.07],[x,2.10,side*1.30],m.dark);
   box(g,[.44,.35,.035],[x,2.11,side*1.34],m.glass);
   box(g,[.06,.50,.05],[x-.30,2.10,side*1.34],m.edge);
  }
  box(g,[.24,.14,.12],[2.75,1.30,side*1.13],m.dark);
  box(g,[.13,.10,.06],[2.83,1.32,side*1.17],m.lamp);
  // Red-cross panels are fictional vehicle identification markings.
  sideCross(g,-1.90,1.82,side*1.35,side,m,.38);
  box(g,[.14,.46,.10],[-2.48,1.90,side*1.30],m.dark);
  box(g,[.07,.30,.06],[-2.52,1.92,side*1.36],m.glass);
 }
 wheelDetailPass(g,m,[-2.05,0,2.05],2.76);
 expansionTankSideDetails(g,m);
 // Front windscreen with center divider, seals and wipers.
 box(g,[.07,.62,1.86],[3.08,1.96,0],m.dark);
 for(const side of [-1,1]){
  box(g,[.035,.47,.82],[3.13,2.00,side*.47],m.glass);
  box(g,[.045,.035,.84],[3.15,2.25,side*.47],m.edge);
  tube(g,[[3.18,1.78,side*.12],[3.20,1.86,side*.45],[3.18,1.80,side*.78]],.016,m.dark,false,12);
  addHingeSet(g,-3.38,1.65,side*.48,side,m,3);
 }
 addFrontGrille(g,m,3.30,1.30,1.70);
 // Roof emergency beacons and HVAC fairings.
 for(const x of [-.82,.92]){
  box(g,[.50,.13,.42],[x,2.77,0],m.dark);
  for(const side of [-1,1])sphere(g,[.10,.09,.12],[x,2.90,side*.16],side===1?m.red:m.lamp,16);
 }
 box(g,[.74,.16,.66],[-.25,2.82,0],m.edge);
 for(let i=0;i<5;i++)box(g,[.48,.035,.04],[-.25,2.91,-.12+i*.06],m.dark);
 box(g,[.05,.85,1.45],[-3.34,1.64,0],m.dark);
 box(g,[.035,.68,.64],[-3.39,1.62,-.34],m.armor);
 box(g,[.035,.68,.64],[-3.39,1.62,.34],m.armor);
 return makeResult(g,'MED-08 “LIFELINE” MEDICAL TRANSPORT',key);
}

// ENG-09 Mule: tracked engineering/recovery support vehicle with a nonfunctional display crane.
export function createENG09(options={}){
 const key=options.paint||'field',m=materials(key),g=new THREE.Group();g.name='ENG-09 Mule';
 trackedBase(g,m,'heavy');
 profile(g,[[-3.35,.83],[-3.28,1.62],[-2.72,2.05],[-1.38,2.20],[2.24,2.12],[3.24,1.55],[3.42,.82]],3.0,m.hull,.10);
 // Low machinery deck, protected cabin and broad service panels.
 box(g,[4.92,.24,2.76],[-.03,1.73,0],m.dark);
 profile(g,[[1.20,1.62],[1.47,2.40],[2.62,2.35],[3.18,1.56]],2.50,m.armor,.07);
 for(const side of [-1,1]){
  for(let i=0;i<6;i++)box(g,[.44,.13,.10],[-1.92+i*.67,1.92,side*1.55],m.edge);
  fasteners(g,-2.2,2.05,1.66,side*1.56,side,m,18);
  box(g,[1.0,.34,.40],[-2.26,1.92,side*.99],m.hull);
  for(let i=0;i<5;i++)box(g,[.68,.035,.05],[-2.26,2.02,side*(.82+i*.06)],m.metal);
 }
 // Folded service boom, wide pivot shroud and capped recovery hook.
 cyl(g,.42,.44,.22,[-1.35,2.02,0],m.dark,[0,0,0],28);
 trackedDetailPass(g,m);
 for(const side of [-1,1]){
  sideVentBank(g,-2.45,2.04,side*.94,.92,side,m,7);
  for(let i=0;i<4;i++)detailBolt(g,[-2.78+i*.22,2.17,side*1.40],m,.016);
  sideArmorPanel(g,.65,1.40,side*1.50,.78,.28,side,m);
 }
 const boom=new THREE.Group();boom.position.set(-1.35,2.08,0);boom.rotation.z=.42;g.add(boom);
 box(boom,[.22,2.35,.24],[0,.92,0],m.armor,[0,0,0]);
 box(boom,[.14,1.85,.15],[0,.88,.14],m.edge);
 box(boom,[.34,.30,.48],[0,2.03,0],m.dark);
 tube(boom,[[0,1.90,0],[0,2.28,0],[-.18,2.42,0]],.035,m.metal,false,14);
 sphere(boom,[.16,.15,.15],[-.18,2.42,0],m.edge,16);
 // Front utility blade stored in a raised transport pose, with no working controls.
 box(g,[.32,.64,2.55],[3.38,.66,0],m.dark,[0,0,-.10]);
 box(g,[.20,.28,2.70],[3.53,1.02,0],m.edge,[0,0,-.10]);
 for(const side of [-1,1])tube(g,[[3.05,.55,side*.82],[3.40,.82,side*1.05],[3.55,1.12,side*1.05]],.05,m.metal,false,16);
 return makeResult(g,'ENG-09 “MULE” ENGINEERING SUPPORT',key,null);
}

// AAS-10 Horizon: passive airspace-surveillance and communications vehicle.
// Its rotating display array is a visual prop only: no tracking, aiming or engagement logic.
export function createAAS10(options={}){
 const key=options.paint||'urban',m=materials(key),g=new THREE.Group();g.name='AAS-10 Horizon Airspace Surveillance';
 wheeledChassis(g,m,[-2.08,-.70,.70,2.08],3.02,2.72);
 profile(g,[[-3.35,.80],[-3.18,1.56],[-2.56,2.04],[-1.15,2.15],[2.05,2.14],[3.06,1.60],[3.34,.82]],2.64,m.hull,.10);
 box(g,[5.62,.24,2.42],[-.03,1.12,0],m.dark);
 // Forward armored cab with divided observation glazing.
 profile(g,[[1.22,1.60],[1.52,2.42],[2.58,2.42],[3.08,1.62]],2.42,m.armor,.06);
 for(const side of [-1,1]){
  box(g,[.08,.46,.82],[2.70,2.04,side*.60],m.glass,[0,0,.15]);
  box(g,[.68,.08,.08],[2.76,2.30,side*.60],m.dark);
  box(g,[.08,.34,.60],[-1.10,1.78,side*1.28],m.glass);
  box(g,[.10,.18,.13],[-2.90,1.20,side*1.18],m.dark);
  box(g,[.06,.10,.08],[-2.98,1.22,side*1.22],m.lamp);
  for(let i=0;i<4;i++)handle(g,[-1.95+i*.74,1.38,side*1.38],[-1.75+i*.74,1.38,side*1.38],m);
 }
 // Enclosed equipment pod and rotating broad sensor panel, with no functional radar logic.
 box(g,[1.25,.24,1.28],[-.45,2.05,0],m.dark);
 box(g,[1.12,.12,1.16],[-.45,2.22,0],m.edge);
 const mast=new THREE.Group();mast.position.set(-.45,2.30,0);g.add(mast);
 cyl(mast,.20,.22,.30,[0,.13,0],m.metal,[0,0,0],24);
 const panel=new THREE.Group();panel.position.set(0,.38,0);mast.add(panel);
 box(panel,[.16,1.12,1.65],[0,.16,0],m.dark);
 box(panel,[.06,.90,1.38],[.09,.17,0],m.edge);
 for(let side of [-1,1])box(panel,[.025,.78,1.22],[.13,.17,side*.05],m.hull);
 tube(mast,[[0,.12,-.65],[0,.72,-.65],[0,.72,.65],[0,.12,.65]],.026,m.metal,true,24);
 wheelDetailPass(g,m,[-2.08,-.70,.70,2.08],2.72);
 expansionTankSideDetails(g,m);
 addFrontGrille(g,m,3.20,1.30,1.64);
 // Communications whips and sealed equipment boxes.
 for(const side of [-1,1]){
  tube(g,[[-1.85,2.10,side*.65],[-1.90,2.72,side*.68],[-2.02,3.05,side*.68]],.018,m.metal,false,14);
  box(g,[.65,.24,.48],[-2.15,2.02,side*.82],m.armor);
  for(let i=0;i<5;i++)box(g,[.48,.025,.035],[-2.15,2.05,side*(.64+i*.08)],m.metal);
 }
 return makeResult(g,'AAS-10 “HORIZON” AIRSPACE SURVEILLANCE',key,null,(time)=>{mast.rotation.y=(Number(time)||0)*.22;});
}
