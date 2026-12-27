const $=i=>document.getElementById(i),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],add=(a,b,k=1)=>a.map((x,i)=>x+b[i]*k),mul=(a,k)=>a.map(x=>x*k);
const F0=BACK,R0=norm(cross(F0,[0,0,1])),U0=cross(R0,F0);
const gl=$('gl').getContext('webgl',{antialias:false,alpha:false}),ov=$('ov'),g=ov.getContext('2d');
let W=0,H=0,dpr=1,stars=null,nst=0,birth,now=Date.now(),stops=[],at=-1,busy=false,dirty=true;
const cam={s:0,h:0,yaw:0,dy:0,dp:0,goal:0,wide:0,glow:1,ps:0,fly:false,free:0,away:0};          // light years back along the line, height above it, turn, dragged look
const tilt=()=>W<700?H<700?.185:.21:0;                          // on a phone, look a little higher so the words don't cover the stars
const FOV=()=>(W>H?62:70)*D+cam.wide;
const wait=ms=>new Promise(r=>setTimeout(r,still?0:ms));
let lastBuzz=0;const buzz=(p,gap=0)=>{const n=performance.now();if(n-lastBuzz<gap||still)return;lastBuzz=n;try{navigator.vibrate?.(p)}catch{}};   // phones that can't vibrate just skip it
/* drawing */
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);return p}
let P4,earthTex,P1,P2,P3,quad,sb,lb,tex;
function setup(){
 P1=prog('attribute vec2 q;varying vec2 u;void main(){u=q;gl_Position=vec4(q,0.,1.);}',
 `precision highp float;varying vec2 u;uniform vec3 R,U,F;uniform vec2 k;uniform sampler2D m;void main(){vec3 d=normalize(F+R*u.x*k.x+U*u.y*k.y);float x=fract(.5-atan(d.y,d.x)/6.2831853),y=.5-asin(clamp(d.z,-1.,1.))/3.14159265;vec3 c=texture2D(m,vec2(x,y)).rgb;c=max(c-.09,0.)*.72;gl_FragColor=vec4(c*c*1.5+c*.35+vec3(.012,.015,.027),1.);}`);
 P2=prog(`attribute vec3 p;attribute vec2 a;uniform vec3 R,U,F,E;uniform vec2 k;uniform float px,I;varying vec4 c;varying float g;
 void main(){vec3 d=p-E;float r=length(d);float m=a.x+2.1714724*log(max(r,1e-6)/3.261564)-5.;float z=dot(d,F)/r;float o=max(0.,6.9-m);
 float s=1.1+pow(o,1.25)*.62;g=smoothstep(2.5,6.,o);gl_PointSize=min(s*px*(1.+g*1.8),190.);float t=clamp((a.y+.3)/1.9,0.,1.);
 vec3 h=mix(vec3(.66,.78,1.),vec3(1.,.97,.9),smoothstep(0.,.45,t));h=mix(h,vec3(1.,.68,.38),smoothstep(.45,1.,t));c=vec4(h,clamp(o*.3,0.,1.)*I);
 gl_Position=(o<=0.||z<=0.)?vec4(2.,2.,2.,1.):vec4(dot(d,R)/r/k.x,dot(d,U)/r/k.y,0.,z);}`,
 `precision mediump float;varying vec4 c;varying float g;void main(){float r=length(gl_PointCoord-.5)*2.;float w=mix(1.,.3,g);float b=smoothstep(w,w*.35,r)+g*.42*pow(max(0.,1.-r),2.6);gl_FragColor=vec4(mix(c.rgb,vec3(1.),smoothstep(w*.7,0.,r)*.75)*b*c.a,1.);}`);
 P3=prog(`attribute vec3 p,a;uniform vec3 R,U,F,E,E0;uniform vec2 k,o;uniform float lim;varying vec4 c;void main(){vec3 d=p-mix(E,E0,a.z);float r=length(p-E);float m=a.x+2.1714724*log(max(r,1e-6)/3.261564)-5.;float b=max(0.,6.9-m);float t=clamp((a.y+.3)/1.9,0.,1.);vec3 h=mix(vec3(.66,.78,1.),vec3(1.,.97,.9),smoothstep(0.,.45,t));h=mix(h,vec3(1.,.68,.38),smoothstep(.45,1.,t));float w=dot(d,F);c=vec4(h*clamp(b*.2,0.,.8)*(1.-a.z),1.);if(b<=0.||m>lim)gl_Position=vec4(2.,2.,2.,1.);else gl_Position=vec4(dot(d,R)/k.x+o.x*w,dot(d,U)/k.y+o.y*w,0.,w);}`,`precision mediump float;varying vec4 c;void main(){gl_FragColor=c;}`);lb=gl.createBuffer();
 // the Earth itself, true size, turned the way it is turned right now, lit from where the Sun is right now
 P4=prog('attribute vec2 q;varying vec2 u;void main(){u=q;gl_Position=vec4(q,0.,1.);}',
 `precision highp float;varying vec2 u;uniform vec3 R,U,F,C,S;uniform vec2 k;uniform float w,px;uniform sampler2D m;void main(){vec3 d=normalize(F+R*u.x*k.x+U*u.y*k.y);float b=dot(d,C);if(b<0.)discard;vec3 q=C-d*b;float r=length(q),a=px*b;
 float in1=1.-smoothstep(1.-a,1.+a,r);vec3 n=normalize(r<1.?-q-d*sqrt(max(0.,1.-r*r)):-q);float l=dot(n,S),day=smoothstep(-.12,.35,l);
 vec3 t=texture2D(m,vec2(fract((atan(n.y,n.x)-w)/6.2831853+.5),.5-asin(clamp(n.z,-1.,1.))/3.14159265)).rgb;t*=t;float rim=pow(1.-max(0.,dot(n,-d)),3.);
 vec3 c=t*(1.5*day+.035)+vec3(.25,.5,1.)*rim*(day*.75+.05);float h=exp(-max(0.,r-1.)*48.)*(1.-in1)*smoothstep(-.35,.4,l)*min(1.,.02/a);
 gl_FragColor=vec4(pow(c,vec3(.4545))*in1+vec3(.35,.6,1.)*h*.8,in1);}`);
 earthTex=gl.createTexture();
 quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);sb=gl.createBuffer();
 tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array(3));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 const im=new Image;im.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);dirty=true};im.src='mw.webp'}
