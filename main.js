import * as THREE from './three.module.js';

const $ = s => document.querySelector(s);
const canvas = $('#game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050918);
scene.fog = new THREE.FogExp2(0x111633, 0.008);
const camera = new THREE.PerspectiveCamera(74, innerWidth / innerHeight, 0.1, 700);
camera.position.set(0, 1.7, 13);

const hemi = new THREE.HemisphereLight(0x6193d6, 0x180f38, 1.45); scene.add(hemi);
const keyLight = new THREE.DirectionalLight(0x91d8ff, 2.1); keyLight.position.set(-30, 60, 20); scene.add(keyLight);
const violet = new THREE.PointLight(0x753eff, 95, 120); violet.position.set(0, 18, -20); scene.add(violet);
const cyan = new THREE.PointLight(0x16cfff, 45, 90); cyan.position.set(30, 9, 10); scene.add(cyan);

const mat = (color, emissive = 0x000000, intensity = 0) => new THREE.MeshStandardMaterial({ color, roughness: .58, metalness: .42, emissive, emissiveIntensity: intensity });
const groundMat = mat(0x17243a, 0x071225, .5);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), groundMat); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.12; scene.add(ground);
const grid = new THREE.GridHelper(500, 100, 0x165478, 0x182946); grid.position.y = -0.08; scene.add(grid);

const cityMat = mat(0x202e4b, 0x091736, .7), cyanMat = mat(0x70dfff, 0x19cfff, 2.8), purpleMat = mat(0x9c68ff, 0x712dff, 2.2), darkMat = mat(0x11192c, 0x20124a, .5);
const buildings = [];
const obstacles = [];
const rand = (()=>{let s=2948107;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}})();
function addBuilding(x,z,w,h,d, landmark=false){
  const group = new THREE.Group(); group.position.set(x,0,z); scene.add(group);
  const body = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), landmark?darkMat:cityMat); body.position.y=h/2; group.add(body);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(w+.12,.16,d+.12), landmark?purpleMat:cyanMat); edge.position.y=h*.72; group.add(edge);
  for(let y=2;y<h-1;y+=2.7){ const strip = new THREE.Mesh(new THREE.BoxGeometry(w+.04,.08,d+.04), rand()>.5?cyanMat:purpleMat); strip.position.y=y; group.add(strip); }
  const radius=Math.max(w,d)*.55; obstacles.push({x,z,r:radius}); buildings.push({group,phase:rand()*6.28});
  return group;
}
for(let i=0;i<76;i++){
  const x=(rand()-.5)*230, z=-25-rand()*210;
  if(Math.abs(x)<20&&z>-95) continue;
  const w=5+rand()*9,d=5+rand()*9,h=10+rand()*52;
  addBuilding(x,z,w,h,d);
  if(rand()>.73){const spire=new THREE.Mesh(new THREE.ConeGeometry(1.5+rand()*2,8+rand()*15,5),rand()>.5?cyanMat:purpleMat);spire.position.set(x,h+5,z);scene.add(spire);}
}

