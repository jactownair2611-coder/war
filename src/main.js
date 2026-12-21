import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createMBT, createMBT02, createMBT04, createJLARS, createLTV05, TANK_PAINTS } from './tank.js';
import { createINF01, SOLDIER_CAMOUFLAGE, PROP_FINISHES } from './soldier.js';
import { createAH01 } from './helicopter.js';
import { createMBT03, createMBT05, createAPC06, createIFV07, createMED08, createENG09, createAAS10 } from './expansionVehicles.js';

const host=document.querySelector('#canvasHost');
const loading=document.querySelector('#loadingOverlay');
const paintSelect=document.querySelector('#paintSelect');
const paintLabel=document.querySelector('#paintLabel');
const kitSelect=document.querySelector('#kitSelect');
const propSelect=document.querySelector('#propSelect');
const propFinishSelect=document.querySelector('#propFinishSelect');
const soldierOptions=document.querySelector('#soldierOptions');
const helicopterOptions=document.querySelector('#helicopterOptions');
const helicopterFitSelect=document.querySelector('#helicopterFitSelect');
const vehicleSelect=document.querySelector('#vehicleSelect');
const vehicleModelLabel=document.querySelector('#vehicleModelLabel');
const swatches=[...document.querySelectorAll('.swatch')];
const slider=document.querySelector('#turretSlider');
const turretValue=document.querySelector('#turretValue');
const orbitButton=document.querySelector('#orbitButton');
const resetButton=document.querySelector('#resetButton');
const cameraButtons=[...document.querySelectorAll('[data-view]')];

const scene=new THREE.Scene();
scene.background=new THREE.Color('#202822');
scene.fog=new THREE.Fog('#202822',18,52);
const camera=new THREE.PerspectiveCamera(39,1,.1,120);
camera.position.set(9.5,6.3,10.4);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.7));
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.12;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
host.prepend(renderer.domElement);
const controls=new OrbitControls(camera,renderer.domElement);
controls.enableDamping=true;controls.dampingFactor=.065;
controls.minDistance=5.3;controls.maxDistance=25;
controls.maxPolarAngle=Math.PI*.485;
controls.target.set(0,1.55,0);

scene.add(new THREE.HemisphereLight('#dce5d8','#343c32',2.05));
const key=new THREE.DirectionalLight('#f4ead5',3.1);
key.position.set(6,12,8);key.castShadow=true;
key.shadow.mapSize.set(1536,1536);
key.shadow.camera.left=-9;key.shadow.camera.right=9;
key.shadow.camera.top=9;key.shadow.camera.bottom=-9;
key.shadow.bias=-.00025;scene.add(key);
const rim=new THREE.DirectionalLight('#9cb3a0',1.35);rim.position.set(-7,6,-8);scene.add(rim);
const fill=new THREE.PointLight('#d8d8c0',.45,18);fill.position.set(8,3,1);scene.add(fill);

const ground=new THREE.Mesh(new THREE.CircleGeometry(25,80),new THREE.MeshStandardMaterial({color:'#303a32',roughness:.95}));
ground.rotation.x=-Math.PI/2;ground.position.y=-.02;ground.receiveShadow=true;scene.add(ground);
const platform=new THREE.Mesh(new THREE.CylinderGeometry(4.65,4.75,.16,80),new THREE.MeshStandardMaterial({color:'#252d28',roughness:.83,metalness:.2}));
platform.position.y=.06;platform.receiveShadow=true;platform.castShadow=true;scene.add(platform);
const ring=new THREE.Mesh(new THREE.TorusGeometry(4.52,.025,8,112),new THREE.MeshStandardMaterial({color:'#849171',metalness:.62,roughness:.38}));
ring.rotation.x=Math.PI/2;ring.position.y=.145;scene.add(ring);
const grid=new THREE.GridHelper(36,36,'#596453','#39443b');grid.position.y=-.012;
grid.material.transparent=true;grid.material.opacity=.22;scene.add(grid);