let earthReady=null;const loadEarth=()=>earthReady??=new Promise(ok=>{const im=new Image;im.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,earthTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);ok(true)};im.onerror=()=>ok(false);im.src='earth.webp'});
// motion blur: each star is drawn as the line it crossed while the camera moved
function streak(E0){gl.useProgram(P3);const u=n=>gl.getUniformLocation(P3,n);gl.uniform3fv(u('R'),A[0]);gl.uniform3fv(u('U'),A[1]);gl.uniform3fv(u('F'),A[2]);gl.uniform2fv(u('k'),K);gl.uniform3fv(u('E'),E);gl.uniform3fv(u('E0'),E0);
 gl.bindBuffer(gl.ARRAY_BUFFER,lb);const p=gl.getAttribLocation(P3,'p'),a=gl.getAttribLocation(P3,'a');gl.enableVertexAttribArray(p);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(p,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(a,3,gl.FLOAT,false,24,12);
 for(const[x,y,w]of[[0,0,9],[1,0,3.2],[0,1,3.2],[1,1,1.5]]){gl.uniform2f(u('o'),x*2/(W*dpr),y*2/(H*dpr));gl.uniform1f(u('lim'),w);gl.drawArrays(gl.LINES,0,nst*2)}gl.disableVertexAttribArray(p);gl.disableVertexAttribArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,sb);gl.useProgram(P2)}
function axes(){const y=cam.yaw+cam.dy,p=Math.max(-1.45,Math.min(1.45,cam.dp));let f=add(mul(F0,Math.cos(y)),R0,Math.sin(y)),r=norm(cross(f,U0));f=add(mul(f,Math.cos(p)),U0,Math.sin(p));return[r,cross(r,f),f]}
const eye=()=>add(add(mul(BACK,cam.s),U0,cam.h),sun(now),-cam.free/LYAU);
let A,E,K;
function proj(p){const d=add(p,E,-1),z=dot(d,A[2]);if(z<=1e-9)return null;return[W/2*(1+dot(d,A[0])/z/K[0]),H/2*(1-dot(d,A[1])/z/K[1]),z]}
function draw(){
 A=axes();E=eye();const v=Math.tan(FOV()/2);K=[v*W/H,v];
 gl.viewport(0,0,W*dpr,H*dpr);gl.disable(gl.BLEND);gl.useProgram(P1);gl.bindTexture(gl.TEXTURE_2D,tex);const set=P=>{for(const[n,x]of[['R',A[0]],['U',A[1]],['F',A[2]]])gl.uniform3fv(gl.getUniformLocation(P,n),x);gl.uniform2fv(gl.getUniformLocation(P,'k'),K)};
 set(P1);gl.bindBuffer(gl.ARRAY_BUFFER,quad);let l=gl.getAttribLocation(P1,'q');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,3);gl.disableVertexAttribArray(l);
 if(nst){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.useProgram(P2);set(P2);gl.uniform1f(gl.getUniformLocation(P2,'px'),dpr);gl.bindBuffer(gl.ARRAY_BUFFER,sb);const a=gl.getAttribLocation(P2,'p'),b=gl.getAttribLocation(P2,'a');gl.enableVertexAttribArray(a);gl.enableVertexAttribArray(b);gl.vertexAttribPointer(a,3,gl.FLOAT,false,20,0);gl.vertexAttribPointer(b,2,gl.FLOAT,false,20,12);const fast=cam.fly&&cam.s>.5&&cam.ps&&Math.abs(cam.s-cam.ps)>1e-4,from=cam.s>1e-7||cam.free?0:1;
  gl.uniform3fv(gl.getUniformLocation(P2,'E'),E);gl.uniform1f(gl.getUniformLocation(P2,'I'),cam.glow*(fast?.75:1));gl.drawArrays(gl.POINTS,from,nst-from);
  if(fast)streak(add(mul(BACK,cam.s-(cam.s-cam.ps)*3),U0,cam.h));cam.ps=cam.s;gl.disableVertexAttribArray(a);gl.disableVertexAttribArray(b)}
 const C=1+(3500+cam.away)/6371;if(cam.free&&C<4e3){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(P4);set(P4);const q=n=>gl.getUniformLocation(P4,n);gl.uniform3fv(q('C'),mul(VD,C));gl.uniform3fv(q('S'),sun(now));gl.uniform1f(q('w'),(280.46061837+360.98564736629*(now/864e5-10957.5))%360*D);gl.uniform1f(q('px'),2*v/(H*dpr));gl.bindTexture(gl.TEXTURE_2D,earthTex);gl.bindBuffer(gl.ARRAY_BUFFER,quad);l=gl.getAttribLocation(P4,'q');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,3);gl.disableVertexAttribArray(l)}
 over()}
