import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const $=(s)=>document.querySelector(s), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t;
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x91a8b4); scene.fog=new THREE.FogExp2(0x82939a,.004);
const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,1800);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7)); renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.06;
$('#viewport').appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xb8d4e4,0x273229,2.2));
const sun=new THREE.DirectionalLight(0xffe0ab,3.2); sun.position.set(60,110,35); sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-100; sun.shadow.camera.right=100; sun.shadow.camera.top=100; sun.shadow.camera.bottom=-100;
scene.add(sun);

const mat=(c,r=.75,m=0,e={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,...e});
const M={road:mat(0x252d30,.88),concrete:mat(0x777c79),metal:mat(0x879297,.32,.72),leaf:mat(0x315947),trunk:mat(0x58453a),water:mat(0x38a6b5,.12,.25,{transparent:true,opacity:.78}),lamp:mat(0xffdf9e,.3,.1,{emissive:0xffb744,emissiveIntensity:4}),red:mat(0xff3048,.3,.1,{emissive:0xfa1431,emissiveIntensity:3}),pink:mat(0xff42ac,.3,.1,{emissive:0xf51e86,emissiveIntensity:3}),cyan:mat(0x57dfff,.3,.1,{emissive:0x1ab8ff,emissiveIntensity:3})};
function box(p,x,y,z,w,h,d,ma,cast=false){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),ma);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;p.add(o);return o}
function cylinder(p,x,y,z,r,h,ma,segments=16){const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,segments),ma);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
function rng(n){const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function signTexture(text,color='#ffe1a1',bg='#111a20'){const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,512,128);x.strokeStyle=color;x.lineWidth=7;x.strokeRect(5,5,502,118);x.shadowColor=color;x.shadowBlur=18;x.fillStyle=color;x.font='bold 54px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(text,256,64);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide})}

// Tokyo boulevard
box(scene,2800,-.25,0,9000,.5,22,M.road); for(const s of [-1,1])box(scene,2800,-.08,s*11.5,9000,.4,1,M.concrete);
for(let x=-140;x<7350;x+=18){for(const z of [0,9.7,-9.7])box(scene,x,.015,z,8,.025,.16,mat(0xe9dfb7,.65))}
for(const s of [-1,1])for(let x=-130;x<1250;x+=48){box(scene,x,4,s*13,.16,8,.16,M.metal);box(scene,x-1,7.8,s*13,.18,.18,2.2,M.metal);box(scene,x-1,7.5,s*13,.25,.2,.25,M.lamp);if(x%144===-130||x%144===14){const l=new THREE.PointLight(0xffc976,1.5,20);l.position.set(x-1,7.5,s*13);scene.add(l)}}
for(const x of [280,570,870]){box(scene,x,7,0,.22,.22,26,M.metal);for(const z of [-6,0,6]){box(scene,x,5.4,z,.45,1.1,.45,mat(0x151a1b));const lamp=new THREE.Mesh(new THREE.SphereGeometry(.13,10,8),M.red);lamp.position.set(x,5.75,z);scene.add(lamp)}}
function tree(x,z,s=1,pink=false){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);scene.add(g);box(g,0,1.8,0,.35,3.6,.35,M.trunk);for(let i=0;i<3;i++){const b=new THREE.Mesh(new THREE.IcosahedronGeometry(1.5-i*.16,1),pink?mat(0xa46773):M.leaf);b.position.set(0,3.6+i*.55,0);b.scale.set(1,1,.85);b.castShadow=true;g.add(b)}return g}
function building(x,z,w,h,d,i){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);box(g,0,h/2,0,w,h,d,mat(i<25?0x32383a:[0x74736b,0x5e696a,0x937c68,0x343c42][i%4]),true);box(g,0,h+.15,0,w+.2,.3,d+.2,mat(0x263034));if(i<38)for(let y=2;y<h-1;y+=3.2)for(let xx=-w/2+1.2;xx<w/2-1;xx+=2.7)box(g,xx,y,-Math.sign(z)*(d/2+.02),1.25,1.55,.035,mat(rng(i*88+y+xx)>.25?0x4b777c:0x191f22,.32,.22,{emissive:0x173536,emissiveIntensity:.4}));if(i<25){const sign=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w*.75,9),1.8),signTexture(['渋谷','TOKYO','東京 夜','新宿'][i%4],i%2?'#ff70b9':'#84e5ff'));sign.position.set(0,Math.min(h-2,5.4),-Math.sign(z)*(d/2+.08));sign.rotation.y=z>0?Math.PI:0;g.add(sign)}}
for(let i=0;i<60;i++){const x=-160+i*35;for(const s of [-1,1]){const z=s*(26+rng(i*7+s)*27);building(x+rng(i+s*6)*13,z,12+rng(i*9+s)*14,11+rng(i*17+s)*42,13+rng(i*29+s)*17,i);if(i<38&&i%3===0)tree(x+12,z+s*8,1.05,true)}}

