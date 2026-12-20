import * as THREE from 'three';

export const TANK_PAINTS = {
  field:{hull:'#596748',dark:'#364232',armor:'#71805a',edge:'#8d9b70',rubber:'#1d2420',metal:'#3b443d',glass:'#294348',dust:'#86775a',mark:'#d4d1b9'},
  desert:{hull:'#9d8964',dark:'#685b43',armor:'#b19b70',edge:'#c6b184',rubber:'#24231e',metal:'#4a4437',glass:'#293d3d',dust:'#a38d68',mark:'#e6dec7'},
  winter:{hull:'#89938d',dark:'#56625d',armor:'#aab4ac',edge:'#c3cbc2',rubber:'#252a28',metal:'#46504c',glass:'#2d4146',dust:'#a7aaa1',mark:'#e1e6df'},
  urban:{hull:'#46504c',dark:'#2e3733',armor:'#5d6962',edge:'#78857b',rubber:'#1c2220',metal:'#303a36',glass:'#263c40',dust:'#686e66',mark:'#c6cbbf'}
};
const mat=(c,r=.78,m=.14)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const vec=p=>new THREE.Vector3(...p);
function box(g,s,p,m,r=[0,0,0]){const o=new THREE.Mesh(new THREE.BoxGeometry(...s),m);o.position.set(...p);o.rotation.set(...r);o.castShadow=o.receiveShadow=true;g.add(o);return o;}
function cyl(g,r,d,p,m,rot=[Math.PI/2,0,0],n=20){const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d,n),m);o.position.set(...p);o.rotation.set(...rot);o.castShadow=o.receiveShadow=true;g.add(o);return o;}
function ball(g,r,p,m,sc=[1,1,1]){const o=new THREE.Mesh(new THREE.SphereGeometry(r,10,8),m);o.position.set(...p);o.scale.set(...sc);o.castShadow=true;g.add(o);return o;}
function profile(g,pts,d,m,b=.05){const s=new THREE.Shape();s.moveTo(...pts[0]);pts.slice(1).forEach(p=>s.lineTo(...p));s.closePath();const geo=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:b>0,bevelSegments:2,bevelSize:b,bevelThickness:b,steps:1});geo.translate(0,0,-d/2);geo.computeVertexNormals();const o=new THREE.Mesh(geo,m);o.castShadow=o.receiveShadow=true;g.add(o);return o;}
function tube(g,pts,r,m,closed=false,seg=24){const c=new THREE.CatmullRomCurve3(pts.map(vec),closed,'centripetal');const o=new THREE.Mesh(new THREE.TubeGeometry(c,seg,r,6,closed),m);o.castShadow=true;g.add(o);return o;}
function bolt(g,p,m,r=.026){cyl(g,r,.025,p,m,[Math.PI/2,0,0],8);}
function handle(g,a,b,m,r=.018){const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2+.06,(a[2]+b[2])/2];tube(g,[a,[a[0],mid[1],a[2]],mid,[b[0],mid[1],b[2]],b],r,m,false,12);}
function materials(key){const p=TANK_PAINTS[key]||TANK_PAINTS.field;return{
 hull:mat(p.hull,.82,.16),dark:mat(p.dark,.9,.12),armor:mat(p.armor,.72,.19),edge:mat(p.edge,.68,.22),
 rubber:mat(p.rubber,.96,.02),metal:mat(p.metal,.54,.58),glass:new THREE.MeshStandardMaterial({color:p.glass,roughness:.17,metalness:.65,emissive:p.glass,emissiveIntensity:.1}),
 dust:mat(p.dust,.98,.01),mark:mat(p.mark,.8,.04),track:mat('#252c28',.98,.06),trackAlt:mat('#424b42',.92,.13),
 wheel:mat('#303833',.94,.08),wheelInner:mat('#596259',.82,.2),hub:mat('#879080',.66,.35),bolt:mat('#a4ad99',.52,.65),
 lamp:new THREE.MeshStandardMaterial({color:'#d9ddc7',emissive:'#b8c59a',emissiveIntensity:.35}),tail:new THREE.MeshStandardMaterial({color:'#a24b39',emissive:'#501b12',emissiveIntensity:.22})
};}
function track(g,side,m){const z=side*1.68,pts=[[-2.62,.68,z],[-2.47,.32,z],[-2.12,.17,z],[2.08,.17,z],[2.46,.36,z],[2.62,.68,z],[2.43,1.08,z],[2.02,1.18,z],[-2.02,1.18,z],[-2.43,1.05,z]];const c=new THREE.CatmullRomCurve3(pts.map(vec),true,'centripetal');const belt=new THREE.Mesh(new THREE.TubeGeometry(c,112,.17,10,true),m.track);belt.castShadow=belt.receiveShadow=true;g.add(belt);
 for(let i=0;i<48;i++){const t=i/48,p=c.getPointAt(t),v=c.getTangentAt(t),a=Math.atan2(v.y,v.x);box(g,[.245,.115,.66],[p.x,p.y,z+side*.018],i%4===0?m.trackAlt:m.track,[0,0,a]);box(g,[.12,.035,.43],[p.x,p.y+.065,z+side*.02],m.dark,[0,0,a]);}
 [-1.94,-1.29,-.64,.01,.66,1.31,1.96].forEach((x,i)=>{const r=i===0||i===6?.405:.445;cyl(g,r,.22,[x,.66,z+side*.06],m.wheel);cyl(g,r*.69,.245,[x,.66,z+side*.19],m.wheelInner);cyl(g,r*.27,.26,[x,.66,z+side*.22],m.hub);cyl(g,r*.12,.27,[x,.66,z+side*.235],m.bolt);for(let j=0;j<8;j++){const a=j*Math.PI/4;ball(g,.021,[x+Math.cos(a)*r*.48,.66+Math.sin(a)*r*.48,z+side*.24],m.bolt,[1,1,.7]);}});[-1.34,.18,1.55].forEach(x=>cyl(g,.16,.18,[x,1.13,z],m.wheelInner));}
function hatch(g,p,s,m){const h=new THREE.Group();h.position.set(...p);g.add(h);cyl(h,s*.5,.11,[0,0,0],m.dark,[0,0,0],24);cyl(h,s*.43,.09,[0,.07,0],m.armor,[0,0,0],24);box(h,[s*.82,.045,.10],[0,.13,s*.2],m.dark);handle(h,[-s*.22,.14,s*.2],[s*.22,.14,s*.2],m.metal,.014);}
function grille(g,x,y,z,w,h,m){box(g,[w+.12,h+.1,.055],[x,y,z],m.dark);for(let i=0;i<7;i++)box(g,[w*.88,.023,.065],[x,y+(i/6-.5)*h*.82,z+Math.sign(z||1)*.035],m.metal);}
function mark(g,p,m){box(g,[.38,.20,.024],p,m.dark);box(g,[.32,.14,.012],[p[0],p[1],p[2]+.018],m.mark);box(g,[.045,.09,.014],[p[0]-.05,p[1],p[2]+.028],m.dark);box(g,[.065,.09,.014],[p[0]+.05,p[1],p[2]+.028],m.dark);}
function hull(root,m){const g=new THREE.Group();root.add(g);profile(g,[[-3.42,.88],[-3.12,1.55],[-2.5,1.86],[2.25,1.86],[3.12,1.42],[3.48,.88]],3.08,m.hull,.1);box(g,[5.9,.45,2.78],[0,.86,0],m.dark);box(g,[4.66,.12,2.74],[-.12,1.82,0],m.edge);profile(g,[[2.4,1.03],[3.52,.88],[3.19,1.43],[2.83,1.58]],2.72,m.armor,.04);box(g,[.27,.3,2.94],[3.32,.76,0],m.dark,[0,0,-.2]);
 for(const s of [-1,1]){const z=s*1.67;box(g,[4.95,.34,.2],[-.04,1.26,z],m.dark);for(let i=0;i<8;i++){const x=-2.16+i*.59;box(g,[.53,.5,.15],[x,1.1,z+s*.07],i%2?m.hull:m.armor,[0,0,i===0?-.09:i===7?.09:0]);bolt(g,[x-.17,1.29,z+s*.15],m);bolt(g,[x+.17,1.29,z+s*.15],m);}for(let i=0;i<4;i++){const x=-2.1+i*1.3;handle(g,[x-.11,1.73,s*1.52],[x+.11,1.73,s*1.52],m.metal);}box(g,[.32,.44,.2],[-2.98,.88,z],m.rubber,[0,0,-.12]);box(g,[.32,.42,.2],[2.98,.87,z],m.rubber,[0,0,.12]);for(let i=0;i<5;i++)box(g,[.3,.035,.018],[-2.1+i*.92,.9,s*1.79],m.dust,[0,0,(i%2?1:-1)*.06]);}
 box(g,[1.55,.12,2.18],[-2.25,1.91,0],m.dark);grille(g,-2.25,1.99,.58,1.05,.64,m);grille(g,-2.25,1.99,-.58,1.05,.64,m);
 for(const s of [-1,1]){box(g,[.6,.16,.1],[-1.05,1.92,s*1.12],m.edge,[0,0,.08]);cyl(g,.15,.11,[-2.9,1.89,s*.98],m.metal);box(g,[.25,.18,.14],[-3.33,1.09,s*1.18],m.tail);box(g,[.26,.2,.34],[3.02,1.51,s*1.23],m.dark,[0,0,.1]);cyl(g,.095,.12,[3.15,1.53,s*1.23],m.lamp,[0,0,Math.PI/2],16);box(g,[.34,.06,.12],[3.17,1.65,s*1.23],m.metal);mark(g,[2.45,1.65,s*1.565],m);for(let i=0;i<4;i++)bolt(g,[2.48+i*.13,1.57,s*1.46],m,.022);box(g,[.82,.34,.64],[-2.65,1.57,s*1.1],m.armor);box(g,[.72,.05,.68],[-2.65,1.76,s*1.1],m.dark);for(let i=0;i<3;i++)bolt(g,[-2.93+i*.28,1.63,s*1.44],m,.023);}
 return g;}
