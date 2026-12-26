const $=i=>document.getElementById(i),still=matchMedia('(prefers-reduced-motion:reduce)').matches,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,sm=t=>{t=cl(t);return t*t*(3-2*t)};
const cv=$('cv'),G=Gfx(cv),N=100,PILLS=30;
let lastB=0;const buzz=(p,gap=0)=>{const n=performance.now();if(n-lastB<gap||still)return;lastB=n;try{navigator.vibrate?.(p)}catch{}};
let seed=0;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hex=h=>[0,2,4].map(i=>(parseInt(h.slice(i,i+2),16)/255)**2.2);
const SKIN=['f1c9a5','d9a273','b97a4b','8a5432','5e3822'].map(hex),HAIR=['1a1310','2c1a12','4a2c17','8c8a86','120d0c'].map(hex),CLOTH=['e0a11b','2459a8','d3502f','7a3f8f','0f7d6b','d8527c','b5367a','31508f'].map(hex),GREY=hex('a9b3a8'),GOWN=hex('c3cfc8'),MAT=hex('3f6fb0'),RED=hex('d3202e'),WHITE=hex('ffffff'),PIL=hex('eef1ec'),BLK=hex('d9ddcf');
/* people */
let P=[],mode='pick',round=1,left=PILLS,hurtSet=new Set,W=0,H=0,dpr=1,cols=10,ext=16,M=null,fit=null,t0=0,u=0,holding=false,tot={n:0,a:0,A:0,b:0,B:0},spread=0,fast=false;
function crowd(){seed=Math.random()*4e9|0;const o=[...Array(N).keys()];for(let i=N-1;i;i--){const j=rnd()*(i+1)|0;[o[i],o[j]]=[o[j],o[i]]}
 // 62 are sitting up and 38 lying down. 56 of the first and 4 of the second will get well with no help.
 const r=o.map((k,i)=>({up:i<62,well:i<56||i>=96,k}));r.sort((a,b)=>a.k-b.k);
 P=r.map((q,i)=>({...P[i]&&{x:P[i].x,z:P[i].z,s:P[i].s,w:P[i].w},i,up:q.up,well:q.well,got:false,hurt:false,rk:rnd(),sk:rnd()*5|0,ha:rnd()*5|0,cl:rnd()*8|0,ph:rnd()*6.28,p:0,ss:q.up?1:0,sw:0,mark:0}));place(true)}
const ill=q=>q.up?1:0;
function place(jump){const g=mode==='pick'?[P]:[P.filter(q=>q.got),P.filter(q=>!q.got)],GAP=3,DZ=2.35,DX=1.2;if(cols===17&&g.length>1){ // wide screen: the two groups stand side by side
  const R=6,C=g.map(a=>Math.max(4,Math.ceil(a.length/R))),w=C.reduce((a,b)=>a+b,0)*DX+2.4,d=R*DZ/2;let x=-w/2;fit={x:w/2,z:d,zb:-d-2,lab:[]};
  g.forEach((a,j)=>{a.forEach((q,i)=>{q.tx=x+(i%C[j]+.5)*DX;q.tz=-d+((i/C[j]|0)+.5)*DZ});fit.lab.push([x,-d-.3]);x+=C[j]*DX+2.4});return}
 const rows=g.map(a=>Math.ceil(a.length/cols)),deep=rows.reduce((a,b)=>a+b,0)*DZ+(g.length-1)*GAP;let z=deep/2;
 fit={x:cols*DX/2,z:deep/2+(g.length>1?.9:0),zb:-deep/2-(g.length>1?2.6:0),lab:[]};
 g.forEach((a,j)=>{a.forEach((q,i)=>{q.tx=(i%cols-(cols-1)/2)*DX;q.tz=z-((i/cols|0)+.5)*DZ;if(jump&&q.x===undefined||q.s===undefined){q.x=q.tx;q.z=q.tz;q.s=q.ss;q.w=0}});z-=rows[j]*DZ;fit.lab.push([-cols*DX/2,z-.35]);z-=GAP})}
