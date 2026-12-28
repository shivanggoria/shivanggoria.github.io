/* ---------- odds: every row drawn at random is one millimetre of road ---------- */
const EARTH=6371e3,LAP=2*Math.PI*EARTH,GATES=[[.9,'1 number','0.9 m'],[810,'2 numbers','810 m'],[729e3,'3 numbers','729 km']],FOUR=656100e3;
// sfc32, a small fast generator with 128 bits of state, so that long searches don't run in circles
function dice(a,b,c,d){return()=>{a|=0;b|=0;c|=0;d|=0;const t=(a+b|0)+d|0;d=d+1|0;a=b^b>>>9;b=c+(c<<3)|0;c=c<<21|c>>>11;c=c+t|0;return((t>>>0)*900/4294967296|0)+100}}
/* one row: how many of its numbers agree with the wanted ones, counted from the left. The next number
   only matters when the ones before it agree, so it is only drawn then. That changes no result. */
function tries(n,want,r){const hit=[0,0,0,0,0],at=[];for(let i=0;i<n;i++){if(r()!==want[0])continue;let k=1;while(k<4&&r()===want[k])k++;hit[k]++;if(at.length<60||k>1)at.push([i,k])}return{hit,at}}
const V=(()=>{const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),unit=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]};return{add,dot,cross,len,unit}})();
// the road leaves Delhi along a great circle; coastlines are turned to fit
const LANDS=(()=>{const rad=Math.PI/180,ll=(o,a)=>[Math.cos(a*rad)*Math.cos(o*rad),Math.cos(a*rad)*Math.sin(o*rad),Math.sin(a*rad)],U=ll(77.2,28.6),N=V.unit(V.add([0,0,1],U,-U[2])),W=V.cross(U,N),b=62*rad,T=V.unit(V.add(N,W,Math.tan(b))),S=V.cross(T,U),turn=v=>[V.dot(v,T),V.dot(v,U),V.dot(v,S)];
 const L=typeof LAND==='undefined'?[]:LAND.map(p=>{const o=[];for(let i=0;i<p.length;i+=2){const x=p[i]/2,y=p[i+1]/2,u=p[(i+2)%p.length]/2,w=p[(i+3)%p.length]/2,n=Math.abs(u-x)>180?1:Math.max(1,Math.ceil(Math.hypot(u-x,w-y)/9));for(let k=0;k<n;k++)o.push(turn(ll(x+(u-x)*k/n,y+(w-y)*k/n)))}return o});
 const G=[];for(let a=-60;a<=60;a+=30){const l=[];for(let o=0;o<=360;o+=6)l.push(turn(ll(o,a)));G.push(l)}for(let o=0;o<180;o+=30){const l=[];for(let a=0;a<=360;a+=6)l.push(turn(ll(o,a)));G.push(l)}return{L,G}})();