const FONT=(s,w=500)=>`${w} ${s}px Figtree,"Segoe UI",system-ui,sans-serif`;
let used=[];
function tag(x,y,t,col,s=16,w=700){g.font=FONT(s,w);const tw=g.measureText(t).width;x=Math.max(8,Math.min(W-tw-8,x));const r=[x-6,y-s,tw+12,s*1.5];if(used.some(u=>r[0]<u[0]+u[2]&&r[0]+r[2]>u[0]&&r[1]<u[1]+u[3]&&r[1]+r[3]>u[1]))return false;used.push(r);g.lineWidth=4;g.strokeStyle='#05060bcc';g.strokeText(t,x,y);g.fillStyle=col;g.fillText(t,x,y);return true}
function over(){
 g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);used=[$('txt'),$('bar')].map((e,i)=>{const r=e.getBoundingClientRect();return i?[0,r.top+54,W,r.height]:[0,0,W,r.height-50]});
 if(cam.free){const e=proj(add(E,mul(VD,1))),C=1+(3500+cam.away)/6371;if(e&&C>25){g.fillStyle='#cfe3ff';if(C>300){g.beginPath();g.arc(e[0],e[1],1.6,0,7);g.fill()}if(C<3e5)tag(e[0]+14,e[1]+5,'the Earth','#cfe3ff',15)}halo();const q=proj([0,0,0]);if(q&&cam.away>4e7&&q[0]>0&&q[0]<W&&q[1]>0&&q[1]<H)tag(q[0]+24,q[1]-14,'the Sun','#fff',15);return}
 const home=cam.s<1e-7;
 if(home){ // the sky from Earth: a circle one fingertip wide, and the Square of Pegasus to find it by
  const q=['Markab','Scheat','Alpheratz','Algenib'].map(n=>proj(mul(SQ[n],1e4)));if(q.every(Boolean)){const y=$('txt').getBoundingClientRect().bottom-50;g.save();g.beginPath();g.rect(0,y,W,H);g.clip();g.strokeStyle='#8fa3d466';g.lineWidth=1.2;g.beginPath();q.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0],p[1]));g.closePath();g.stroke();g.restore()}
  const c=proj(mul(BACK,1));if(c){const r=Math.tan(.75*D)/K[1]*H/2;g.strokeStyle='#ffb454';g.lineWidth=2;g.beginPath();g.arc(c[0],c[1],r,0,7);g.stroke();g.beginPath();g.moveTo(c[0]+r+3,c[1]);g.lineTo(c[0]+r+20,c[1]);g.stroke();tag(c[0]+r+26,c[1]+5,'you were born there','#ffb454')}
  if(q.every(Boolean))tag(q[1][0]+8,q[1][1]-10,'Square of Pegasus','#c4cbe2',14,500);return}
 // the line itself
 const far=(birth.s+cam.goal+.01)*40,look=dot(A[2],BACK)>0;let a=null;g.lineWidth=1.6;const L=[];
 for(let i=0;i<=70;i++){const f=cam.h*.35*Math.pow(far/(cam.h*.35+1e-12),i/70),s=look?cam.s+f:Math.max(0,cam.s-f);L.push(proj(mul(BACK,s)));if(!look&&s===0)break}
 for(const p of L){if(a&&p){g.strokeStyle='#ffb45488';g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(p[0],p[1]);g.stroke()}a=p}
 halo();const marks=[{s:birth.s,n:'You were born',me:1},...stops.filter(x=>!x.me).map(x=>({s:x.s,n:x.n,big:1}))];
 const age=birth.age,span=cam.goal/LYPY;
 if(span<=age*1.2+1)for(let i=1;i<=Math.floor(age);i++)marks.push({s:Math.max(0,(age-i)*LYPY),n:i===1?'1st birthday':i%10===1&&i!==11?i+'st':i%10===2&&i!==12?i+'nd':i%10===3&&i!==13?i+'rd':i+'th',small:1});
 else{const st=span<500?50:span<6000?500:span<2e4?1000:25000;for(let y=st;y<=span;y+=st)marks.push({s:y*LYPY,n:y.toLocaleString('en-IN')+' years ago',small:1})}
 const vis=marks.map(m=>({...m,q:proj(mul(BACK,m.s))})).filter(m=>m.q&&m.q[0]>-50&&m.q[0]<W+50&&m.q[1]>-50&&m.q[1]<H+50);
 if(!look){const q=proj([0,0,0]);if(q&&mag(E)<6.5)tag(q[0]+20,q[1]-16,'the Sun','#fff',16)}
 if(look&&cam.fly)for(const m of marks)hoop(m);
 vis.sort((x,y)=>(y.me?1e9:0)+(y.big?1e8:0)-(x.me?1e9:0)-(x.big?1e8:0)||x.q[2]-y.q[2]);
 let py=1e9;for(const m of vis){if(m.small&&Math.abs(m.q[1]-py)<6)continue;py=m.q[1];const near=Math.min(1,cam.h*6/m.q[2]);const r=m.me||m.big?3+5*near:1.5+3.5*near;g.fillStyle=m.me?'#ffb454':m.big?'#fff':'#ffb454bb';g.beginPath();g.arc(m.q[0],m.q[1],r,0,7);g.fill();if(m.me&&near>.3){g.strokeStyle='#ffb45488';g.lineWidth=2;g.beginPath();g.arc(m.q[0],m.q[1],r+7,0,7);g.stroke()}
  if(m.me||m.big||near>.12)tag(m.q[0]+r+9,m.q[1]+6,m.n,m.me?'#ffb454':m.big?'#fff':'#e6c795',m.small?14:17,m.small?500:700)}}