// Thailand mountains, river, bridge, village and waterfall
for(let i=0;i<48;i++){const x=1450+i*62,z=-220+rng(i)*130;const h=38+rng(i*3)*85;const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const m=new THREE.Mesh(new THREE.ConeGeometry(38+rng(i)*28,h,7),mat(i%3?0x526352:0x40594a,.95));m.position.y=h/2;m.castShadow=true;g.add(m);for(let j=0;j<4;j++)tree(x+rng(i*20+j)*35-17,z+rng(i*31+j)*28-14,.8+rng(i+j)*.7,false)}
box(scene,1550,-.15,180,1500,.3,60,M.water);
for(let i=0;i<14;i++){const x=1220+i*42,z=(i%2?-1:1)*(130+rng(i)*45);box(scene,x,3,z,14,6,12,mat([0x9f8767,0x6a7773,0x9b684c][i%3]),true);const roof=new THREE.Mesh(new THREE.ConeGeometry(10,3,4),mat(0x493931));roof.rotation.y=Math.PI/4;roof.position.set(x,7,z);scene.add(roof)}
for(let i=0;i<4;i++)box(scene,1680+i*36,10,180,28,.7,34,M.concrete,true);
for(let i=0;i<4;i++)box(scene,1680+i*36,5,163,1,10,34,M.road);box(scene,1680+54,5,197,1,10,34,M.road);
box(scene,1680+54,18,180,7,1,34,M.metal);
for(let i=0;i<20;i++){const x=1120+i*55,z=185+rng(i)*15;box(scene,x,6,z,20,.4,5,M.road);}
// waterfall descending beside the mountain road
box(scene,1375,22,112,18,44,2,M.water); for(let i=0;i<7;i++)box(scene,1375+rng(i*9)*12,18+rng(i)*8,110,2+rng(i)*2,4,2,mat(0xb5e4de,.15,.2,{transparent:true,opacity:.7}));

// Pagoda and lookout
function pagoda(x,z){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);for(let i=0;i<4;i++){const y=1+i*3.4,s=1-i*.15;box(g,0,y+1,0,8*s,3,7*s,mat(0x6a4134),true);for(const a of [-1,1])for(const b of [-2.6,2.6])box(g,b,y+1,a*2.55,.35,2.5,.35,mat(0x8d4e38));const r=new THREE.Mesh(new THREE.ConeGeometry(7*s,1.4,4),mat(0x263b37));r.rotation.y=Math.PI/4;r.position.y=y+3;g.add(r)}}
pagoda(740,-37);

