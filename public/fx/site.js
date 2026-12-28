// The site's pages: living pictures, and pictures that travel from one page to the next. Everything works without it.
(()=>{const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,$=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],net=navigator.connection||{};
const light=net.saveData||/2g|3g/.test(net.effectiveType||'')||(navigator.deviceMemory||4)<3;
// ---- the picture you press is the picture that opens
const P=u=>{try{return new URL(u,location).pathname.replace(/(index|play\/index)?\.html$/,'').replace(/\/play\/$/,'/')}catch(e){return''}};
let named=null;const shot=u=>{const t=P(u);if(!t||t===P(location.href))return null;for(const a of $$('.card,.next a,.feat .btns a,.strip')){if(P(a.href)!==t)continue;const b=a.closest('.feat');return(b&&!a.matches('.card,.next a')?$('.shot',b):$('.im',a)||$('img',a))||a}return null};
const name=e=>{if(!e)return;for(const o of $$('.live .scr,.art'))o.style.viewTransitionName='none';e.style.viewTransitionName='shot';named=e};
addEventListener('pageswap',e=>{if(e.viewTransition&&e.activation?.entry)name(shot(e.activation.entry.url))});
addEventListener('pagereveal',e=>{if(!e.viewTransition)return;const f=self.navigation?.activation?.from?.url;if(f&&!$('.live,.art'))name(shot(f));e.viewTransition.finished.finally(()=>{if(named)named.style.viewTransitionName='';named=null;for(const o of $$('.live .scr,.art'))o.style.viewTransitionName=''})});
const buzz=k=>{try{if(!calm&&navigator.vibrate)navigator.vibrate(k)}catch(e){}};
const go=()=>{
// ---- opening films, once the page itself is up
let on=true;const v=$('.hero video');if(v&&!calm&&!light)setTimeout(()=>{v.src=innerWidth>innerHeight?v.dataset.w:v.dataset.t;v.oncanplay=()=>{v.oncanplay=null;v.play().then(()=>v.classList.add('on')).catch(()=>{})};v.onended=()=>setTimeout(()=>{v.classList.remove('on');setTimeout(()=>{v.currentTime=0;v.classList.add('on');if(on)v.play().catch(()=>{})},1500)},6000);v.load();new IntersectionObserver(e=>{on=e.at(-1).isIntersecting;if(!v.classList.contains('on'))return;on?v.ended||v.play().catch(()=>{}):v.pause()}).observe(v)},250);
for(const f of $$('form.write'))f.addEventListener('submit',()=>buzz([10,28,22]));
// ---- a project running in its own picture frame
for(const L of $$('.live[data-run]')){const a=$('.scr',L),C=$$('figcaption span',L);if(calm||light||!a)continue;new IntersectionObserver((e,o)=>{if(!e.at(-1).isIntersecting)return;o.disconnect();const f=document.createElement('iframe');f.name='hero';f.tabIndex=-1;f.setAttribute('aria-hidden','true');f.title='';f.src=a.href;a.append(f);
 addEventListener('message',m=>{if(m.source!==f.contentWindow||m.data?.hero===undefined)return;C.forEach((c,i)=>c.classList.toggle('on',i===m.data.hero))});f.onload=()=>setTimeout(()=>{let ok=false;try{ok=!!f.contentWindow.FX}catch(e){}ok?f.classList.add('on'):f.remove()},900)},{rootMargin:'120px'}).observe(L)}
// ---- Not blank, slowed down so that it is safe to look at
for(const D of $$('.swap')){const c=$('canvas',D),im=$('img',D),r=$('input',D),o=$('output',D),g=c.getContext('2d');const start=()=>{const w=c.width=360,h=c.height=640;const A=document.createElement('canvas');A.width=w;A.height=h;const q=A.getContext('2d',{willReadFrequently:true});q.drawImage(im,0,0,w,h);const d=q.getImageData(0,0,w,h),p=d.data,B=document.createElement('canvas');B.width=w;B.height=h;const l=x=>(x/=255)<=.04045?x/12.92:((x+.055)/1.055)**2.4,e=x=>255*(x<=.0031308?12.92*x:1.055*Math.max(0,x)**(1/2.4)-.055),T=Float32Array.from({length:256},(_,i)=>l(i));
  for(let i=0;i<p.length;i+=4)for(let k=0;k<3;k++)p[i+k]=e(.6-T[p[i+k]]);B.getContext('2d').putImageData(d,0,0);let hand=0,seen=true,ph=0,last=0,at60=false;const lab=()=>{const f=+r.value;o.textContent=f>=58?'60 swaps a second: your eyes see grey':f<=1?'1 swap a second':Math.round(f)+' swaps a second'};
  r.oninput=()=>{hand=1;lab();const n=+r.value>=58;if(n&&!at60)buzz([10,28,22]);at60=n};new IntersectionObserver(e=>seen=e.at(-1).isIntersecting).observe(D);
  const tick=t=>{requestAnimationFrame(tick);if(!seen)return;const dt=Math.min(50,t-last);last=t;if(!hand&&!calm){const u=(t/1000)%13;r.value=u<4?1:u<8?1+59*((u-4)/4)**2:u<10.5?60:60-59*((u-10.5)/2.5);lab()}
   const f=+r.value,k=Math.max(0,1-Math.log(Math.max(1,f))/Math.log(46));ph+=dt/1000*Math.min(f,1.15);const m=.5-.5*Math.cos(ph*Math.PI),x=m*m*(3-2*m);g.globalAlpha=1;g.fillStyle='#959595';g.fillRect(0,0,w,h);g.globalAlpha=k;g.drawImage(A,0,0);g.globalAlpha=k*x;g.drawImage(B,0,0);g.globalAlpha=1;if(k<1&&k>0){}};lab();requestAnimationFrame(tick)};
 im.complete&&im.naturalWidth?start():im.addEventListener('load',start,{once:true})}
// ---- 24 dots that push apart until every gap is the same
for(const c of $$('canvas.ring')){const g=c.getContext('2d'),N=24,S=1200;c.width=c.height=S;let s=9;const rnd=()=>(s=s*16807%2147483647)/2147483647,home=[...Array(N)].map((_,i)=>i/N*Math.PI*2),a=home.map((h,i)=>h+(rnd()-.5)*2.6),R=a.map(()=>.35+rnd()*.6),v=a.map(()=>0);let run=calm?1:0,k=calm?1:0,spin=0,last=0,mx=9,my=9,seen=false;
 if(!calm)c.addEventListener('pointermove',e=>{const b=c.getBoundingClientRect();mx=(e.clientX-b.left)/b.width*2-1;my=(e.clientY-b.top)/b.height*2-1});c.addEventListener('pointerleave',()=>mx=9);
 const draw=()=>{g.clearRect(0,0,S,S);const X=[],Y=[];for(let i=0;i<N;i++){const e=1-(1-k)**3,q=a[i]+(home[i]-a[i])*e+spin,r=(R[i]+(.9-R[i])*e);let x=Math.cos(q)*r,y=Math.sin(q)*r;const dx=x-mx,dy=y-my,d=Math.hypot(dx,dy);if(d<.5){const f=(1-d/.5)**2*.16;x+=dx/(d+.01)*f;y+=dy/(d+.01)*f}X.push(S/2+x*S/2);Y.push(S/2+y*S/2)}
  g.lineWidth=1.5;for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){const d=Math.hypot(X[i]-X[j],Y[i]-Y[j])/S,near=Math.max(0,1-d/.16)*(1-k);g.strokeStyle=near>.05?`rgba(255,${120-60*near|0},${70},${.25+.6*near})`:`rgba(255,194,75,${.13+.09*k+.10*Math.max(0,Math.sin((i*7+j*3)*.9+spin*30))*k})`;g.beginPath();g.moveTo(X[i],Y[i]);g.lineTo(X[j],Y[j]);g.stroke()}
  for(let i=0;i<N;i++){g.shadowColor='#ffc24b';g.shadowBlur=34;g.fillStyle='#fff6e2';g.beginPath();g.arc(X[i],Y[i],10.5,0,7);g.fill()}g.shadowBlur=0};
 const tick=t=>{if(!seen)return;const dt=Math.min(.05,(t-last)/1000);last=t;if(!calm){k=Math.min(1,k+dt/2.6);spin+=dt*.035}draw();if(!calm)requestAnimationFrame(tick)};
 new IntersectionObserver(e=>{const n=e.at(-1).isIntersecting;if(n&&!seen){seen=true;last=performance.now();requestAnimationFrame(tick)}else if(!n)seen=false},{threshold:.25}).observe(c);if(!calm)new IntersectionObserver(e=>{if(!e.at(-1).isIntersecting)k=0}).observe(c)}
// ---- charts that act out what they show, each time they come into view
const io=new IntersectionObserver(E=>{for(const e of E){if(e.intersectionRatio>=.35)e.target.classList.add('play');else if(!e.isIntersecting&&!calm)e.target.classList.remove('play')}},{threshold:[0,.35]});$$('.act').forEach(e=>io.observe(e));
};document.readyState==='loading'?addEventListener('DOMContentLoaded',go):go()})();
