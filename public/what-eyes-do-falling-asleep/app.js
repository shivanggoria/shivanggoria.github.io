const $=i=>document.getElementById(i),face=Face($('cv'));let D,eye,br,ac,gn,flt;
const mob=()=>innerWidth<900,A=-840,HZ=20;
// recording time -> eye position (-1..1) and breath (-1..1)
const at=(a,x)=>{x=Math.max(0,Math.min(a.length-1.001,x));const i=x|0,f=x-i;return a[i]*(1-f)+a[i+1]*f};
const gaze=t=>{const v=at(eye,(t-A)*HZ)*5/420;return Math.tanh(v)},breath=t=>at(br,t-A)/90;
const clock=t=>{let s=23*3600+23*60+30+Math.round(t);const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return(h%12||12)+':'+String(m).padStart(2,'0')+':'+String(s%60).padStart(2,'0')+' pm'};
const marked=t=>{let k='W';for(const s of D.st)if(t>=s[0])k=s[1];return k};
let mode='idle',rt=-235,g=0,L=1,Lt=1,B=0,drag=0,moved=0,t0=performance.now(),last=t0,seqv=[],si=0,sT=0,said='',lastG=0,ltick=0;
const say=(h)=>{if(h===said)return;said=h;const p=$('p');p.classList.add('off');setTimeout(()=>{p.innerHTML=h;p.classList.remove('off')},190)};
const btn=(a,b)=>{$('go').textContent=a||'';$('go').hidden=!a;$('ag').textContent=b||'';$('ag').hidden=!b};
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
function audio(){try{ac=ac||new(window.AudioContext||webkitAudioContext)();ac.resume();if(gn)return;const n=ac.sampleRate*4,b=ac.createBuffer(1,n,ac.sampleRate),c=b.getChannelData(0);let z=0;for(let i=0;i<n;i++){z=.93*z+.07*(Math.random()*2-1);c[i]=z}for(let i=0;i<4000;i++){const k=i/4000;c[i]=c[i]*k+c[n-4000+i]*(1-k)}
 const s=ac.createBufferSource();s.buffer=b;s.loop=true;s.loopEnd=(n-4000)/ac.sampleRate;flt=ac.createBiquadFilter();flt.type='bandpass';flt.frequency.value=500;flt.Q.value=.7;gn=ac.createGain();gn.gain.value=0;s.connect(flt).connect(gn).connect(ac.destination);s.start()}catch(e){}}
// The film: [seconds on screen, recording from, recording to, words]. Real speed whenever from-to equals the seconds.
const film=[
 [9,-802,-793,'<b>Awake.</b> Real speed. Her eyes dart about, the way yours are doing now.'],
 [4.5,-793,-236,'Ten minutes pass…'],
 [14,-236,-222,'<b>Now look.</b> Real speed again. Her eyes have stopped jumping. They roll, side to side, about once every three seconds.'],
 [9,-222,-213,'She isn’t doing this on purpose. <b>And the technician who read this night still marked her as awake here.</b>'],
 [3,-213,-120.5,'A minute and a half later…'],
 [10,-120.5,-110.5,'<b>She came back.</b> The rolling stops, and the technician marks her awake again, for one minute.'],
 [3,-110.5,-52,'Then she slips under again…'],
 [9,-52,-43,'Rolling once more. This time she won’t come back.'],
 [4,-43,128,'11:23 pm. Asleep.'],
 [9,128,137,'<b>Two minutes into sleep, still.</b> You cross this every night and almost never notice.']];
const step={
 idle(){mode='idle';Lt=1;say('You do it every night and never see it. This is a real night, recorded at a volunteer’s home.');btn('Look closer')},
 feel(){mode='feel';moved=0;Lt=1;$('ck').hidden=true;say('<b>Slide your finger left and right.</b> Her closed eyes follow. That bump is the front of the eyeball, under the lid.');btn('')},
 play(){mode='film';si=0;sT=performance.now();$('ck').hidden=false;$('ln').hidden=true;btn('','Skip ahead');enter()},
 free(){mode='free';$('ln').hidden=false;$('ck').hidden=false;rt=-236;L=Lt=.8;drawLine();say('<b>All nineteen minutes.</b> Slide to any moment, then let go and watch it at real speed.');btn('Look for it tonight','Watch again')}};
function enter(){const f=film[si];say(f[3]);buzzed=0}let buzzed=0;
function drawLine(){const c=$('lc'),w=c.clientWidth,h=c.clientHeight,r=Math.min(2,devicePixelRatio||1);c.width=w*r;c.height=h*r;const x=c.getContext('2d');x.scale(r,r);const n=eye.length,X=i=>i/n*w;
 for(let k=0;k<D.st.length;k++){const a=(D.st[k][0]-A)*HZ,b=k+1<D.st.length?(D.st[k+1][0]-A)*HZ:n;if(D.st[k][1]!=='W'){x.fillStyle=D.st[k][1]==='1'?'#6f86c73d':'#6f86c770';x.fillRect(X(a),0,X(b)-X(a),h)}}
 x.strokeStyle='#ffc98a';x.lineWidth=1;x.beginPath();for(let p=0;p<w*2;p++){let a=127,b=-127;for(let i=p*n/w/2|0;i<(p+1)*n/w/2;i++){a=Math.min(a,eye[i]);b=Math.max(b,eye[i])}x.moveTo(p/2,h/2-a/127*h*.46);x.lineTo(p/2,h/2-b/127*h*.46)}x.stroke()}