// a thin ring around each birthday, wide enough for the camera to pass through
function hoop(m){const z=m.s-cam.s;if(z<=0||z>cam.goal*.6+LYPY*3)return;const r=cam.h*2.1,c=mul(BACK,m.s),n=96;let on=false;g.beginPath();for(let i=0;i<=n;i++){const a=i/n*6.28319,p=proj(add(add(c,R0,Math.cos(a)*r),U0,Math.sin(a)*r));if(!p||Math.abs(p[0])>9e3||Math.abs(p[1])>9e3){on=false;continue}g[on?'lineTo':'moveTo'](p[0],p[1]);on=true}
 const k=Math.min(1,cam.h*9/z);g.globalAlpha=k*(m.me||m.big?.95:.5);g.lineWidth=m.me||m.big?2.4:1.2;g.strokeStyle=m.big?'#fff':'#ffb454';g.stroke();g.globalAlpha=1}
function halo(){const q=proj([0,0,0]);if(!q)return;const m=mag(E);if(m>3)return;const r=Math.min(130,26+(3-m)*7),a=g.createRadialGradient(q[0],q[1],0,q[0],q[1],r);a.addColorStop(0,'rgba(255,246,220,.55)');a.addColorStop(.12,'rgba(255,232,180,.2)');a.addColorStop(.45,'rgba(255,214,150,.05)');a.addColorStop(1,'rgba(255,200,130,0)');g.globalCompositeOperation='lighter';g.fillStyle=a;g.fillRect(q[0]-r,q[1]-r,r*2,r*2);g.globalCompositeOperation='source-over'}
/* the Sun among the stars */
const mag=e=>4.83+5*Math.log10(Math.max(Math.hypot(...e),1e-9)/3.261564)-5;
function rank(e){const m=mag(e);let n=1;for(let i=1;i<nst;i++){const o=i*5,r=Math.hypot(stars[o]-e[0],stars[o+1]-e[1],stars[o+2]-e[2]);if(stars[o+3]+5*Math.log10(Math.max(r,1e-6)/3.261564)-5<m)n++}return[m,n]}
/* words */
const km=y=>{const k=y*YR/1e3*V;return k>=1e12?`${tr(k/1e12)} trillion km`:k>=1e9?`${tr(k/1e9)} billion km`:`${tr(k/1e6)} million km`},tr=x=>x>=100?Math.round(x).toLocaleString('en-IN'):x>=10?String(Math.round(x)):String(+x.toFixed(1));
const light=y=>{const d=y*365.25*LYPY;return d<1.5?tr(d*24)+' hours':d<60?Math.round(d)+' days':d<700?Math.round(d/30.4)+' months':tr(d/365.25)+' years'};
const ord=n=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th');
const show=on=>$('txt').classList.toggle('off',!on);
function say(h,s){$('h').textContent=h;$('sub').textContent=s}
async function fade(h,s){show(false);await wait(260);say(h,s);show(true)}
function words(i){const s=stops[i],e=mul(BACK,s.s),[m,n]=rank(e);
 const sunline=m>6.5?'From here you can’t see the Sun without a telescope.':n===1?'The Sun is still the brightest star here.':`The Sun is only ${n>4?'about ':''}the ${ord(n)} brightest star here.`;
 if(s.me)return['You were born here.',`${km(s.age)} from where you are now. Sunlight takes ${light(s.age)} to get here. There’s nothing here any more. That bright point is the Sun.`];
 return[s.h,`${s.y[0].toUpperCase()+s.y.slice(1)}. ${km(s.age)} from home, or ${light(s.age)} at the speed of light. ${sunline}`]}
