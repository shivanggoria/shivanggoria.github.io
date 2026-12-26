const $=i=>document.getElementById(i),cl=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,cv=$('cv'),gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'low-power'});
const HD='#version 300 es\nprecision highp float;precision highp int;\n';
const FS=`uniform vec2 S;uniform float t,h,gh,ghA,env,lit,wag,open,fy;out vec4 o;
float h1(vec2 p){uvec2 q=floatBitsToUint(p+.5);uint n=q.x*1597334677u^q.y*3812015801u;n=(n^(n>>15))*2246822519u;n=(n^(n>>13))*3266489917u;n^=n>>16;return float(n>>8)/16777216.;}
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=0.,w=.5;for(int i=0;i<4;i++){a+=w*vn(p);p=p*2.03+7.;w*=.5;}return a;}
float sn(float a,float b,float k){float d=max(k-abs(a-b),0.)/k;return min(a,b)-d*d*k*.25;}
float cap(vec2 p,vec2 a,vec2 b,float r,float R){vec2 d=b-a;float u=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*u)-mix(r,R,u);}
float ell(vec2 p,vec2 c,vec2 r){p-=c;float k=length(p/r);return (k-1.)*min(r.x,r.y)*(k>1.?1.:.9);}
// a dog facing you; shoulder height is 1
float hind(vec2 p){vec2 q=vec2(abs(p.x),p.y);float d=cap(q,vec2(.235,.07),vec2(.215,.50),.040,.085);d=sn(d,ell(q,vec2(.252,.075),vec2(.062,.036)),.03);d=min(d,ell(p,vec2(0.,.70),vec2(.29,.28)));
 float a=wag;vec2 b=vec2(.05,.93),m=b+vec2(sin(a)*.10,.16),e=m+vec2(sin(a)*.22,.13);d=sn(d,cap(p,b,m,.038,.034),.05);return sn(d,cap(p,m,e,.034,.014),.03);}
float body(vec2 p){p.x+=sin(p.y*3.)*.004;vec2 q=vec2(abs(p.x),p.y);
 float d=cap(q,vec2(.150,.05),vec2(.150,.60),.046,.075);d=sn(d,ell(q,vec2(.155,.036),vec2(.068,.040)),.035);
 d=sn(d,ell(p,vec2(0.,.74),vec2(.225,.29)),.09);d=sn(d,cap(p,vec2(0.,.90),vec2(0.,1.10),.165,.125),.08);return d;}
float head(vec2 p){vec2 q=vec2(abs(p.x),p.y);float d=ell(p,vec2(0.,1.215),vec2(.158,.145));d=sn(d,ell(q,vec2(.075,1.145),vec2(.075,.085)),.05);d=sn(d,ell(p,vec2(0.,1.095),vec2(.086,.092)),.05);
 vec2 a=vec2(.105,1.315),b=vec2(.205,1.355),c=vec2(.232,1.215);d=sn(d,min(cap(q,a,b,.040,.030),cap(q,b,c,.034,.016)),.045);return d;}
float dog(vec2 p){return min(min(hind(p),body(p)),head(p));}
void main(){
 float M=.345;vec2 p=vec2((gl_FragCoord.x-S.x*.5)/S.y,gl_FragCoord.y/S.y)/M;p.y-=fy/M;// metres, floor at 0
 vec3 cold=vec3(.50,.68,.92),warm=vec3(1.,.80,.50),L=mix(cold,warm,lit);float br=mix(.62,1.25,lit);
 // wall, door and what is behind it
 float back=.62;vec2 w=vec2(p.x,p.y-.16);// the threshold sits a little behind the dog
 float dx=abs(w.x)-.46,dy=w.y-2.02,door=max(max(dx,dy),-w.y);
 float grain=fbm(vec2(p.x*9.,p.y*2.))*.5+vn(p*90.)*.06;
 vec3 wall=mix(vec3(.012,.016,.028),vec3(.20,.13,.085),lit)*(.75+grain*.6);wall+=L*br*.10*exp(-max(door,0.)*3.2)*(.8+.2*grain);
 float fog=fbm(vec2(p.x*1.6+t*.05,p.y*1.3-t*.04))*.6+fbm(vec2(p.x*3.4-t*.07,p.y*2.7))*.4;
 vec3 sky=L*br*(.20+.62*exp(-dot(w-vec2(0.,.85),w-vec2(0.,.85))*.9)*(.55+.75*fog));
 vec3 c=mix(wall,sky,smoothstep(.004,-.004,door));
 float fr=abs(door)-.035;if(w.y>-.02&&fr<0.&&door>0.)c=mix(vec3(.02,.025,.04),vec3(.30,.19,.12),lit)*(1.+.8*L*smoothstep(.035,0.,door));
 // floor with the light falling through the door, and the dog's shadow in it
 if(p.y<.16){float z=(.16-p.y),k=1.+z*1.5;float pool=smoothstep(.05,-.10,abs(p.x)/k-.46)*exp(-z*1.25);float bo=smoothstep(.0,.012,abs(fract(p.x/k*3.6)-.5)*.27*k);
  c=mix(vec3(.010,.013,.022),vec3(.17,.105,.065),lit)*(.7+.5*fbm(vec2(p.x/k*22.,z*3.)))*mix(.55,1.,bo);c+=L*br*pool*(.24+.18*fbm(vec2(p.x/k*30.,z*5.)))*mix(.6,1.,bo);
  if(p.y<.03){float zz=.03-p.y;vec2 q=vec2(p.x/(1.+zz*1.4),zz*1.55)/h;float sh=dog(q);c*=mix(1.,.16,smoothstep(.05+zz*.10,-.05,sh)*(1.-.45*lit));}}
 // the size you guessed stays as an outline
 if(ghA>.01){float g=dog(p/gh)*gh;float a=smoothstep(.010,.004,abs(g))*step(.5,fract((p.x+p.y)*9.));c=mix(c,vec3(1.,.86,.5),a*ghA*.85);}
 // the dog
 vec2 q=p/h;float shv=env*.006;q.x+=sin(t*190.)*shv*smoothstep(.4,1.1,q.y);q.y-=.004*sin(t*2.2)*smoothstep(.3,.9,q.y);
 float fur=(vn(q*vec2(70.,34.))-.5)*.020+(vn(q*vec2(150.,60.))-.5)*.010;
 float H=hind(q)+fur,B=body(q)+fur,D=head(q)+fur*.8,px=1.2/(S.y*M*h);
 vec3 co=mix(vec3(.006,.008,.013),vec3(.055,.036,.026),lit);
 float up=.35+.65*smoothstep(.0,1.2,q.y);
 vec3 rim=L*br*up;
 if(H<px){vec3 k=co+rim*.55*exp(H*34.)*step(H,0.);c=mix(c,k,smoothstep(px,-px,H));}
 if(B<px){vec3 k=co*1.25+rim*.42*exp(B*30.);c=mix(c,k,smoothstep(px,-px,B));}
 if(D<px){float e=ell(vec2(abs(q.x),q.y),vec2(.03,1.165),vec2(.075,.10));vec3 k=co*1.6+rim*.50*exp(D*36.);k+=L*.018*br*smoothstep(.05,-.05,e);
  k=mix(k,vec3(.0,.0,.002),smoothstep(.006,-.004,ell(q,vec2(0.,1.108),vec2(.036,.025)))*.9);k+=L*.14*smoothstep(.012,.0,length(q-vec2(-.012,1.118)));c=mix(c,k,smoothstep(px,-px,D));}
 // eyes throw the light back
 vec2 E=vec2(abs(q.x)-.066,q.y-1.205);float ey=length(E*vec2(1.,1./max(.06,open)));vec3 eg=mix(vec3(.62,1.,.55),vec3(1.,.80,.45),lit);
 c+=eg*(smoothstep(.0205,.0150,ey)*1.05+.16*exp(-length(E)*26.)*open)*(1.-.75*lit)*(1.+env*.35);c=mix(c,vec3(.01),smoothstep(.009,.006,ey)*.8);
 // breath in cold air
 float bz=length((q-vec2(.02*sin(t),1.0))*vec2(1.,1.5));float puff=smoothstep(.52,.05,bz)*fbm(q*5.+vec2(t*.3,-t*.9))*env*(1.-lit);c+=cold*puff*.30;
 float dust=0.;for(int i=0;i<10;i++){float f=float(i);vec2 a=vec2(fract(h1(vec2(f,1.))+t*.008*(1.+h1(vec2(f,4.))))*1.1-.55,.2+1.7*fract(h1(vec2(f,2.))+t*.013));dust+=smoothstep(.008,.002,length(p-a));}c+=L*dust*.35;
 vec2 v=gl_FragCoord.xy/S-.5;c*=1.-dot(v,v)*.55;c=c/(1.+max(vec3(0.),c-.7)*.6);o=vec4(pow(max(c,0.),vec3(.80))+(h1(gl_FragCoord.xy+fract(t)*64.)-.5)/110.,1);}`;
