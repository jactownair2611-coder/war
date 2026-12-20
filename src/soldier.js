import * as THREE from 'three';

export const SOLDIER_CAMOUFLAGE = {
  field: { label:'Woodland', colors:['#293b2d','#536344','#827b4d','#202a25','#a49a69'] },
  desert:{ label:'Desert', colors:['#927a50','#c2ad7d','#5e5945','#d7c69d','#786747'] },
  winter:{ label:'Winter', colors:['#d2d7d0','#87928a','#58645f','#edf0e9','#aeb6af'] },
  urban: { label:'Urban', colors:['#454b4a','#777e79','#272f30','#a0a39a','#5b6260'] }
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
function makeMaterialSet(camo){
  const texture=makeCamoTexture(camo);
  const palette=SOLDIER_CAMOUFLAGE[camo]||SOLDIER_CAMOUFLAGE.field;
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
    screen:new THREE.MeshStandardMaterial({color:'#83a99a',roughness:.35,emissive:'#385e54',emissiveIntensity:.28})
  };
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
function buildFirstPersonRig(m){
  const rig=new THREE.Group();
  const sleeve=m.fabric.clone(),glove=m.rubber;
  capsuleBetween(rig,[-.66,-.78,-1.05],[-.40,-.48,-.82],.105,sleeve);
  capsuleBetween(rig,[.66,-.80,-1.06],[.42,-.47,-.82],.105,sleeve);
  sphere(rig,.12,[-.39,-.46,-.80],glove,[1,.85,.9]);
  sphere(rig,.12,[.41,-.45,-.80],glove,[1,.85,.9]);
  // Clearly fictional survey/scanner device, not a firearm-shaped prop.
  box(rig,[.25,.31,.055],[.42,-.34,-.93],m.webbing,[0,0,-.12]);
  box(rig,[.19,.22,.012],[.42,-.33,-.896],m.screen,[0,0,-.12]);
  box(rig,[.11,.025,.014],[.42,-.23,-.886],m.armorEdge,[0,0,-.12]);
  for(let i=0;i<3;i++)box(rig,[.035,.025,.014],[.36+i*.06,-.48,-.885],m.metal);
  return rig;
}

export function createINF01(options={}){
  const camo=options.camo||'field',kit=options.kit||'field';
  const m=makeMaterialSet(camo),group=new THREE.Group();
  group.name='INF-01 Field Soldier';
  const skin=m.skin;

  // Legs, articulated cloth sections, reinforced seat and lower-leg blousing.
  box(group,[.34,.24,.46],[0,.84,0],m.fabric);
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
    // Knee-pad retention webbing and segmented shin fabric folds.
    for(const y of [.65,.46]){
      tube(group,[[.14,y,z-.12],[.17,y+.025,z],[.14,y,z+.12]],.012,m.webbing,10);
    }
    for(let i=0;i<4;i++)box(group,[.025,.035,.16],[.085,.39+i*.025,z],m.fabricDark);
  }

  // Torso and layered uniform.
  box(group,[.38,.60,.56],[0,1.28,0],m.fabric);
  box(group,[.34,.20,.56],[0,1.01,0],m.fabricDark);
  for(const side of [-1,1]){
    const z=side*.34;
    capsuleBetween(group,[0,1.49,side*.27],[.12,1.23,side*.42],.105,m.fabric);
    capsuleBetween(group,[.12,1.23,side*.42],[.27,1.02,side*.43],.082,m.fabric);
    sphere(group,.095,[.28,1.00,side*.43],m.rubber,[1,.75,1]);
    box(group,[.24,.20,.22],[.12,1.34,side*.41],m.fabricDark,[0,0,side*.12]);
    box(group,[.19,.14,.22],[.14,1.31,side*.42],m.armor);
    // Elbow protection, sleeve pockets, cuff and glove armor ribs.
    box(group,[.16,.17,.17],[.14,1.18,side*.43],m.armor,[0,0,side*.10]);
    box(group,[.12,.15,.18],[.18,1.10,side*.43],m.fabricDark);
    box(group,[.12,.07,.18],[.28,1.00,side*.43],m.webbing);
    box(group,[.14,.10,.15],[.32,.98,side*.43],m.rubber);
    addPouch(group,m,[.06,1.40,side*.43],[.20,.16,.13],false);
  }

  // Plate carrier shell, front/back plates, shoulder straps and side cumberbund.
  box(group,[.17,.49,.49],[.235,1.30,0],m.armor);
  box(group,[.055,.39,.37],[.335,1.31,0],m.armorEdge);
  box(group,[.06,.37,.33],[.374,1.31,0],m.armor);
  box(group,[.13,.47,.46],[-.22,1.30,0],m.armor);
  for(const side of [-1,1]){
    box(group,[.24,.20,.11],[.11,1.55,side*.22],m.webbing,[0,0,side*-.16]);
    box(group,[.16,.11,.08],[.12,1.61,side*.25],m.armorEdge);
    box(group,[.22,.18,.12],[0,1.28,side*.29],m.webbing);
  }
  addStrap(group,[.30,1.54,-.20],[.30,1.08,.20],.075,m.webbing);
  addStrap(group,[.30,1.54,.20],[.30,1.08,-.20],.075,m.webbing);

  // Front MOLLE rows: sealed utility pouches, buckles, seams and blank ID panels.
  for(let row=0;row<2;row++){
    for(let col=0;col<3;col++){
      const z=-.17+col*.17,y=1.40-row*.20;
      addPouch(group,m,[.43,y,z],[.12,.16,.14],row===0&&col===1);
      box(group,[.025,.13,.018],[.505,y,z],m.metal);
    }
  }
  // Radio/utility modules are cosmetic closed housings with no operating detail.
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
  // Face shield/balaclava and neck gaiter.
  sphere(group,.12,[.115,1.68,0],m.fabricDark,[.50,.70,.84]);
  box(group,[.075,.10,.25],[.18,1.70,0],m.rubber);
  box(group,[.12,.08,.30],[.04,1.59,0],m.fabricDark);

  // Belt, side utility pouches and rear pack with compression straps.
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
  // Role kit variations: appearance-only sealed medical, communications, or field-service pouches.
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

  // Stitching, pocket flaps, attachment loops, buckles and lower-leg straps.
  for(const side of [-1,1]){
    for(let i=0;i<4;i++){
      box(group,[.018,.025,.12],[.18,1.42-i*.045,side*.30],m.armorEdge);
      box(group,[.018,.025,.12],[-.12,1.42-i*.045,side*.30],m.armorEdge);
    }
    for(let i=0;i<3;i++)box(group,[.03,.035,.17],[.09,.76-i*.055,side*.21],m.webbing);
  }

  const firstPersonRig=buildFirstPersonRig(m);
  group.traverse(o=>{if(o.isMesh){o.userData.cosmeticOnly=true;o.userData.gameAssetPart=true;}});
  return {
    group,firstPersonRig,paint:camo,kit,name:'INF-01 Field Soldier',turretPivot:null,
    setTurretRotation(){},
    dispose(){
      group.traverse(o=>{if(o.isMesh)o.geometry?.dispose();});
      firstPersonRig.traverse(o=>{if(o.isMesh)o.geometry?.dispose();});
      firstPersonRig.parent?.remove(firstPersonRig);
      Object.values(m).forEach(v=>{v.map?.dispose();v.dispose();});
    }
  };
}
