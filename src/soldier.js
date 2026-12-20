import * as THREE from 'three';

export const SOLDIER_CAMOUFLAGE = {
  field: { label:'Woodland', colors:['#293b2d','#536344','#827b4d','#202a25','#a49a69'] },
  desert:{ label:'Desert', colors:['#927a50','#c2ad7d','#5e5945','#d7c69d','#786747'] },
  winter:{ label:'Winter', colors:['#d2d7d0','#87928a','#58645f','#edf0e9','#aeb6af'] },
  urban: { label:'Urban', colors:['#454b4a','#777e79','#272f30','#a0a39a','#5b6260'] }
};

export const PROP_FINISHES = {
  graphite:{label:'Graphite ceramic',body:'#28343a',trim:'#82949c',glow:'#6ce5f2',roughness:.42,metalness:.48},
  field:{label:'Field olive',body:'#4c5b42',trim:'#a0ad82',glow:'#c3e58d',roughness:.84,metalness:.12},
  sand:{label:'Desert sand',body:'#9a845f',trim:'#d9c59a',glow:'#ffd17b',roughness:.78,metalness:.14},
  arctic:{label:'Arctic white',body:'#cbd5d5',trim:'#687c83',glow:'#85dbf2',roughness:.38,metalness:.24}
};

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function box(g,size,pos,material,rot=[0,0,0]){
  const o=new THREE.Mesh(new THREE.BoxGeometry(...size),material);
  o.position.set(...pos);o.rotation.set(...rot);o.castShadow=o.receiveShadow=true;g.add(o);return o;
}
function sphere(g,r,pos,material,scale=[1,1,1]){
  const o=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),material);
  o.position.set(...pos);o.scale.set(...scale);o.castShadow=o.receiveShadow=true;g.add(o);return o;
}
function tube(g,points,r,material,segments=18){
  const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
  const o=new THREE.Mesh(new THREE.TubeGeometry(curve,segments,r,7,false),material);
  o.castShadow=o.receiveShadow=true;g.add(o);return o;
}
function capsuleBetween(g,a,b,r,material){
  const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b),delta=bv.clone().sub(av);
  const length=delta.length();
  const o=new THREE.Mesh(new THREE.CapsuleGeometry(r,Math.max(.01,length-2*r),5,12),material);
  o.position.copy(av.add(bv).multiplyScalar(.5));
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
  o.castShadow=o.receiveShadow=true;g.add(o);return o;
}
function makeCamoTexture(key){
  const palette=SOLDIER_CAMOUFLAGE[key]||SOLDIER_CAMOUFLAGE.field;
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle=palette.colors[0];ctx.fillRect(0,0,512,512);
  let seed=({field:17,desert:31,winter:47,urban:61}[key]||17);
  const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<190;i++){
    const x=rand()*512,y=rand()*512,rx=10+rand()*46,ry=7+rand()*30;
    ctx.save();ctx.translate(x,y);ctx.rotate(rand()*Math.PI);
    ctx.fillStyle=palette.colors[1+Math.floor(rand()*(palette.colors.length-1))];
    ctx.beginPath();ctx.moveTo(-rx,-ry*.2);
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4,rr=.62+rand()*.62;
      const px=Math.cos(a)*rx*rr,py=Math.sin(a)*ry*rr;
      if(j===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
    }
    ctx.closePath();ctx.fill();ctx.restore();
  }
  for(let i=0;i<2600;i++){
    const c=palette.colors[Math.floor(rand()*palette.colors.length)];
    ctx.globalAlpha=.18;ctx.fillStyle=c;ctx.fillRect(rand()*512,rand()*512,1+rand()*3,1+rand()*2);
  }
  ctx.globalAlpha=1;
  const texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.repeat.set(1.4,1.4);
  texture.anisotropy=4;
  return texture;
}
function makeMaterialSet(camo,propFinish='graphite'){
  const texture=makeCamoTexture(camo);
  const palette=SOLDIER_CAMOUFLAGE[camo]||SOLDIER_CAMOUFLAGE.field;
  const finish=PROP_FINISHES[propFinish]||PROP_FINISHES.graphite;
  return {
    fabric:new THREE.MeshStandardMaterial({map:texture,roughness:.98}),
    fabricDark:new THREE.MeshStandardMaterial({color:palette.colors[3],roughness:1}),
    webbing:new THREE.MeshStandardMaterial({color:'#303833',roughness:.96}),
    armor:new THREE.MeshStandardMaterial({color:'#3a4540',roughness:.83,metalness:.05}),
    armorEdge:new THREE.MeshStandardMaterial({color:'#657166',roughness:.78,metalness:.12}),
    rubber:new THREE.MeshStandardMaterial({color:'#202724',roughness:1}),
    boot:new THREE.MeshStandardMaterial({color:'#34312a',roughness:.98}),
    metal:new THREE.MeshStandardMaterial({color:'#65716c',roughness:.62,metalness:.48}),
    glass:new THREE.MeshStandardMaterial({color:'#263a3b',roughness:.24,metalness:.35,emissive:'#102022',emissiveIntensity:.12}),
    patch:new THREE.MeshStandardMaterial({color:palette.colors[2],roughness:.95}),
    skin:new THREE.MeshStandardMaterial({color:'#45413a',roughness:.98}),
    screen:new THREE.MeshStandardMaterial({color:'#83a99a',roughness:.35,emissive:'#385e54',emissiveIntensity:.28}),
    toolBody:new THREE.MeshStandardMaterial({color:finish.body,roughness:finish.roughness,metalness:finish.metalness}),
    toolTrim:new THREE.MeshStandardMaterial({color:finish.trim,roughness:.34,metalness:.55}),
    toolGlow:new THREE.MeshStandardMaterial({color:finish.glow,roughness:.28,metalness:.22,emissive:finish.glow,emissiveIntensity:.65})
  };
}
function ellipsoidSoldier(g,scale,pos,material,detail=20){
  const o=new THREE.Mesh(new THREE.SphereGeometry(1,detail,16),material);
  o.scale.set(...scale);o.position.set(...pos);o.castShadow=o.receiveShadow=true;g.add(o);return o;
}
function addStrap(g,a,b,width,material){
  const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];
  const d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
  const o=box(g,[width,d.length(),.035],mid,material,[0,0,-Math.atan2(d.x,d.y)]);
  return o;
}
function addPouch(g,m,pos,size,label=false){
  box(g,size,pos,m.webbing);
  box(g,[size[0]*.9,.045,size[2]*.9],[pos[0]+.012,pos[1]+size[1]*.50,pos[2]],m.armorEdge);
  box(g,[size[0]*.42,.035,.025],[pos[0],pos[1]+size[1]*.18,pos[2]+size[2]*.51],m.metal);
  if(label){
    box(g,[size[0]*.42,.025,.025],[pos[0],pos[1]+size[1]*.25,pos[2]+size[2]*.52],m.patch);
  }
  for(const s of [-1,1]){
    box(g,[.025,size[1]*.72,.025],[pos[0]+s*size[0]*.40,pos[1],pos[2]+size[2]*.52],m.armor);
  }
}
function addBoot(g,m,z){
  box(g,[.37,.22,.19],[.10,.17,z],m.boot,[0,0,-.05]);
  box(g,[.40,.055,.20],[.10,.075,z],m.rubber);
  box(g,[.20,.10,.195],[.01,.25,z],m.boot);
  for(let i=0;i<4;i++){
    tube(g,[[.13-i*.035,.22,z-.07],[.17-i*.035,.25,z],[.13-i*.035,.22,z+.07]],.009,m.metal,6);
  }
}