function turret(root,m){const p=new THREE.Group();p.position.set(-.05,1.87,0);root.add(p);cyl(p,1.39,.23,[0,.08,0],m.dark,[0,0,0],48);cyl(p,1.27,.15,[0,.22,0],m.metal,[0,0,0],48);cyl(p,1.17,.12,[0,.32,0],m.edge,[0,0,0],48);for(let i=0;i<24;i++){const a=i/24*Math.PI*2;cyl(p,.025,.025,[Math.cos(a)*1.28,.32,Math.sin(a)*1.28],m.bolt,[0,0,0],8);}
 profile(p,[[-1.8,.28],[-1.56,.81],[-.98,1.04],[.95,.98],[1.65,.65],[1.92,.3]],2.55,m.hull,.12);box(p,[2.15,.11,1.66],[-.05,1.06,0],m.armor,[0,0,.015]);
 for(const s of [-1,1]){profile(p,[[-.75,.42],[-.42,.88],[.88,.82],[1.5,.48],[1.45,.22],[-.62,.22]],.3,m.edge,.035).position.z=s*1.12;box(p,[.52,.43,.2],[.82,.66,s*1.23],m.dark,[0,0,s*-.12]);box(p,[.38,.3,.11],[.84,.69,s*1.36],m.armor,[0,0,s*-.12]);for(let i=0;i<5;i++)bolt(p,[-.52+i*.3,.62,s*1.31],m,.023);box(p,[.25,.16,.18],[-1.05,.9,s*.92],m.dark);box(p,[.17,.075,.12],[-1.05,.92,s*1.025],m.glass);}
 // Barrel-like part is a cosmetic, nonfunctional exterior prop.
 cyl(p,.35,.58,[1.63,.67,0],m.dark,[0,0,-Math.PI/2],32);cyl(p,.27,.18,[1.95,.67,0],m.edge,[0,0,-Math.PI/2],32);cyl(p,.155,2.62,[3.2,.68,0],m.metal,[0,0,-Math.PI/2],24);cyl(p,.185,.48,[2.62,.68,0],m.dark,[0,0,-Math.PI/2],24);cyl(p,.175,.09,[4.44,.68,0],m.edge,[0,0,-Math.PI/2],24);cyl(p,.195,.16,[4.56,.68,0],m.dark,[0,0,-Math.PI/2],24);cyl(p,.135,.012,[4.65,.68,0],m.rubber,[0,0,-Math.PI/2],24);
 cyl(p,.52,.22,[-.7,1.2,-.15],m.dark,[0,0,0],32);cyl(p,.42,.18,[-.7,1.36,-.15],m.armor,[0,0,0],32);hatch(p,[-.72,1.49,-.15],.57,m);hatch(p,[-1.22,1.16,.6],.48,m);hatch(p,[-1.22,1.16,-.6],.48,m);
 box(p,[.7,.25,.52],[.05,1.23,.78],m.dark);box(p,[.52,.14,.38],[.05,1.38,.78],m.edge);box(p,[.35,.1,.13],[.05,1.49,.99],m.glass);box(p,[.45,.2,.42],[.85,1.14,-.6],m.dark);box(p,[.29,.09,.12],[.85,1.25,-.6],m.glass);
 for(const s of [-1,1]){for(let i=0;i<3;i++){const x=-.3+i*.58;handle(p,[x-.1,.79,s*1.3],[x+.1,.79,s*1.3],m.metal);}for(let i=0;i<6;i++)bolt(p,[-.85+i*.31,.5,s*1.27],m,.022);box(p,[.52,.19,.16],[-1.25,.62,s*1.19],m.dark,[0,0,s*-.08]);tube(p,[[-2.1,.62,s*.85],[-2.16,.88,s*.85],[-1.55,.88,s*.85],[-1.48,.62,s*.85]],.024,m.metal,false,16);tube(p,[[-1.38,.98,s*.52],[-1.42,1.52,s*.58],[-1.46,2.08,s*.62]],.012,m.metal,false,18);}
 box(p,[.78,.16,1.85],[-1.83,.55,0],m.dark);mark(p,[-.05,1.13,1.3],m);return p;}
export function createMBT(options={}){const key=options.paint||'field',m=materials(key),group=new THREE.Group();group.name='MBT-01 Bastion';group.scale.setScalar(options.scale||1);hull(group,m);track(group,1,m);track(group,-1,m);const turretPivot=turret(group,m);box(group,[.72,.32,.62],[-2.58,2.03,.02],m.armor);box(group,[.54,.05,.48],[-2.58,2.22,.02],m.dark);handle(group,[-2.86,2.22,-.19],[-2.3,2.22,-.19],m.metal,.02);group.traverse(o=>{if(o.isMesh){o.userData.gameAssetPart=true;o.frustumCulled=true;}});return{group,turretPivot,paint:key,materials:m,setTurretRotation(deg){turretPivot.rotation.y=THREE.MathUtils.degToRad(deg);},dispose(){group.traverse(o=>{if(o.isMesh)o.geometry?.dispose();});Object.values(m).forEach(v=>v.dispose());}};}


