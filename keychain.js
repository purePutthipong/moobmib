// พวงกุญแจ 3 มิติ: หมุน แกว่ง ลูกตาด้านหลังกลิ้งตามแรง   โมเดล case.json = รุ่นจอเดิม เส้นรอบนอกเท่ารุ่นแผ่นรูป
import * as T from 'three';
import {RoomEnvironment} from 'https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/environments/RoomEnvironment.js';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,FRONT=0,BACK=Math.PI,TURN=2*Math.PI;
const EYE_ROLL=1.9;   // ระยะที่ลูกตาเลื่อนได้ในวงตา (มม.)

// normal ถ่วงด้วยพื้นที่ ไม่ให้สามเหลี่ยมเล็กตรงขอบมนดึงแสงของผิวเรียบให้เป็นเส้น
function smooth(geo,crease){
  const p=geo.attributes.position,n=p.count/3,A=[],U=[],near=new Map(),v=i=>new T.Vector3().fromBufferAttribute(p,i),key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(q=>Math.round(q*1e3)).join();
  for(let f=0;f<n;f++){const a=v(3*f),c=v(3*f+1).sub(a).cross(v(3*f+2).sub(a));A.push(c);U.push(c.clone().normalize());for(let k=0;k<3;k++){const h=key(3*f+k);near.has(h)?near.get(h).push(f):near.set(h,[f])}}
  const out=new Float32Array(p.count*3),lim=Math.cos(crease);
  for(let i=0;i<p.count;i++){const f=Math.floor(i/3),s=new T.Vector3();for(const q of near.get(key(i)))if(q===f||(Math.abs(U[f].z)<.9999&&U[q].dot(U[f])>lim))s.add(A[q]);s.normalize().toArray(out,3*i)}
  geo.setAttribute('normal',new T.BufferAttribute(out,3));return geo}

function buildScene(parts,pic){
  const s=new T.Scene(),swing=new T.Group(),spin=new T.Group(),hold=new T.Group(),part={};
  s.environmentIntensity=.5;
  const sun=new T.DirectionalLight('#fff',1.5);sun.position.set(-45,70,110);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-45,right:45,top:50,bottom:-40,far:260});sun.shadow.radius=5;sun.shadow.bias=-.0006;sun.shadow.normalBias=.15;s.add(sun);
  swing.position.y=95;spin.position.y=-95;hold.position.z=-3;swing.add(spin);spin.add(hold);s.add(swing);
  const tex=new T.CanvasTexture(pic);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
  for(const m of parts){
    if(m.screen){const[x,y,z,a]=m.screen,o=new T.Mesh(new T.PlaneGeometry(a,a),new T.MeshBasicMaterial({map:tex}));o.position.set(x,y,z);hold.add(o);continue}
    if(m.role==='pupil-side')continue;
    const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(m.v,3));q.setIndex(m.f);
    const o=new T.Mesh(smooth(q.toNonIndexed(),.6),new T.MeshStandardMaterial({color:m.color,roughness:.6,shadowSide:T.FrontSide}));o.castShadow=o.receiveShadow=true;hold.add(o);part[m.role]=o}
  part['pupil-front'].position.z=-.12;
  const metal=new T.MeshStandardMaterial({color:'#c3c6cc',metalness:1,roughness:.25}),add=(geo,mat,y,ry=0)=>{const o=new T.Mesh(geo,mat);o.position.set(0,y,3);o.rotation.y=ry;o.castShadow=true;hold.add(o)};
  add(new T.TorusGeometry(6.2,.75,16,60),metal,29.7,1.15);add(new T.CylinderGeometry(1.7,1.7,5,24),metal,38);
  add(new T.CylinderGeometry(.95,.95,80,16),new T.MeshStandardMaterial({color:'#2B2320',roughness:.9}),80);
  return{s,swing,spin,part,tex}}