// Realistic modern firearm-inspired silhouettes. Still purely cosmetic, non-functional game props.
function buildFirstPersonRig(m,propType='assault'){
  const rig=new THREE.Group();
  rig.name='INF-01 First Person Hands and Prop';

  // Camera-mounted sleeves, cuffs and two gloved hands.
  capsuleBetween(rig,[-.66,-.78,-1.05],[-.43,-.49,-.83],.115,m.fabric);
  capsuleBetween(rig,[.66,-.80,-1.06],[.43,-.48,-.83],.115,m.fabric);
  const hands=[];
  for(const side of [-1,1]){
    const hand=new THREE.Group();
    hand.position.set(side*.43,side===1?-.45:-.49,-.90);
    hand.userData.side=side;
    rig.add(hand);
    sphere(hand,.095,[0,0,0],m.rubber,[1,.82,1.05]);
    box(hand,[.18,.055,.14],[0,-.075,.035],m.webbing,[0,0,side*.08]);
    box(hand,[.15,.028,.13],[0,-.047,.035],m.armorEdge,[0,0,side*.08]);
    for(let i=0;i<4;i++){
      const fx=(i-1.5)*.042;
      capsuleBetween(hand,[fx,-.005,.012],[fx+side*.008,-.075,-.035],.022,m.rubber);
      sphere(hand,.022,[fx+side*.008,-.075,-.035],m.armor,[1,1,.8]);
      box(hand,[.026,.018,.025],[fx,-.025,.035],m.armorEdge);
    }
    capsuleBetween(hand,[side*.075,.018,-.005],[side*.13,-.055,-.035],.028,m.rubber);
    hands.push(hand);
  }

  const device=new THREE.Group();
  device.position.set(.12,-.34,-1.03);
  device.rotation.set(-.035,-.06,-.055);
  rig.add(device);
  const B=(size,pos,material,rot)=>box(device,size,pos,material,rot||[0,0,0]);
  const cyl=(r1,r2,h,pos,material,rot=[0,0,0])=>{
    const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,16),material);
    o.position.set(...pos);o.rotation.set(...rot);o.castShadow=o.receiveShadow=true;device.add(o);return o;
  };

  if(propType==='sniper'){
    // Long precision rifle silhouette – extended barrel, high optic, bipod legs folded, magazine well
    B([1.25,.14,.16],[.05,0,0],m.toolBody);                    // upper receiver
    B([1.05,.10,.18],[-.02,.09,0],m.toolTrim);                  // top rail
    B([.22,.20,.20],[.55,.02,0],m.toolBody);                    // optic base
    B([.18,.14,.18],[.55,.18,0],m.toolTrim);                    // optic body
    B([.12,.10,.12],[.55,.26,0],m.toolGlow);                    // optic lens glow
    B([.55,.12,.14],[-.45,-.02,0],m.toolBody);                  // rear stock
    B([.18,.16,.16],[-.85,-.04,0],m.toolTrim);                  // butt pad
    B([.14,.22,.12],[-.15,-.16,0],m.toolBody);                  // pistol grip
    B([.28,.12,.14],[.15,-.12,0],m.toolTrim);                   // magazine
    B([.08,.08,.10],[.70,-.02,0],m.toolGlow);                   // muzzle device
    // Folded bipod legs
    B([.04,.18,.03],[.35,-.12,-.08],m.toolTrim,[0,0,.4]);
    B([.04,.18,.03],[.35,-.12,.08],m.toolTrim,[0,0,-.4]);
    // Cheek riser
    B([.35,.06,.12],[-.35,.12,0],m.toolBody);
  }else if(propType==='shotgun'){
    // Combat shotgun silhouette – short barrel, pump/fore-end, large magazine tube, ghost-ring sights
    B([.85,.16,.18],[.05,0,0],m.toolBody);                      // receiver
    B([.55,.12,.20],[.35,.06,0],m.toolTrim);                    // top
    B([.40,.14,.16],[.55,-.02,0],m.toolBody);                   // barrel
    B([.12,.12,.14],[.80,-.02,0],m.toolGlow);                   // muzzle
    B([.28,.14,.20],[-.15,-.02,0],m.toolTrim);                  // pump fore-end
    B([.18,.20,.14],[-.35,-.14,0],m.toolBody);                  // pistol grip
    B([.22,.10,.16],[-.55,-.02,0],m.toolBody);                  // stock tube
    B([.14,.16,.14],[-.75,-.04,0],m.toolTrim);                  // butt
    // Magazine tube under barrel
    B([.45,.08,.08],[.40,-.12,0],m.toolTrim);
    // Side shell holders
    for(let i=0;i<4;i++) B([.06,.05,.08],[-.05+i*.08,.12,.12],m.toolGlow);
  }else if(propType==='pistol'){
    // Modern sidearm silhouette – slide, frame, textured grip, suppressor-ready muzzle, red-dot
    B([.38,.18,.14],[.08,.04,0],m.toolBody);                    // slide
    B([.32,.12,.16],[.05,-.02,0],m.toolTrim);                   // frame
    B([.14,.22,.12],[-.02,-.18,0],m.toolBody,[0,0,-.12]);       // grip
    B([.16,.06,.14],[-.02,-.30,0],m.toolTrim,[0,0,-.12]);       // magazine base
    B([.10,.08,.10],[.28,.04,0],m.toolGlow);                    // muzzle / comp
    B([.12,.08,.12],[.12,.16,0],m.toolTrim);                    // red-dot base
    B([.08,.06,.08],[.12,.22,0],m.toolGlow);                    // optic window
    // Trigger guard
    B([.10,.08,.08],[.08,-.10,0],m.toolBody);
  }else{
    // Assault rifle / carbine silhouette – classic modern layout
    B([.95,.15,.17],[.05,0,0],m.toolBody);                      // upper receiver + barrel extension
    B([.70,.09,.20],[.02,.10,0],m.toolTrim);                    // top rail / handguard top
    B([.35,.14,.18],[.55,.01,0],m.toolBody);                    // handguard
    B([.12,.10,.12],[.78,.01,0],m.toolGlow);                    // muzzle device
    B([.28,.12,.15],[-.30,-.02,0],m.toolBody);                  // lower receiver
    B([.16,.20,.12],[-.25,-.18,0],m.toolBody);                  // pistol grip
    B([.35,.12,.14],[-.55,-.04,0],m.toolTrim);                  // stock
    B([.12,.14,.12],[-.80,-.04,0],m.toolBody);                  // butt
    B([.22,.18,.12],[.10,-.14,0],m.toolTrim);                   // magazine
    // Forward grip / hand stop
    B([.10,.12,.10],[.40,-.12,0],m.toolBody);
    // Optic
    B([.22,.10,.12],[.05,.18,0],m.toolTrim);
    B([.12,.08,.10],[.05,.24,0],m.toolGlow);
    // Side rails
    B([.40,.04,.04],[.30,.06,-.12],m.toolTrim);
    B([.40,.04,.04],[.30,.06,.12],m.toolTrim);
  }

  // Shared handguard / grip interface (cosmetic)
  B([.16,.14,.14],[.10,-.22,-.02],m.toolBody,[0,0,-.10]);
  B([.18,.04,.16],[.10,-.30,-.02],m.toolTrim);

  device.traverse(o=>{if(o.isMesh)o.userData.cosmeticOnly=true;});
  rig.userData.handheldProp=propType;
  rig.userData.hands=hands;
  rig.userData.device=device;
  return rig;
}