/* who ends up well */
const ends=(q,pill)=>q.well&&!(pill&&q.got&&q.hurt);
function setHurt(){P.forEach(q=>q.hurt=false);if(round===1)return;const c=P.filter(q=>q.got&&q.well).sort((a,b)=>a.rk-b.rk);c.slice(0,Math.round(c.length/5)).forEach(q=>q.hurt=true)}
const tally=pill=>{const a=P.filter(q=>q.got),b=P.filter(q=>!q.got);return{A:a.length,a:a.filter(q=>ends(q,pill)).length,B:b.length,b:b.filter(q=>ends(q,pill)).length}};
/* words */
const wait=ms=>new Promise(r=>setTimeout(r,still?0:ms));
let sayId=0;async function say(h,p){const id=++sayId;$('top').classList.add('off');await wait(220);if(id!==sayId)return;$('h').textContent=h;$('p').textContent=p;$('top').classList.remove('off');fitNow=true}
function btns(go,o={}){$('go').hidden=!go;if(go)$('go').textContent=go;$('go').disabled=!!o.dis;$('hold').hidden=!o.hold;$('alt').hidden=!o.alt;if(o.alt)$('alt').textContent=o.alt;fitNow=true}
let auto=0,fitNow=true,act=null,altAct=null;
$('go').onclick=()=>{buzz(8);act?.()};$('alt').onclick=()=>{buzz(8);altAct?.()};
function start(r){round=r;clearTimeout(auto);mode='pick';left=PILLS;u=0;$('news').hidden=true;$('t1').style.opacity=$('t0').style.opacity=0;crowd();$('st').classList.remove('lit');act=run;altAct=()=>{const o=P.filter(q=>!q.got).sort((a,b)=>(b.up-a.up)*2+a.rk-b.rk).slice(0,left);o.forEach((q,i)=>setTimeout(()=>give(q,true),still?0:i*28))};
 if(r===1)say('Does this pill work?','100 people are ill. Swipe over them to give it to 30.');else say('Now make a harmful pill look good','This one keeps 1 in 5 people ill who would have got well. Give it to 30.');
 btns(null,{alt:'Give it to 30 who can sit up'})}
function give(q,on){if(mode!=='pick'||q.got===on||(on&&!left))return;q.got=on;q.pt=performance.now();left+=on?-1:1;buzz(9);if(left<PILLS&&round<3){$('p').textContent=left?`${left} pill${left>1?'s':''} left.`:'All 30 given.'}$('alt').hidden=!left;clearTimeout(auto);if(!left&&round<3){buzz([12,60,20]);auto=setTimeout(()=>{if(mode==='pick'&&!left)run()},still?300:750)}}
async function run(){if(left>0&&round<3)return;mode='run';setHurt();place();t0=performance.now()+(fast?500:750);say('A week later','');btns(null);const T=tally(true);for(const i of['t1','t0'])$(i).style.opacity=1;
 await wait(fast?1700:2900);mode='done';buzz([15,90,32]);if(round===3)return coins(T);
 const x=T.a/T.A-T.b/T.B;if(round===2&&x>.08){const n=$('news');n.textContent=`New pill: ${T.a} of ${T.A} got well. Without it, only ${T.b} of ${T.B}.`;$('top').classList.add('off');sayId++;n.hidden=false;n.classList.remove('in');void n.offsetWidth;n.classList.add('in');fitNow=true;btns(null,{hold:1});return}
 if(round===2){say('Nobody would buy that',`${T.a} of ${T.A} got well with it, and ${T.b} of ${T.B} without. Try giving it to people who are sitting up.`);act=()=>start(2);return btns('Try again',{})}
 say(x>.08?'It looks like it works':x<-.08?'It looks like it makes people worse':'It looks like it does nothing',`${T.a} of the ${T.A} who took it got well, and ${T.b} of the ${T.B} who didn’t.`);btns(null,{hold:1})}
function taken(){mode='back';holding=false;buzz([15,90,32]);const T=tally(true),n=P.filter(q=>q.hurt).length,up=P.filter(q=>q.got&&q.up).length;$('news').hidden=true;
 if(round===1){say('The same people get well','The pill was only sugar. '+(up>=22?`You gave it to people who were already doing better: ${up} of your ${PILLS} were sitting up.`:up<=15?`You gave it to the sickest people: only ${up} of your ${PILLS} were sitting up.`:`${up} of your ${PILLS} were sitting up, close to the mix in the whole room, so the numbers had little chance to fool you.`));act=()=>start(2);btns('Now try a harmful pill',{alt:'Try again'});altAct=()=>start(1)}
 else{say(`Your pill kept ${n} ${n===1?'person':'people'} ill`,`Every number in that headline was true. ${T.a} of ${T.A} did get well. Without the pill it would have been ${T.a+n}.`);act=coinStart;btns('How do you catch this?',{alt:'Try again'});altAct=()=>start(2)}}