let W=2,H=2,P,U={},D,ok=false,ac,buf={},src=null,gain,run='',t0=0,rate=1,off=0;
let step=0,mass=22,show=22,guess=0,ghA=0,lit=0,LIT=0,env=0,wag=0,open=1,blink=3,clock=0,last=0,heard=false,vis=true,drag=null,E=null;
const TOFU=9,SIMON=40,sh=m=>.183*Math.cbrt(m);// shoulder height in metres: 38 cm at 9 kg, 63 cm at 40 kg
const m2s=m=>Math.log(m/4)/Math.log(70/4)*1000,s2m=s=>4*Math.pow(70/4,s/1000);
function init(){const p=gl.createProgram();for(const[t,s]of[[35633,'in vec2 a;void main(){gl_Position=vec4(a,0,1);}'],[35632,FS]]){const o=gl.createShader(t);gl.shaderSource(o,HD+s);gl.compileShader(o);if(!gl.getShaderParameter(o,35713))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
 gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);P=p;for(let i=0;i<gl.getProgramParameter(p,35718);i++){const n=gl.getActiveUniform(p,i).name;U[n]=gl.getUniformLocation(p,n)}gl.useProgram(p);gl.bindBuffer(34962,gl.createBuffer());gl.bufferData(34962,new Float32Array([-1,-1,3,-1,-1,3]),35044);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,5126,false,0,0);size()}