export function createINF01(options={}){
  const camo=options.camo||'field',kit=options.kit||'field',propFinish=options.propFinish||'graphite';
  const m=makeMaterialSet(camo,propFinish),group=new THREE.Group();
  group.name='INF-01 Field Soldier';
  const skin=m.skin;

  // Legs, articulated cloth sections, reinforced seat and lower-leg blousing.
  ellipsoidSoldier(group,[.245,.17,.245],[0,.84,0],m.fabric);
  for(const side of [-1,1]){
    const z=side*.145;
    capsuleBetween(group,[-.01,.90,z],[.015,.49,z],.115,m.fabric);
    capsuleBetween(group,[.02,.52,z],[.055,.25,z],.085,m.fabric);
    box(group,[.25,.20,.24],[.19,.57,z],m.fabricDark,[0,0,-.06]);
    box(group,[.12,.17,.19],[.22,.58,z+side*.008],m.armor,[0,0,-.06]);
    for(let i=0;i<3;i++)box(group,[.018,.12,.20],[.285,.58-i*.035,z],m.armorEdge);
    box(group,[.19,.16,.19],[.17,.31,z],m.fabricDark);
    addBoot(group,m,z);
    box(group,[.25,.07,.24],[-.005,.30,z],m.armor);
    for(const y of [.65,.46]){
      tube(group,[[.14,y,z-.12],[.17,y+.025,z],[.14,y,z+.12]],.012,m.webbing,10);
    }
    for(let i=0;i<4;i++)box(group,[.025,.035,.16],[.085,.39+i*.025,z],m.fabricDark);
  }

  // Torso and layered uniform.
  ellipsoidSoldier(group,[.255,.36,.285],[0,1.29,0],m.fabric,20);
  ellipsoidSoldier(group,[.235,.15,.275],[0,1.04,0],m.fabricDark,18);
  ellipsoidSoldier(group,[.30,.18,.30],[0,1.52,0],m.fabric,18);
  for(const side of [-1,1]){
    const z=side*.34;
    capsuleBetween(group,[0,1.49,side*.27],[.12,1.23,side*.42],.105,m.fabric);
    capsuleBetween(group,[.12,1.23,side*.42],[.27,1.02,side*.43],.082,m.fabric);
    sphere(group,.095,[.28,1.00,side*.43],m.rubber,[1,.75,1]);
    box(group,[.24,.20,.22],[.12,1.34,side*.41],m.fabricDark,[0,0,side*.12]);
    box(group,[.19,.14,.22],[.14,1.31,side*.42],m.armor);
    box(group,[.16,.17,.17],[.14,1.18,side*.43],m.armor,[0,0,side*.10]);
    box(group,[.12,.15,.18],[.18,1.10,side*.43],m.fabricDark);
    box(group,[.12,.07,.18],[.28,1.00,side*.43],m.webbing);
    box(group,[.14,.10,.15],[.32,.98,side*.43],m.rubber);
    addPouch(group,m,[.06,1.40,side*.43],[.20,.16,.13],false);
  }

  // Plate carrier shell, front/back plates, shoulder straps and side cumberbund.
  ellipsoidSoldier(group,[.115,.285,.245],[.235,1.30,0],m.armor,20);
  ellipsoidSoldier(group,[.055,.235,.185],[.335,1.31,0],m.armorEdge,20);
  ellipsoidSoldier(group,[.04,.215,.165],[.374,1.31,0],m.armor,20);
  box(group,[.13,.47,.46],[-.22,1.30,0],m.armor);
  for(const side of [-1,1]){
    box(group,[.24,.20,.11],[.11,1.55,side*.22],m.webbing,[0,0,side*-.16]);
    box(group,[.16,.11,.08],[.12,1.61,side*.25],m.armorEdge);
    box(group,[.22,.18,.12],[0,1.28,side*.29],m.webbing);
  }
  addStrap(group,[.30,1.54,-.20],[.30,1.08,.20],.075,m.webbing);
  addStrap(group,[.30,1.54,.20],[.30,1.08,-.20],.075,m.webbing);

  // Front MOLLE rows
  for(let row=0;row<2;row++){
    for(let col=0;col<3;col++){
      const z=-.17+col*.17,y=1.40-row*.20;
      addPouch(group,m,[.43,y,z],[.12,.16,.14],row===0&&col===1);
      box(group,[.025,.13,.018],[.505,y,z],m.metal);
    }
  }
  box(group,[.20,.26,.15],[-.35,1.34,-.26],m.webbing);
  box(group,[.14,.19,.09],[-.36,1.35,-.28],m.armor);
  tube(group,[[-.34,1.47,-.27],[-.36,1.75,-.29],[-.38,1.83,-.29]],.012,m.metal,12);
  addPouch(group,m,[-.31,1.09,-.28],[.19,.21,.14],false);
  addPouch(group,m,[-.31,1.09,.28],[.19,.21,.14],false);
  box(group,[.11,.09,.20],[.30,1.05,0],m.metal);
  for(let i=0;i<5;i++)box(group,[.028,.04,.40],[.31,1.05-i*.002,-.20+i*.10],m.armorEdge);

  // Helmet, mount, ear protection, sealed eye protection and face covering.
  sphere(group,.145,[0,1.78,0],skin,[.92,1.18,.90]);
  sphere(group,.19,[0,1.91,0],m.armor,[1.10,.80,1.08]);
  box(group,[.18,.035,.42],[.05,1.83,0],m.armorEdge);
  box(group,[.13,.07,.48],[.12,1.84,0],m.webbing);
  box(group,[.045,.075,.35],[.19,1.83,0],m.glass);
  for(const side of [-1,1]){
    box(group,[.12,.19,.08],[0,1.79,side*.17],m.webbing);
    box(group,[.08,.14,.05],[.02,1.79,side*.22],m.armorEdge);
    box(group,[.22,.055,.035],[-.04,1.71,side*.21],m.webbing);
    box(group,[.10,.10,.07],[-.02,1.69,side*.24],m.metal);
    tube(group,[[.13,1.80,side*.15],[.21,1.72,side*.10],[.19,1.57,side*.09]],.012,m.webbing,10);
  }
  sphere(group,.12,[.115,1.68,0],m.fabricDark,[.50,.70,.84]);
  box(group,[.075,.10,.25],[.18,1.70,0],m.rubber);
  box(group,[.12,.08,.30],[.04,1.59,0],m.fabricDark);

  // Belt, side utility pouches and rear pack
  box(group,[.12,.11,.62],[.02,1.00,0],m.webbing);
  for(const side of [-1,1]){
    box(group,[.18,.15,.17],[-.02,.98,side*.34],m.armor);
    box(group,[.07,.11,.12],[.11,.98,side*.39],m.metal);
    addPouch(group,m,[-.18,.99,side*.29],[.18,.20,.16],false);
  }
  box(group,[.28,.48,.42],[-.34,1.30,0],m.webbing);
  box(group,[.08,.30,.34],[-.50,1.28,0],m.armor);
  box(group,[.22,.20,.33],[-.39,1.53,0],m.armorEdge);
  for(const side of [-1,1]){
    box(group,[.08,.40,.05],[-.31,1.30,side*.19],m.armor);
    for(let i=0;i<4;i++)box(group,[.20,.025,.025],[-.53,1.17+i*.085,side*.12],m.metal);
  }
  if(kit==='medic'){
    addPouch(group,m,[.46,1.08,-.28],[.13,.19,.16],true);
    box(group,[.025,.11,.025],[.535,1.17,-.20],m.patch);
    box(group,[.025,.025,.11],[.535,1.17,-.20],m.patch);
    addPouch(group,m,[-.29,1.17,.29],[.18,.18,.15],true);
  }else if(kit==='comms'){
    box(group,[.12,.25,.12],[-.35,1.50,.29],m.armor);
    box(group,[.05,.12,.08],[-.27,1.51,.36],m.glass);
    tube(group,[[-.35,1.61,.29],[-.32,1.90,.30],[-.30,2.00,.30]],.012,m.metal,12);
    addPouch(group,m,[.46,1.08,.28],[.13,.19,.16],false);
  }else if(kit==='fieldtech'){
    addPouch(group,m,[.46,1.08,.28],[.13,.19,.16],true);
    box(group,[.07,.18,.10],[-.31,1.06,-.36],m.metal);
    box(group,[.06,.12,.08],[-.30,1.07,-.42],m.armorEdge);
  }else{
    addPouch(group,m,[.46,1.08,.28],[.13,.19,.16],false);
  }

  for(const side of [-1,1]){
    for(let i=0;i<4;i++){
      box(group,[.018,.025,.12],[.18,1.42-i*.045,side*.30],m.armorEdge);
      box(group,[.018,.025,.12],[-.12,1.42-i*.045,side*.30],m.armorEdge);
    }
    for(let i=0;i<3;i++)box(group,[.03,.035,.17],[.09,.76-i*.055,side*.21],m.webbing);
  }

  for(const side of [-1,1]){
    tube(group,[[-.13,1.94,side*.10],[-.09,2.025,side*.16],[.04,2.045,side*.17],[.16,1.98,side*.10]],.014,m.armorEdge,16);
    box(group,[.24,.055,.055],[-.015,1.91,side*.19],m.webbing,[0,0,side*.08]);
    box(group,[.08,.12,.04],[.08,1.83,side*.205],m.metal);
    for(let i=0;i<3;i++)box(group,[.035,.025,.025],[-.08+i*.07,1.96,side*.20],m.armorEdge);
    box(group,[.045,.14,.18],[.205,1.48,side*.405],m.webbing,[0,0,side*.12]);
    box(group,[.018,.095,.13],[.232,1.48,side*.423],m.patch,[0,0,side*.12]);
    for(let i=0;i<4;i++)box(group,[.02,.018,.15],[.245,1.40+i*.052,side*.42],m.armorEdge);
    box(group,[.17,.065,.19],[.285,1.00,side*.43],m.webbing);
    box(group,[.12,.045,.15],[.32,.99,side*.43],m.armorEdge);
    box(group,[.25,.075,.20],[.245,.17,side*.145],m.rubber);
    for(let i=0;i<4;i++){
      sphere(group,.014,[.08+i*.045,.235,side*.235],m.metal,[1,.8,1]);
      box(group,[.045,.025,.06],[.06+i*.07,.055,side*.145],m.armorEdge);
    }
  }

  // First-person rig
  const firstPersonRig = buildFirstPersonRig(m, options.prop || 'assault');
  group.userData.firstPersonRig = firstPersonRig;

  group.traverse(o=>{if(o.isMesh){o.userData.gameAssetPart=true;o.frustumCulled=true;}});

  return {
    group,
    firstPersonRig,
    paint: camo,
    name: 'INF-01 Field Soldier',
    setTurretRotation(){},
    updateFirstPerson(time=0){
      // subtle idle hand movement can be added later
    },
    dispose(){
      group.traverse(o=>{if(o.geometry)o.geometry.dispose();});
      Object.values(m).forEach(v=>v.dispose&&v.dispose());
    }
  };
}