// Procedural supercars
const garage=[
 ['LAMBORGHINI','AVENTADOR SVJ',770,2.8,350,0x7ebf16],['LAMBORGHINI','REVUELTO',1001,2.5,350,0xe6aa27],['FERRARI','SF90 STRADALE',1000,2.5,340,0xd71f22],['BUGATTI','CHIRON',1500,2.4,420,0x237ac2],['McLAREN','720S',710,2.9,341,0xf08a16],['PORSCHE','911 GT3 RS',518,3.2,296,0xded31b],['NISSAN','GT-R NISMO',600,2.5,315,0x5f6a70],['MERCEDES-AMG','GT BLACK SERIES',730,3.2,325,0x6c7a82]
];
let carIndex=0, region=0, paused=false, cameraMode=0, weather=0;
const keys={}; const car=new THREE.Group(); scene.add(car);
let speed=0, steering=0, heading=Math.PI/2;
function createCar(){while(car.children.length)car.remove(car.children[0]);const paint=garage[carIndex][5];const paintMat=mat(paint,.18,.82,{});
 box(car,0,.72,0,4.65,.58,2.05,paintMat,true); box(car,0,1.18,.1,3.55,.48,1.65,mat(paint,.22,.72));
 const glass=mat(0x101a22,.08,.55,{transparent:true,opacity:.88}); box(car,0,1.45,.05,2.75,.52,1.25,glass,true); box(car,0,1.48,-.64,1.35,.42,.06,mat(0x11191d,.1,.6));
 box(car,-.02,1.65,.65,1.5,.08,.08,mat(paint,.2,.8));box(car,0,.55,1.06,3.1,.18,.22,mat(0x111518,.25,.8));
 box(car,0,.54,-1.06,3.1,.18,.22,mat(0x111518,.25,.8));
 box(car,-1.55,.55,-.8,.45,.25,.08,M.red);box(car,1.55,.55,-.8,.45,.25,.08,M.red);
 box(car,-1.35,.72,1.02,.18,.12,.08,M.lamp);box(car,1.35,.72,1.02,.18,.12,.08,M.lamp);
 for(const x of [-1.55,1.55])for(const z of [-1.35,.75]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.38,20),mat(0x111315,.45,.15));w.rotation.z=Math.PI/2;w.position.set(x,.48,z);w.castShadow=true;car.add(w);const rim=new THREE.Mesh(new THREE.CylinderGeometry(.29,.29,.395,12),mat(0xabb1b2,.2,.9));rim.rotation.z=Math.PI/2;rim.position.copy(w.position);car.add(rim)}
 box(car,-1.98,1.05,.12,.14,.32,.58,mat(0x171d20,.15,.75));box(car,1.98,1.05,.12,.14,.32,.58,mat(0x171d20,.15,.75));
}
createCar(); car.position.set(0,.02,0); car.rotation.y=heading;

const wheelRipples=[]; const rain=new THREE.Group();for(let i=0;i<420;i++){const p=new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3(0,-.8,0)]),new THREE.LineBasicMaterial({color:0xbfd9de,transparent:true,opacity:.38}));p.position.set((rng(i)-.5)*160,rng(i+20)*70,(rng(i+40)-.5)*160);rain.add(p)}scene.add(rain);rain.visible=false;

function updateCarPreview(){const g=garage[carIndex];$('#carBrand').textContent=g[0];$('#carName').textContent=g[1];$('#carIndex').textContent=String(carIndex+1).padStart(2,'0')+' / 08';$('#powerText').textContent=g[2]+' HP';$('#accelText').textContent=g[3].toFixed(1)+' SEC';$('#topText').textContent=g[4]+' KM/H';$('#powerStat').style.width=(g[2]/1500*100)+'%';$('#accelStat').style.width=(40+g[3]*15)+'%';$('#topStat').style.width=(g[4]/420*100)+'%';$('#carPreview').style.setProperty('--car-color','#'+g[5].toString(16).padStart(6,'0'));
 document.querySelectorAll('.car-thumb').forEach((e,i)=>e.classList.toggle('active',i===carIndex));}

