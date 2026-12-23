// คำทุกคำบนหน้า ไทยเป็นค่าเริ่ม เปิดอังกฤษด้วยปุ่ม EN หรือ ?lang=en   moods = [ชื่ออารมณ์, เพื่อนทักว่า] เรียงตามเลขแผ่นใน cards/art.js
const KEY='moobmib-lang';
const TX={
th:{title:'มุบมิบ ให้น้องพูดแทน',h1:'วันนี้ให้น้อง<br>พูดอะไรแทนดี',pick:'เลือกอารมณ์',chat:'ส่งในแชท',charm:'ห้อยไปเจอกัน',hint:'ปัดให้หมุน แตะให้แกว่ง',flip:'พลิกอีกด้าน',tilt:'เอียงเล่น',up:'ใส่รูปของฉัน',skins:'สีเคส',cta:'บอกฉันตอนเปิดขาย',
  load:'กำลังโหลดภาพ 3 มิติ',no3d:'เครื่องนี้เปิดภาพ 3 มิติไม่ได้ ลองเปิดด้วยเบราว์เซอร์อื่น',view:'พวงกุญแจมุบมิบแบบ 3 มิติ ปัดหรือกดลูกศรซ้ายขวาเพื่อหมุน แตะหรือกดเว้นวรรคเพื่อแกว่ง',
  shelf:'น้องอยู่ในนี้',st:'สติกเกอร์ LINE',stP:'16 แบบ มีทั้งอารมณ์และคำที่ใช้ทุกวัน',stS:'รอ LINE ตรวจ',kc:'พวงกุญแจ',kcP:'เปลี่ยนแผ่นรูปได้ ไม่ต้องชาร์จ<br>กว้างราว 38&nbsp;มม. สูง 43&nbsp;มม.',kcS:'กำลังทำ ยังไม่เปิดขาย',
  say:'เรื่องที่ไม่อยากพูดดังๆ<br>ให้น้องมุบมิบบอกแทน',ig:'หรือตามดูน้องที่ IG',fine:'พวงกุญแจในหน้านี้เป็นภาพจำลอง ของจริงอาจต่างไปบ้าง',
  count:'ขอนับคนเข้าหน้านี้ด้วยคุกกี้ Google Analytics ได้ไหม รูปที่คุณใส่ไม่ถูกส่งไปด้วย',yes:'ได้เลย',no:'ไม่เอา',
  opening:'กำลังเปิดรูป',mine:'รูปอยู่ในเครื่องคุณเท่านั้น ไม่ได้ส่งมาให้เรา',bad:'เปิดรูปนี้ไม่ได้ ลองแคปหน้าจอรูปนั้นแล้วเลือกภาพที่แคปแทน',lost:'โหลดรูปไม่ได้ ลองกดอีกครั้ง',
  ed:'ครอบรูป',edP:'ลากรูปเพื่อเลื่อน ลากมุมเพื่อหดหรือขยาย',zoom:'ซูม',cancel:'ยกเลิก',use:'ใช้รูปนี้',reply:'น้องตอบว่า ',
  yellow:'เคสสีเหลือง',white:'เคสสีขาว',black:'เคสสีดำ',red:'เคสสีแดง',
  moods:[['ง่วง','ตื่นหรือยัง'],['หิว','กินอะไรหรือยัง'],['รวยทิพย์','สิ้นเดือนแล้ว ไหวไหม'],['คลั่งรัก','ยิ้มอะไรคนเดียว'],['งอน','โกรธอะไรหรือเปล่า'],['ตาค้าง','ยังไม่นอนอีกเหรอ'],['น้ำตาท่วม','หนังเรื่องนั้นเป็นไง'],['เท่','วันนี้แต่งตัวไปไหน'],['ตัวแม่','พรีเซนต์เป็นไงบ้าง'],['ช็อก','งานส่งวันนี้นะ'],['แบตหมด','ไปต่อกันไหม'],['ปาร์ตี้','สอบเสร็จแล้ว']]},
en:{title:'MOOBMIB says it for you',h1:'What should it<br>say for you today?',pick:'Pick a feeling',chat:'In your chat',charm:'On your bag',hint:'Swipe to turn, tap to swing',flip:'Flip over',tilt:'Tilt',up:'My photo',skins:'Case color',cta:'Tell me when it is out',
  load:'Loading the 3D view',no3d:'This device can\'t show the 3D view. Try another browser.',view:'3D MOOBMIB keychain. Swipe or press the left and right arrow keys to turn it. Tap or press space to swing it',
  shelf:'Where to find them',st:'LINE stickers',stP:'16 stickers for feelings and everyday words, in Thai',stS:'Waiting for LINE to approve',kc:'Keychain',kcP:'Swap the picture card, no charging<br>About 38&nbsp;mm wide and 43&nbsp;mm tall',kcS:'In the works, not on sale yet',
  say:'Too shy to say it?<br>Let MOOBMIB say it.',ig:'Or follow them on IG',fine:'The keychain on this page is a preview. The real one may look a little different.',
  count:'May we count visitors with Google Analytics cookies? Photos you add are not sent.',yes:'Sure',no:'No thanks',
  opening:'Opening your photo',mine:'Your photo stays on your device. It is never sent to us.',bad:'This photo can\'t be opened. Take a screenshot of it and choose the screenshot.',lost:'The picture did not load. Please tap again.',
  ed:'Crop your photo',edP:'Drag the photo to move it. Drag a corner to resize.',zoom:'Zoom',cancel:'Cancel',use:'Use photo',reply:'The reply: ',
  yellow:'Yellow case',white:'White case',black:'Black case',red:'Red case',
  moods:[['sleepy','Are you up yet?'],['hungry','Have you eaten?'],['rich in my head','How is your wallet?'],['in love','Why are you smiling?'],['sulking','Are you mad at me?'],['wide awake','Still not asleep?'],['crying a river','How was the movie?'],['cool','Where are you off to?'],['the queen','How did it go?'],['shocked','It is due today'],['out of battery','One more place?'],['party','Exams are over!']]}};
let lang='th';
try{lang=(new URLSearchParams(location.search).get('lang')||localStorage.getItem(KEY))==='en'?'en':'th'}catch(e){console.warn(e)}
export const t=k=>TX[lang][k],isThai=()=>lang==='th';
export function words(){
  document.documentElement.lang=lang;document.title=t('title');
  document.querySelectorAll('[data-t]').forEach(e=>{e.innerHTML=t(e.dataset.t)});document.querySelectorAll('[data-l]').forEach(e=>e.setAttribute('aria-label',t(e.dataset.l)));
  const b=document.getElementById('lang');b.textContent=isThai()?'EN':'ไทย';b.lang=isThai()?'en':'th';b.setAttribute('aria-label',isThai()?'Read in English':'อ่านภาษาไทย')}
export function swapLang(){lang=isThai()?'en':'th';try{localStorage.setItem(KEY,lang)}catch(e){console.warn(e)}words();return lang}