// MBT-02 "Sentinel": a second, deliberately distinct fictional vehicle silhouette.
function sentinelTrack(g,side,m){
  const z=side*1.72;
  const pts=[[-2.72,.69,z],[-2.58,.30,z],[-2.22,.16,z],[2.12,.16,z],[2.55,.30,z],[2.74,.69,z],[2.56,1.10,z],[2.12,1.22,z],[-2.12,1.22,z],[-2.56,1.08,z]];
  const curve=new THREE.CatmullRomCurve3(pts.map(vec),true,'centripetal');
  const belt=new THREE.Mesh(new THREE.TubeGeometry(curve,112,.175,10,true),m.track);
  belt.castShadow=belt.receiveShadow=true;g.add(belt);
  for(let i=0;i<48;i++){
    const p=curve.getPointAt(i/48),v=curve.getTangentAt(i/48),a=Math.atan2(v.y,v.x);
    box(g,[.235,.12,.68],[p.x,p.y,z+side*.02],i%5===0?m.trackAlt:m.track,[0,0,a]);
    box(g,[.105,.035,.44],[p.x,p.y+.067,z+side*.02],m.dark,[0,0,a]);
  }
  [-1.88,-1.13,-.38,.38,1.13,1.88].forEach((x,i)=>{
    const r=i===0||i===5?.46:.425;
    cyl(g,r,.24,[x,.66,z+side*.07],m.wheel,[Math.PI/2,0,0],28);
    cyl(g,r*.72,.27,[x,.66,z+side*.19],m.wheelInner,[Math.PI/2,0,0],24);
    cyl(g,r*.28,.285,[x,.66,z+side*.23],m.hub,[Math.PI/2,0,0],18);
    cyl(g,r*.13,.30,[x,.66,z+side*.25],m.bolt,[Math.PI/2,0,0],12);
    for(let j=0;j<10;j++){const a=j*Math.PI*2/10;ball(g,.019,[x+Math.cos(a)*r*.49,.66+Math.sin(a)*r*.49,z+side*.265],m.bolt,[1,1,.65]);}
  });
  [-1.48,0,1.48].forEach(x=>cyl(g,.145,.19,[x,1.13,z],m.wheelInner,[Math.PI/2,0,0],18));
}
function sentinelHull(root,m){
  const g=new THREE.Group();root.add(g);
  profile(g,[[-3.5,.83],[-3.32,1.29],[-2.93,1.65],[2.36,1.65],[3.18,1.36],[3.48,.88]],3.08,m.hull,.11);
  box(g,[5.8,.34,2.72],[-.02,.88,0],m.dark);
  profile(g,[[-3.40,1.02],[-3.18,1.48],[-2.56,1.73],[-1.66,1.73],[-1.38,1.58]],2.70,m.armor,.045);
  profile(g,[[1.22,1.62],[2.55,1.55],[3.42,.91],[3.04,1.34],[2.40,1.48]],2.65,m.edge,.045);
  box(g,[3.6,.12,2.50],[-.25,1.72,0],m.edge);
  for(const s of [-1,1]){
    const z=s*1.69;
    box(g,[5.18,.30,.19],[-.02,1.25,z],m.dark);
    for(let i=0;i<7;i++){
      const x=-2.48+i*.77;
      profile(g,[[x-.30,.91],[x-.24,1.43],[x+.22,1.48],[x+.31,.94]],.14,m.armor,.018).position.z=z+s*.10;
      bolt(g,[x-.15,1.39,z+s*.20],m,.025);bolt(g,[x+.15,1.39,z+s*.20],m,.025);
    }
    box(g,[.42,.31,.16],[-2.92,.92,z+s*.10],m.rubber,[0,0,-.14]);
    box(g,[.42,.31,.16],[2.93,.92,z+s*.10],m.rubber,[0,0,.14]);
    for(let i=0;i<5;i++)box(g,[.42,.055,.025],[-1.88+i*.92,1.04,z+s*.205],m.dark,[0,0,(i%2?1:-1)*.035]);
    // Low-profile stowage rails and tie-down handles.
    handle(g,[-2.05,1.78,s*1.27],[-1.58,1.78,s*1.27],m.metal);
    handle(g,[1.30,1.73,s*1.28],[1.78,1.73,s*1.28],m.metal);
    box(g,[.48,.36,.40],[-2.63,1.56,s*1.03],m.armor);
    box(g,[.40,.055,.34],[-2.63,1.76,s*1.03],m.dark);
    for(let i=0;i<3;i++)bolt(g,[-2.78+i*.15,1.63,s*1.25],m,.022);
    // Paired front lamps and rear marker blocks.
    box(g,[.22,.20,.12],[3.15,1.20,s*1.19],m.dark);
    box(g,[.12,.12,.07],[3.23,1.22,s*1.25],m.lamp);
    box(g,[.25,.18,.12],[-3.18,1.13,s*1.20],m.dark);
    box(g,[.13,.12,.07],[-3.27,1.15,s*1.25],m.tail);
  }
  // Engine access deck with recessed vent panels and repeated louvre strips.
  box(g,[1.72,.10,2.18],[-2.22,1.77,0],m.dark);
  for(const s of [-1,1]){
    box(g,[1.12,.045,.78],[-2.22,1.84,s*.53],m.armor);
    for(let i=0;i<8;i++)box(g,[.88,.025,.045],[-2.22,1.88,-.25+i*.075*s],m.metal);
  }
  for(let i=0;i<5;i++)box(g,[.20,.11,1.35],[1.83+i*.18,1.69,0],m.dark);
  box(g,[.62,.22,2.12],[-3.06,1.42,0],m.armor);
  for(const s of [-1,1]){
    cyl(g,.13,.16,[-3.28,1.36,s*.83],m.metal,[Math.PI/2,0,0],16);
    tube(g,[[-3.34,.93,s*1.05],[-3.52,.75,s*1.05],[-3.42,.66,s*1.05]],.035,m.metal,false,10);
    mark(g,[2.55,1.50,s*1.49],m);
  }
  // Front glacis access plates and small panel hardware.
  box(g,[.62,.08,1.88],[2.63,1.56,0],m.dark,[0,0,-.16]);
  for(let s of [-1,1])for(let i=0;i<4;i++)bolt(g,[2.42+i*.14,1.58,s*1.02],m,.022);
  return g;
}
function sentinelTurret(root,m){
  const p=new THREE.Group();p.position.set(-.10,1.75,0);root.add(p);
  cyl(p,1.43,.23,[0,.08,0],m.dark,[0,0,0],48);
  cyl(p,1.33,.14,[0,.22,0],m.metal,[0,0,0],48);
  cyl(p,1.22,.10,[0,.31,0],m.edge,[0,0,0],48);
  for(let i=0;i<28;i++){const a=i/28*Math.PI*2;cyl(p,.022,.026,[Math.cos(a)*1.29,.32,Math.sin(a)*1.29],m.bolt,[0,0,0],8);}
  profile(p,[[-1.92,.28],[-1.63,.77],[-1.06,1.18],[.66,1.18],[1.57,.82],[1.93,.32]],2.62,m.hull,.13);
  box(p,[2.44,.12,1.72],[-.03,1.18,0],m.armor,[0,0,-.015]);
  profile(p,[[-1.52,.78],[-.92,1.27],[.75,1.27],[1.43,.83],[.96,.76],[-1.20,.76]],2.35,m.edge,.035);
  for(const s of [-1,1]){
    profile(p,[[-1.28,.38],[-.88,.94],[.84,.91],[1.48,.48],[1.25,.22],[-1.1,.22]],.26,m.armor,.035).position.z=s*1.17;
    for(let i=0;i<6;i++)bolt(p,[-.98+i*.36,.59,s*1.32],m,.022);
    box(p,[.43,.32,.16],[-1.31,.78,s*1.10],m.dark);
    box(p,[.28,.12,.08],[-1.31,.84,s*1.20],m.glass);
    // Compact side-mounted sensor cheek.
    box(p,[.40,.24,.22],[.91,.91,s*1.22],m.dark);
    box(p,[.22,.12,.08],[.91,.93,s*1.35],m.glass);
    handle(p,[-.52,.83,s*1.36],[-.18,.83,s*1.36],m.metal);
  }
  // Main barrel is a static visual prop with layered collar geometry.
  cyl(p,.38,.52,[1.58,.70,0],m.dark,[0,0,-Math.PI/2],32);
  cyl(p,.29,.20,[1.91,.70,0],m.edge,[0,0,-Math.PI/2],32);
  cyl(p,.17,2.78,[3.31,.70,0],m.metal,[0,0,-Math.PI/2],24);
  cyl(p,.20,.40,[2.65,.70,0],m.dark,[0,0,-Math.PI/2],24);
  cyl(p,.19,.10,[4.66,.70,0],m.edge,[0,0,-Math.PI/2],24);
  cyl(p,.20,.15,[4.78,.70,0],m.dark,[0,0,-Math.PI/2],24);
  // Commander cupola with a nonfunctional observation-sensor module.
  cyl(p,.48,.20,[-.88,1.30,-.30],m.dark,[0,0,0],32);
  cyl(p,.39,.17,[-.88,1.44,-.30],m.armor,[0,0,0],32);
  hatch(p,[-1.32,1.40,.42],.48,m);
  hatch(p,[-1.32,1.40,-.93],.48,m);
  cyl(p,.18,.20,[-.82,1.62,-.30],m.metal,[0,0,0],20);
  box(p,[.54,.36,.40],[-.83,1.92,-.30],m.dark);
  box(p,[.44,.28,.34],[-.83,2.12,-.30],m.armor);
  box(p,[.22,.12,.08],[-.60,2.13,-.30],m.glass);
  box(p,[.12,.10,.25],[-.83,2.29,-.30],m.edge);
  for(const side of [-1,1]){
    box(p,[.08,.16,.12],[-1.08,2.04,-.30+side*.17],m.dark);
  }
  // Roof details, rear bustle, handles, and aerials.
  box(p,[.90,.24,1.42],[-1.82,.59,0],m.dark);
  box(p,[.78,.10,1.30],[-1.86,.76,0],m.armor);
  for(const s of [-1,1]){
    tube(p,[[-2.18,.57,s*.65],[-2.22,.94,s*.65],[-1.54,.94,s*.65],[-1.48,.57,s*.65]],.025,m.metal,false,16);
    tube(p,[[-1.58,1.02,s*.58],[-1.60,1.52,s*.60],[-1.63,2.02,s*.62]],.012,m.metal,false,18);
  }
  for(let i=0;i<8;i++)bolt(p,[-.45+i*.22,1.30,1.20],m,.021);
  mark(p,[.12,1.29,1.32],m);
  return p;
}
export function createMBT02(options={}){
  const key=options.paint||'field',m=materials(key),group=new THREE.Group();
  group.name='MBT-02 Sentinel';group.scale.setScalar(options.scale||1);
  sentinelHull(group,m);sentinelTrack(group,1,m);sentinelTrack(group,-1,m);
  const turretPivot=sentinelTurret(group,m);
  group.traverse(o=>{if(o.isMesh){o.userData.gameAssetPart=true;o.frustumCulled=true;}});
  return{
    group,turretPivot,paint:key,name:'MBT-02 Sentinel',
    setTurretRotation(degrees){turretPivot.rotation.y=THREE.MathUtils.degToRad(degrees);},
    dispose(){group.traverse(o=>{if(o.isMesh)o.geometry?.dispose();});Object.values(m).forEach(v=>v.dispose());}
  };
}


