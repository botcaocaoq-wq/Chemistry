import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const $=s=>document.querySelector(s),canvas=$('#game');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
const scene=new THREE.Scene();scene.background=new THREE.Color(0xa8c6d4);scene.fog=new THREE.Fog(0xa8c6d4,65,190);
const camera=new THREE.PerspectiveCamera(65,1,.1,350);let camMode=0;
scene.add(new THREE.HemisphereLight(0xddeeff,0x625545,2.05));
const sun=new THREE.DirectionalLight(0xffe1b8,3);sun.position.set(-45,70,25);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-65;sun.shadow.camera.right=65;sun.shadow.camera.top=65;sun.shadow.camera.bottom=-65;scene.add(sun);
const mat=(c,r=.8,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const asphalt=mat(0x34383b),concrete=mat(0xb8b4aa),paint=mat(0xe8e2d3),glass=mat(0x536d78,.2,.2),brick=mat(0xb77e62),wood=mat(0x684b37),dark=mat(0x171b20),rubber=mat(0x101114),chrome=mat(0x9da9ac,.22,.8),skin=mat(0xd7a47f),shirt=mat(0x345c70),pants=mat(0x252b35);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(1000,1000),mat(0x777b65));ground.rotation.x=-Math.PI/2;ground.position.y=-.18;ground.receiveShadow=true;scene.add(ground);
function box(parent,w,h,d,m,x,y,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function cyl(parent,rt,rb,h,m,x,y,z,seg=16){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),m);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o}
function sphere(parent,r,m,x,y,z,sx=1,sy=1,sz=1){const o=new THREE.Mesh(new THREE.SphereGeometry(r,18,14),m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;parent.add(o);return o}
const roadWidth=15,block=32,roadSpan=15;
function makeBuilding(x,z,seed){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const h=9+(seed%5)*2.1,w=7+(seed%3)*1.7,d=8+(seed%4);
const colors=[0xb77e62,0xd2b995,0x9a9b86,0xc8a18a,0xaaaeb0,0x927b6d];const wall=mat(colors[seed%colors.length]);box(g,w,h,d,wall,0,h/2,0);
box(g,w+.25,.22,d+.25,mat(seed%2?0x4a4240:0x65524a),0,h+.1,0);
const floors=Math.max(2,Math.floor(h/3));for(let f=0;f<floors;f++){const yy=1.6+f*2.55;for(let col=-1;col<=1;col++){const xx=col*w*.29;box(g,1.15,1.35,.09,glass,xx,yy,d/2+.05);box(g,1.35,.12,.22,concrete,xx,yy-.72,d/2+.08);}}
box(g,1.5,2.3,.14,wood,0,1.15,d/2+.08);
if(seed%3===0){const awning=box(g,w*.8,.45,1.05,mat([0x8b3c34,0x385a63,0x687c4e][seed%3]),0,3.25,d/2+.5);awning.rotation.x=-.12;box(g,w*.65,.12,.12,chrome,0,3.55,d/2+.95)}
if(seed%4===0){const sign=box(g,w*.7,.65,.13,mat(0x263c42),0,4.1,d/2+.15);sign.userData.sign=true}
return g}
function streetLamp(x,z){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);cyl(g,.08,.1,5,dark,0,2.5,0);const arm=box(g,.09,.09,1.2,dark,.5,4.85,0);const bulb=sphere(g,.18,mat(0xffd99a,.3),1.05,4.7,0);const light=new THREE.PointLight(0xffc77c,0,9);light.position.set(1,4.5,0);g.add(light)}
function tree(x,z){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);cyl(g,.2,.28,2,wood,0,1,0);sphere(g,1.25,mat(0x456b4c),0,2.65,0,1,1.3,1);sphere(g,.8,mat(0x527b55),.6,3,0,1,1.1,1)}
function makeRoadSegment(z){const g=new THREE.Group();g.position.z=z;scene.add(g);box(g,roadWidth,.12,block,asphalt,0,-.04,0);box(g,3.1,.025,block,mat(0x393d40),0,.03,0);
for(const x of [-7.8,7.8]){box(g,1.25,.16,block,concrete,x,.01,0);box(g,.12,.12,block,paint,x+(x<0?.58:-.58),.1,0)}
for(let zz=-13;zz<=13;zz+=5)box(g,.14,.025,paint,0,.04,zz);
for(let zz=-12;zz<=12;zz+=8){box(g,1.5,.035,paint,-2,.045,zz);box(g,1.5,.035,paint,-.5,.045,zz);box(g,1.5,.035,paint,1,.045,zz);box(g,1.5,.035,paint,2.5,.045,zz)}
for(const side of [-1,1]){const bx=side*18;makeBuilding(bx,z+((Math.floor(Math.abs(z)/block)%2)*4),Math.abs(Math.floor(z/4))+ (side>0?2:0));if(Math.abs(z)%64<2){streetLamp(side*8.7,z+7);tree(side*11,z-5)}}
return g}
const segments=[];for(let i=-5;i<9;i++)segments.push(makeRoadSegment(i*block));
function makeBike(color=0xb62d28,type='cub'){const root=new THREE.Group(),paintMat=mat(color,.3,.45);const wheelMat=rubber;for(const z of [-1.02,1.02]){const wheel=new THREE.Mesh(new THREE.TorusGeometry(.39,.105,12,24),wheelMat);wheel.rotation.y=Math.PI/2;wheel.position.set(0,.48,z);wheel.castShadow=true;root.add(wheel);cyl(root,.09,.09,.25,chrome,0,.48,z,12).rotation.x=Math.PI/2}
box(root,.48,.34,1.3,paintMat,0,1.05,0);box(root,.38,.24,.48,dark,0,1.34,-.42);sphere(root,.28,paintMat,0,1.38,.55,.85,.8,1.2);
const forkL=cyl(root,.045,.05,.85,chrome,-.22,.92,.78);forkL.rotation.x=-.2;const forkR=cyl(root,.045,.05,.85,chrome,.22,.92,.78);forkR.rotation.x=-.2;
box(root,.72,.07,.1,chrome,0,1.36,.65);sphere(root,.16,mat(0xffe8b5,.25),0,1.43,.72,1,.55,.5);
box(root,.55,.18,.48,dark,0,1.38,-.75);box(root,.38,.12,.42,paintMat,0,.92,-.85);
const rider=new THREE.Group();root.add(rider);cyl(rider,.29,.35,.75,shirt,0,1.9,-.15,16);sphere(rider,.26,skin,0,2.43,.03);sphere(rider,.29,mat(0x242b34,.25),0,2.56,.02,1.08,.8,1.1);
for(const s of [-1,1]){const arm=cyl(rider,.105,.13,.68,shirt,s*.34,1.98,.4);arm.rotation.x=-1.1;const leg=cyl(rider,.16,.2,.75,pants,s*.2,1.28,-.32);leg.rotation.x=-.45;box(rider,.19,.12,.34,dark,s*.2,.91,-.58);sphere(rider,.07,skin,s*.34,1.68,.68)}
if(type==='sport'){box(root,.66,.38,.95,paintMat,0,1.3,.1);box(root,.42,.12,.45,glass,0,1.58,.34)}
if(type==='scooter'){box(root,.5,.68,.5,paintMat,0,1.12,.42);box(root,.55,.14,.8,dark,0,.84,-.1)}
return {root,paintMat,type}}
let bike=makeBike();scene.add(bike.root);bike.root.position.set(0,0,2);
const traffic=[];function makeCar(x,z,dir=1){const g=new THREE.Group();scene.add(g);g.position.set(x,0,z);const c=mat([0x9a3030,0x3d627c,0xd3d0c4,0x555b62,0x9b8054][Math.floor(Math.random()*5)],.32,.25);box(g,2.05,.65,4,c,0,.85,0);box(g,1.75,.62,2.05,glass,0,1.45,-.05);for(const xx of [-.92,.92])for(const zz of [-1.25,1.25]){const w=new THREE.Mesh(new THREE.TorusGeometry(.34,.1,10,16),rubber);w.rotation.y=Math.PI/2;w.position.set(xx,.45,zz);g.add(w)}for(const xx of [-.65,.65]){box(g,.35,.18,.08,mat(0xffedc5),xx,.9,2.04);box(g,.35,.18,.08,mat(0xb32b23),xx,.9,-2.04)}traffic.push({g,dir,speed:3+Math.random()*3,baseX:x});}
for(let i=0;i<13;i++)makeCar(i%2?5:-5,-90+i*24,i%2?1:-1);
const pedestrians=[];function makePerson(x,z){const g=new THREE.Group();scene.add(g);g.position.set(x,0,z);const shirtM=mat([0x596d79,0x8b614c,0x777d5b,0x9b9a91][Math.floor(Math.random()*4)]);cyl(g,.2,.25,.7,shirtM,0,1.2,0);sphere(g,.17,skin,0,1.7,0);sphere(g,.19,dark,0,1.82,-.01);for(const s of [-1,1])cyl(g,.08,.1,.65,pants,s*.12,.5,0);pedestrians.push({g,phase:Math.random()*6})}
for(let i=0;i<18;i++)makePerson(i%2?9.1:-9.1,-70+i*10);
const keys={};let steer=0,speed=0,dist=0,score=0,skinColor=0xb62d28,bikeType='cub',clock=8*60+30,prev=performance.now(),toastTimer;
function toast(t){$('#toast').textContent=t;$('#toast').style.opacity=1;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').style.opacity=.4,2600)}
function setSkin(name){const colors={red:0xb62d28,blue:0x246b9a,black:0x20242a,cream:0xd6c4a0,green:0x53694a};skinColor=colors[name]||skinColor;replaceBike()}
function replaceBike(){const pos=bike.root.position.clone(),rot=bike.root.rotation.y;scene.remove(bike.root);bike=makeBike(skinColor,bikeType);scene.add(bike.root);bike.root.position.copy(pos);bike.root.rotation.y=rot}
function setType(t){bikeType=t;replaceBike()}
function toggleGarage(v){$('#garage').classList.toggle('hidden',v===undefined?!$('#garage').classList.contains('hidden'):!v)}
$('#garageBtn').onclick=()=>toggleGarage(true);$('#closeGarage').onclick=()=>toggleGarage(false);$('#resetBtn').onclick=()=>{bike.root.position.set(0,0,2);speed=0;dist=0;$('#distance').textContent='0 m';toast('Đã đưa xe về điểm xuất phát')};
document.querySelectorAll('[data-skin]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-skin]').forEach(x=>x.classList.remove('active'));b.classList.add('active');setSkin(b.dataset.skin);toast('Đã đổi màu xe')});
document.querySelectorAll('[data-bike]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-bike]').forEach(x=>x.classList.remove('active'));b.classList.add('active');setType(b.dataset.bike);toast('Đã đổi kiểu xe')});
addEventListener('keydown',e=>{keys[e.code]=true;if(['Space','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();if(e.code==='KeyG')toggleGarage();if(e.code==='KeyC')camMode=(camMode+1)%3});
addEventListener('keyup',e=>keys[e.code]=false);
function bindTouch(id,key){const el=$(id);if(!el)return;el.addEventListener('pointerdown',e=>{e.preventDefault();keys[key]=true;el.setPointerCapture(e.pointerId)});for(const ev of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(ev,()=>keys[key]=false)}
bindTouch('#gasTouch','KeyW');bindTouch('#brakeTouch','KeyS');bindTouch('#leftTouch','KeyA');bindTouch('#rightTouch','KeyD');
function resize(){const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix()}new ResizeObserver(resize).observe(canvas);resize();
function animate(now){requestAnimationFrame(animate);const dt=Math.min(.04,(now-prev)/1000||.016);prev=now;
const throttle=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0);speed=THREE.MathUtils.clamp(speed+throttle*13*dt-(throttle===0?5:0)*dt,0,92);
const turn=(keys.KeyA||keys.ArrowLeft?1:0)-(keys.KeyD||keys.ArrowRight?1:0);steer=THREE.MathUtils.damp(steer,turn,.9,dt);bike.root.rotation.y=steer*.42;bike.root.rotation.z=-steer*.16*Math.min(speed/35,1);
bike.root.position.x=THREE.MathUtils.clamp(bike.root.position.x+steer*speed*.012*dt,-5.1,5.1);bike.root.position.z-=speed*.11*dt;dist+=speed*.11*dt;if(dist>999999)dist=0;
for(const seg of segments){if(seg.position.z-bike.root.position.z>block*6)seg.position.z-=block*segments.length}
for(const t of traffic){t.g.position.z-=t.dir*t.speed*dt;if(t.g.position.z-bike.root.position.z>125)t.g.position.z=bike.root.position.z-230;if(t.g.position.z-bike.root.position.z< -230)t.g.position.z=bike.root.position.z+125}
for(const p of pedestrians){p.phase+=dt*4;p.g.position.z+=Math.sin(p.phase)*.004;p.g.position.x+=Math.sin(p.phase*.4)*.003}
clock+=dt*1.4;if(clock>=1440)clock=360;const hh=String(Math.floor(clock/60)).padStart(2,'0'),mm=String(Math.floor(clock%60)).padStart(2,'0');$('#clock').textContent=hh+':'+mm;
$('#speed').innerHTML=Math.round(speed)+' <i>km/h</i>';$('#distance').textContent=Math.floor(dist)+' m';
const target=new THREE.Vector3(bike.root.position.x,1.45,bike.root.position.z);let cp;
if(camMode===0)cp=new THREE.Vector3(target.x,5.2,target.z+9.5);else if(camMode===1)cp=new THREE.Vector3(target.x+7,3.3,target.z+2);else cp=new THREE.Vector3(target.x,2.2,target.z-1.6);
camera.position.lerp(cp,1-Math.exp(-4*dt));camera.lookAt(target.x,1.1,target.z-2.8);
renderer.render(scene,camera)}
requestAnimationFrame(animate);