const POIS=[
 {name:'悬浮城市 · 艾瑟环城',desc:'层叠的浮空建筑以反重力晶格维系。楼体边缘的蓝色光带记录着这座城市最后一次能源脉冲。',x:-10,z:-25,r:8,kind:'city'},
 {name:'巨型母舰 · 星穹方舟',desc:'一艘横贯天际的远古母舰。舰体表面仍有微光流动，像是在等待某个早已失联的召唤。',x:0,z:-95,r:13,kind:'ship'},
 {name:'能源核心 · 蓝焰之心',desc:'核心仍在旋转，内部的青蓝光芒与地表网格同步脉动。也许它就是这颗星球沉寂的原因。',x:38,z:-54,r:10,kind:'core'},
 {name:'外星生物研究中心',desc:'半透明的穹顶隔离舱里留有生命活动的痕迹。墙上记录着“它们能感知光”。',x:-43,z:-75,r:10,kind:'lab'},
 {name:'地下实验室入口',desc:'地面裂口通向深处。封锁门的标识已被磨损，只剩下反复出现的警告符号。',x:49,z:-125,r:9,kind:'under'},
 {name:'文明遗迹 · 第一观测站',desc:'古老石柱排列成星图，指向天空中的双月。遗迹底部刻着一段无法辨认的铭文。',x:-64,z:-34,r:10,kind:'ruin'}
];
for(const p of POIS){
  const g=addBuilding(p.x,p.z,p.kind==='ship'?28:12,p.kind==='ship'?5: p.kind==='core'?15:10,p.kind==='ship'?9:12,true);p.group=g;
  if(p.kind==='core'){
    const ring=new THREE.Mesh(new THREE.TorusGeometry(5,.22,8,48),cyanMat); ring.position.set(p.x,8,p.z);ring.rotation.x=Math.PI/2.5;scene.add(ring);p.ring=ring;
    const ball=new THREE.Mesh(new THREE.IcosahedronGeometry(2.2,2),new THREE.MeshStandardMaterial({color:0x25e9ff,emissive:0x19cfff,emissiveIntensity:3,metalness:.4,roughness:.15}));ball.position.set(p.x,8,p.z);scene.add(ball);p.ball=ball;
  }
  if(p.kind==='ship'){
    const hull=new THREE.Mesh(new THREE.CapsuleGeometry(3,18,4,12),mat(0x354263,0x4e3cff,1.4));hull.rotation.z=Math.PI/2;hull.position.set(p.x,40,p.z);scene.add(hull);p.ship=hull;
    for(let i=0;i<6;i++){const lamp=new THREE.PointLight(i%2?0x7a3fff:0x26eaff,15,24);lamp.position.set(p.x-14+i*5,39,p.z);scene.add(lamp);p.lamps??=[];p.lamps.push(lamp);}
  }
  if(p.kind==='lab'){
    const dome=new THREE.Mesh(new THREE.SphereGeometry(7,16,10,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:0x4b6e9c,transparent:true,opacity:.32,metalness:.4,roughness:.2,emissive:0x123c77,emissiveIntensity:.7}));dome.position.set(p.x,7,p.z);scene.add(dome);
  }
  if(p.kind==='ruin')for(let i=0;i<7;i++){const pillar=new THREE.Mesh(new THREE.CylinderGeometry(.7,.9,5+rand()*4,5),mat(0x5b637e,0x192443,.8));pillar.position.set(p.x+(rand()-.5)*13,2.5,p.z+(rand()-.5)*12);scene.add(pillar);}
}

// Moons and slow nebula-like procedural sky bands.
function moon(x,y,z,r,color){const m=new THREE.Mesh(new THREE.SphereGeometry(r,20,16),new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.48,roughness:1}));m.position.set(x,y,z);scene.add(m);return m;}
const moonA=moon(-90,82,-220,15,0x9784ff),moonB=moon(88,54,-185,8,0x71d9ff);
const nebula=new THREE.Group();scene.add(nebula);
for(let i=0;i<20;i++){const cloud=new THREE.Mesh(new THREE.TorusGeometry(85+i*3,1.4+rand()*2,4,70),new THREE.MeshBasicMaterial({color:i%2?0x553bba:0x146c9a,transparent:true,opacity:.035,side:THREE.DoubleSide}));cloud.position.set(0,70,-205-i*2);cloud.rotation.x=.3+rand()*.6;cloud.rotation.y=rand()*3;nebula.add(cloud);}
const starGeo=new THREE.BufferGeometry(),starPos=[];for(let i=0;i<900;i++)starPos.push((rand()-.5)*480,20+rand()*160,-40-rand()*340);starGeo.setAttribute('position',new THREE.Float32BufferAttribute(starPos,3));const stars=new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xb9e6ff,size:.55,transparent:true,opacity:.85}));scene.add(stars);

// Reusable glow particles kept intentionally bounded for mobile devices.
const particleCount=360, pGeo=new THREE.BufferGeometry(),pArray=new Float32Array(particleCount*3),pVel=[];
for(let i=0;i<particleCount;i++){pArray[i*3]=(rand()-.5)*180;pArray[i*3+1]=rand()*38;pArray[i*3+2]=-rand()*220;pVel.push(.3+rand()*.8);}
pGeo.setAttribute('position',new THREE.BufferAttribute(pArray,3));const particles=new THREE.Points(pGeo,new THREE.PointsMaterial({color:0x56dfff,size:.14,transparent:true,opacity:.7,depthWrite:false}));scene.add(particles);

// A small animated alien silhouette.
const alien=new THREE.Group();scene.add(alien);alien.position.set(-22,0,-43);
const alienMat=mat(0x1b3651,0x16d4d4,1.2), eyeMat=mat(0x8cfff8,0x15ffff,3);
const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.48,1.15,4,7),alienMat);torso.position.y=1.4;alien.add(torso);
const head=new THREE.Mesh(new THREE.SphereGeometry(.55,9,7),alienMat);head.scale.set(.8,1.05,.7);head.position.set(0,2.55,0);alien.add(head);
for(const x of [-.22,.22]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.09,6,5),eyeMat);eye.position.set(x,2.62,-.42);alien.add(eye);}
const legs=[];for(const x of [-.22,.22]){const leg=new THREE.Mesh(new THREE.CylinderGeometry(.12,.16,.9,6),alienMat);leg.position.set(x,.45,0);alien.add(leg);legs.push(leg);}