function size(){const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,r.width>900?1.25:1.75);W=cv.width=Math.max(2,r.width*d|0);H=cv.height=Math.max(2,r.height*d|0);place()}
let fy=.25;
function place(){const s=$('st').getBoundingClientRect(),b=$('bar').getBoundingClientRect();fy=cl((s.bottom-b.top)/s.height+.015,.12,.45);const u=.345*s.height,h=sh(show);$('kg').style.transform=`translate(-50%,0) translateY(${-(fy*s.height+h*1.44*u+10)}px)`}
function audio(){ac=ac||new(window.AudioContext||webkitAudioContext)();ac.resume();for(const k of['tofu','simon'])if(!buf[k]){const b=atob(D[k].S),n=b.length/2,u=ac.createBuffer(1,n,D.sr),c=u.getChannelData(0);for(let i=0;i<n;i++){const v=b.charCodeAt(2*i)|b.charCodeAt(2*i+1)<<8;c[i]=(v>32767?v-65536:v)/32768}buf[k]=u}}
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
function growl(k,r=1,loop=false){hush();try{audio();src=ac.createBufferSource();src.buffer=buf[k];src.loop=loop;src.playbackRate.value=r;src.connect(ac.destination);src.start()}catch(e){}
 run=k;rate=r;E=D[k].E;off=0;t0=performance.now()/1000;const p=[],n=Math.min(48,Math.floor(E.length/7));for(let i=0;i<n;i++){let m=0;for(let j=0;j<7;j++)m=Math.max(m,E[i*7+j]);const on=m<16?1:Math.round((18+92*m/99)/r);p.push(on,Math.max(1,Math.round(140/r)-on))}if(!loop)buzz(p)}
function hush(){run='';buzz(0);if(src){try{src.stop()}catch(e){}src=null}}
function pos(){const n=performance.now()/1000;off+=(n-t0)*rate;t0=n;return off}
const say=s=>{const p=$('p');if(p.dataset.t===s)return;p.dataset.t=s;if(!p.textContent){p.textContent=s;return}p.classList.add('off');setTimeout(()=>{p.textContent=p.dataset.t;p.classList.remove('off')},190)};
function verdict(){const r=guess/TOFU;return r>1.45?`You pictured a dog ${r<1.8?'half as heavy again':r<2.6?'about twice as heavy':'about '+['','','','three','four','five','six','seven','eight'][Math.min(8,Math.round(r))]+' times as heavy'}.`:r<.7?'You pictured an even smaller dog.':'You heard her size almost exactly.'}
function ui(){const a=$('go'),b=$('ag');b.hidden=false;$('sl').hidden=step===2||step===4;$('kg').hidden=step===0||step===2||step===4;
 $('ph').className=step===2?'on tofu':step===4?'on simon':'';$('ph').setAttribute('aria-hidden',step!==2&&step!==4);
 if(step===0){say('Something is growling in the doorway. It’s a real recording. Turn your sound up.');a.textContent='Listen';b.hidden=true;$('sl').hidden=true}
 if(step===1){say('How big is it? Drag until the dog fits the sound.');a.textContent='Turn on the light';b.textContent='Listen again'}
 if(step===2){say(`This is Tofu, a 9 kg fox terrier. She’s playing. ${verdict()}`);a.textContent='Make her bigger';b.textContent='Listen again'}
 if(step===3){say('Drag her bigger. The growl gets deeper, as it would from a longer throat. That’s the clue your ear uses.');a.textContent='Hear a real 40 kg dog';b.textContent=run?'Quiet':'Sound on'}
 if(step===4){say('This is Simon, 40 kg. He’s playing too.');a.textContent='Start again';b.textContent='Listen again'}
 $('s').value=m2s(mass);lab();requestAnimationFrame(place)}