// MBT-04 Frontier: fictional protected 6x6 troop carrier.
// Roof modules are sealed, nonfunctional visual cargo props.
function visualWheel(g,x,z,side,m,r=.47){
  cyl(g,r,.27,[x,.66,z],m.rubber,[Math.PI/2,0,0],32);
  cyl(g,r*.86,.285,[x,.66,z+side*.012],m.dark,[Math.PI/2,0,0],32);
  cyl(g,r*.72,.30,[x,.66,z+side*.025],m.wheelInner,[Math.PI/2,0,0],28);
  cyl(g,r*.50,.315,[x,.66,z+side*.04],m.hub,[Math.PI/2,0,0],22);
  cyl(g,r*.20,.33,[x,.66,z+side*.055],m.bolt,[Math.PI/2,0,0],14);
  // Small, repeated tread blocks make the tire read as rubber rather than a smooth cylinder.
  for(let i=0;i<20;i++){
    const a=i*Math.PI/10;
    box(g,[.12,.065,.24],[x+Math.cos(a)*(r+.008),.66+Math.sin(a)*(r+.008),z+side*.012],m.rubber,[0,0,a+Math.PI/2]);
  }
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    ball(g,.021,[x+Math.cos(a)*r*.40,.66+Math.sin(a)*r*.40,z+side*.19],m.bolt,[1,1,.7]);
  }
}
function buildFrontier(root,m){
  const g=new THREE.Group();root.add(g);
  profile(g,[[-3.55,.9],[-3.35,1.48],[-2.8,2.04],[-2.1,2.18],[2.28,2.18],[3.3,1.68],[3.62,.94]],2.88,m.hull,.11);
  box(g,[5.9,.38,2.56],[-.02,1.02,0],m.dark);
  box(g,[4.9,.12,2.62],[-.05,2.10,0],m.edge);
  profile(g,[[2.5,.95],[3.62,.94],[3.29,1.72],[2.8,1.96]],2.66,m.armor,.05);
  box(g,[.25,.34,2.9],[3.48,.8,0],m.dark,[0,0,-.18]);
  for(const s of [-1,1]){
    const z=s*1.48;
    box(g,[3.3,.12,.12],[-.48,2.14,z],m.dark);
    for(let i=0;i<4;i++){
      const x=-1.58+i*.73;
      box(g,[.40,.32,.09],[x,1.94,s*1.50],m.dark);
      box(g,[.26,.18,.035],[x,1.95,s*1.56],m.glass);
      box(g,[.07,.36,.10],[x-.23,1.94,s*1.50],m.edge);
      box(g,[.07,.36,.10],[x+.23,1.94,s*1.50],m.edge);
    }
    box(g,[5.05,.24,.18],[-.02,1.3,s*1.54],m.dark);
    for(const x of [-2,0,2]){
      box(g,[1.12,.18,.20],[x,1.18,s*1.64],m.armor);
      visualWheel(g,x,s*1.63,s,m);
    }
    for(let i=0;i<4;i++)handle(g,[-2.3+i*1.18,2.22,s*1.34],[-2.06+i*1.18,2.22,s*1.34],m.metal);
    box(g,[.42,.28,.18],[2.92,1.2,s*1.24],m.dark);
    box(g,[.14,.12,.08],[3.02,1.22,s*1.34],m.lamp);
    box(g,[.40,.30,.16],[-3.12,1.06,s*1.44],m.dark);
    box(g,[.16,.12,.08],[-3.2,1.08,s*1.54],m.tail);
  }
  // Broad rear access ramp and hinge housings.
  box(g,[.16,.72,2.16],[-3.55,1.2,0],m.armor,[0,0,-.08]);
  for(const s of [-1,1])cyl(g,.12,.2,[-3.46,.92,s*.88],m.metal);
  // Engine deck, repeated louvres, and service panels.
  box(g,[1.2,.10,1.92],[2.08,1.9,0],m.dark);
  for(const s of [-1,1]){
    grille(g,2.1,1.98,s*.48,.72,.52,m);
    for(let i=0;i<3;i++)bolt(g,[2.5,1.94,s*(.25+i*.2)],m,.02);
  }
  // Two twin-cap sealed mission-pod casings: inert exterior dressing only.
  for(const s of [-1,1]){
    box(g,[1.28,.52,.62],[-1.82,2.34,s*.92],m.dark);
    box(g,[1.16,.40,.54],[-1.82,2.59,s*.92],m.armor);
    for(let i=0;i<2;i++){
      cyl(g,.145,.035,[-2.12+i*.60,2.82,s*.92],m.edge,[0,0,0],20);
      cyl(g,.075,.04,[-2.12+i*.60,2.85,s*.92],m.dark,[0,0,0],16);
    }
    for(let i=0;i<4;i++)bolt(g,[-2.25+i*.28,2.60,s*1.22],m,.019);
  }
  hatch(g,[-.18,2.22,0],.60,m);
  box(g,[.56,.24,.42],[1.10,2.20,0],m.dark);
  box(g,[.34,.12,.25],[1.10,2.34,0],m.glass);
  return g;
}
function frontierSensorTurret(root,m){
  const p=new THREE.Group();p.position.set(.48,2.20,0);root.add(p);
  cyl(p,.94,.18,[0,.06,0],m.dark,[0,0,0],40);
  cyl(p,.82,.12,[0,.19,0],m.metal,[0,0,0],40);
  profile(p,[[-1.18,.18],[-.94,.62],[-.48,.82],[.62,.78],[1,.48],[1.12,.18]],1.72,m.hull,.09);
  box(p,[1.44,.10,1.28],[-.02,.83,0],m.armor);
  box(p,[.52,.34,.50],[-.62,.83,.48],m.dark);
  box(p,[.32,.19,.08],[-.62,.90,.75],m.glass);
  box(p,[.42,.27,.42],[.53,.78,-.48],m.dark);
  box(p,[.26,.14,.08],[.53,.84,-.70],m.glass);
  for(const s of [-1,1]){
    box(p,[.16,.30,.18],[.92,.53,s*.72],m.edge);
    for(let i=0;i<3;i++)bolt(p,[-.45+i*.38,.48,s*.85],m,.02);
  }
  hatch(p,[-.45,.91,-.05],.46,m);
  tube(p,[[-.92,.66,.60],[-1.03,1.20,.62],[-1.08,1.55,.64]],.012,m.metal,false,16);
  mark(p,[.15,.91,.87],m);
  return p;
}