/* moving */
const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
function run(ms,f){return new Promise(ok=>{if(still||document.hidden){f(1);dirty=true;return ok()}let t0;const k=t=>{t0??=t;const x=Math.min(1,(t-t0)/ms);f(x);dirty=true;x<1?requestAnimationFrame(k):ok()};requestAnimationFrame(k)})}
function lock(b){busy=b;for(const i of['go','turn','pt','home','hold'])$(i).disabled=b;$('bar').classList.toggle('off',b)}
const face=async to=>{const a=cam.yaw,b=cam.dy,c=cam.dp;await run(1800,x=>{x=ease(x);cam.yaw=a+(to-a)*x;cam.dy=b*(1-x);cam.dp=c*(1-x)})};
async function go(){
 if(busy)return;if(at<0&&!read())return;const i=at<0?stops.findIndex(s=>s.me):at+1;if(i>=stops.length)return home();lock(true);
 if(Math.abs(cam.yaw)>.01||cam.dy||cam.dp)await face(0);
 const T=stops[i],s0=cam.s,h0=cam.h,s1=T.s*1.05,h1=T.s*.011;cam.goal=T.s;$('bl').hidden=$('hold').hidden=true;$('go').hidden=true;
 buzz(10);await fade(T.me?'Going back past your birthdays':'Further back','');const first=at<0,tick=first?10:T.age<500?50:T.age<6000?500:T.age<2e4?1000:25000;let last=Math.floor(cam.s/LYPY/tick);cam.fly=true;cam.ps=0;
 await run(first?7600:7000,x=>{const e=ease(x);cam.wide=Math.sin(Math.PI*x)**2*(first?5:14)*D;if(first){cam.s=s1*e+1e-6;cam.h=h1*(.3+.7*e)}else{cam.s=s0*Math.pow(s1/s0,e);cam.h=h0*Math.pow(h1/h0,e)}
  const y=cam.s/LYPY,tk=Math.floor(y/tick);if(tk!==last&&x<.97){last=tk;buzz(8,140)}const Y=yearNow(now)-Math.min(y,T.age);$('sub').textContent=`${y>12000?Math.round(y).toLocaleString('en-IN')+' years ago':Y>=1?'Year '+Math.floor(Y):Math.ceil(1-Y)+' BC'}. ${km(y)} from home.`});
 cam.fly=false;cam.wide=0;await arrive(i)}
async function arrive(i){const T=stops[i];at=i;buzz([15,90,32]);show(false);await wait(350);await face(Math.PI);await wait(650);say(...words(i));show(true);$('hold').hidden=true;const nx=stops[i+1];$('go').textContent=nx?`Next: ${nx.n}`:'Back to Earth';$('go').hidden=false;$('turn').hidden=false;$('pt').hidden=!T.me;$('home').hidden=!nx;lock(false)}
async function home(){if(busy)return;lock(true);const s=cam.s,h=cam.h;buzz(10);await fade('Back to Earth','');await face(Math.PI);cam.fly=true;cam.ps=0;await run(3500,x=>{const e=ease(x);cam.wide=Math.sin(Math.PI*x)**2*10*D;cam.s=s*Math.pow(1e-6/s,e);cam.h=h*Math.pow(1e-8/h,e)});cam.s=cam.h=cam.yaw=cam.wide=0;cam.fly=false;at=-1;buzz([15,90,32]);await run(900,x=>cam.dp=tilt()*ease(x));
 $('bl').hidden=$('hold').hidden=false;$('go').textContent='Take me there';$('go').hidden=false;$('turn').hidden=$('home').hidden=true;$('pt').hidden=false;lock(false);intro()}