$('#garageOpen').addEventListener('click',()=>{$('#garageOverlay').classList.add('open');$('#garageOverlay').setAttribute('aria-hidden','false');paused=true});
$('#garageClose').addEventListener('click',()=>closeGarage());function closeGarage(){ $('#garageOverlay').classList.remove('open');$('#garageOverlay').setAttribute('aria-hidden','true');paused=false}
$('#selectCar').addEventListener('click',()=>{createCar();closeGarage();toast('Selected '+garage[carIndex][0]+' '+garage[carIndex][1])});
$('#carPrev').addEventListener('click',()=>{carIndex=(carIndex+7)%8;updateCarPreview()});$('#carNext').addEventListener('click',()=>{carIndex=(carIndex+1)%8;updateCarPreview()});
for(let i=0;i<garage.length;i++){const b=document.createElement('button');b.className='car-thumb'+(i===0?' active':'');b.textContent=String(i+1).padStart(2,'0');b.addEventListener('click',()=>{carIndex=i;updateCarPreview()});$('#carThumbnails').appendChild(b)}

// paint swatches
for(const c of [0xe6aa27,0xd71f22,0x237ac2,0xded31b,0x111111,0xf2f2ee]){const b=document.createElement('button');b.style.background='#'+c.toString(16).padStart(6,'0');b.addEventListener('click',()=>{garage[carIndex][5]=c;updateCarPreview();createCar()});$('#swatches').appendChild(b)}

function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(e.hideTimer);e.hideTimer=setTimeout(()=>e.classList.remove('show'),1800)}
function togglePause(){paused=!paused;$('#pauseOverlay').classList.toggle('open',paused);$('#pauseOverlay').setAttribute('aria-hidden',String(!paused));}
$('#pauseBtn').addEventListener('click',togglePause);$('#resumeBtn').addEventListener('click',togglePause);
addEventListener('keydown',e=>{keys[e.code]=true;if(!e.repeat&&e.code==='KeyC'){cameraMode=(cameraMode+1)%3;$('#cameraMode').textContent=['CHASE CAM','COCKPIT','CINEMATIC'][cameraMode]}if(!e.repeat&&e.code==='KeyR')resetCar();if(!e.repeat&&e.code==='Escape')togglePause();if(!e.repeat&&e.code==='KeyG'){$('#garageOverlay').classList.add('open');paused=true}});
addEventListener('keyup',e=>keys[e.code]=false);
document.querySelectorAll('[data-key]').forEach(b=>{const c=b.dataset.key;b.addEventListener('pointerdown',e=>{e.prevent.preventDefault();keys[c]=true});b.addEventListener('pointerup',()=>keys[c]=false);b.addEventListener('pointerleave',()=>keys[c]=false)});
function resetCar(){speed=0;region=0;car.position.set(0,.02,0);heading=Math.PI/2;car.rotation.y=heading;toast('Vehicle reset')}

function setRegion(r){region=r;const thai=r===1;$('#locationName').textContent=thai?'CHIANG MAI · DOI INTHANON':'TOKYO · SHIBUYA';$('#mapRegion').textContent=thai?'DOI INTHANON':'TOKYO BAY';$('#regionCity').textContent=thai?'01  TOKYO':'01  TOKYO';$('#regionMountain').textContent=thai?'02  THAILAND':'02  THAILAND';$('#worldLabel').innerHTML=thai?' <span class="label-pin"></span><div><strong>MAE CHAEM ROAD</strong><small>THAILAND · CHIANG MAI</small></div>':' <span class="label-pin"></span><div><strong>SHIBUYA CROSSING</strong><small>JAPAN · TOKYO</small></div>';$('#regionProgress').style.width=thai?'100%':'50%';toast(thai?'Thailand — Mountain Drive':'Tokyo — Neon Boulevard')}
function cycleWeather(){weather=(weather+1)%4;const names=['CLEAR · 21°C','RAIN · 18°C','FOG · 16°C','NIGHT · 12°C'];$('#weatherName').textContent=names[weather];rain.visible=weather===1;scene.fog.density=weather===2?.018:weather===1?.007:.004;scene.background.set(weather===3?0x0b1830:weather===2?0x87959a:weather===1?0x536772:0x91a8b4);sun.intensity=weather===3?.35:weather===2?.8:1.6;$('#weatherIcon').textContent=['☼','☂','≋','☾'][weather];$('#skyText').textContent=['GOLDEN HOUR','RAIN FRONT','MISTY','NIGHT RUN'][weather];$('#timeText').textContent=['19:42','18:10','07:25','22:48'][weather];toast(names[weather])}
$('#weatherBtn').addEventListener('click',cycleWeather);