/* the coin */
function coinStart(){tot={n:0,a:0,A:0,b:0,B:0};round=3;mode='pick';u=0;$('t1').style.opacity=$('t0').style.opacity=0;crowd();left=0;say('Let a coin decide who gets it','It’s the same harmful pill, but now nobody chooses.');act=toss;btns('Toss 100 coins')}
async function toss(){btns(null);if(tot.n){mode='pick';u=0;crowd();await wait(350)}round=3;const o=[...P].sort((a,b)=>a.tz-b.tz||a.tx-b.tx);o.forEach((q,i)=>{const h=Math.random()<.5;setTimeout(()=>{if(h){q.got=true;q.pt=performance.now();buzz(6,50)}},still?0:i*9)});await wait(1300);left=0;fast=tot.n>0;await run();fast=false}
function coins(T){tot.n++;for(const k of['a','A','b','B'])tot[k]+=T[k];const p=Math.round(tot.a/tot.A*100),q=Math.round(tot.b/tot.B*100),k=tot.n===1?`${T.a} of ${T.A} got well with it, and ${T.b} of ${T.B} without.`:`After ${tot.n*100} people, ${p}% got well with it and ${q}% without.`;
 if(p<q-3)say('The coin catches it',k+' People sitting up land on both sides about equally, so what’s left is the pill.');else say('Luck hid it this time',k+' With so few people, that happens. Toss again.');act=toss;altAct=()=>start(1);btns('Toss again',{alt:'Start over'})}
/* touch */
const V=(x,y,z)=>{const m=M,w=m[3]*x+m[7]*y+m[11]*z+m[15];return[(m[0]*x+m[4]*y+m[8]*z+m[12])/w*W/2+W/2,H/2-(m[1]*x+m[5]*y+m[9]*z+m[13])/w*H/2]};
const near=(x,y)=>{let b=null,d=1e9;for(const q of P){const[a,c]=V(q.x,.5,q.z-.2),e=Math.hypot(a-x,(c-y)*.75);if(e<d){d=e;b=q}}const[s]=V(0,0,0),[r]=V(1.2,0,0);return d<Math.max(20,(r-s)*.62)?b:null};
let pen=null;const pt=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
cv.onpointerdown=e=>{if(mode!=='pick'||round===3)return;const[x,y]=pt(e),q=near(x,y);pen={x,y,on:q?!q.got:true};try{cv.setPointerCapture(e.pointerId)}catch{}if(q)give(q,pen.on)};
cv.onpointermove=e=>{if(!pen)return;const[x,y]=pt(e),n=Math.max(1,Math.ceil(Math.hypot(x-pen.x,y-pen.y)/9));for(let i=1;i<=n;i++){const q=near(mix(pen.x,x,i/n),mix(pen.y,y,i/n));if(q)give(q,pen.on)}pen.x=x;pen.y=y};
cv.onpointerup=cv.onpointercancel=()=>pen=null;
{const b=$('hold'),on=e=>{e.preventDefault();if(mode==='done'||mode==='undo'){mode='undo';holding=true;buzz(10)}},off=()=>holding=false;b.onpointerdown=on;for(const n of['pointerup','pointercancel','blur','keyup'])addEventListener(n,off);b.onkeydown=e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat)on(e)};b.oncontextmenu=e=>e.preventDefault()}
/* drawing a person */
const J=[ // hip, neck, head, foot, hand, shoulder: lying, sitting, standing
 [[0,.24,.05],[0,.26,-.5],[0,.3,-.76],[.11,.18,.8],[.33,.17,.05],[.2,.25,-.42]],
 [[0,.26,-.4],[0,.74,-.52],[0,1,-.48],[.14,.19,.5],[.24,.42,.02],[.21,.68,-.5]],
 [[0,.9,-.1],[0,1.4,-.1],[0,1.68,-.08],[.12,.17,-.08],[.3,.8,-.02],[.22,1.32,-.1]]];