/* letting go: you stay where you are, the Earth keeps going. Five seconds at its real speed, then time runs faster until the day you were born. */
const REAL=5,FAST=11,dur=s=>s<60?`${s<10?s.toFixed(1):Math.round(s)} seconds`:s<5400?`${Math.round(s/60)} minutes`:s<172800?`${Math.round(s/3600)} hours`:s<5.2e6?`${Math.round(s/86400)} days`:s<6.3e7?`${Math.round(s/2629800)} months`:`${Math.round(s/31557600)} years`;
const dist=k=>k<1e6?`${Math.round(k).toLocaleString('en-IN')} km`:k<1e9?`${tr(k/1e6)} million km`:`${tr(k/1e9)} billion km`,past=k=>k>4.5e9?', farther than Neptune':k>1.496e8?', farther than the Sun':k>384400?', farther than the Moon':'';
let holding=null;
async function letGo(){if(busy||at>=0||!read())return;const me={t0:performance.now(),up:false};holding=me;lock(true);loadEarth();buzz(10);show(false);
 now=Date.now();const full=birth.age*31557600,y0=cam.yaw+cam.dy,p0=cam.dp,T=h=>h<REAL?h:REAL*Math.exp(Math.pow(Math.min(1,(h-REAL)/FAST),1.45)*Math.log(full/REAL));
 cam.free=1;let said=0,tick=0,dec=0;
 const end=await new Promise(ok=>{const f=()=>{const h=(performance.now()-me.t0)/1e3,k=ease(Math.min(1,h/(still?.01:.9))),t=T(h);cam.yaw=y0+(Math.PI-y0)*k;cam.dy=0;cam.dp=p0*(1-k);cam.away=t*V;cam.s=t/31557600*LYPY;dirty=true;
   if(h>.45&&!said){said=1;$('h').textContent='You let go of the Earth';show(true)}
   if(said)$('sub').textContent=h<REAL?`It’s leaving you behind at its real speed. ${dist(cam.away)} so far.`:`Now time runs faster. ${dur(t)} gone, ${dist(cam.away)} behind${past(cam.away)}.`;
   if(h<REAL?Math.floor(h)>tick:Math.floor(Math.log10(cam.away))>dec){buzz(8,120);tick=Math.floor(h)}dec=Math.floor(Math.log10(cam.away));
   if(h>=REAL+FAST)return ok(true);if(me.up)return ok(false);requestAnimationFrame(f)};f()});
 holding=null;
 if(end){const i=stops.findIndex(s=>s.me),a=stops[i];cam.goal=a.s;$('bl').hidden=$('go').hidden=true;show(false);cam.free=0;cam.away=0;cam.s=a.s*1.05;cam.h=a.s*.011;cam.yaw=Math.PI;return arrive(i)}
 const h=Math.max(.1,(performance.now()-me.t0)/1e3),t=T(h),a0=cam.away,s0=cam.s;show(false);await run(850,x=>{const e=1-ease(x);cam.away=Math.pow(a0+1,e)-1;cam.s=s0*(a0?cam.away/a0:0)});buzz([15,90,32]);
 $('h').textContent=`You let go for ${dur(t)}.`;$('sub').textContent=h<REAL?`The Earth went ${dist(t*V)} without you. Hold longer and time speeds up, back to the day you were born.`:`The Earth went ${dist(t*V)} without you${past(t*V)}. Hold longer to reach the day you were born.`;show(true);
 await wait(500);await face(0);cam.free=0;cam.s=cam.away=0;await run(500,x=>cam.dp=tilt()*ease(x));$('go').hidden=false;lock(false)}
function intro(){say(`You were born ${km(birth.age)} from here.`,'The Earth has carried you away from that spot at 370 km a second. It’s inside this small circle, about as wide as your fingertip. So is nearly everything that ever happened to people, just farther back along the same line.');dirty=true}
function read(){now=Date.now();const v=$('b').value,t=Date.parse(v+'T12:00:00Z'),bad=!v||isNaN(t)?'Please choose your birthday.':t>now-30*864e5?'Please choose a day at least a month ago.':t<Date.UTC(1900,0,1)?'Please choose a year from 1900 on.':'';
 $('err').textContent=bad;$('err').hidden=!bad;if(bad)return false;
 birth={me:1,n:'You were born',t,age:(now-t)/YR};birth.s=birth.age*LYPY;stops=[birth,...STOPS.map(s=>({...s,age:ageOf(s,now)}))].map(s=>{s.s=s.age*LYPY;return s}).sort((a,b)=>a.age-b.age);return true}
/* pointing */
const CITY=[['Agra',27.18,78.01],['Ahmedabad',23.02,72.57],['Bengaluru',12.97,77.59],['Bhopal',23.26,77.41],['Chandigarh',30.73,76.78],['Chennai',13.08,80.27],['Delhi',28.61,77.21],['Guwahati',26.14,91.74],['Hyderabad',17.38,78.49],['Jaipur',26.91,75.79],['Kochi',9.93,76.27],['Kolkata',22.57,88.36],['Lucknow',26.85,80.95],['Mumbai',19.08,72.88],['Patna',25.59,85.14],['Srinagar',34.08,74.8],['Dhaka',23.81,90.41,'Asia/Dhaka'],['Dubai',25.2,55.27,'Asia/Dubai'],['Karachi',24.86,67,'Asia/Karachi'],['Kathmandu',27.72,85.32,'Asia/Kathmandu'],['London',51.51,-.13,'Europe/London'],['New York',40.71,-74.01,'America/New_York'],['San Francisco',37.77,-122.42,'America/Los_Angeles'],['Singapore',1.35,103.82,'Asia/Singapore'],['Sydney',-33.87,151.21,'Australia/Sydney'],['Toronto',43.65,-79.38,'America/Toronto']];
const SIDE=['north','north-east','east','south-east','south','south-west','west','north-west'],side=a=>SIDE[Math.round(a/45)%8];
let armAt=60,armRun=0,aiming=null;
function man(al,az){const a=al*D,x=220,y=122,L=62,q=[x+Math.cos(a)*L,y-Math.sin(a)*L],far=[x+Math.cos(a)*230,y-Math.sin(a)*230];
 $('man').innerHTML=`<defs><linearGradient id="sk" x2="0" y2="1"><stop stop-color="#0a0c16"/><stop offset="1" stop-color="#1c2136"/></linearGradient></defs><rect width="440" height="210" fill="url(#sk)"/>${DOTS}<rect y="176" width="440" height="34" fill="#2b2a2c"/><line x1="${q[0]}" y1="${q[1]}" x2="${far[0]}" y2="${far[1]}" stroke="#ffb454" stroke-width="2" stroke-dasharray="3 6"/><g stroke="#f3efe6" stroke-width="9" stroke-linecap="round" fill="none"><path d="M220 118V148M220 148L210 174M220 148L231 174M220 122L206 146"/><path d="M${x} ${y}L${q[0]} ${q[1]}"/></g><circle cx="220" cy="99" r="12" fill="#f3efe6"/><text x="428" y="199" text-anchor="end" fill="#f3efe6" font-size="16" font-family="inherit">${side(az)}</text>`}