function updateMinimap(){const c=$('#minimap'),x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.fillStyle='#101820';x.fillRect(0,0,c.width,c.height);x.strokeStyle='#2f3b43';x.lineWidth=1;for(let i=0;i<12;i++){x.beginPath();x.moveTo(i*18,0);x.lineTo(i*18,154);x.stroke();x.beginPath();x.moveTo(0,i*14);x.lineTo(190,i*14);x.stroke()}x.strokeStyle='#d9c8a4';x.lineWidth=3;x.beginPath();x.moveTo(region?25:12,80);x.bezierCurveTo(region?70:50,20,region?120:130,140,region?170:180,60);x.stroke();const px=clamp(95+car.position.x*.018,8,182),py=clamp(77-car.position.z*.18,8,146);x.fillStyle='#ffcf70';x.beginPath();x.arc(px,py,5,0,Math.PI*2);x.fill();x.strokeStyle='#fff';x.lineWidth=1;x.stroke()}

let last=performance.now(), frame=0;
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;if(!paused){frame+=dt;const throttle=keys.KeyW||keys.ArrowUp,brake=keys.KeyS||keys.ArrowDown,steerL=keys.KeyA||keys.ArrowLeft,steerR=keys.KeyD||keys.ArrowRight;
 if(throttle)speed+=22*dt;if(brake)speed-=speed>0?35*dt:10*dt;if(!throttle&&!brake)speed*=Math.pow(.985,dt*60);speed=clamp(speed,-18,84);steering+=(clamp((steerR?1:0)-(steerL?1:0),-1,1)-steering)*dt*5;
 heading-=steering*(keys.Space?1.45:1)*speed*.012*dt;car.rotation.y=heading;const forward=new THREE.Vector3(Math.sin(heading),0,Math.cos(heading));car.position.addScaledVector(forward,speed*dt);
 car.position.x=clamp(car.position.x,-190,2200);if(car.position.x>1080&&region===0)setRegion(1);if(car.position.x<900&&region===1)setRegion(0);if(car.position.z>230)car.position.z=230;if(car.position.z<-230)car.position.z=-230;
 rain.visible=weather===1;if(rain.visible)rain.children.forEach((p,i)=>{p.position.y-=45*dt;p.position.x+=1*dt;if(p.position.y<-2)p.position.y=65})}
 // camera
let target=car.position.clone(), desired;
if(cameraMode===0){desired=target.clone().add(new THREE.Vector3(-Math.sin(heading)*10,5, -Math.cos(heading)*10));camera.position.lerp(desired,1-Math.pow(.001,dt));camera.lookAt(target.clone().add(new THREE.Vector3(0,1,0)).add(new THREE.Vector3(Math.sin(heading)*4,0,Math.cos(heading)*4)))}
else if(cameraMode===1){desired=target.clone().add(new THREE.Vector3(Math.sin(heading)*.7,1.55,Math.cos(heading)*.7));camera.position.lerp(desired,.18);camera.lookAt(target.clone().add(new THREE.Vector3(Math.sin(heading)*20,1,Math.cos(heading)*20)))}
else {desired=target.clone().add(new THREE.Vector3(-18,7,12));camera.position.lerp(desired,.035);camera.lookAt(target)}
 const kmh=Math.round(Math.abs(speed)*4.1);$('#speedNum').textContent=String(kmh).padStart(3,'0');$('#speedFill').style.width=clamp(kmh/320*100,0,100)+'%';$('#gearNum').textContent=speed<-.5?'R':kmh<8?'N':Math.min(7,Math.floor(kmh/45)+1);updateMinimap();renderer.render(scene,camera)}
requestAnimationFrame(animate);updateCarPreview();setTimeout(()=>{$('#loading').classList.add('hidden')},1300);

addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))});