// Player collision uses circle-vs-circle against all large structures.
const player={pos:new THREE.Vector3(0,1.7,13),yaw:0,pitch:0,velocityY:0,grounded:true,health:100,energy:100};
const keys=new Set(),move={x:0,z:0};let started=false,elapsed=0,lookTouch=null;
function blocked(x,z){for(const o of obstacles){const dx=x-o.x,dz=z-o.z;if(dx*dx+dz*dz<(o.r+1.1)**2)return true;}return false;}
function movePlayer(dt){
 let f=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-move.z;
 let s=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)+move.x;
 const len=Math.hypot(f,s);if(len>1){f/=len;s/=len;}
 const speed=keys.has('ShiftLeft')?10:6;
 const dx=(Math.sin(player.yaw)*f+Math.cos(player.yaw)*s)*speed*dt;
 const dz=(-Math.cos(player.yaw)*f+Math.sin(player.yaw)*s)*speed*dt;
 if(!blocked(player.pos.x+dx,player.pos.z))player.pos.x+=dx;
 if(!blocked(player.pos.x,player.pos.z+dz))player.pos.z+=dz;
 player.velocityY-=19*dt;player.pos.y+=player.velocityY*dt;
 if(player.pos.y<=1.7){player.pos.y=1.7;player.velocityY=0;player.grounded=true;}
 camera.position.copy(player.pos);camera.rotation.order='YXZ';camera.rotation.y=player.yaw;camera.rotation.x=player.pitch;
}
window.addEventListener('keydown',e=>{keys.add(e.code);if(e.code==='Space'){e.preventDefault();jump();}if(e.code==='KeyE')interact();if(e.code==='KeyM')toggleMap();});window.addEventListener('keyup',e=>keys.delete(e.code));
function jump(){if(started&&player.grounded){player.velocityY=7.3;player.grounded=false;}}
$('#jump').addEventListener('click',jump);$('#interact').addEventListener('click',interact);$('#map-toggle').addEventListener('click',toggleMap);
function toggleMap(){$('#map').classList.toggle('hidden');}
function nearestPOI(){let best=null,dist=Infinity;for(const p of POIS){const d=Math.hypot(player.pos.x-p.x,player.pos.z-p.z);if(d<dist){best=p;dist=d;}}return dist<best.r+5?best:null;}
function interact(){const p=nearestPOI();if(!started)return;if(!p){toast('附近没有可交互的文明设施');return;}$('#modal-title').textContent=p.name;$('#modal-text').textContent=p.desc;$('#modal').classList.remove('hidden');if(!p.found){p.found=true;completed++;updateProgress();toast('区域已记录：'+p.name);}}
$('#close-modal').addEventListener('click',()=>$('#modal').classList.add('hidden'));$('#modal').addEventListener('click',e=>{if(e.target===$('#modal'))$('#modal').classList.add('hidden');});
let completed=0;function updateProgress(){$('#progress').style.width=`${completed/POIS.length*100}%`;$('#mission-text').textContent=completed===POIS.length?'星球档案已完成':`已记录 ${completed}/${POIS.length} 个文明区域`;localStorage.setItem('unknownPlanetProgress',String(completed));}
try{completed=Math.min(POIS.length,Number(localStorage.getItem('unknownPlanetProgress'))||0);for(let i=0;i<completed;i++)POIS[i].found=true;updateProgress();}catch{}
function toast(text){const el=$('#toast');el.textContent=text;el.classList.remove('hidden');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.add('hidden'),1800);}