const DOTS=Array.from({length:46},(_,i)=>{const r=n=>{const x=Math.sin(i*n+n)*1e4;return x-Math.floor(x)};return`<circle cx="${(r(12.99)*440).toFixed()}" cy="${(r(78.23)*165).toFixed()}" r="${(.5+r(3.7)*.9).toFixed(1)}" fill="#dfe6ff" opacity="${(.3+r(5.1)*.6).toFixed(2)}"/>`}).join('');
function point(){const c=CITY[$('city').value],tz=c[3]||'Asia/Kolkata',t=Date.now(),v=spot(birth.t,t),[al,az]=altaz(v,c[1],c[2],t);
 const f=Math.round(Math.abs(al)/10),fs=f<1?'right at':f===1?'one fist above':['two','three','four','five','six','seven','eight','nine'][f-2]+' fists above';
 $('where').textContent=al>75?'Right now, point almost straight up.':al>=-3?`Right now, face ${side(az)} and point ${fs} the horizon.`:`Right now it’s under your feet. Face ${side(az)} and point ${al<-75?'straight down':al<-40?'steeply down':'down'}, through the Earth.`;
 let b=null;for(let u=t;u<t+864e5;u+=3e5){if(altaz(sun(u),c[1],c[2],u)[0]>-9)continue;const p=altaz(v,c[1],c[2],u);if(p[0]>25){b=[u,p];break}}
 const hm=u=>new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:tz}).format(u);
 $('when').textContent=(f&&al>=-3&&al<=75?'A fist held out at arm’s length is one step. ':'')+(b?b[0]-t<4e5?'It’s dark now, so you can find it under the stars called the Square of Pegasus.':`Next dark sky with it high up: ${hm(b[0])}, ${b[1][0]>75?'almost overhead':'in the '+side(b[1][1])}. Look near the Square of Pegasus.`:'At this time of year it’s only up in daylight, but you can still point to it.');
 const from=armAt,id=++armRun;if(!aiming)run(1100,k=>{if(id!==armRun||aiming)return;armAt=from+(al-from)*ease(k);man(armAt,az);if(k===1)buzz(12)})}
/* the phone as an arm: its top edge is the hand */
const LEFT={'New York':-12.5,'San Francisco':12.9,Toronto:-10,Sydney:12.8};   // how far a compass is off true north there
function unaim(){if(!aiming)return;removeEventListener('deviceorientationabsolute',aiming.on);removeEventListener('deviceorientation',aiming.on);clearInterval(aiming.id);aiming=null;$('aim').textContent='Find it with your phone';try{navigator.vibrate?.(0)}catch{}}
async function aim(){if(aiming){unaim();return point()}
 const O=window.DeviceOrientationEvent;let ok=!!O;try{if(O?.requestPermission)ok=await O.requestPermission()==='granted'}catch{ok=false}
 if(!ok||!$('d').open){$('where').textContent='This browser isn’t sharing the phone’s compass with this page.';return}
 const st=aiming={v:null,lock:false,next:0,t0:performance.now(),seen:false};armRun++;$('aim').textContent='Stop';$('where').textContent='Hold the phone flat, then point its top edge like your arm.';$('when').textContent='Turn slowly. Steel and phone cases can pull the compass off by a lot.';
 st.on=e=>{if(e.beta==null)return;const abs=e.type==='deviceorientationabsolute'||e.absolute,hd=e.webkitCompassHeading??(abs&&e.alpha!=null?360-e.alpha:null);if(hd==null)return;const b=e.beta*D,h=(hd+(LEFT[CITY[$('city').value][0]]||0))*D,n=[Math.cos(b)*Math.sin(h),Math.cos(b)*Math.cos(h),Math.sin(b)];st.v=norm(st.v?st.v.map((x,i)=>x*.8+n[i]*.2):n);st.seen=true};
 addEventListener('deviceorientationabsolute',st.on);addEventListener('deviceorientation',st.on);
 st.id=setInterval(()=>{const now=performance.now();if(!st.seen){if(now-st.t0>2500){unaim();$('where').textContent='This browser isn’t sharing the phone’s compass with this page.'}return}
  const c=CITY[$('city').value],[al,az]=altaz(spot(birth.t,Date.now()),c[1],c[2],Date.now()),A=al*D,Z=az*D,want=[Math.cos(A)*Math.sin(Z),Math.cos(A)*Math.cos(Z),Math.sin(A)],off=Math.acos(Math.max(-1,Math.min(1,dot(want,st.v))))/D;
  const hz=Math.atan2(st.v[0],st.v[1])/D,ha=Math.asin(Math.max(-1,Math.min(1,st.v[2])))/D,dz=((az-hz+540)%360-180)*Math.cos(A),da=al-ha;
  const was=st.lock;st.lock=off<(was?13:8);if(st.lock&&!was)buzz([15,90,32]);
  if(!st.lock&&now>st.next){st.next=now+Math.max(140,Math.min(900,off*10));buzz(9)}
  const px=220-Math.max(-190,Math.min(190,dz*3)),py=105+Math.max(-88,Math.min(88,da*3));
  $('man').innerHTML=`<rect width="440" height="210" fill="#0a0c16"/>${DOTS}<circle cx="220" cy="105" r="26" fill="${st.lock?'#ffb45433':'none'}" stroke="#ffb454" stroke-width="${st.lock?4:2}"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${st.lock?11:8}" fill="${st.lock?'#ffb454':'#fff'}"/>`;
  const w=st.lock?'That’s it. You were born that way.':Math.abs(dz)>Math.abs(da)?(dz>0?'Turn right':'Turn left')+(Math.abs(dz)<20?' a little':''):(da>0?'Higher':'Lower')+(Math.abs(da)<20?', just a little':'');if($('where').textContent!==w)$('where').textContent=w},60)}