/** @returns {{swap:(paint:()=>void)=>void, skin:(c:string[])=>void, flip:()=>void}} */
export async function mount(el,pic,{tiltButton,onPlay}){
  const parts=await fetch('case.json').then(r=>{if(!r.ok)throw Error('case.json '+r.status);return r.json()});
  const r=new T.WebGLRenderer({canvas:el,antialias:true,alpha:true});r.setPixelRatio(Math.min(devicePixelRatio,2));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
  const{s,swing,spin,part,tex}=buildScene(parts,pic),light=()=>{s.environment=new T.PMREMGenerator(r).fromScene(new RoomEnvironment(),.04).texture};light();
  const cam=new T.PerspectiveCamera(24,1,1,900);
  let dirty=2,yaw=-.4,pitch=.06,v=0,goal=null,drag=null,touched=false,sw=0,sv=0,eye=0,ev=0,last=0,pending=null,tilt=0;
  const fit=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;r.setSize(w,h,false);cam.aspect=w/h;const k=Math.tan(12*Math.PI/180);cam.position.set(0,6,Math.max(35/k,28/k/cam.aspect));cam.lookAt(0,6,0);cam.updateProjectionMatrix();dirty=2};
  new ResizeObserver(fit).observe(el);fit();
  const redraw=()=>{tex.needsUpdate=true;dirty=2},apply=()=>{const f=pending;pending=null;if(f){f();redraw()}};
  const go=a=>{touched=true;v=0;goal=a;if(calm){yaw=a;goal=null;apply()}dirty=2},nearest=a=>a+Math.round((yaw-a)/TURN)*TURN;
  const nudge=d=>{touched=true;if(!calm){sv+=d*.00042;ev+=d*.004}dirty=2};
  el.addEventListener('webglcontextrestored',()=>{light();redraw()});document.addEventListener('visibilitychange',()=>{if(!document.hidden)redraw()});
  el.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,t:e.timeStamp,x0:e.clientX,y0:e.clientY,t0:e.timeStamp};touched=true;goal=null;v=0;el.setPointerCapture(e.pointerId);onPlay('spin')});
  el.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y,dt=Math.max(8,e.timeStamp-drag.t);yaw+=dx*.011;v=Math.max(-.005,Math.min(.005,v*.6+dx*.011/dt*.4));
    if(e.pointerType==='mouse')pitch=Math.min(.4,Math.max(-.3,pitch+dy*.005));Object.assign(drag,{x:e.clientX,y:e.clientY,t:e.timeStamp});dirty=2});
  el.addEventListener('pointerup',e=>{const d=drag;drag=null;if(calm)v=0;if(d&&Math.hypot(e.clientX-d.x0,e.clientY-d.y0)<8&&e.timeStamp-d.t0<400){const b=el.getBoundingClientRect();nudge(e.clientX-b.left<b.width/2?1:-1)}});
  el.addEventListener('pointercancel',()=>{drag=null});
  el.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();touched=true;goal=null;yaw+=d*.25;dirty=2}else if(e.key===' '){e.preventDefault();nudge(1)}});
  // เอียงมือถือแล้วพวงกุญแจห้อยตามแรงโน้มถ่วง (iPhone ต้องกดอนุญาตก่อน) บางเครื่องรายงานแรงกลับทิศ จึงยึดให้ถือตั้งตรง = บวก
  const onMotion=e=>{const q=e.accelerationIncludingGravity;if(!q||q.x==null)return;const a=(screen.orientation?.angle??window.orientation??0)*Math.PI/180,x0=q.x*Math.cos(a)-q.y*Math.sin(a),y0=q.x*Math.sin(a)+q.y*Math.cos(a),u=y0<0?-1:1;
    const want=Math.max(-.13,Math.min(.13,Math.min(1,Math.hypot(x0,y0)/9.8)*Math.atan2(-x0*u,y0*u))),n=tilt+(want-tilt)*.15;if(Math.abs(n-tilt)>1e-4){tilt=n;dirty=2;onPlay('tilt')}};
  const DM=window.DeviceMotionEvent,setTilt=on=>{tiltButton.setAttribute('aria-pressed',on);if(on)addEventListener('devicemotion',onMotion);else{removeEventListener('devicemotion',onMotion);tilt=0;dirty=2}};
  if(DM&&!calm&&isSecureContext&&matchMedia('(pointer:coarse)').matches){const ask=typeof DM.requestPermission==='function';tiltButton.hidden=false;if(!ask)setTilt(true);
    tiltButton.onclick=()=>{if(tiltButton.getAttribute('aria-pressed')==='true')setTilt(false);else if(ask)DM.requestPermission().then(r=>{if(r==='granted')setTilt(true);else tiltButton.hidden=true}).catch(console.error);else setTilt(true)}}
  const step=dt=>{
    if(goal!==null){const d=goal-yaw,m=d*(1-Math.exp(-dt/170));yaw+=m;ev+=m*.0016;if(Math.abs(d)<.002){yaw=goal;goal=null}dirty=2}
    else if(!drag&&Math.abs(v)>1e-5){yaw+=v*dt;v*=Math.exp(-dt/420);dirty=2}
    if(pending&&(Math.cos(yaw)<-.2||goal===null))apply();   // เปลี่ยนแผ่นตอนหันหลังพอดี
    if(calm)return;
    sv+=(-(sw-tilt)*.00006-(goal===null?v:0)*.0009)*dt;sv*=Math.exp(-dt/500);sw=Math.max(-.25,Math.min(.25,sw+sv*dt));
    ev+=(-Math.sin(eye-(sw-tilt)*3)*.00022-v*.0012)*dt;ev*=Math.exp(-dt/420);eye+=ev*dt;
    if(Math.abs(sw-tilt)>1e-4||Math.abs(sv)>1e-6||Math.abs(ev)>1e-5)dirty=2};
  const loop=now=>{requestAnimationFrame(loop);const dt=Math.min(40,now-last);last=now;
    if(!touched&&!calm){yaw=Math.sin(now/1400)*.45;dirty=2}
    step(dt);if(dirty<=0)return;dirty--;spin.rotation.y=yaw;swing.rotation.z=sw;s.rotation.x=pitch;part['pupil-front'].position.x=Math.sin(eye)*EYE_ROLL;part['pupil-front'].position.y=-Math.cos(eye)*EYE_ROLL;r.render(s,cam)};
  requestAnimationFrame(loop);
  return{swap:f=>{pending=f;if(goal===null||calm)go(nearest(FRONT)+(calm?0:TURN))},paint:f=>{f();redraw()},flip:()=>go(nearest(Math.cos(goal??yaw)>0?BACK:FRONT)),
    skin:([body,eyeC,pupil,mouth])=>{part.body.material.color.set(body);part.eye.material.color.set(eyeC);part['pupil-front'].material.color.set(pupil);part.mouth.material.color.set(mouth);dirty=2}}}