const st=$('st');let down=0;
const mv=e=>{const w=st.clientWidth;if(mode==='feel'){const c=(e.clientX/w-.5)*2;drag=Math.max(-1,Math.min(1,c*1.25));moved+=Math.abs(e.movementX||2);if(moved>w*.9&&$('go').hidden){say('<b>That’s the bump to watch.</b> Now take your hand away and see what her own eyes did.');btn('Let her fall asleep')}}};
st.addEventListener('pointerdown',e=>{down=1;if(mode==='feel'&&!e.target.closest('button'))mv(e)});st.addEventListener('pointermove',e=>{if(down||e.pointerType==='mouse')mv(e)});addEventListener('pointerup',()=>{down=0});addEventListener('pointercancel',()=>{down=0});
const sl=$('s');let hold=0;sl.addEventListener('input',()=>{rt=+sl.value;hold=1;say(note(rt))});const rel=()=>{hold=0};sl.addEventListener('change',rel);sl.addEventListener('pointerup',rel);
const note=t=>{const m=marked(t);return m==='W'?(t<-370?'<b>Marked awake.</b> Quick, jumpy movements.':'<b>Marked awake.</b> But look for the slow rolling.'):m==='1'?'<b>Marked as the lightest sleep.</b> If you woke her now, she might say she hadn’t slept.':'<b>Marked asleep.</b> The rolling fades, then stops.'};
$('go').onclick=()=>{audio();if(mode==='idle')step.feel();else if(mode==='feel')step.play();else if(mode==='filmend')step.free();else if(mode==='free')document.querySelector('main').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
$('ag').onclick=()=>{audio();mode==='film'?step.free():step.play()};
addEventListener('keydown',e=>{if(mode==='feel'&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){drag=Math.max(-1,Math.min(1,drag+(e.key==='ArrowLeft'?-.25:.25)));moved+=innerWidth/8;mv({clientX:(drag/1.25/2+.5)*st.clientWidth,movementX:1})}});
let seen=true,acc=0,cnt=0;new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(gn&&!seen)gn.gain.setTargetAtTime(0,ac.currentTime,.1)}).observe(st);
function frame(now){requestAnimationFrame(frame);if(!seen||document.hidden)return;const el=(now-last)/1000,dt=Math.min(.1,el),pd=Math.min(1.5,el);if(el<.25){cnt++;acc+=now-last}last=now;if(cnt===40){if(acc/40>30)face.lower();cnt=acc=0}
 let live=1,tg;
 if(mode==='idle'){rt=-236+((now-t0)/1000)%24;tg=gaze(rt)}
 else if(mode==='feel'){tg=drag;live=0}
 else if(mode==='film'){const f=film[si];let k=(now-sT)/1000/f[0];if(k>=1){if(si<film.length-1){si++;sT=now;enter();k=0}else{mode='filmend';btn('See all nineteen minutes','Watch again');k=1}}
  const h=film[si],span=h[2]-h[1],real=Math.abs(span-h[0])<.6;const kk=real?k:k*k*(3-2*k);rt=h[1]+span*Math.min(1,kk);live=real?1:0;tg=real?gaze(rt):0;const m=marked(rt);Lt=m==='W'?1:m==='1'?.62:.34}
 else if(mode==='filmend'){rt=Math.min(290,rt+pd);tg=gaze(rt)}
 else{if(!hold){rt=rt+pd;if(rt>298)rt=-840;sl.value=rt}tg=gaze(rt);const m=marked(rt);Lt=m==='W'?1:m==='1'?.66:.42;if(!hold&&now-ltick>1500){ltick=now;say(note(rt))}}
 g+=(tg-g)*Math.min(1,dt*(mode==='feel'?16:live?34:7));L+=(Lt-L)*Math.min(1,dt*1.1);const b=live?breath(rt):0;B+=(b-B)*Math.min(1,dt*3);
 if(gn){const sp=Math.abs(breath(rt+.35)-breath(rt-.35));gn.gain.setTargetAtTime(live&&mode!=='idle'?Math.min(.5,.05+sp*.42):.0,ac.currentTime,.16);flt.frequency.setTargetAtTime(breath(rt+.3)>breath(rt-.3)?620:400,ac.currentTime,.15)}
 // a tick in the hand for each jump; a soft one each time a slow roll passes the middle
 if((mode==='film'&&live)||(mode==='free'&&!hold)){const v=Math.abs(g-lastG)/Math.max(dt,.008);if(now-buzzed>260){if(v>4.5){buzz(16);buzzed=now}else if(Math.sign(g)!==Math.sign(lastG)&&v>.5&&v<4){buzz(7);buzzed=now}}}lastG=g;
 if(!$('ck').hidden){const m=marked(rt);const h=clock(rt)+'<span>'+(m==='W'?'marked awake':m==='1'?'marked lightest sleep':'marked asleep')+'</span>';if($('ck').innerHTML!==h)$('ck').innerHTML=h}
 face.draw(g,L,B,(now-t0)/1000)}
const start=async()=>{if(!face){$('p').textContent='This page needs a browser that can draw 3D. The answer is below.';btn('');return}D=await(await fetch('data.json')).json();const d=s=>Int8Array.from(atob(s),c=>c.charCodeAt(0));eye=d(D.eye);br=d(D.br);step.idle();requestAnimationFrame(frame)};
addEventListener('resize',()=>{face&&face.fit();if(mode==='free')drawLine()});start();