/* page */
const SQ={Alpheratz:[.87327,.03197,.48619],Algenib:[.96348,.05571,.26191],Scheat:[.85585,-.21428,.47075],Markab:[.9371,-.23034,.26228]};
function size(){dpr=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;for(const c of[$('gl'),ov]){c.width=W*dpr;c.height=H*dpr}dirty=true}
CITY.forEach((c,i)=>$('city').add(new Option(c[0],i,c[0]==='Delhi',c[0]==='Delhi')));
$('go').onclick=go;$('home').onclick=home;$('turn').onclick=async()=>{if(busy)return;lock(true);await face(Math.abs(cam.yaw)>1?0:Math.PI);lock(false)};$('pt').onclick=()=>{buzz(8);armAt=60;$('d').showModal();point()};$('x').onclick=()=>$('d').close();$('d').onclose=unaim;$('city').onchange=()=>point();$('aim').onclick=aim;$('aim').hidden=!matchMedia('(pointer:coarse)').matches;
$('b').onchange=()=>{if(read()){buzz(8);intro();$('pt').hidden=false}};
{const b=$('hold'),off=()=>{if(holding)holding.up=true};b.onpointerdown=e=>{if(e.button)return;e.preventDefault();letGo()};for(const n of['pointerup','pointercancel','blur'])addEventListener(n,off);b.onkeydown=e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();letGo()}};addEventListener('keyup',off);b.oncontextmenu=e=>e.preventDefault();b.onpointerenter=loadEarth}
let drag=null;ov.onpointerdown=e=>{drag=[e.clientX,e.clientY];ov.setPointerCapture(e.pointerId)};ov.onpointermove=e=>{if(!drag||busy)return;const k=FOV()/H;cam.dy-=(e.clientX-drag[0])*k;cam.dp=Math.max(-1.4,Math.min(1.4,cam.dp+(e.clientY-drag[1])*k));drag=[e.clientX,e.clientY];dirty=true};ov.onpointerup=ov.onpointercancel=()=>drag=null;
addEventListener('resize',size);
const born=Date.now();setInterval(()=>{const o=at<0&&!busy;if($('mv').hidden===o){$('mv').hidden=!o;dirty=true}if(o)$('mv').textContent=`You’ve moved ${Math.round((Date.now()-born)/1e3*V).toLocaleString('en-IN')} km since you opened this page.`},still?1000:100);
if(!gl)say('Where in space were you born?','Far behind us. The Sun moves at 370 km a second and takes the Earth with it, about 292 billion km in 25 years. The flight there needs 3D graphics, which this browser has turned off.');
else{setup();read();size();cam.dp=tilt();cam.glow=0;fetch('stars.json').then(r=>r.json()).then(a=>{stars=new Float32Array([0,0,0,4.83,.65,...[]].concat(a));nst=stars.length/5;gl.bindBuffer(gl.ARRAY_BUFFER,sb);gl.bufferData(gl.ARRAY_BUFFER,stars,gl.STATIC_DRAW);{const l=new Float32Array(nst*12);for(let i=0;i<nst;i++)for(let e=0;e<2;e++){l.set(stars.subarray(i*5,i*5+5),i*12+e*6);l[i*12+e*6+5]=e}gl.bindBuffer(gl.ARRAY_BUFFER,lb);gl.bufferData(gl.ARRAY_BUFFER,l,gl.STATIC_DRAW)}run(2400,x=>{const e=1-(1-x)**3;cam.glow=e;if(at<0&&!cam.fly)cam.wide=(1-e)*16*D})}).catch(()=>{$('err').textContent='The stars didn’t load. Please reload the page.';$('err').hidden=false});
 document.fonts?.ready.then(()=>dirty=true);(function loop(){if(dirty){dirty=false;draw()}requestAnimationFrame(loop)})()}