let activeVehicle='mbt01';
let autoRotate=true,autoAngle=0,manualAngle=0,lastFrame=0;
function makeVehicle(name,paintKey){
  const options={paint:paintKey};
  if(name==='ah01')return createAH01({paint:paintKey,fit:helicopterFitSelect?.value||'clean'});
  if(name==='inf01')return createINF01({camo:paintKey,kit:kitSelect.value,prop:propSelect?.value||'assault',propFinish:propFinishSelect?.value||'graphite'});
  if(name==='mbt03')return createMBT03(options);
  if(name==='mbt05')return createMBT05(options);
  if(name==='apc06')return createAPC06(options);
  if(name==='ifv07')return createIFV07(options);
  if(name==='med08')return createMED08(options);
  if(name==='eng09')return createENG09(options);
  if(name==='aas10')return createAAS10(options);
  if(name==='mbt02')return createMBT02(options);
  if(name==='mbt04')return createMBT04(options);
  if(name==='jlars')return createJLARS(options);
  if(name==='ltv05')return createLTV05(options);
  return createMBT(options);
}
let tank=makeVehicle(activeVehicle,'field');tank.group.position.y=.13;scene.add(tank.group);
function updateVehicleLabel(){
  const labels={
    mbt01:'MBT-01 “BASTION”',mbt02:'MBT-02 “SENTINEL”',mbt03:'MBT-03 “BULWARK”',
    mbt04:'MBT-04 “FRONTIER”',mbt05:'MBT-05 “LYNX”',apc06:'APC-06 “BADGER” 8x8 TROOP CARRIER',
    ifv07:'IFV-07 “MARTEN” INFANTRY CARRIER',med08:'MED-08 “LIFELINE” MEDICAL TRANSPORT',
    eng09:'ENG-09 “MULE” ENGINEERING SUPPORT',aas10:'AAS-10 “HORIZON” AIRSPACE SURVEILLANCE',
    jlars:'JLARS AIRSPACE SUPPORT TRUCK',ltv05:'LTV-05 “PATHFINDER”',inf01:'INF-01 “FIELD SOLDIER”',
    ah01:'AH-01 “KESTREL” ATTACK HELICOPTER'
  };
  const label=labels[activeVehicle]||labels.mbt01;
  if(vehicleModelLabel)vehicleModelLabel.textContent=label;
  const turretSlider=document.querySelector('#turretSlider');
  const isSoldier=activeVehicle==='inf01';
  if(paintLabel)paintLabel.textContent=isSoldier?'CAMOUFLAGE PATTERN':'EXTERIOR FINISH';
  if(paintSelect&&paintSelect.options.length>=4){
    const labels=isSoldier?['WOODLAND CAMO','DESERT CAMO','WINTER CAMO','URBAN CAMO']:['FIELD OLIVE','DRYLAND TAN','WINTER GREY','URBAN GRAPHITE'];
    [...paintSelect.options].slice(0,4).forEach((option,index)=>option.textContent=labels[index]);
  }
  if(soldierOptions)soldierOptions.hidden=!isSoldier;
  if(helicopterOptions)helicopterOptions.hidden=activeVehicle!=='ah01';
  if(turretSlider){const disabled=!tank?.turretPivot||isSoldier;turretSlider.disabled=disabled;document.querySelector('#turretValue').textContent=disabled?'N/A':'0°';}
  const fpButton=document.querySelector('[data-view="firstperson"]');
  if(fpButton)fpButton.disabled=!isSoldier;
}
function replaceVehicle(nextVehicle=activeVehicle,nextPaint=paintSelect.value){
  if(tank?.firstPersonRig?.parent===camera)camera.remove(tank.firstPersonRig);
  controls.enabled=true;
  if(tank){scene.remove(tank.group);tank.dispose();}
  activeVehicle=nextVehicle;
  tank=makeVehicle(activeVehicle,nextPaint);
  tank.group.position.y=.13;
  tank.setTurretRotation(manualAngle+THREE.MathUtils.radToDeg(autoAngle));
  scene.add(tank.group);
  vehicleSelect.value=activeVehicle;
  paintSelect.value=nextPaint;
  swatches.forEach(s=>s.classList.toggle('selected',s.dataset.paint===nextPaint));
  updateVehicleLabel();
  setView('threequarter');
}
updateVehicleLabel();
const views={
 threequarter:{position:[9.5,6.3,10.4],target:[0,1.55,0]},
 side:{position:[.2,3.4,13.7],target:[0,1.2,0]},
 front:{position:[13.6,3.5,.15],target:[0,1.35,0]},
 rear:{position:[-13.6,3.8,.15],target:[0,1.35,0]},
 top:{position:[.2,16,.3],target:[0,.7,0]},
 soldier:{position:[3.5,2.65,4.1],target:[0,1.02,0]}
};
function setView(name){
  if(name==='firstperson'){
    if(activeVehicle!=='inf01')return;
    tank.group.visible=false;
    controls.enabled=false;
    camera.position.set(.20,1.83,0);
    camera.up.set(0,1,0);
    camera.lookAt(8,1.83,0);
    if(tank.firstPersonRig)camera.add(tank.firstPersonRig);
  }else{
    if(tank?.firstPersonRig?.parent===camera)camera.remove(tank.firstPersonRig);
    if(tank) tank.group.visible=true;
    controls.enabled=true;
    const v=activeVehicle==='inf01'?(name==='threequarter'?views.soldier:(views[name]||views.soldier)):(views[name]||views.threequarter);
    camera.position.set(...v.position);camera.up.set(0,1,0);controls.target.set(...v.target);controls.update();
  }
  cameraButtons.forEach(b=>b.classList.toggle('selected',b.dataset.view===name));
}
function paint(key){
 if(activeVehicle==='inf01'){
   if(!SOLDIER_CAMOUFLAGE[key]||key===tank.paint)return;
   replaceVehicle(activeVehicle,key);return;
 }
 if(!TANK_PAINTS[key]||key===tank.paint)return;
 replaceVehicle(activeVehicle,key);
}
vehicleSelect.addEventListener('change',()=>replaceVehicle(vehicleSelect.value,paintSelect.value));
paintSelect.addEventListener('change',()=>paint(paintSelect.value));
function refreshSoldier(){
  const wasFirstPerson=cameraButtons.some(b=>b.dataset.view==='firstperson'&&b.classList.contains('selected'));
  replaceVehicle('inf01',paintSelect.value);
  if(wasFirstPerson)setView('firstperson');
}
kitSelect.addEventListener('change',()=>{if(activeVehicle==='inf01')refreshSoldier();});
if(propSelect)propSelect.addEventListener('change',()=>{if(activeVehicle==='inf01')refreshSoldier();});
if(propFinishSelect)propFinishSelect.addEventListener('change',()=>{if(activeVehicle==='inf01')refreshSoldier();});
if(helicopterFitSelect)helicopterFitSelect.addEventListener('change',()=>{if(activeVehicle==='ah01')replaceVehicle('ah01',paintSelect.value);});
swatches.forEach(s=>s.addEventListener('click',()=>paint(s.dataset.paint)));
slider.addEventListener('input',()=>{manualAngle=Number(slider.value);turretValue.value=manualAngle+'°';turretValue.textContent=manualAngle+'°';tank.setTurretRotation(manualAngle+THREE.MathUtils.radToDeg(autoAngle));});
orbitButton.addEventListener('click',()=>{autoRotate=!autoRotate;orbitButton.classList.toggle('active',autoRotate);orbitButton.textContent=autoRotate?'AUTO ROTATE':'ROTATION OFF';});
resetButton.addEventListener('click',()=>{manualAngle=0;autoAngle=0;slider.value='0';turretValue.value='0°';turretValue.textContent='0°';tank.setTurretRotation(0);setView('threequarter');});
cameraButtons.forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
function resize(){const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);}
const observer=new ResizeObserver(resize);observer.observe(host);resize();
function frame(now){requestAnimationFrame(frame);const dt=Math.min((now-lastFrame)/1000||0,.05);lastFrame=now;if(autoRotate&&activeVehicle!=='inf01')autoAngle+=dt*.12;tank.updateFirstPerson?.(now*.001);tank.setTurretRotation(manualAngle+THREE.MathUtils.radToDeg(autoAngle));if(controls.enabled)controls.update();renderer.render(scene,camera);}
requestAnimationFrame(frame);
requestAnimationFrame(()=>requestAnimationFrame(()=>loading.classList.add('hidden')));