$('#start').addEventListener('click',()=>{
 started=true;$('#start-screen').classList.add('hidden');$('#hud').classList.remove('hidden');
 if(matchMedia('(pointer:fine)').matches)canvas.requestPointerLock?.();
});
canvas.addEventListener('click',()=>{if(started&&matchMedia('(pointer:fine)').matches&&document.pointerLockElement!==canvas)canvas.requestPointerLock?.();});
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas){player.yaw-=e.movementX*.0023;player.pitch=Math.max(-1.35,Math.min(1.35,player.pitch-e.movementY*.0023));}});
const joy=$('#joystick'),stick=$('.stick');let joyId=null;
joy.addEventListener('pointerdown',e=>{joyId=e.pointerId;joy.setPointerCapture(e.pointerId);setJoy(e);});joy.addEventListener('pointermove',e=>{if(e.pointerId===joyId)setJoy(e);});function setJoy(e){const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,max=r.width*.34,l=Math.hypot(dx,dy),k=Math.min(1,max/(l||1));stick.style.transform=`translate(${dx*k}px,${dy*k}px)`;move.x=dx*k/max;move.z=dy*k/max;}function resetJoy(e){if(e.pointerId!==joyId)return;joyId=null;move.x=move.z=0;stick.style.transform='';}joy.addEventListener('pointerup',resetJoy);joy.addEventListener('pointercancel',resetJoy);
const look=$('#touch-look');look.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;lookTouch={id:e.pointerId,x:e.clientX,y:e.clientY};look.setPointerCapture(e.pointerId);});look.addEventListener('pointermove',e=>{if(!lookTouch||e.pointerId!==lookTouch.id)return;const dx=e.clientX-lookTouch.x,dy=e.clientY-lookTouch.y;player.yaw-=dx*.006;player.pitch=Math.max(-1.35,Math.min(1.35,player.pitch-dy*.006));lookTouch.x=e.clientX;lookTouch.y=e.clientY;});look.addEventListener('pointerup',()=>lookTouch=null);look.addEventListener('pointercancel',()=>lookTouch=null);
$('#fullscreen').addEventListener('click',async()=>{try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();else await document.exitFullscreen();}catch{toast('当前浏览器不支持全屏');}});
function drawMap(){const c=$('#map-canvas'),ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);ctx.fillStyle='rgba(5,12,27,.95)';ctx.fillRect(0,0,c.width,c.height);ctx.strokeStyle='rgba(53,150,193,.24)';for(let i=0;i<=140;i+=20){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,140);ctx.moveTo(0,i);ctx.lineTo(140,i);ctx.stroke();}for(const p of POIS){const x=70+(p.x-player.pos.x)*.38,y=70+(p.z-player.pos.z)*.38;if(x>3&&x<137&&y>3&&y<137){ctx.fillStyle=p.found?'#5affd0':'#54cfff';ctx.beginPath();ctx.arc(x,y,3,0,Math.PI*2);ctx.fill();}}ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(70,70,3,0,Math.PI*2);ctx.fill();}
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);elapsed+=dt;if(started)movePlayer(dt);
 const t=elapsed;for(const b of buildings){const pulse=.55+.45*Math.sin(t*1.2+b.phase);b.group.children.forEach((o,i)=>{if(i>1&&o.material.emissiveIntensity!==undefined)o.material.emissiveIntensity=.7+pulse*1.8;});}
 if(POIS[2].ring){POIS[2].ring.rotation.z=t*.55;POIS[2].ball.rotation.y=t*.9;POIS[2].ball.position.y=8+Math.sin(t*1.4)*.45;}
 if(POIS[1].ship){POIS[1].ship.position.y=40+Math.sin(t*.35)*2;POIS[1].ship.position.x=Math.sin(t*.12)*10;POIS[1].lamps.forEach((l,i)=>{l.intensity=10+Math.sin(t*3+i)*8;l.position.y=39+Math.sin(t*.35)*2;});}
 alien.position.x=-22+Math.sin(t*.45)*3;alien.position.y=Math.abs(Math.sin(t*3))*.13;alien.rotation.y=Math.sin(t*.3)*.45;legs.forEach((l,i)=>l.rotation.x=Math.sin(t*4+i*Math.PI)*.28);
 nebula.rotation.y=Math.sin(t*.015)*.06;stars.rotation.y=t*.0008;for(let i=0;i<particleCount;i++){pArray[i*3+1]+=.012*pVel[i];if(pArray[i*3+1]>40)pArray[i*3+1]=0;}pGeo.attributes.position.needsUpdate=true;
 cyan.intensity=38+Math.sin(t*2)*10;
 if(started){$('#coordinates').textContent=`X ${player.pos.x.toFixed(0)} · Z ${player.pos.z.toFixed(0)}`;$('#clock').textContent=new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'});const p=nearestPOI();$('#hint').classList.toggle('hidden',!p);if(p)$('#hint').textContent=`按 E / 交互：${p.name}`;drawMap();}
 renderer.render(scene,camera);
}
const clock=new THREE.Clock();animate();
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));});