const c3=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
function person(q,t){const x=q.x,z=q.z,s=cl(q.s,0,2),i=s<1?0:1,f=sm(s-i),a=J[i],b=J[i+1],j=a.map((p,k)=>c3(p,b[k],f)),up=cl(s-1),w=cl(q.w),br=Math.sin(t*1.7+q.ph)*.012*(1-up*.5),sway=Math.sin(t*1.3+q.ph)*.035*up,hop=q.hop||0;
 const sk=c3(c3(SKIN[q.sk],GREY,.42),SKIN[q.sk],w),cg=c3(GOWN,CLOTH[q.cl],w),lg=c3(c3(GOWN,GREY,.4),c3(CLOTH[q.cl],[.03,.05,.08],.62),w),L=(m,r,n,R,c)=>G.limb(x+m[0],m[1]+hop,z+m[2],r,x+n[0],n[1]+hop,z+n[2],R,c);
 const[h,n,hd,ft,ha,sh]=j;n[0]+=sway*.6;hd[0]+=sway;const S=(p,k)=>[p[0]*k+(p===sh||p===ha?sway*.6:0),p[1],p[2]];
 L([h[0],h[1],h[2]],.165+br,n,.17+br,cg);for(const k of[-1,1]){L([.09*k,h[1]-.03,h[2]],.1,S(ft,k),.075,lg);const hh=S(ha,k);hh[1]+=up*w*(q.arm||0)*.9;hh[0]+=k*up*w*(q.arm||0)*.12;L(S(sh,k),.07,hh,.06,k<0?sk:sk)}
 L(hd,.2,[hd[0],hd[1]+.01,hd[2]],.2,sk);const lie=1-cl(s);L([hd[0],hd[1]+.05,hd[2]-.05-lie*.02],.195,[hd[0],hd[1]+.05*(1-lie),hd[2]-.09],.17,HAIR[q.ha]);
 {const z0=hd[2]+.13+lie*.02,y0=hd[1]+.02+lie*.1,ey=.034;if(lie<.5)for(const k of[-1,1])L([hd[0]+.075*k,y0,z0+.045],ey,[hd[0]+.075*k,y0+.03,z0+.045],ey,[.012,.01,.012])}
 {const b=1-sm((s-1)*2.2),hz=mix(.46,.62,lie);if(b>.02)G.box(x,.1+.14*b,z+1-hz*b,.4,.16*b+.005,hz*b+.01,BLK)}
 G.box(x,.05,z,.5,.05,1.04,q.mark>.01?c3(MAT,RED,q.mark):MAT);G.box(x,.13,z-.78,.33,.05,.2,PIL);
 if(q.p>.01){const e=performance.now()-(q.pt||0),dr=still?1:cl(e/420),y=hd[1]+.62+(1-dr)*(1-dr)*3+(dr<1?0:Math.abs(Math.sin(cl((e-420)/260)*Math.PI))*.16*(e<680?1:0))+(q.lift||0),r=.15*q.p,an=t*1.1+q.ph,cx=Math.cos(an)*.17*q.p,cz=Math.sin(an)*.17*q.p*.6;G.limb(x+hd[0]-cx,y-.09*q.p,z+hd[2]-cz,r,x+hd[0]+cx,y+.09*q.p,z+hd[2]+cz,r,RED,WHITE,.35)}}
/* camera: always frame the crowd between the words and the buttons */
let cam=null;const PIT=.86;
function camera(){const e=[0,Math.sin(PIT)*52,Math.cos(PIT)*52],f=1/Math.tan(.24),v=G.look(e,[0,0,0]),pr=new Float32Array([f,0,0,0,0,f,0,0,0,0,-(140+4)/(140-4),-1,0,0,-2*140*4/(140-4),0]),m=G.mul(pr,v);
 const c=[];for(const x of[-fit.x,fit.x])for(const[z,y]of[[fit.z,0],[fit.zb,0],[fit.zb+.8,1.9]]){const w=m[3]*x+m[7]*y+m[11]*z+m[15];c.push([(m[0]*x+m[4]*y+m[8]*z+m[12])/w,(m[1]*x+m[5]*y+m[9]*z+m[13])/w])}
 const xs=c.map(p=>p[0]),ys=c.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),r=cv.getBoundingClientRect(),n=$('news'),tb=(n.hidden?$('top'):n).getBoundingClientRect().bottom-r.top+(W<700?16:22)+(mode==='pick'?0:14),bb=$('bar').getBoundingClientRect().top-r.top-(W<700?12:18),pw=(W-24)*dpr,ph=Math.max(120,(bb-tb))*dpr;
 const k=Math.min(pw/(x1-x0),ph/(y1-y0)),sx=k*2/(W*dpr),sy=k*2/(H*dpr),oy=1-(tb+bb)/H-sy*(y0+y1)/2,g=[sx,sy,oy];if(!cam)cam=g;const a=still?1:.085;cam=cam.map((q,i)=>q+(g[i]-q)*a);
 M=G.mul(new Float32Array([cam[0],0,0,0,0,cam[1],0,0,0,0,1,0,0,cam[2],0,1]),m)}
