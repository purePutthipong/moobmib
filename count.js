// นับคนเข้าเฉพาะคนที่กดยอม ใช้คำตอบเดิมจากเว็บรุ่นก่อนต่อได้ (GA_ID ว่าง = ไม่นับ)
const GA_ID='G-Y13QZDF58L',KEY='moobmib-count',$=id=>document.getElementById(id),seen=new Set();let on=false;
const local=['localhost','127.0.0.1'].includes(location.hostname);
export const track=(name,data={},once=false)=>{if(!on||(once&&seen.has(name)))return;seen.add(name);window.gtag('event',name,data)};
function start(){if(local)return;on=true;window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};window.gtag('js',new Date());
  window.gtag('config',GA_ID,{allow_google_signals:false,allow_ad_personalization_signals:false});const x=document.createElement('script');x.async=true;x.src='https://www.googletagmanager.com/gtag/js?id='+GA_ID;document.head.append(x)}
export function askCount(){if(!GA_ID)return;let was=null;try{was=localStorage.getItem(KEY)}catch(e){console.warn(e)}
  if(was==='yes'){start();return}if(was==='no')return;
  const done=v=>{try{localStorage.setItem(KEY,v)}catch(e){console.warn(e)}$('count').hidden=true;if(v==='yes')start()};$('count').hidden=false;$('yes').onclick=()=>done('yes');$('no').onclick=()=>done('no')}
