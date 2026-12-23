import {load,crop} from './crop.js';
import {t,isThai,words,swapLang} from './i18n.js';
import {track,askCount} from './count.js';
const $=id=>document.getElementById(id),no=i=>String(i+1).padStart(2,'0'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const ORDER=[4,1,0,3,10,2,9,5,6,7,8,11],SHOW_TYPING=520,PIC=512,CARDS=12;
// สีเคส: [ตัวเคส, ตาขาว, ตาดำ, ปาก] เคสแดงใช้ฉากเหลือง
const SKINS={yellow:['#FFC83D','#fff','#2B2320','#2B2320'],white:['#f6f3ea','#2B2320','#f6f3ea','#2B2320'],black:['#2a2624','#fff','#2B2320','#fff'],red:['#E4352B','#fff','#2B2320','#2B2320']};
let mood=-1,skin='yellow',timer=0,own=false,job=0,charm=null,noteKey='';
const pic=document.createElement('canvas');pic.width=pic.height=PIC;const g=pic.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,PIC,PIC);
const cards=Array.from({length:CARDS},(_,i)=>{const im=new Image();im.src=`c/${no(i)}.webp`;return im}),ready=im=>im.decode().catch(()=>{throw Error('โหลดรูปไม่ได้ '+im.src)});

$('moods').innerHTML=ORDER.map(i=>`<button type="button" data-mood="${i}" aria-pressed="false"><img src="s/${no(i)}.webp" alt=""></button>`).join('');
$('skins').innerHTML=Object.entries(SKINS).map(([k,v])=>`<button type="button" data-skin="${k}"><i style="background:${v[0]}"></i></button>`).join('');
const press=(sel,on)=>document.querySelectorAll(sel).forEach(b=>b.setAttribute('aria-pressed',on(b)));

function reword(){   // คำที่ขึ้นกับอารมณ์และภาษา สติกเกอร์เป็นคำไทย ภาษาอังกฤษจึงบอกความหมายไว้ใต้ภาพ
  const m=t('moods');document.querySelectorAll('[data-mood]').forEach(b=>{b.firstElementChild.alt=m[+b.dataset.mood][0]});document.querySelectorAll('[data-skin]').forEach(b=>b.setAttribute('aria-label',t(b.dataset.skin)));
  if(mood<0)return;$('ask').textContent=m[mood][1];$('stk').alt=t('reply')+m[mood][0];$('gloss').textContent=isThai()?'':m[mood][0]}
const note=k=>{noteKey=k;$('note').textContent=k?t(k):''};
function say(i){   // แชท: เพื่อนทัก -> กำลังพิมพ์ -> น้องตอบแทน
  const box=$('chat'),stk=$('stk');clearTimeout(timer);box.classList.remove('pop');stk.src=`s/${no(i)}.webp`;reword();
  if(calm)return;box.classList.add('typing');timer=setTimeout(()=>{box.classList.remove('typing');box.classList.add('pop')},SHOW_TYPING)}
async function show(draw,spin=true){const me=++job;if(!charm){draw();return}if(spin)charm.swap(()=>{if(me===job)draw()});else charm.paint(draw)}
async function pick(i,spin=true){mood=i;own=false;$('up').classList.remove('on');note('');press('[data-mood]',b=>+b.dataset.mood===i);say(i);
  try{await ready(cards[i])}catch(e){console.error(e);note('lost');return}
  if(mood===i&&!own)show(()=>g.drawImage(cards[i],0,0,PIC,PIC),spin)}
function paintSkin(){press('[data-skin]',b=>b.dataset.skin===skin);$('charm').classList.toggle('sun',skin==='red');charm?.skin(SKINS[skin])}

$('moods').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;b.scrollIntoView({behavior:calm?'auto':'smooth',block:'nearest',inline:'center'});pick(+b.dataset.mood);track('pick_mood',{mood:+b.dataset.mood+1})});
$('skins').addEventListener('click',e=>{const b=e.target.closest('button');if(b){skin=b.dataset.skin;paintSkin();track('pick_color',{color:skin})}});
$('flip').onclick=()=>{charm?.flip();track('flip',{},true)};
$('lang').onclick=()=>{const l=swapLang();reword();note(noteKey);track('pick_language',{language:l})};
document.querySelectorAll('.cta').forEach(a=>a.addEventListener('click',()=>track('open_waitlist')));$('ig').addEventListener('click',()=>track('open_instagram'));
$('file').addEventListener('click',e=>{e.target.value=''});
$('file').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;note('opening');
  try{const src=await load(f),b=await crop(src);if(!b){note(own?'mine':'');return}
    own=true;$('up').classList.add('on');show(()=>{g.fillStyle='#fff';g.fillRect(0,0,PIC,PIC);g.imageSmoothingQuality='high';g.drawImage(src,b.x,b.y,b.s,b.s,0,0,PIC,PIC)});note('mine');track('add_own_photo')}
  catch(x){console.error(x);note('bad');track('photo_error')}});

words();reword();askCount();pick(ORDER[0],false);paintSkin();
try{const{mount}=await import('./keychain.js');await ready(cards[mood]);charm=await mount($('c'),pic,{tiltButton:$('tilt'),onPlay:k=>track(k,{},true)});$('msg').remove();paintSkin();if(!own)charm.paint(()=>g.drawImage(cards[mood],0,0,PIC,PIC))}
catch(e){console.error(e);$('msg').dataset.t='no3d';$('msg').textContent=t('no3d');$('flip').hidden=$('hint').hidden=true}
