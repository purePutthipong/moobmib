// หน้าต่างครอบรูป: ลากเลื่อน ถ่างนิ้วซูม ลากมุมหด/ขยายแบบแอปรูปภาพ   รูปอยู่ในเครื่องผู้ใช้เท่านั้น ไม่ส่งไปไหน
const $=id=>document.getElementById(id),ed=$('ed'),cv=$('cv'),zm=$('zm'),dpr=Math.min(devicePixelRatio||1,2),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const MAX_ZOOM=5,CORNERS=[[0,0],[1,0],[0,1],[1,1]],pts=new Map();
let d=null,W=0,view=null,anim=0,pinch=0,grab=null,done=null;
const readFile=f=>new Promise((ok,no)=>{const q=new FileReader();q.onload=()=>ok(new Blob([q.result],{type:f.type}));q.onerror=()=>no(q.error);q.readAsArrayBuffer(f)});
const decode=b=>new Promise((ok,no)=>{const im=new Image(),u=URL.createObjectURL(b);im.onload=()=>{URL.revokeObjectURL(u);ok(im)};im.onerror=()=>{URL.revokeObjectURL(u);no(Error('decode'))};im.src=u});
/** อ่านไฟล์เป็น canvas ด้านยาวไม่เกิน 1600 */
export async function load(file){const im=await decode(await readFile(file)),w=im.naturalWidth,h=im.naturalHeight;if(!w||!h)throw Error('size');
  const k=Math.min(1,1600/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));const q=c.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(im,0,0,c.width,c.height);return c}
/** เปิดหน้าต่างครอบ คืนกรอบ {x,y,s} หรือ null ถ้ายกเลิก */
export function crop(src){const s=Math.min(src.width,src.height),box={x:(src.width-s)/2,y:(src.height-s)*.35,s};if(typeof ed.showModal!=='function')return Promise.resolve(box);
  return new Promise(ok=>{done=ok;d={src,box};ed.showModal();fit()})}
const close=r=>{const f=done;d=null;done=null;view=null;pts.clear();if(ed.open)ed.close();f?.(r)};
$('edNo').onclick=()=>close(null);$('edOk').onclick=()=>close(d&&{...d.box});ed.addEventListener('cancel',e=>{e.preventDefault();close(null)});
const maxS=()=>Math.min(d.src.width,d.src.height),keepIn=()=>{const b=d.box,M=maxS();b.s=Math.min(M,Math.max(M/MAX_ZOOM,b.s));b.x=Math.min(d.src.width-b.s,Math.max(0,b.x));b.y=Math.min(d.src.height-b.s,Math.max(0,b.y))};
const zoomBy=f=>{const b=d.box,cx=b.x+b.s/2,cy=b.y+b.s/2,M=maxS();b.s=Math.min(M,Math.max(M/MAX_ZOOM,b.s*f));b.x=cx-b.s/2;b.y=cy-b.s/2;keepIn()};
const std=()=>{const m=Math.round(W*.08),F=W-2*m,k=F/d.box.s;return{k,ox:m-d.box.x*k,oy:m-d.box.y*k,fx:m,fy:m,fs:F}};
function draw(){if(!d||!W)return;const q=cv.getContext('2d'),v=view||std(),{fx,fy,fs}=v;
  q.fillStyle='#4a403b';q.fillRect(0,0,W,W);q.imageSmoothingQuality='high';q.drawImage(d.src,v.ox,v.oy,d.src.width*v.k,d.src.height*v.k);
  q.fillStyle='#000a';q.beginPath();q.rect(0,0,W,W);q.rect(fx,fy,fs,fs);q.fill('evenodd');q.strokeStyle='#fff';q.lineWidth=2*dpr;q.strokeRect(fx,fy,fs,fs);
  const L=Math.min(26*dpr,fs/3),t=5*dpr;q.lineWidth=t;q.lineCap='square';q.beginPath();
  for(const[cx,cy]of CORNERS){const x=fx+cx*fs+(cx?t/2:-t/2),y=fy+cy*fs+(cy?t/2:-t/2),sx=cx?-1:1,sy=cy?-1:1;q.moveTo(x+sx*L,y);q.lineTo(x,y);q.lineTo(x,y+sy*L)}q.stroke();zm.value=maxS()/d.box.s}
