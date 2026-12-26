import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const $ = s => document.querySelector(s);
const canvas = $('#game');
const renderer = new THREE.WebGLRenderer({canvas, antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setClearColor(0x9bd5f2);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bd5f2);
scene.fog = new THREE.Fog(0x9bd5f2, 28, 90);
const camera = new THREE.PerspectiveCamera(62, 1, .1, 160);
scene.add(new THREE.HemisphereLight(0xdff5ff, 0x65764c, 2.1));
const sun = new THREE.DirectionalLight(0xfff1d6, 2.3);
sun.position.set(-15, 28, 12); sun.castShadow = true;
sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-35; sun.shadow.camera.right=35; sun.shadow.camera.top=35; sun.shadow.camera.bottom=-35;
scene.add(sun);
const mat = (color, rough=.85) => new THREE.MeshStandardMaterial({color, roughness:rough});
const grass=mat(0x70ad57), road=mat(0x454c55), sidewalk=mat(0xc8c5b7), white=mat(0xf5f1df);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(150,150),grass); ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);
function box(w,h,d,m,x,y,z,group=scene){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;group.add(o);return o}
function sphere(r,m,x,y,z,group=scene,sx=1,sy=1,sz=1){const o=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;group.add(o);return o}
function cylinder(rt,rb,h,m,x,y,z,group=scene){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,12),m);o.position.set(x,y,z);o.castShadow=true;group.add(o);return o}
// A small town square with roads, crossings, buildings and props.
box(150,.12,9,road,0,.02,0); box(9,.13,150,road,0,.025,0);
for(let i=-7;i<=7;i++){box(.18,.015,.65,white,i*1.1,.1,0);box(.65,.015,.18,white,0,.11,i*1.1)}
for(const side of [-1,1]) for(let i=0;i<7;i++){
 const x=side*(12+i*8), z=(i%2?10:-11), w=5+Math.random()*2, h=5+Math.random()*7;
 const colors=[0xe7b978,0xd58d7c,0x8bb7c8,0xd6d1a5,0xa9b6a0];
 box(w,h,6,mat(colors[i%colors.length]),x,h/2,z);
 const roof=box(w+.3,.35,6.3,mat(0x625b55),x,h+.15,z);
 for(let yy=1.4;yy<h-1;yy+=1.5) for(const xx of [-1,1]) box(.7,.8,.08,mat(0x9bd5ed),x+xx*w*.25,yy,z-3.06);
 box(1.1,2,.12,mat(0x654936),x,h>5?1:0.8,z-3.1);
}
const props=[];
function addProp(x,z,color=0xd28a42){
 const g=new THREE.Group();g.position.set(x,.55,z);scene.add(g);
 box(.9,.9,.9,mat(color),0,0,0,g);box(.94,.08,.94,mat(0x704b31),0,.5,0,g);
 props.push({group:g,vel:new THREE.Vector3(),spin:new THREE.Vector3((Math.random()-.5)*5,(Math.random()-.5)*5,(Math.random()-.5)*5),hit:false});
}
for(let i=0;i<20;i++)addProp((Math.random()-.5)*24,(Math.random()-.5)*24,[0xd28a42,0x4b9cbd,0xc95c50][i%3]);
const treeMat=mat(0x478344), trunk=mat(0x775039);
for(let i=0;i<24;i++){const x=(Math.random()-.5)*52,z=(Math.random()-.5)*52;if(Math.abs(x)<8||Math.abs(z)<8)continue;cylinder(.22,.32,1.7,trunk,x,.85,z);sphere(1.1,treeMat,x,2,z,scene,1,1.1,1)}
// Goat character, built from simple original primitives.
const goat=new THREE.Group();scene.add(goat);
const fur=mat(0xe8e1d0), dark=mat(0x55483d), horn=mat(0xc6b99b), pink=mat(0xd78e8e), eye=mat(0x171717,.25);
sphere(.66,fur,0,1.05,0,goat,1.35,.85,.85);
sphere(.43,fur,0,1.55,.62,goat,.85,.82,.8);
sphere(.32,fur,0,1.47,.93,goat,1,.63,.65);
sphere(.19,pink,0,1.38,1.18,goat,1,.55,.55);
for(const s of [-1,1]){
 sphere(.12,fur,s*.36,1.75,.52,goat,.7,1.5,.55);
 sphere(.105,dark,s*.25,1.68,.92,goat,.55,.6,.45);
 sphere(.055,eye,s*.16,1.62,1.18,goat);
 const h=cylinder(.055,.13,.62,horn,s*.25,2.05,.42,goat);h.rotation.z=s*.38;
 const leg=new THREE.Group();leg.position.set(s*.38,.72,.05);goat.add(leg);
 cylinder(.105,.12,.62,dark,0,-.25,0,leg);goat.userData['leg'+(s===-1?'L':'R')]=leg;
 const backLeg=new THREE.Group();backLeg.position.set(s*.38,.72,-.62);goat.add(backLeg);cylinder(.11,.13,.62,dark,0,-.25,0,backLeg);goat.userData['back'+(s===-1?'L':'R')]=backLeg;
}
goat.position.set(0,0,4);
let score=0,energy=100,jumps=0,hits=0,taskMode='';
const keys={};let yaw=0,cameraPitch=.2,mouseDown=false,lastX=0,lastY=0,velocity=new THREE.Vector3(),jumpV=0,onGround=true;
const message=t=>{const el=$('#message');el.textContent=t;el.style.opacity='1';clearTimeout(message.timer);message.timer=setTimeout(()=>el.style.opacity='.45',2200)};
function addScore(n){score+=n;$('#score').textContent=score}
function updateEnergy(){energy=Math.max(0,Math.min(100,energy));$('#energy').textContent=Math.round(energy)}
function doJump(){if(onGround){jumpV=8.5;onGround=false;jumps++;addScore(2);message('Nhảy cao! +2 điểm');}}
function headbutt(){if(energy<8){message('Dê cần nghỉ một chút!');return}energy-=8;updateEnergy();const forward=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw));
let target=null,best=3.4;
for(const p of props){if(p.hit)continue;const d=p.group.position.clone().sub(goat.position);const dist=d.length();d.y=0;if(dist<best&&d.normalize().dot(forward)>.35){best=dist;target=p}}
if(target){target.hit=true;target.vel.copy(forward).multiplyScalar(9);target.vel.y=5;target.group.rotation.x+=.25;addScore(10);hits++;message('HÚC TRÚNG! +10 điểm');}else message('Húc hụt! Thử tiến gần đồ vật hơn.')}
window.addEventListener('keydown',e=>{keys[e.code]=true;if(['Space','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();if(e.code==='Space'&&!e.repeat)doJump();if(e.code==='KeyE'&&!e.repeat)headbutt()});
window.addEventListener('keyup',e=>keys[e.code]=false);
canvas.addEventListener('pointerdown',e=>{mouseDown=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointerup',()=>mouseDown=false);
canvas.addEventListener('pointermove',e=>{if(!mouseDown)return;yaw-=(e.clientX-lastX)*.006;cameraPitch=Math.max(-.05,Math.min(.7,cameraPitch+(e.clientY-lastY)*.004));lastX=e.clientX;lastY=e.clientY});
canvas.addEventListener('wheel',e=>{camera.userData.zoom=Math.max(5,Math.min(13,(camera.userData.zoom||8)+e.deltaY*.008))},{passive:true});
$('#reset').onclick=()=>{goat.position.set(0,0,4);velocity.set(0,0,0);jumpV=0;score=0;energy=100;hits=0;jumps=0;for(const p of props){p.group.position.set(p.group.position.x,.55,p.group.position.z);p.vel.set(0,0,0);p.hit=false;p.group.rotation.set(0,0,0)}$('#score').textContent='0';updateEnergy();message('Đã bắt đầu lại cuộc phiêu lưu!')};
document.querySelectorAll('[data-task]').forEach(b=>b.onclick=()=>{taskMode=b.dataset.task;if(taskMode==='hit')message('Thử thách: húc 5 thùng hàng!');if(taskMode==='jump')message('Thử thách: nhảy 5 lần!');if(taskMode==='explore')message('Thử thách: đi khám phá quanh thành phố!')});
let walkTime=0,prev=performance.now();
function resize(){const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix()}
new ResizeObserver(resize).observe(canvas);resize();
function animate(now){requestAnimationFrame(animate);const dt=Math.min(.04,(now-prev)/1000||.016);prev=now;
const forward=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),side=(keys.KeyD?1:0)-(keys.KeyA?1:0);
const fast=keys.ShiftLeft||keys.ShiftRight;const speed=fast?10:6;
const dir=new THREE.Vector3(Math.sin(yaw)*forward+Math.cos(yaw)*side,0,Math.cos(yaw)*forward-Math.sin(yaw)*side);
if(dir.lengthSq()>0){dir.normalize();velocity.x=dir.x*speed;velocity.z=dir.z*speed;goat.rotation.y=Math.atan2(dir.x,dir.z);walkTime+=dt*speed;goat.userData.legL.rotation.x=Math.sin(walkTime)*.55;goat.userData.legR.rotation.x=-Math.sin(walkTime)*.55;goat.userData.backL.rotation.x=-Math.sin(walkTime)*.55;goat.userData.backR.rotation.x=Math.sin(walkTime)*.55;}else{velocity.x*=.82;velocity.z*=.82}
goat.position.x+=velocity.x*dt;goat.position.z+=velocity.z*dt;goat.position.x=Math.max(-34,Math.min(34,goat.position.x));goat.position.z=Math.max(-34,Math.min(34,goat.position.z));
if(!onGround){jumpV-=19*dt;goat.position.y+=jumpV*dt;if(goat.position.y<=0){goat.position.y=0;jumpV=0;onGround=true;if(taskMode==='jump'&&jumps>=5)message('Hoàn thành thử thách nhảy!')}}else goat.position.y=Math.sin(walkTime)*.035*(Math.abs(velocity.x)+Math.abs(velocity.z)>.3?1:0);
for(const p of props){if(p.hit){p.vel.y-=13*dt;p.group.position.addScaledVector(p.vel,dt);p.group.rotation.x+=p.spin.x*dt;p.group.rotation.z+=p.spin.z*dt;if(p.group.position.y<.5){p.group.position.y=.5;p.vel.y*=-.38;p.vel.x*=.75;p.vel.z*=.75;if(p.vel.length()<.6){p.vel.set(0,0,0)}}}}
const zoom=camera.userData.zoom||8;const target=new THREE.Vector3(goat.position.x,goat.position.y+1.25,goat.position.z);const horizontal=new THREE.Vector3(Math.sin(yaw)*zoom,zoom*(.22+cameraPitch),Math.cos(yaw)*zoom);camera.position.copy(target).add(horizontal);camera.lookAt(target);
if(taskMode==='explore'&&goat.position.length()>18)message('Bạn đã khám phá xa khỏi quảng trường!');
if(taskMode==='hit'&&hits>=5)message('Hoàn thành thử thách húc đồ vật!');
if(energy<100&&now%7<1) {energy+=.15;updateEnergy()}
renderer.render(scene,camera)}
requestAnimationFrame(animate);