const STARS=(()=>{let s=9;const r=()=>(s=s*16807%2147483647)/2147483647;return[...Array(170)].map(()=>{const z=r()*2-1,a=r()*6.283,q=Math.sqrt(1-z*z);return[q*Math.cos(a),z,q*Math.sin(a),.4+r()*1.1]})})();
const smooth=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
/* draws the whole scene for a road of D metres; pins are [metres, numbers in place] */
function scene(g,W,H,D,pins,glow=0){const R=EARTH,L=Math.max(.03,D),lg=Math.log10(L),t=smooth(6.1,7.3,lg);
 const on=(s,z=0,h=0)=>{const a=s/R,b=z/R,q=1+h/R;return[R*q*Math.sin(a)*Math.cos(b),R*(q*Math.cos(a)*Math.cos(b)-1),R*q*Math.sin(b)]};
 // near the ground: behind the start and to one side. Far out: the whole planet
 const A=on(-.62*L*(1-t),-.5*L*(1-t),.52*L),FA=on(.62*L*(1-t)),far=3.75*Math.max(1,H/W*1.02),B=V.add([0,-R,0],V.unit([.42,.86,-.62]),R*far),mix=(a,b)=>a.map((x,i)=>x+(b[i]-x)*t);
 const C=t<1?mix(A,B):B,F=t<1?mix(FA,[0,-R,0]):[0,-R,0],f=V.unit(V.add(F,C,-1)),up=V.unit([0,1,0]),rt=V.unit(V.cross(f,up)),u=V.cross(rt,f),k=1.12*Math.min(W,H*1.15),cx=W/2,cy=H*(.5+.02*(1-t));
 const cam=p=>{const d=V.add(p,C,-1);return[V.dot(d,rt),V.dot(d,u),V.dot(d,f)]},eps=1e-3*L,px=q=>[cx+k*q[0]/q[2],cy-k*q[1]/q[2]];
 const line=(P)=>{let last=null,open=false;for(const p of P){const q=p&&cam(p);if(!q){last=null;open=false;continue}if(last){let a=last,b=q;if(a[2]<eps&&b[2]<eps){last=q;open=false;continue}if(a[2]<eps||b[2]<eps){const m=(eps-a[2])/(b[2]-a[2]),c=[0,1,2].map(i=>a[i]+(b[i]-a[i])*m);if(a[2]<eps){a=c;open=false}else b=c}
    if(!open)g.moveTo(...px(a));g.lineTo(...px(b));open=q[2]>=eps}last=q}};
 const cen=[0,-R,0],cd=V.add(C,cen,-1),h=V.len(cd),cu=V.unit(cd),lim=R/h,seen=p=>V.dot(V.unit(V.add(p,cen,-1)),cu)*V.len(V.add(p,cen,-1))>=R*lim*.99999||(()=>{const d=V.add(p,C,-1),l=V.len(d),n=V.unit(d),m=-V.dot(cd,n);return m<0||l<m||V.dot(cd,cd)-m*m>R*R})();
 // sky
 const alt=h-R,night=smooth(4,5.4,Math.log10(alt+1)),sky=g.createLinearGradient(0,0,0,H),mixc=(a,b,x)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*x)).join()+')';
 sky.addColorStop(0,mixc([30,41,56],[8,10,14],night));sky.addColorStop(.1,mixc([224,170,96],[10,13,18],night));sky.addColorStop(1,mixc([224,170,96],[8,10,14],night));g.globalAlpha=1;g.fillStyle=sky;g.fillRect(0,0,W,H);
 if(night>0){g.fillStyle='#fff8e0';for(const s of STARS){const q=[V.dot(s,rt),V.dot(s,u),V.dot(s,f)];if(q[2]<.05)continue;const[x,y]=px(q);if(x<0||y<0||x>W||y>H)continue;g.globalAlpha=night*.75*Math.min(1,s[3]);g.fillRect(x,y,s[3],s[3])}g.globalAlpha=1}
 // the ground, cut off where the planet curves away
 const th=Math.acos(Math.min(1,lim)),e1=V.unit(V.cross(cu,Math.abs(cu[0])>.9?[0,0,1]:[1,0,0])),e2=V.cross(cu,e1),rim=[];
 const rimAt=a=>{const w=V.add(V.add([0,0,0],e1,Math.cos(a)),e2,Math.sin(a));return V.add(V.add(cen,cu,R*Math.cos(th)),w,R*Math.sin(th))};
 for(let i=0;i<=180;i++)rim.push(cam(rimAt(i/180*Math.PI*2)));
 const ground=()=>{g.beginPath();if(rim.every(q=>q[2]>eps)){rim.forEach((q,i)=>i?g.lineTo(...px(q)):g.moveTo(...px(q)));g.closePath()}else{const v=rim.filter(q=>q[2]>eps*50&&Math.abs(q[0]/q[2])<6).map(px).sort((a,b)=>a[0]-b[0]);if(!v.length){g.rect(0,H*.4,W,H);return}g.moveTo(-9,H+9);g.lineTo(-9,v[0][1]);v.forEach(p=>g.lineTo(...p));g.lineTo(W+9,v[v.length-1][1]);g.lineTo(W+9,H+9);g.closePath()}};
 const whole=rim.every(q=>q[2]>eps);if(whole){g.save();g.shadowColor='#8fc7ff';g.shadowBlur=Math.min(W,H)*.07;ground();g.fillStyle='#1c2a36';g.fill();g.restore()}
 const gr=g.createLinearGradient(0,whole?H*.1:H*.3,0,H);gr.addColorStop(0,mixc([66,80,92],[30,44,56],night));gr.addColorStop(1,mixc([15,21,28],[13,20,28],night));ground();g.fillStyle=gr;g.fill();
 g.save();ground();g.clip();
 if(t>.02){g.globalAlpha=t;const put=v=>{const c=V.dot(v,cu);let w=v;if(c<lim){const s=V.unit(V.add(v,cu,-c));w=V.add(V.add([0,0,0],s,Math.sqrt(1-lim*lim)),cu,lim)}const q=cam([w[0]*R,w[1]*R-R,w[2]*R]);return px([q[0],q[1],Math.max(q[2],eps)])};
  g.fillStyle='#4d6656';for(const p of LANDS.L){if(!p.some(v=>V.dot(v,cu)>lim))continue;g.beginPath();p.forEach((v,i)=>i?g.lineTo(...put(v)):g.moveTo(...put(v)));g.fill()}
  g.strokeStyle='#fff6d2';g.globalAlpha=t*.13;g.lineWidth=1;g.beginPath();for(const l of LANDS.G)line(l.map(v=>V.dot(v,cu)>lim?[v[0]*R,v[1]*R-R,v[2]*R]:null));g.stroke()
  const c=px(cam(cen)),r=Math.abs(px(rim[0])[0]-c[0])||W*.3,rr=Math.max(...rim.map(q=>Math.hypot(px(q)[0]-c[0],px(q)[1]-c[1]))),sh=g.createRadialGradient(c[0]-rr*.4,c[1]-rr*.45,rr*.1,c[0],c[1],rr);sh.addColorStop(0,'#fff3c02e');sh.addColorStop(.55,'#0000');sh.addColorStop(1,'#000a');if(whole){g.globalAlpha=t;g.fillStyle=sh;g.fillRect(0,0,W,H)}}
 // distance lines, always at round distances: they shrink and hand over to the next size
 if(t<1){const p=Math.floor(lg),fr=lg-p;for(const[st,al,a,b,z]of[[10**p,1,-3,14,5],[10**p/5,1-fr*.8,-1,6,2.2],[10**p/10,(1-fr)**1.5*.7,-.6,2.4,1.1]]){g.beginPath();for(let i=Math.ceil(a*L/st);i*st<=b*L;i++){const s=i*st;if(s/R>2.6)break;line([-1,-.6,-.3,0,.3,.6,1].map(q=>{const P=on(s,q*z*L);return seen(P)?P:null}))}
   for(let j=-Math.floor(z*L/st);j*st<=z*L;j++)line([...Array(18).keys()].map(i=>{const P=on((a+(b-a)*(i/17)**1.6)*L,j*st);return seen(P)?P:null}));g.globalAlpha=.17*al*(1-t);g.strokeStyle='#dcecff';g.lineWidth=1;g.stroke()}}
 g.restore();g.globalAlpha=1;
 // the road: what is still ahead, then what has been covered
 const lap=s=>s>LAP*.6?R*(.02+.02*(s/LAP)):0;
 const path=(a,b,n)=>[...Array(n+1).keys()].map(i=>{const s=a+(b-a)*i/n,P=on(s,0,lap(s)*smooth(.6,1,s/LAP));return P});
 if(t<1){const w=.035*L;g.globalAlpha=(1-t)*.5;g.strokeStyle='#fff3c4';g.lineWidth=1.5;g.beginPath();for(const z of[-w,w])line([...Array(30).keys()].map(i=>{const s=12*L*(i/29)**2;if(s/R>2.6)return null;const P=on(s,z);return seen(P)?P:null}));g.stroke()}
 g.lineCap='round';g.lineJoin='round';const P=path(0,D,Math.min(2600,Math.max(24,Math.ceil(D/LAP*110)))),wid=D>LAP*1.5?Math.max(1.1,W*.0034):t>.5?Math.max(1.6,W*.0052):Math.max(3,W*.011);
 const back=P.map(p=>seen(p)?null:p),front=P.map((p,i)=>seen(p)||i&&seen(P[i-1])?p:null);
 if(D>LAP*.4){g.globalAlpha=.16;g.strokeStyle='#ffd43b';g.lineWidth=wid*.7;g.save();g.beginPath();g.rect(0,0,W,H);ground();g.clip('evenodd');g.beginPath();line(back);g.stroke();g.restore()}
 g.globalAlpha=.28;g.strokeStyle='#ffd43b';g.lineWidth=wid*2.6;g.beginPath();line(front);if(t<.9)g.stroke();g.globalAlpha=1;g.lineWidth=wid;g.beginPath();line(front);g.stroke();
 // rows that matched stand beside the road
 let far1=[1e9,0],far2=[1e9,0];if(t<1)for(const[s,n]of pins){if(s<.02*L||s>D)continue;const z=-.05*L,b=on(s,z),e=on(s,z,(n>1?.05+.03*n:.03)*L),q=cam(b),v=cam(e);if(q[2]<eps||v[2]<eps||!seen(b))continue;const e0=px(q),w0=n>1?far2:far1;if(Math.hypot(e0[0]-w0[0],e0[1]-w0[1])<(n>1?9:5))continue;w0[0]=e0[0];w0[1]=e0[1];g.globalAlpha=(1-t)*(n>1?1:.75);g.strokeStyle=n>1?'#ff8168':'#fff3c4';g.lineWidth=n>1?3:1.5;g.beginPath();g.moveTo(...px(q));g.lineTo(...px(v));g.stroke();g.fillStyle=g.strokeStyle;g.beginPath();g.arc(...px(v),n>1?4.5:2.2,0,7);g.fill()}
 // the gates: how far the road goes, on average, before so many numbers agree
 g.textAlign='center';for(const[s,a,b]of GATES){const hh=.2*s,ww=.13*s,T=[on(s,-ww),on(s,-ww,hh),on(s,ww,hh),on(s,ww)],q=T.map(cam);if(q.some(x=>x[2]<eps)||!seen(T[1]))continue;const y=T.map(p=>px(cam(p))),tall=Math.abs(y[0][1]-y[1][1]),al=smooth(4,16,tall)*(1-smooth(H*.8,H*1.5,tall))*(1-smooth(.3,.8,t));if(al<=0)continue;
  g.globalAlpha=al;g.strokeStyle=D>=s?'#ffd43b':'#fffdf4';g.lineWidth=Math.max(2,Math.min(9,tall*.07));g.beginPath();y.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke();
  const fs=Math.max(13,Math.min(22,tall*.3)),x=(y[1][0]+y[2][0])/2,yy=Math.min(y[1][1],y[2][1])-fs*.6;if(x>30&&x<W-30&&yy>fs*2.2){g.lineWidth=4;g.strokeStyle='#14110acc';g.fillStyle='#fffdf4';g.font=`800 ${fs}px Inter,system-ui,Roboto,sans-serif`;g.strokeText(a,x,yy-fs*1.02);g.fillText(a,x,yy-fs*1.02);g.font=`600 ${Math.max(13,fs*.86)}px Inter,system-ui,Roboto,sans-serif`;g.strokeText(b,x,yy);g.fillText(b,x,yy)}}
 // the traveller
 const o=P[P.length-1],q=cam(o);if(q[2]>eps&&seen(o)){const[x,y]=px(q),r=Math.max(5,W*.014)*(1+glow*.6),gg=g.createRadialGradient(x,y,0,x,y,r*4.5);gg.addColorStop(0,'#ffe88acc');gg.addColorStop(1,'#ffd43b00');g.globalAlpha=.65+.35*glow;g.fillStyle=gg;g.beginPath();g.arc(x,y,r*4.5,0,7);g.fill();g.globalAlpha=1;g.fillStyle='#fffdf4';g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 g.globalAlpha=1}