function lab(){const k=mass<10?mass.toFixed(0):Math.round(mass);$('kg').textContent=(step===2||step===4?'':'about ')+k+' kg';$('s').setAttribute('aria-valuetext',k+' kilograms')}
function setM(m){mass=cl(m,4,70);if(step===3){const r=Math.cbrt(TOFU/mass);if(run){pos();rate=r;if(src)src.playbackRate.setTargetAtTime(r,ac.currentTime,.05)}else growl('tofu',r,true)}lab();$('s').value=m2s(mass)}
$('go').onclick=()=>{if(!ok)return;if(step===0){step=1;heard=true;growl('tofu');ui()}else if(step===1){guess=mass;step=2;mass=TOFU;LIT=1;hush();buzz(30);growl('tofu');ui()}else if(step===2){step=3;growl('tofu',1,true);ui()}else if(step===3){step=4;mass=SIMON;growl('simon');ui()}else{hush();step=0;heard=false;mass=22;LIT=0;guess=0;ui()}};
$('ag').onclick=()=>{if(step===3){if(run)hush();else growl('tofu',Math.cbrt(TOFU/mass),true);ui()}else growl(step===4?'simon':'tofu')};
$('s').oninput=e=>setM(s2m(+e.target.value));
cv.addEventListener('pointerdown',e=>{if(step!==1&&step!==3)return;drag={x:e.clientX,s:m2s(mass)};try{cv.setPointerCapture(e.pointerId)}catch(x){}});
cv.addEventListener('pointermove',e=>{if(drag)setM(s2m(cl(drag.s+(e.clientX-drag.x)/Math.min(520,cv.clientWidth)*1150,0,1000)))});for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>{drag=null});
function draw(){gl.viewport(0,0,W,H);gl.useProgram(P);gl.uniform2f(U.S,W,H);const u=(k,v)=>gl.uniform1f(U[k],v);u('t',clock);u('h',sh(show));u('gh',sh(guess||9));u('ghA',ghA);u('env',calm?env*.2:env);u('lit',lit);u('wag',wag);u('open',open);u('fy',fy);gl.drawArrays(4,0,3)}
function tick(){requestAnimationFrame(tick);const now=performance.now()/1000,dt=Math.min(.1,Math.max(0,now-last));last=now;if(!ok)return;clock+=dt;const e=k=>1-Math.exp(-dt*k);
 let x=0;if(run){const i=pos()*50;if(i>=E.length){if(src&&src.loop)x=E[Math.floor(i)%E.length]/99;else{run='';src=null}}else x=E[Math.max(0,Math.floor(i))]/99}
 env+=(x-env)*e(x>env?30:9);const s0=show;show*=Math.exp(Math.log(mass/show)*e(drag?22:7));lit+=(LIT-lit)*e(2.6);ghA+=((step===2?1:0)-ghA)*e(3);
 blink-=dt;if(blink<0)blink=2.4+Math.random()*3.5;open=calm?1:blink<.16?Math.abs(blink-.08)/.08:1;wag=(calm?0:Math.sin(clock*(lit>.3?13:3))*(.25+.75*lit));
 if(Math.abs(s0-show)>.002)place();if(vis&&!document.hidden)draw()}
new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(!vis&&run){hush();if(step===3)ui()}}).observe(cv);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&run){hush();if(step===3)ui()}});
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>ok&&size(),120)});
fetch('data.json').then(r=>r.json()).then(d=>{D=d;init();last=performance.now()/1000;ok=true;ui();requestAnimationFrame(tick)}).catch(e=>{$('p').textContent='This page needs WebGL to draw the dog. The answer is written below.';console.error(e)});