function frontierHullDetails(root,m){
  for(const s of [-1,1]){
    const z=s*1.57,outer=s*1.79;
    // Fine panel outlines, fasteners, utility covers and door-side grab rails.
    for(const x of [-2.12,-.78,.55]){
      box(root,[.76,.38,.045],[x,1.49,z],m.dark);
      box(root,[.68,.30,.025],[x,1.49,z+s*.025],m.armor);
      for(const dx of [-.27,.27])for(const dy of [-.10,.10])bolt(root,[x+dx,1.49+dy,z+s*.05],m,.018);
      box(root,[.055,.24,.025],[x-.36,1.49,z+s*.035],m.edge);
      box(root,[.055,.24,.025],[x+.36,1.49,z+s*.035],m.edge);
    }
    // Sculpted wheel-arch lips and simplified external suspension dress pieces.
    for(const x of [-2,0,2]){
      const pts=[];
      for(let i=0;i<=12;i++){const a=Math.PI*i/12;pts.push([x+Math.cos(a)*.58,.67+Math.sin(a)*.58,outer]);}
      tube(root,pts,.055,m.dark,false,28);
      for(const a of [.25,.72,1.20,1.95,2.42,2.89]){
        bolt(root,[x+Math.cos(a)*.59,.67+Math.sin(a)*.59,outer+s*.025],m,.016);
      }
      tube(root,[[x-.22,.42,s*1.14],[x-.05,.52,s*1.32],[x+.23,.79,s*1.49]],.065,m.metal,false,14);
      tube(root,[[x-.20,.82,s*1.15],[x+.04,.75,s*1.36],[x+.24,.47,s*1.48]],.055,m.dark,false,14);
    }
    // Door hinges, inset latch handles, sill step and mudflaps.
    for(const x of [1.18,2.42]){
      for(const y of [1.62,1.90,2.16]){
        box(root,[.09,.12,.055],[x,y,s*1.53],m.metal);
        bolt(root,[x,y,s*1.57],m,.018);
      }
    }
    box(root,[.50,.10,.34],[1.76,1.30,s*1.60],m.dark);
    for(let i=0;i<4;i++)box(root,[.28,.025,.22],[1.76,1.24-i*.005,s*1.69],m.edge);
    box(root,[.28,.38,.07],[-3.02,.70,s*1.53],m.rubber);
    // External stowage lashing points and narrow reflective strip.
    for(let i=0;i<5;i++){
      const x=-2.55+i*.56;
      handle(root,[x-.08,1.81,s*1.50],[x+.08,1.81,s*1.50],m.metal,.014);
    }
    box(root,[3.12,.08,.025],[.05,1.12,s*1.61],m.mark);
  }
  // Front windscreen, divided glass, grille slats, light guards and tow loops.
  box(root,[.065,.48,1.28],[3.12,1.88,0],m.dark,[0,0,-.28]);
  box(root,[.035,.37,1.12],[3.17,1.90,0],m.glass,[0,0,-.28]);
  box(root,[.04,.42,.035],[3.195,1.90,0],m.edge,[0,0,-.28]);
  box(root,[.08,.38,1.42],[3.49,1.39,0],m.dark);
  for(let i=0;i<7;i++)box(root,[.035,.025,1.24],[3.54,1.24+i*.045,0],m.metal);
  for(const s of [-1,1]){
    box(root,[.10,.25,.32],[3.48,1.02,s*.92],m.dark);
    box(root,[.06,.15,.22],[3.54,1.04,s*.92],m.lamp);
    box(root,[.11,.27,.10],[3.50,1.02,s*1.20],m.edge);
    tube(root,[[3.58,.78,s*.91],[3.82,.56,s*.91],[3.84,.54,s*.70],[3.62,.72,s*.70]],.035,m.metal,true,18);
    // Cab-side glazing and mirror support.
    box(root,[.38,.34,.045],[2.12,1.98,s*1.49],m.dark);
    box(root,[.27,.23,.025],[2.12,1.99,s*1.52],m.glass);
    tube(root,[[2.70,2.36,s*1.35],[2.93,2.48,s*1.62],[3.00,2.60,s*1.67]],.025,m.metal,false,12);
    box(root,[.18,.25,.12],[3.00,2.61,s*1.68],m.dark);
  }
  // Rear ramp perimeter, hinge barrels and latch hardware.
  for(const y of [.94,1.50]){
    box(root,[.035,.045,1.92],[-3.64,y,0],m.dark);
  }
  for(const z of [-.78,0,.78]){
    cyl(root,.085,.30,[-3.66,1.32,z],m.metal,[Math.PI/2,0,0],16);
    box(root,[.09,.18,.20],[-3.64,1.55,z],m.dark);
  }
  for(let i=0;i<6;i++)bolt(root,[-3.64,1.02,-.9+i*.36],m,.02);
  // Pod casing retainers and segmented service covers remain purely cosmetic.
  for(const s of [-1,1]){
    const z=s*.92;
    for(const x of [-2.30,-1.34]){
      box(root,[.12,.10,.70],[x,2.78,z],m.dark);
      box(root,[.08,.08,.62],[x,2.84,z],m.metal);
    }
    for(let i=0;i<3;i++)bolt(root,[-2.15+i*.31,2.79,s*1.23],m,.017);
  }
}
function frontierTurretDetails(p,m){
  // Extra optical housings, hatch hardware, roof fittings and cable guards.
  for(const s of [-1,1]){
    box(p,[.36,.20,.28],[-.82,.87,s*.70],m.dark);
    box(p,[.25,.11,.07],[-.82,.91,s*.86],m.glass);
    box(p,[.26,.13,.16],[.68,.86,s*.62],m.edge);
    for(let i=0;i<4;i++)bolt(p,[-.30+i*.22,.98,s*.74],m,.016);
    tube(p,[[-.12,.88,s*.88],[.06,1.04,s*.91],[.24,1.04,s*.91]],.018,m.metal,false,12);
  }
  for(const x of [-.73,.72]){
    box(p,[.28,.07,.38],[x,1.00,0],m.dark);
    for(const z of [-.12,.12])bolt(p,[x,1.05,z],m,.018);
  }
  box(p,[.44,.11,.30],[.20,1.05,-.42],m.dark);
  box(p,[.25,.07,.18],[.20,1.12,-.42],m.glass);
  tube(p,[[-.98,.72,-.72],[-1.13,1.24,-.76],[-1.15,1.47,-.77]],.012,m.metal,false,16);
}

function frontierCappedUtilityModule(p,m){
  // Sealed, blank-faced turret equipment housing; this is not a weapon or barrel.
  const h=new THREE.Group();
  h.position.set(.94,.82,0);
  p.add(h);
  box(h,[.62,.40,.92],[0,0,0],m.dark);
  box(h,[.10,.33,.82],[.34,0,0],m.armor);
  box(h,[.045,.27,.70],[.405,0,0],m.edge);
  box(h,[.16,.055,.74],[.10,.225,0],m.metal);
  box(h,[.16,.055,.74],[.10,-.225,0],m.metal);
  for(const y of [-.115,.115])for(const z of [-.29,.29])bolt(h,[.438,y,z],m,.018);
  for(const s of [-1,1]){
    box(h,[.18,.16,.08],[-.12,.02,s*.50],m.metal);
    bolt(h,[-.12,.02,s*.55],m,.018);
  }
}

export function createMBT04(options={}){
  const key=options.paint||'field',m=materials(key),group=new THREE.Group();
  group.name='MBT-04 Frontier';group.scale.setScalar(options.scale||1);
  buildFrontier(group,m);
  frontierHullDetails(group,m);
  const turretPivot=frontierSensorTurret(group,m);
  frontierTurretDetails(turretPivot,m);
  frontierCappedUtilityModule(turretPivot,m);
  group.traverse(o=>{if(o.isMesh){o.userData.gameAssetPart=true;o.userData.cosmeticOnly=true;o.frustumCulled=true;}});
  return{group,turretPivot,paint:key,name:'MBT-04 Frontier',
    setTurretRotation(degrees){turretPivot.rotation.y=THREE.MathUtils.degToRad(degrees);},
    dispose(){group.traverse(o=>{if(o.isMesh)o.geometry?.dispose();});Object.values(m).forEach(v=>v.dispose());}};
}