function size(){dpr=Math.min(2,devicePixelRatio||1);const r=cv.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;const c=W/H<.8?10:W/H<1.25?13:17;if(c!==cols){cols=c;if(P.length)place()}cam=null}
let pt0=0,seen=0;
function frame(now){requestAnimationFrame(frame);if(!vis)return;const dt=Math.min(.05,(now-pt0)/1e3||.016);pt0=now;const t=now/1e3;
 if(mode==='undo'){const o=u;u=cl(u+(holding?dt/1.9:-dt/1.1));if(Math.floor(u*14)!==Math.floor(o*14)&&holding)buzz(7);$('hold').style.setProperty('--u',u.toFixed(3));if(u>=1)taken();else if(u<=0&&!holding)mode='done'}
 else if(mode!=='back')$('hold').style.setProperty('--u',0);
 const e=(now-t0)/1e3;let a=0,b=0,A=0,B=0;G.begin();
 const k=still?1:1-Math.exp(-dt*7),k2=still?1:1-Math.exp(-dt*5.5);
 for(const q of P){let on=0;const dl=fast?q.rk*.6:.1+q.rk*1.3;
  if(mode==='run')on=e>dl&&ends(q,true)?1:0;else if(mode==='done')on=ends(q,true)?1:0;
  else if(mode==='undo')on=u<.3?(ends(q,true)?1:0):u<.55?0:(q.well&&(u-.55)/.4>q.rk?1:0);else if(mode==='back')on=q.well?1:0;
  const was=q.on;q.on=on;if(on&&!was){q.jt=now;if(mode==='run')buzz(6,70)}const je=(now-(q.jt||-9e3))/1e3;q.hop=on&&je>.42&&je<.8&&!still?Math.sin((je-.42)/.38*Math.PI)*.3:0;q.arm=on&&je<1.7&&!still?Math.sin(cl((je-.3)/1.4)*Math.PI):0;
  q.s+=((on?2:ill(q))-q.s)*k;q.w+=(on-q.w)*k2;q.x+=(q.tx-q.x)*k2;q.z+=(q.tz-q.z)*k2;
  const gone=mode==='back'||(mode==='undo'&&u>.02);q.lift=gone?(q.lift||0)+dt*5:0;q.p+=((q.got&&!gone?1:0)-q.p)*(still?1:1-Math.exp(-dt*(gone?4:12)));
  q.mark+=((q.hurt&&(mode==='back'||mode==='undo'&&u>.55&&q.on)?1:0)-q.mark)*k2;
  if(q.got){A++;a+=on}else{B++;b+=on}person(q,t)}
 camera();if(mode!=='pick'){const pr=mode==='undo'||mode==='back';const s=[`<b>${a}</b> of ${A} ${pr?'got well without it':'got well with the pill'}`,`<b>${b}</b> of ${B} got well with no pill`];['t1','t0'].forEach((id,i)=>{const T=$(id);if(T.dataset.v!==s[i]){T.dataset.v=s[i];T.innerHTML=s[i]}const[x,y]=V(fit.lab[i][0],1.95,fit.lab[i][1]);T.style.transform=`translate(${Math.max(14,x).toFixed(1)}px,${(y-(W<700?20:30)).toFixed(1)}px)`})}
 ext=Math.hypot(fit.x,Math.max(fit.z,-fit.zb))+1.5;G.draw(M,cv.width,cv.height,ext,2)}
let vis=true;if(!G)$('p').textContent='This page needs 3D graphics, and your browser has them turned off.';
else{size();start(1);addEventListener('resize',size);new IntersectionObserver(e=>vis=e[0].isIntersecting).observe($('st'));requestAnimationFrame(frame)}
