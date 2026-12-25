import {config} from './config.mjs';
import {DAYS,dateKey,dayDate,availableDays,dayStatus,readProgress} from './calendar.mjs';
const demo=new URLSearchParams(location.search).has('demo');
const start=config.start;
const key='advent:'+start+(demo?':demo':'');
const opened=readProgress(localStorage,key);
const calendar=document.querySelector('#calendar');
const modal=document.querySelector('#gift');
let pendingInstall;
let prevAvailable=-1;
const symbols=['✦','❄','♡','✧','✷','❋','◇','✵'];
const format=(s)=>new Intl.DateTimeFormat('ru-RU',{timeZone:'UTC',day:'numeric',month:'long'}).format(new Date(s+'T00:00:00Z'));
function currentAvailable(){return demo?8:availableDays(start,dateKey(new Date(),config.timeZone));}
function save(){try{localStorage.setItem(key,JSON.stringify([...opened]));}catch{}}
function render(){
 const available=currentAvailable();prevAvailable=available;
 document.querySelector('#period').textContent=demo?'РЕЖИМ ПРЕДПРОСМОТРА':format(start).toUpperCase()+' — '+format(dayDate(start,DAYS)).toUpperCase();
 document.querySelector('#count').textContent=opened.size+' / '+DAYS;
 document.querySelector('#bar').style.width=(opened.size/DAYS*100)+'%';
 document.querySelector('.progress-track').setAttribute('aria-valuenow',String(opened.size));
 document.querySelector('#next').textContent=available===0?'Первое окошко откроется '+format(start):available===DAYS?'Все окошки доступны ♡':'Следующее окошко: '+format(dayDate(start,available+1));
 calendar.replaceChildren();
 for(let d=1;d<=DAYS;d++){
 const state=dayStatus(d,available,opened);
 const button=document.createElement('button');button.type='button';button.className='tile '+state;
 const label=state==='locked'?'Закрыто':state==='opened'?'Открыто':'Открыть';
 button.dataset.day=d;button.setAttribute('aria-label','День '+d+'. '+label);button.setAttribute('aria-disabled',String(state==='locked'));
 const number=document.createElement('span');number.className='n';number.textContent=String(d).padStart(2,'0');
 const sym=document.createElement('span');sym.className='sym';sym.setAttribute('aria-hidden','true');sym.textContent=state==='opened'?'♡':symbols[(d-1)%symbols.length];
 const text=document.createElement('span');text.className='label';text.textContent=label;
 button.append(number,sym,text);button.addEventListener('click',()=>openGift(d));calendar.append(button);
 }
}
function openGift(day){
 if(day>currentAvailable())return;
 opened.add(day);save();render();
 const gift=config.gifts[day-1]??{title:'Сюрприз',text:'С любовью ♡'};
 document.querySelector('#gift-day').textContent='ДЕНЬ '+String(day).padStart(2,'0');
 document.querySelector('#gift-title').textContent=gift.title;
 document.querySelector('#gift-text').textContent=gift.text;
 modal.dataset.day=String(day);modal.showModal();
}
modal.querySelector('.close').onclick=()=>modal.close();
modal.querySelector('.done').onclick=()=>modal.close();
modal.addEventListener('click',e=>{if(e.target===modal)modal.close();});
modal.addEventListener('close',()=>calendar.querySelector('[data-day="'+modal.dataset.day+'"]')?.focus());
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();pendingInstall=e;});
window.addEventListener('appinstalled',()=>{document.querySelector('#install').hidden=true;});
if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)document.querySelector('#install').hidden=true;
document.querySelector('#install').onclick=async()=>{if(pendingInstall){await pendingInstall.prompt();pendingInstall=null;}else{document.querySelector('#install-help').hidden=!document.querySelector('#install-help').hidden;}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&currentAvailable()!==prevAvailable)render();});
setInterval(()=>{if(currentAvailable()!==prevAvailable)render();},30000);
render();
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(console.warn);