// JLARS: fictional 6x6 airspace-support truck with eight closed cargo canisters.
// The canisters are fixed, inert props with blank lids and no launch hardware.
function buildJLARSCanister(g,x,y,z,m,n){
  box(g,[.58,.66,.48],[x,y,z],m.dark);
  box(g,[.49,.53,.40],[x,y+.02,z],n%2?m.armor:m.edge);
  box(g,[.42,.07,.34],[x,y+.32,z],m.dark);
  for(const s of [-1,1])box(g,[.06,.32,.05],[x+s*.23,y,z],m.metal);
  box(g,[.34,.035,.28],[x,y+.37,z],m.edge);
}

function jlarsDetailPass(root,m){
  const wheelXs=[-2.16,-.14,1.90];
  for(const s of [-1,1]){
    const z=s*1.59;
    // Wheel arch guards, sidewall rings, suspension dress and mud flaps.
    for(const x of wheelXs){
      const pts=[];
      for(let i=0;i<=12;i++){const a=Math.PI*i/12;pts.push([x+Math.cos(a)*.62,.66+Math.sin(a)*.62,z]);}
      tube(root,pts,.065,m.dark,false,26);
      for(const a of [.3,.8,1.3,1.84,2.34,2.84])bolt(root,[x+Math.cos(a)*.62,.66+Math.sin(a)*.62,z+s*.025],m,.016);
      tube(root,[[x-.22,.43,s*1.14],[x-.02,.55,s*1.31],[x+.22,.79,s*1.42]],.06,m.metal,false,14);
      box(root,[.34,.42,.08],[x-.20,.48,s*1.53],m.rubber);
    }
    // Cab door outline, hinges, inset pull handle and access step.
    box(root,[1.05,.045,.025],[2.03,1.86,s*1.31],m.dark);
    box(root,[.045,.78,.025],[1.53,2.21,s*1.31],m.dark);
    box(root,[.045,.78,.025],[2.55,2.21,s*1.31],m.dark);
    box(root,[.055,.17,.045],[2.39,2.11,s*1.35],m.metal);
    box(root,[.055,.09,.055],[2.39,2.11,s*1.39],m.edge);
    for(const y of [1.75,2.13,2.48]){
      box(root,[.07,.12,.05],[1.58,y,s*1.34],m.metal);
      bolt(root,[1.58,y,s*1.38],m,.016);
    }
    box(root,[.72,.10,.38],[1.90,1.48,s*1.43],m.dark);
    for(let i=0;i<5;i++)box(root,[.46,.025,.26],[1.90,1.42,s*(1.48+i*.015)],m.edge);
    // Cargo-bed side rails with evenly spaced mounts and tie-downs.
    box(root,[3.52,.12,.12],[-1.12,2.43,s*1.20],m.dark);
    box(root,[3.50,.07,.07],[-1.12,2.50,s*1.21],m.edge);
    for(let i=0;i<5;i++){
      const x=-2.72+i*.80;
      box(root,[.12,.62,.12],[x,2.08,s*1.17],m.metal);
      handle(root,[x-.13,1.78,s*1.22],[x+.13,1.78,s*1.22],m.metal,.015);
      bolt(root,[x,2.39,s*1.25],m,.018);
    }
    // Rear chassis steps and side toolbox.
    box(root,[.72,.34,.42],[-2.78,1.54,s*.93],m.armor);
    box(root,[.62,.07,.38],[-2.78,1.74,s*.93],m.dark);
    for(let i=0;i<3;i++)bolt(root,[-2.98+i*.20,1.60,s*1.16],m,.018);
    box(root,[.30,.22,.20],[-3.20,1.30,s*1.22],m.dark);
    box(root,[.15,.12,.08],[-3.24,1.33,s*1.34],m.tail);
    // Exhaust cover and raised service access plate.
    box(root,[.46,.28,.22],[.90,1.76,s*1.17],m.dark);
    for(let i=0;i<4;i++)box(root,[.31,.025,.035],[.90,1.79+i*.055,s*1.29],m.metal);
  }
  // Cab windshield divider, twin wipers, roof marker lamps, and front fascia.
  box(root,[.035,.50,.035],[3.22,2.48,0],m.edge);
  tube(root,[[3.24,2.31,-.39],[3.25,2.36,-.12],[3.25,2.36,.15],[3.24,2.31,.39]],.018,m.dark,false,16);
  tube(root,[[3.245,2.25,-.39],[3.255,2.30,-.12],[3.255,2.30,.15],[3.245,2.25,.39]],.018,m.dark,false,16);
  box(root,[.08,.42,1.18],[3.52,1.82,0],m.dark);
  for(let i=0;i<8;i++)box(root,[.035,.025,1.02],[3.57,1.60+i*.055,0],m.metal);
  box(root,[.32,.22,2.70],[3.48,1.16,0],m.edge);
  box(root,[.18,.13,2.58],[3.63,1.17,0],m.dark);
  for(const s of [-1,1]){
    box(root,[.12,.22,.40],[3.50,1.83,s*.91],m.dark);
    box(root,[.08,.15,.30],[3.56,1.84,s*.91],m.lamp);
    box(root,[.16,.10,.35],[3.44,2.91,s*.90],m.dark);
    box(root,[.11,.07,.25],[3.52,2.92,s*.90],m.lamp);
    tube(root,[[3.28,2.57,s*1.24],[3.52,2.65,s*1.50],[3.56,2.78,s*1.53]],.026,m.metal,false,12);
    box(root,[.18,.20,.14],[3.56,2.80,s*1.55],m.dark);
    // Mirror bracket bolts and cab-side seam.
    bolt(root,[3.55,2.77,s*1.64],m,.016);
    box(root,[.05,.80,.025],[1.40,2.14,s*1.29],m.dark);
  }
  // Exhaust stack cover, flatbed deck seams and container restraints.
  for(let i=0;i<6;i++){
    box(root,[.035,.025,1.76],[-2.75+i*.58,1.60,0],m.metal);
  }
  for(const x of [-2.35,-1.54,-.73,.08]){
    for(const z of [-.48,.48]){
      for(const dx of [-.20,.20])bolt(root,[x+dx,2.37,z],m,.017);
      box(root,[.12,.09,.52],[x,2.43,z],m.dark);
    }
  }
  // Rear bumper, step plate and paired marker clusters.
  box(root,[.24,.28,2.66],[-3.38,1.20,0],m.dark);
  box(root,[.14,.12,2.48],[-3.52,1.23,0],m.edge);
  for(const s of [-1,1]){
    box(root,[.18,.22,.12],[-3.56,1.42,s*.94],m.tail);
    box(root,[.58,.08,.56],[-3.10,.98,s*.80],m.dark);
  }
}

