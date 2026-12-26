import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {modules,initialInventory,resourceNames} from './parts.js';
import {createFlight} from './physics.js';
const $=s=>document.querySelector(s),inventory={...initialInventory},build=[];
const canvas=$('#view3d'),renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(42,1,.1,100);camera.position.set(4,3,7);
scene.add(new THREE.HemisphereLight(0xa9ddff,0x182238,2));const key=new THREE.DirectionalLight(0xffffff,2.4);key.position.set(3,6,5);scene.add(key);
const rocket=new THREE.Group();scene.add(rocket);
const floor=new THREE.GridHelper(14,28,0x31516d,0x1b3048);floor.position.y=-2.3;scene.add(floor);
const starGeo=new THREE.BufferGeometry(),starPos=[];for(let i=0;i<300;i++)starPos.push((Math.random()-.5)*18,Math.random()*12-2,(Math.random()-.5)*15);starGeo.setAttribute('position',new THREE.Float32BufferAttribute(starPos,3));scene.add(new THREE.Points(starGeo,new THREE.PointsMaterial({color:0x8edcff,size:.025})));
const mat=(color,metalness=.45)=>new THREE.MeshStandardMaterial({color,metalness,roughness:.32});
function mesh(geo,material,x,y,z){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);rocket.add(m);return m}
function drawRocket(){while(rocket.children.length){const o=rocket.children.pop();o.geometry?.dispose();if(o.material?.dispose)o.material.dispose()}
 const silver=mat(0xb8c9d8,.7),blue=mat(0x278fbd),gold=mat(0xf2bd62),dark=mat(0x344b65);
 const has=id=>build.some(p=>p.id===id);
 if(has('body'))mesh(new THREE.CylinderGeometry(.42,.42,2.2,32),silver,0,0,0);
 else mesh(new THREE.CylinderGeometry(.34,.34,1.5,24),silver,0,0,0);
 if(has('nose'))mesh(new THREE.ConeGeometry(.42,.8,32),blue,0,1.5,0);
 if(has('capsule')){mesh(new THREE.CylinderGeometry(.28,.28,.55,24),gold,0,.5,0)}
 if(has('sensor')){mesh(new THREE.SphereGeometry(.16,18,12),0x5de4ef?mat(0x5de4ef):blue,0,1.05,.28)}
 if(has('fins'))for(let i=0;i<3;i++){const a=i*Math.PI*2/3;const f=mesh(new THREE.BoxGeometry(.13,.8,.5),blue,Math.cos(a)*.42,-.7,Math.sin(a)*.42);f.rotation.y=a;f.rotation.z=-.22}
 if(has('engine')){mesh(new THREE.CylinderGeometry(.27,.34,.42,24),dark,0,-1.3,0);mesh(new THREE.TorusGeometry(.24,.045,8,24),gold,0,-1.52,0)}
}
function log(s){const el=$('#log');el.innerHTML+='\n[LAB] '+s;el.scrollTop=el.scrollHeight}
function renderInventory(){$('#inventory').innerHTML=Object.entries(inventory).map(([k,v])=>'<div class="resource">'+resourceNames[k]+'<b>'+v+'</b></div>').join('')}
function renderBuild(){$('#build-list').innerHTML=build.length?build.map((p,i)=>'<div class="build-item"><span>'+p.name+'</span><button data-remove="'+i+'">Gỡ</button></div>').join(''):'<span class="hint">Chưa có module nào.</span>';document.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{const p=build.splice(+b.dataset.remove,1)[0];Object.entries(p.cost).forEach(([k,v])=>inventory[k]+=v);renderInventory();renderBuild();drawRocket();log('Đã gỡ '+p.name)})}
function addPart(p){if(build.some(x=>x.id===p.id)){log(p.name+' đã có trong mô hình.');return}for(const [k,v] of Object.entries(p.cost)){if(inventory[k]<v){log('Không đủ tài nguyên game để thêm '+p.name);return}}Object.entries(p.cost).forEach(([k,v])=>inventory[k]-=v);build.push(p);renderInventory();renderBuild();drawRocket();log('Đã thêm module '+p.name)}
$('#parts-list').innerHTML=modules.map(p=>'<button class="part" data-part="'+p.id+'"><b>＋ '+p.name+'</b><span>'+p.desc+'</span></button>').join('');document.querySelectorAll('[data-part]').forEach(b=>b.onclick=()=>addPart(modules.find(p=>p.id===b.dataset.part)));
$('#gravity').oninput=e=>$('#gravity-val').textContent=(+e.target.value).toFixed(1);$('#power').oninput=e=>$('#power-val').textContent=e.target.value;$('#mass').oninput=e=>$('#mass-val').textContent=e.target.value;
let running=false,flight=null,last=0,raf=0;
function setTelemetry(y=0,v=0,t=0,state='Đang chờ'){$('#altitude').textContent=y.toFixed(1)+' m';$('#velocity').textContent=v.toFixed(1)+' m/s';$('#elapsed').textContent=t.toFixed(1)+' s';$('#flight-state').textContent=state}
function frame(now){if(!running)return;const dt=Math.min(.05,(now-last)/1000||.016);last=now;const s=flight.step(dt);rocket.position.y=s.y*.18;setTelemetry(s.y,s.v,s.t,s.done?'Kết thúc':'Đang bay');if(s.done){running=false;$('#view-status').textContent='COMPLETE';log('Mô phỏng kết thúc. Độ cao đỉnh: '+s.y.toFixed(1)+' m (đơn vị game).');return}raf=requestAnimationFrame(frame)}
$('#craft').onclick=()=>{if(!build.length){log('Hãy thêm module trước khi lắp ráp.');return}drawRocket();$('#view-status').textContent='ASSEMBLED';log('Lắp ráp xong mô hình gồm '+build.length+' module.')};
$('#launch').onclick=()=>{if(running)return;if(!build.some(p=>p.id==='body')||!build.some(p=>p.id==='engine')){log('Trong game cần có Thân mô hình và Module năng lượng ảo để chạy mô phỏng.');return}const mass=+$('#mass').value+build.reduce((a,p)=>a+p.mass,0);flight=createFlight({mass,power:+$('#power').value,gravity:+$('#gravity').value});running=true;last=performance.now();$('#view-status').textContent='SIMULATING';log('Bắt đầu chuyến bay ảo.');cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)};
$('#reset').onclick=()=>{running=false;cancelAnimationFrame(raf);rocket.position.y=0;setTelemetry();$('#view-status').textContent='READY';log('Đã đặt lại mô phỏng.')};
let down=false,px=0,py=0,rx=0,ry=0;canvas.addEventListener('pointerdown',e=>{down=true;px=e.clientX;py=e.clientY;canvas.setPointerCapture(e.pointerId)});canvas.addEventListener('pointerup',()=>down=false);canvas.addEventListener('pointermove',e=>{if(!down)return;ry+=(e.clientX-px)*.008;rx+=(e.clientY-py)*.008;px=e.clientX;py=e.clientY});canvas.addEventListener('wheel',e=>{camera.position.z=Math.max(4,Math.min(12,camera.position.z+e.deltaY*.006))},{passive:true});
function resize(){const r=canvas.getBoundingClientRect();renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix()}new ResizeObserver(resize).observe(canvas);resize();drawRocket();renderInventory();renderBuild();
function render(){requestAnimationFrame(render);rocket.rotation.y=ry;rocket.rotation.x=rx;renderer.render(scene,camera)}render();