/* ---------- the page around it ---------- */
if(typeof document!=='undefined'&&(!part||part==='odds'))(()=>{
 const inp=[...document.querySelectorAll('.quad input')],out=[...document.querySelectorAll('.quad i')],cv=$('road'),n0=x=>Math.round(x).toLocaleString('en-US');
 const metres=d=>d<1?n0(d*1000)+' mm':d<1000?(d<100?d.toFixed(1):n0(d))+' m':(d<1e5?(d/1000).toFixed(1):n0(d/1000))+' km';
 const rowsText=n=>n<1e6?n0(n)+(n===1?' row':' rows')+' drawn':n<1e9?(n/1e6).toFixed(n<1e8?1:0)+' million rows drawn':(n/1e9).toFixed(n<1e11?1:0)+' billion rows drawn';
 let want,r,total,hits,pins,ones,running=false,age=0,prev=0,raf=0,show=0,glow=0,speed=0,flown=false,down=0,lastBuzz=0;
 const seedRnd=()=>{const a=new Uint32Array(4);try{crypto.getRandomValues(a)}catch(e){for(let i=0;i<4;i++)a[i]=Math.random()*4294967296}const f=dice(...a);for(let i=0;i<20;i++)f();return f};
 const paintRow=(v,k)=>out.forEach((e,i)=>{e.textContent=v?v[i]:'';e.classList.toggle('on',i<k)});
 const draw=D=>{const g=cv.getContext&&cv.getContext('2d');if(!g)return;const w=Math.max(240,cv.clientWidth||340),h=Math.max(200,cv.clientHeight||320),q=Math.min(2,window.devicePixelRatio||1);if(cv.width!==Math.round(w*q)||cv.height!==Math.round(h*q)){cv.width=Math.round(w*q);cv.height=Math.round(h*q)}g.setTransform(q,0,0,q,0,0);scene(g,w,h,D,pins,glow)};
 const labels=()=>{$('dist').textContent=metres(total/1000);$('many').textContent=total?rowsText(total):'No rows drawn yet';for(let k=1;k<5;k++){let c=0;for(let j=k;j<5;j++)c+=hits[j];const e=$('f'+k);e.textContent=c?'found '+(c<1e6?n0(c):(c/1e6).toFixed(1)+' million'):'';e.classList.toggle('on',c>0)}};
 const reset=()=>{stop();want=inp.map(e=>+e.value);r=seedRnd();total=0;hits=[0,0,0,0,0];pins=[];ones=0;age=0;flown=false;show=0;glow=0;paintRow(null,0);labels();draw(0);$('oddsay').textContent='Change the four numbers if you like, then start.';$('hold').textContent='Start drawing rows'};
 const stop=()=>{running=false;cancelAnimationFrame(raf);if(total&&!flown){$('hold').textContent='Keep drawing';const b=hits[4]?4:hits[3]?3:hits[2]?2:hits[1]?1:0;$('oddsay').textContent=`${rowsText(total)}. The best so far: ${b===4?'all four numbers. That is extremely rare.':b?b+' of 4 numbers.':'none of the 4 numbers.'}`}};
 // the time is read from one clock, because the frame's own time can lie behind it on some devices
 const step=()=>{if(!running)return;const t=performance.now(),dt=Math.max(0,Math.min(.1,(t-prev)/1000||.016));prev=t;age+=dt;show-=dt;glow=Math.max(0,glow-dt*2.2);
  // slow at first, so that single rows can be seen, then as fast as this device can
  let left=Math.max(age*7>total&&total<8?1:0,Math.floor(Math.min(3e8,6*Math.exp(1.9*Math.min(age,12))*dt+(age<3?Math.random():0)))),best=0;const t0=performance.now(),had=total;
  while(left>0){const n=Math.min(left,total<5e4?left:150000),x=tries(n,want,r);for(let k=1;k<5;k++)hits[k]+=x.hit[k];for(const[i,k]of x.at){if(k>best)best=k;if(k===1&&ones<600){ones++;pins.push([(total+i+1)/1000,1])}else if(k>1&&pins.length<3000)pins.push([(total+i+1)/1000,k])}total+=n;left-=n;if(performance.now()-t0>7)break}
  if(age>9)speed=speed?speed*.95+(total-had)/dt*.05:(total-had)/dt;
  const v=[0,0,0,0].map((_,i)=>i<best?want[i]:r());if(best>=2||best===1&&total<4e5){paintRow(v,best);show=best>=3?2.5:best===2?.9:.45;glow=1;if(best>=2?t-lastBuzz>400:t-lastBuzz>900){lastBuzz=t;buzz(best>=3?[15,60,15,60,40]:best===2?[12,40,20]:8)}}else if(show<=0&&total!==had)paintRow(v,0);
  labels();draw(total/1000);raf=requestAnimationFrame(step)};
 const start=()=>{if(flown)reset();if(inp.some(e=>!/^[1-9]\d\d$/.test(e.value))){$('oddsay').textContent='Each of the four needs to be a number from 100 to 999.';return}running=true;age=Math.max(0,age-1.5);prev=performance.now();$('hold').textContent='Stop';$('oddsay').textContent='';raf=requestAnimationFrame(step)};
 // press once to start and again to stop, or keep holding and let go
 const hb=$('hold');let skip=false;hb.onpointerdown=e=>{skip=true;if(running){stop();down=0}else{start();down=performance.now()}};hb.onpointerup=()=>{if(running&&down&&performance.now()-down>650)stop();down=0};hb.onpointercancel=()=>{if(running&&down)stop();down=0;skip=false};hb.onclick=e=>{if(skip){skip=false;return}running?stop():start()};hb.oncontextmenu=e=>e.preventDefault();
 $('far').onclick=()=>{stop();flown=true;const a=Math.max(.03,total/1000),near=2.2e7,T=calm()?0:6500,t0=performance.now();$('oddsay').textContent='';let done=false;
  const text=()=>{const h=speed>1e6?656.1e9/speed/3600:0;$('dist').textContent='656,100 km';$('many').textContent='656 billion rows, on average';$('oddsay').textContent=`Four matching numbers take 16 trips round the Earth, one millimetre at a time.${h?` At the speed your device just reached, that is about ${h<1.5?'an hour':h<48?n0(h)+' hours':n0(h/24)+' days'} without a break.`:''}`;$('hold').textContent='Start again'};
  const go=()=>{const u=T?Math.min(1,Math.max(0,(performance.now()-t0)/T)):1,x=Math.min(1,u/.45),e=x*x*(3-2*x),y=Math.max(0,(u-.45)/.55),z=1-(1-y)**2,D=u<.45?a*(near/a)**e:near+(FOUR-near)*z;glow=.3;draw(Math.max(D,a));if(u<1){$('dist').textContent=metres(D);$('many').textContent=D>LAP?`${Math.floor(D/LAP)} ${D<2*LAP?'time':'times'} round the Earth`:rowsText(D*1000);raf=requestAnimationFrame(go)}else if(!done){done=true;text();buzz([15,90,32])}};
  cancelAnimationFrame(raf);T?raf=requestAnimationFrame(go):go()};
 inp.forEach((e,i)=>{e.oninput=()=>{e.value=e.value.replace(/\D/g,'');if(e.value.length===3){reset();if(i<3&&document.activeElement===e)inp[i+1].focus()}};e.onfocus=()=>e.select()});
 document.addEventListener('visibilitychange',()=>document.hidden&&running&&stop());if(typeof IntersectionObserver==='function')new IntersectionObserver(e=>{if(!e[0].isIntersecting&&running)stop()}).observe(cv);
 let rs;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>!running&&draw(flown?FOUR:total/1000),150)});reset();window.ODDS={get state(){return{total,hits,speed,running,flown}}}})();
if(typeof module!=='undefined')module.exports={dice,tries,scene,GATES,FOUR,LAP};