function jlarsRealismPass(root,m){
  // More dimensional utility-truck running gear and underbody dressing.
  for(const x of [-2.16,-.14,1.90]){
    cyl(root,.18,.30,[x,.66,0],m.dark,[Math.PI/2,0,0],20);
    box(root,[.18,.16,2.50],[x,.34,0],m.dark);
    box(root,[.46,.12,2.34],[x,.22,0],m.metal);
    for(const side of [-1,1]){
      for(let k=0;k<10;k++){
        const a=k*Math.PI/5;
        box(root,[.10,.07,.035],[x+Math.cos(a)*.25,.66+Math.sin(a)*.25,side*1.75],m.metal);
      }
    }
  }
  // Front cab detailing: roof marker lamps, door glazing seals and grab handles.
  for(const side of [-1,1]){
    for(let i=0;i<3;i++){
      box(root,[.20,.075,.09],[1.72+i*.48,3.015,side*.83],m.lamp);
    }
    box(root,[.36,.055,.045],[2.00,2.13,side*1.325],m.dark);
    box(root,[.14,.06,.055],[2.37,2.14,side*1.345],m.metal);
    handle(root,[1.45,2.12,side*1.32],[1.45,2.38,side*1.32],m.metal,.018);
    // Reinforced cab step and lower sill.
    box(root,[.84,.10,.34],[1.94,1.42,side*1.48],m.dark);
    for(let j=0;j<5;j++)box(root,[.12,.025,.22],[1.60+j*.17,1.485,side*1.49],m.edge);
    // Cab-side protective corner strip.
    box(root,[.09,.68,.10],[3.33,2.03,side*1.18],m.dark);
    box(root,[.035,.48,.04],[3.39,2.03,side*1.22],m.edge);
  }
  // Front fascia depth, headlamp bezels, towing eyes and bumper corner caps.
  box(root,[.12,.48,1.72],[3.57,1.77,0],m.dark);
  for(const side of [-1,1]){
    box(root,[.10,.24,.42],[3.64,1.83,side*.91],m.dark);
    box(root,[.06,.15,.30],[3.70,1.84,side*.91],m.lamp);
    cyl(root,.075,.10,[3.72,1.30,side*1.05],m.metal,[0,0,Math.PI/2],16);
    box(root,[.28,.10,.16],[3.55,1.02,side*1.08],m.dark);
  }
  // Flatbed frame cross-members, corner brackets, and restrained cargo rails.
  for(let i=0;i<6;i++){
    const x=-2.72+i*.55;
    box(root,[.09,.16,2.30],[x,1.52,0],m.dark);
    for(const side of [-1,1]){
      box(root,[.22,.20,.08],[x,1.76,side*1.23],m.edge);
      bolt(root,[x,1.78,side*1.29],m,.018);
    }
  }
  // Additional tie-down loops and protective corners around the sealed cargo.
  for(const x of [-2.55,-1.70,-.85,0]){
    for(const side of [-1,1]){
      handle(root,[x-.10,1.75,side*1.15],[x+.10,1.75,side*1.15],m.metal,.018);
      box(root,[.12,.20,.10],[x,2.47,side*1.15],m.dark);
    }
  }
  // Rear utility details: mudflap mounts, tow fittings and service lights.
  box(root,[.18,.24,2.54],[-3.46,1.05,0],m.dark);
  for(const side of [-1,1]){
    box(root,[.12,.44,.42],[-2.96,.72,side*1.10],m.rubber);
    box(root,[.16,.18,.18],[-3.53,1.48,side*.98],m.tail);
    cyl(root,.085,.10,[-3.62,1.05,side*.88],m.metal,[0,0,Math.PI/2],16);
  }
  // Passive equipment housing seams and protective brackets.
  box(root,[.68,.055,.56],[2.08,3.43,0],m.dark);
  for(const side of [-1,1]){
    box(root,[.08,.28,.08],[2.08,3.25,side*.30],m.metal);
    bolt(root,[2.08,3.45,side*.24],m,.018);
  }
}

export function createJLARS(options={}){
  const key=options.paint||'field',m=materials(key),group=new THREE.Group();
  group.name='JLARS Airspace Support Truck';group.scale.setScalar(options.scale||1);
  box(group,[6.5,.62,2.48],[-.05,1,0],m.dark);
  box(group,[6.1,.20,2.50],[-.1,1.34,0],m.hull);
  box(group,[3.15,.15,2.42],[-1.56,1.48,0],m.edge);
  for(const s of [-1,1]){
    for(const x of [-2.16,-.14,1.9])visualWheel(group,x,s*1.40,s,m,.50);
    box(group,[5.5,.2,.18],[-.12,1.58,s*1.34],m.dark);
    for(let i=0;i<4;i++)bolt(group,[-2.25+i*.6,1.57,s*1.46],m,.022);
  }
  // Cab, windscreen, side glass, mirrors and heavy bumper.
  profile(group,[[1.08,1.44],[1.17,2.52],[1.57,2.98],[3.02,2.98],[3.48,2.52],[3.54,1.46]],2.48,m.hull,.09);
  box(group,[1.88,.14,2.36],[2.30,2.92,0],m.edge);
  box(group,[.10,.68,1.02],[3.12,2.46,0],m.dark,[0,0,-.18]);
  box(group,[.06,.46,.82],[3.18,2.48,0],m.glass,[0,0,-.18]);
  for(const s of [-1,1]){
    box(group,[.56,.52,.08],[2.10,2.40,s*1.255],m.dark);
    box(group,[.42,.34,.04],[2.10,2.43,s*1.305],m.glass);
    box(group,[.48,.10,.12],[2.10,2.78,s*1.26],m.edge);
    box(group,[.10,.42,.15],[2.48,2.42,s*1.31],m.dark);
    box(group,[.28,.18,.12],[1.55,2.02,s*1.34],m.dark);
    box(group,[.13,.10,.08],[1.57,2.04,s*1.42],m.lamp);
    tube(group,[[2.90,2.23,s*1.28],[3.30,2.30,s*1.58],[3.38,2.48,s*1.58]],.025,m.metal,false,12);
    box(group,[.18,.18,.12],[-3.20,1.36,s*1.10],m.tail);
    box(group,[.56,.28,.36],[-2.90,1.62,s*.83],m.armor);
  }
  box(group,[.28,.34,2.62],[3.44,1.24,0],m.dark);
  box(group,[.12,.22,2.45],[3.58,1.25,0],m.edge);
  box(group,[.65,.15,2.10],[1.54,1.63,0],m.dark);
  // Eight sealed cargo cases arranged in two rows of four on the flatbed.
  [-2.35,-1.54,-.73,.08].forEach((x,i)=>[-.48,.48].forEach((z,j)=>buildJLARSCanister(group,x,2.02,z,m,i+j*4)));
  box(group,[3.55,.16,1.72],[-1.14,1.68,0],m.dark);
  for(const s of [-1,1])for(let i=0;i<4;i++){
    const x=-2.58+i*.88;
    box(group,[.11,.68,.10],[x,2.03,s*.94],m.metal);
    handle(group,[x-.16,1.78,s*1.02],[x+.16,1.78,s*1.02],m.metal,.016);
  }
  // Passive sensor mast and housing; no tracking or engagement systems.
  box(group,[.58,.24,.48],[2.08,3.12,0],m.dark);
  box(group,[.38,.14,.32],[2.08,3.30,0],m.armor);
  box(group,[.26,.10,.20],[2.08,3.40,0],m.glass);
  cyl(group,.055,.42,[1.45,3.24,0],m.metal,[0,0,0],12);
  ball(group,.105,[1.45,3.46,0],m.edge,[1,.75,1]);
  jlarsDetailPass(group,m);
  jlarsRealismPass(group,m);
  group.traverse(o=>{if(o.isMesh){o.userData.gameAssetPart=true;o.userData.cosmeticOnly=true;o.frustumCulled=true;}});
  return{group,turretPivot:null,paint:key,name:'JLARS Airspace Support Truck',
    setTurretRotation(){},dispose(){group.traverse(o=>{if(o.isMesh)o.geometry?.dispose();});Object.values(m).forEach(v=>v.dispose());}};
}

