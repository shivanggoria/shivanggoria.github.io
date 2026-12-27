// The name box works before the map is here: the count needs one small file, not the whole of India.
import {L} from './lang.js';import {count,line,starting} from './find.js';
const g=document.getElementById('eg');if(g){const f=g.querySelector('form'),i=f.firstElementChild,s=g.querySelector('p'),b=s.firstChild,t=s.children[1],q=s.children[2],n=window.NEED||15;let v='',k=0,want=null,off=0;
 const wait=()=>window.NO3D?'':(window.GOT||0)>=n?L('Nearly there','बस हो गया'):L(`Bringing the map in, ${Math.min(n,window.GOT||0)} of ${n} pieces here`,`नक्शा आ रहा है, ${n} में से ${Math.min(n,window.GOT||0)} हिस्से पहुँचे`),show=(x,y)=>{b.textContent=x;t.textContent=y};
 const say=async()=>{const w=i.value.trim(),m=++k;if(w.length<2){show('','');return}try{const c=await count(w);if(m!==k||off||c==null)return;show(line(w,c),(starting(w,c)));}catch{}};
 i.oninput=()=>{want=null;clearTimeout(v);v=setTimeout(say,180)};f.onsubmit=e=>{e.preventDefault();if(i.value.trim().length<2)return i.focus();i.blur();want=i.value.trim();say()};g.querySelector('button').onclick=()=>{want=''};
 const tick=setInterval(()=>{if(want!=null||performance.now()>6500)q.textContent=wait()},300);
 window.EARLY={take(){if(off)return null;off=1;clearInterval(tick);const o={v:i.value,focus:document.activeElement===i,want};g.remove();return o}}}