const fit=()=>{W=Math.round(cv.getBoundingClientRect().width*dpr);if(W){cv.width=cv.height=W;draw()}};new ResizeObserver(fit).observe(cv);
zm.addEventListener('input',()=>{if(d){zoomBy(maxS()/+zm.value/d.box.s);draw()}});
const local=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*dpr,(e.clientY-r.top)*dpr]};
const corner=e=>{const v=std(),[px,py]=local(e);return CORNERS.find(([cx,cy])=>Math.hypot(px-v.fx-cx*v.fs,py-v.fy-cy*v.fs)<=30*dpr)||null};
function settle(){if(!view||!d)return;const a=view,b=std(),t0=performance.now(),dur=calm?0:220;cancelAnimationFrame(anim);
  const step=now=>{if(!d)return;const u=dur?Math.min(1,(now-t0)/dur):1,e=1-(1-u)**3;view=u<1?Object.fromEntries(Object.keys(a).map(n=>[n,a[n]+(b[n]-a[n])*e])):null;draw();if(u<1)anim=requestAnimationFrame(step)};anim=requestAnimationFrame(step)}
function resize(e){const{c:[cx,cy],v,ax,ay}=grab,[px,py]=local(e),S=d.src,M=maxS(),k=v.k,ix=(ax-v.ox)/k,iy=(ay-v.oy)/k;
  const want=Math.max(cx?px-ax:ax-px,cy?py-ay:ay-py),top=Math.min(M,cx?S.width-ix:ix,cy?S.height-iy:iy),s=Math.max(Math.min(M/MAX_ZOOM,top),Math.min(top,want/k)),fs=Math.min(s*k,cx?W-ax:ax,cy?W-ay:ay),kv=fs/s,
    ox=ax-ix*kv,oy=ay-iy*kv,fx=cx?ax:ax-fs,fy=cy?ay:ay-fs;view={k:kv,ox,oy,fx,fy,fs};Object.assign(d.box,{s,x:(fx-ox)/kv,y:(fy-oy)/kv});keepIn();draw()}
cv.addEventListener('pointerdown',e=>{if(!d)return;try{cv.setPointerCapture(e.pointerId)}catch(x){console.warn(x)}cancelAnimationFrame(anim);view=null;const c=pts.size?null:corner(e);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});pinch=0;
  if(c){const v=std();grab={c,v,ax:v.fx+(1-c[0])*v.fs,ay:v.fy+(1-c[1])*v.fs}}else grab=null;draw()});
cv.addEventListener('pointermove',e=>{const p=d&&pts.get(e.pointerId);if(!p)return;if(grab&&pts.size===1){resize(e);return}
  const b=d.box,{k}=std();if(pts.size===1){b.x-=(e.clientX-p.x)*dpr/k;b.y-=(e.clientY-p.y)*dpr/k}p.x=e.clientX;p.y=e.clientY;
  if(pts.size===2){const[a,c]=[...pts.values()],h=Math.hypot(a.x-c.x,a.y-c.y);if(pinch&&h)zoomBy(pinch/h);pinch=h}keepIn();draw()});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{pts.delete(e.pointerId);pinch=0;if(grab&&!pts.size){grab=null;settle()}});
cv.addEventListener('wheel',e=>{if(!d)return;e.preventDefault();zoomBy(Math.exp(e.deltaY*.0015));draw()},{passive:false});
cv.addEventListener('keydown',e=>{if(!d)return;const b=d.box,v=b.s*.04,m={ArrowLeft:[-v,0],ArrowRight:[v,0],ArrowUp:[0,-v],ArrowDown:[0,v]}[e.key];if(m){b.x+=m[0];b.y+=m[1];keepIn()}else if(e.key==='+'||e.key==='=')zoomBy(.9);else if(e.key==='-')zoomBy(1/.9);else return;e.preventDefault();draw()});