// LTV-05 Pathfinder: fictional, non-weaponized 4x4 light utility transport.
export function createLTV05(options={}){
  const key=options.paint||'field',m=materials(key),group=new THREE.Group();
  group.name='LTV-05 Pathfinder';group.scale.setScalar(options.scale||1);

  // Ladder-frame chassis, protective lower body and compact front bonnet.
  box(group,[4.35,.34,1.72],[0,.79,0],m.dark);
  box(group,[3.92,.16,1.92],[0,1.02,0],m.metal);
  profile(group,[[-2.25,.72],[-2.16,1.18],[-1.62,1.44],[1.62,1.44],[2.16,1.16],[2.28,.72]],1.92,m.hull,.075);
  box(group,[1.18,.24,1.92],[1.42,1.48,0],m.armor);
  box(group,[.88,.08,1.76],[1.48,1.62,0],m.edge);
  box(group,[.58,.07,1.48],[1.42,1.68,0],m.dark);
  for(const side of [-1,1]){
    box(group,[.06,.26,.62],[1.55,1.70,side*.59],m.metal);
    box(group,[.07,.20,.12],[1.86,1.48,side*.72],m.dark);
    box(group,[.05,.13,.08],[1.90,1.49,side*.77],m.lamp);
  }

  // Four-wheel running gear with visible hubs, tread, arches and suspension dressing.
  for(const side of [-1,1]){
    const z=side*1.03,outer=side*1.22;
    for(const x of [-1.43,1.38]){
      visualWheel(group,x,z,side,m,.49);
      const pts=[];
      for(let i=0;i<=14;i++){
        const a=Math.PI*i/14;
        pts.push([x+Math.cos(a)*.59,.66+Math.sin(a)*.59,outer]);
      }
      tube(group,pts,.055,m.dark,false,28);
      tube(group,[[x-.24,.43,side*.78],[x-.08,.60,side*.92],[x+.20,.86,side*1.02]],.055,m.metal,false,14);
      tube(group,[[x-.18,.86,side*.80],[x+.02,.76,side*.94],[x+.22,.48,side*1.02]],.045,m.dark,false,14);
      for(const a of [.35,.85,1.35,1.80,2.30,2.80]){
        bolt(group,[x+Math.cos(a)*.60,.66+Math.sin(a)*.60,outer+side*.035],m,.016);
      }
    }
    // Side protection, lower sill and two access steps.
    box(group,[2.22,.14,.12],[-.05,1.04,side*1.02],m.dark);
    box(group,[1.10,.11,.30],[-.08,.83,side*1.14],m.edge);
    for(let i=0;i<5;i++)box(group,[.16,.025,.22],[-.48+i*.20,.90,side*1.15],m.dark);
    // Four-door lower panels, window glass, seals and handles.
    for(const x of [-.66,.40]){
      box(group,[.92,.57,.075],[x,1.40,side*.975],m.armor);
      box(group,[.76,.42,.035],[x,2.02,side*.965],m.glass);
      box(group,[.82,.045,.05],[x,2.25,side*.97],m.dark);
      box(group,[.82,.045,.05],[x,1.79,side*.97],m.dark);
      box(group,[.045,.49,.05],[x-.43,2.02,side*.97],m.edge);
      box(group,[.045,.49,.05],[x+.43,2.02,side*.97],m.edge);
      box(group,[.20,.055,.05],[x+.24,1.49,side*1.02],m.dark);
      box(group,[.13,.035,.035],[x+.24,1.50,side*1.05],m.metal);
      for(const y of [1.23,1.55,1.76]){
        box(group,[.07,.10,.05],[x-.40,y,side*1.02],m.metal);
      }
    }
    // Door pillars, mirror arms, and mirror housings.
    tube(group,[[.88,1.38,side*.91],[.88,2.43,side*.91],[.65,2.56,side*.91]],.055,m.dark,false,14);
    tube(group,[[.04,1.38,side*.93],[.04,2.55,side*.93]],.045,m.metal,false,12);
    tube(group,[[.98,2.03,side*.97],[1.18,2.15,side*1.22],[1.35,2.15,side*1.22]],.028,m.metal,false,12);
    box(group,[.28,.20,.12],[1.35,2.16,side*1.22],m.dark);
    box(group,[.19,.12,.05],[1.37,2.17,side*1.29],m.glass);
    // Rear quarter panel and tail lamps.
    box(group,[.46,.48,.07],[-1.77,1.36,side*.98],m.hull);
    box(group,[.18,.32,.10],[-2.14,1.34,side*1.00],m.dark);
    box(group,[.11,.22,.07],[-2.20,1.37,side*1.06],m.tail);
    mark(group,[-1.73,1.37,side*1.03],m);
  }

  // Front face: divided grille, lamps, guards and recovery fittings.
  box(group,[.10,.58,1.02],[2.20,1.14,0],m.dark);
  for(let i=0;i<7;i++)box(group,[.045,.035,.82],[2.26,.89+i*.075,0],m.metal);
  for(const side of [-1,1]){
    box(group,[.12,.28,.36],[2.20,1.48,side*.72],m.dark);
    box(group,[.06,.18,.25],[2.28,1.49,side*.72],m.lamp);
    box(group,[.10,.10,.37],[2.22,1.76,side*.72],m.edge);
    box(group,[.28,.11,.16],[2.24,.85,side*.87],m.metal);
    cyl(group,.075,.12,[2.34,.91,side*.91],m.metal,[0,0,Math.PI/2],16);
  }
  box(group,[.24,.22,2.18],[2.28,.77,0],m.dark);
  box(group,[.14,.12,1.96],[2.42,.77,0],m.edge);
  // Windscreen, wipers and upper frame.
  profile(group,[[.58,1.48],[.78,2.39],[.90,2.44],[.76,1.48]],1.78,m.dark,.02);
  profile(group,[[.65,1.56],[.82,2.30],[.86,2.31],[.75,1.56]],1.60,m.glass,.01);
  box(group,[.09,.07,1.88],[.78,2.42,0],m.metal);
  for(const side of [-1,1]){
    tube(group,[[.73,1.72,side*.46],[.76,1.84,side*.46],[.79,1.91,side*.46]],.018,m.dark,false,10);
  }
  // Open upper cabin with reinforced roll cage and a short weather canopy.
  for(const side of [-1,1]){
    tube(group,[[-1.18,1.56,side*.83],[-1.18,2.48,side*.83],[-.92,2.62,side*.83],[.55,2.62,side*.83],[.78,2.43,side*.83]],.055,m.dark,false,22);
    tube(group,[[-1.12,2.56,side*.83],[.56,2.56,side*.83]],.035,m.metal,false,14);
  }
  tube(group,[[-1.18,2.48,-.83],[-1.18,2.48,.83]],.055,m.dark,false,12);
  tube(group,[[.78,2.43,-.83],[.78,2.43,.83]],.055,m.dark,false,12);
  box(group,[1.36,.10,1.56],[-.48,2.54,0],m.dark);
  box(group,[.82,.05,1.42],[-.50,2.61,0],m.armor);

  // Four interior seats, headrests, dashboard and steering controls.
  box(group,[.48,.18,1.72],[.12,1.20,0],m.dark);
  for(const row of [-.68,.30]){
    for(const side of [-1,1]){
      const z=side*.43;
      box(group,[.50,.14,.42],[row,1.32,z],m.armor);
      box(group,[.16,.60,.42],[row-.22,1.66,z],m.dark,[0,0,-.08]);
      box(group,[.14,.17,.34],[row-.22,2.03,z],m.edge);
      box(group,[.18,.06,.48],[row+.04,1.40,z],m.hull);
    }
  }
  box(group,[.22,.48,1.68],[.53,1.70,0],m.dark);
  box(group,[.12,.30,1.45],[.67,1.75,0],m.armor);
  box(group,[.10,.09,.44],[.75,1.57,0],m.metal);
  const steering=new THREE.Mesh(new THREE.TorusGeometry(.19,.025,8,24),m.metal);
  steering.position.set(.65,1.86,-.48);steering.rotation.y=Math.PI/2;
  steering.castShadow=true;group.add(steering);
  tube(group,[[.54,1.73,-.48],[.62,1.82,-.48],[.65,1.86,-.48]],.025,m.dark,false,10);
  // Rear utility deck, tiedown rails and covered luggage compartment.
  box(group,[1.04,.28,1.62],[-1.67,1.18,0],m.dark);
  box(group,[.92,.12,1.48],[-1.67,1.37,0],m.armor);
  box(group,[.78,.26,1.20],[-1.66,1.56,0],m.dark);
  for(const side of [-1,1]){
    box(group,[1.15,.14,.08],[-1.62,1.49,side*.82],m.metal);
    for(let i=0;i<4;i++)handle(group,[-2.05+i*.28,1.49,side*.86],[-1.95+i*.28,1.49,side*.86],m.metal,.014);
  }
  // Utility exterior details: fuel filler, access handles, wipers, marker lamps and tow points.
  for(const side of [-1,1]){
    cyl(group,.105,.035,[-1.78,1.62,side*1.025],m.dark,[Math.PI/2,0,0],18);
    cyl(group,.065,.04,[-1.78,1.62,side*1.05],m.edge,[Math.PI/2,0,0],18);
    for(let i=0;i<3;i++)box(group,[.20,.05,.07],[-.45+i*.42,2.68,side*.84],m.lamp);
    tube(group,[[2.31,.70,side*.76],[2.48,.55,side*.76],[2.48,.52,side*.56]],.035,m.metal,false,12);
    tube(group,[[-2.18,.70,side*.76],[-2.38,.54,side*.76],[-2.40,.52,side*.56]],.035,m.metal,false,12);
  }
  group.traverse(o=>{
    if(o.isMesh){o.userData.gameAssetPart=true;o.userData.cosmeticOnly=true;o.frustumCulled=true;}
  });
  return{
    group,turretPivot:null,paint:key,name:'LTV-05 Pathfinder',
    setTurretRotation(){},
    dispose(){
      group.traverse(o=>{if(o.isMesh)o.geometry?.dispose();});
      Object.values(m).forEach(v=>v.dispose());
    }
  };
}

