// Jalrekha: type a word, real rivers write it.
const $=s=>document.querySelector(s),D=await(await fetch('r.json?v=3')).json(),{m:M,g:G,lake:LAKES,parts:PT}=D,HEAD=M.head,HF=1.5,HW=14;
/* ---------- writing: which river goes where ---------- */
const FUSED=['क्ष','त्र','ज्ञ','श्र'],VOW={'आ':['अ','ा'],'ई':['इ','^'],'ओ':['अ','ा','े'],'औ':['अ','ा','ै'],'ऑ':['अ','ा','ॅ'],'ऐ':['ए','े']},SIGN={'ो':['ा','े'],'ौ':['ा','ै'],'ॉ':['ा','ॅ']};
const has=k=>!!(G[k]?.length||PT[k]);let used={},turn=0;
const seen=new Map,pick=k=>{const L=G[k];if(!L?.length)return null;let b=null,bs=1e9;L.forEach((g,i)=>{const o=((i-turn)%L.length+L.length)%L.length,v=o+(seen.get(g.f)||0)*50+(g.n?(seen.get(g.n)||0)*8:0);if(v<bs){bs=v;b=g}});seen.set(b.f,(seen.get(b.f)||0)+1);if(b.n)seen.set(b.n,(seen.get(b.n)||0)+1);return b};
function set(text){ // one line of text -> pieces, in units of the letter size
 const P=[],hd=[];let x=0;used={};
 const put=(k,at=x,own=k,of=1)=>{const m=M[k];if(!m)return 0;if(!G[k]?.length&&PT[k]){for(const q of PT[k])put(q,at,k,PT[k].length);for(const[a,c]of m.h||[])hd.push([at+a,at+c]);return m.a}const b=m.b,g=pick(k);if(g)P.push({k,own,of,g,x:at+(b[0]+b[2])/2,y:(b[1]+b[3])/2,s:Math.max(b[2]-b[0],b[3]-b[1])});for(const[a,c]of m.h||[])hd.push([at+a,at+c]);return m.a};
 const dots=(k,at)=>{for(const[a,b,s]of M[k].dots){const l=LAKES[(used.lake=(used.lake??-1)+1)%LAKES.length];P.push({k,g:l,x:at+a,y:b,s:s*1.25,lake:1})}};
 const A=[...text.normalize('NFC').replace(/[\u0958-\u095f]/g,c=>c.normalize('NFD'))];let i=0;const base=c=>c&&c>='क'&&c<='ह';
 while(i<A.length){let c=A[i];
  if(c===' '){x+=.32;i++;continue}
  if(base(c)){ // a whole syllable at once
   let S=[],reph=false,nuk=[];
   if(c==='र'&&A[i+1]==='्'&&base(A[i+2])){reph=true;i+=2}
   for(;;){S.push(A[i++]);if(A[i]==='़'){nuk[S.length-1]=1;i++}if(A[i]==='्'&&base(A[i+1])){i++;continue}break}
   let dead=false;if(A[i]==='्'){dead=true;i++}
   let v='';if(M[A[i]]&&'ािीेैुूृॅ'.includes(A[i])||SIGN[A[i]])v=A[i++];
   let end=[];while(A[i]&&'ंँः'.includes(A[i]))end.push(A[i++]);
   if(v==='ि')x+=put('ि');
   for(let j=0;j<S.length;j++){let k=S[j],n=S[j+1],last=j===S.length-1;
    if(n&&FUSED.includes(k+'्'+n)&&has(k+'्'+n)){k=k+'्'+n;j++;last=j===S.length-1}
    if(last&&k==='र'&&(v==='ु'||v==='ू')&&has('र'+v)&&S.length===1){x+=put('र'+v);v='';break}
    if(!last&&S[j+1]!=='र'&&has(k+'्')){x+=put(k+'्');continue}
    x+=put(k);if(nuk[j])dots('़',x);
    if(!last&&S[j+1]==='र'&&!'टठडढछद'.includes(k)&&has('्र')){put('्र');j++;continue}
    if(!last)put('्')}
   if(dead)put('्');
   for(const q of v==='ि'?[]:SIGN[v]||(v?[v]:[]))x+=put(q);
   if(reph)put('र्');for(const e of end)dots(e,x);continue}
  i++;
  if(VOW[c]){for(const q of VOW[c])q==='^'?put('र्'):x+=put(q)}
  else if(M[c]?.dots)dots(c,x);
  else if(c==='।')x+=put('I');
  else if(c==='.'||c==='·'){const l=LAKES[0];P.push({k:c,g:l,x:x+.1,y:-.07,s:.13,lake:1});x+=.24}
  else{const u=M[c]?c:c.toUpperCase();if(M[u])x+=put(u)+(u<'ऀ'?.05:0)}
  while(A[i]&&'ंँः'.includes(A[i]))dots(A[i++],x)}
 hd.sort((a,b)=>a[0]-b[0]);const H=[];for(const h of hd){const l=H.at(-1);if(l&&h[0]-l[1]<.07)l[1]=Math.max(l[1],h[1]);else H.push([...h])}
 return{P,H,w:x}}
function lay(text,W,Hh,box){ // break into lines so the letters come out as big as they can
 const w=text.trim().split(/\s+/).filter(Boolean);let best=null;const n=w.length;
 for(let mask=0;mask<1<<Math.max(0,n-1);mask++){const L=[[w[0]||'']];for(let i=1;i<n;i++)mask>>(i-1)&1?L.push([w[i]]):L.at(-1).push(w[i]);const R=L.map(l=>set(l.join(' '))),mw=Math.max(...R.map(r=>r.w),.4),em=Math.min(box.w/mw,box.h/(R.length*1.42),box.h*.62);if(!best||em>best.em*1.04)best={L,em}}
 used={};seen.clear();const P=[],H=[];const N=best.L.length;
 best.L.forEach((l,j)=>{const r=set(l.join(' ')),dx=-r.w/2,dy=(j-(N-1)/2)*1.42+.36;for(const p of r.P)P.push({...p,x:p.x+dx,y:p.y+dy,ln:j,by:dy});for(const h of r.H)H.push([h[0]+dx,h[1]+dx,HEAD+.045+dy])});
 return{P,H,em:best.em,cx:box.x+box.w/2,cy:box.y+box.h/2}}
/* ---------- drawing ---------- */
const cv=$('#c'),gl=cv.getContext('webgl2',{antialias:false,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
if(!gl){$('#say').textContent='This browser cannot draw the rivers. Try Chrome.';throw 0}
let FL=gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float');
const VS=`#version 300 es
uniform vec4 I,C;uniform vec2 V,F;uniform float H;out vec2 p,q;const vec2 K[4]=vec2[4](vec2(-1,-1),vec2(1,-1),vec2(-1,1),vec2(1,1));
void main(){p=K[gl_VertexID]*H;q=I.xy+p*I.z;vec2 a=(q-C.xy)*C.z;a=vec2(a.x*F.x-a.y*F.y,a.x*F.y+a.y*F.x);gl_Position=vec4((a+vec2(C.w,0.))/V*2.,0,1);gl_Position.y*=-1.;}`,
NO=`float h2(vec2 a){a=fract(a*vec2(123.34,456.21));a+=dot(a,a+45.32);return fract(a.x*a.y);}float vn(vec2 a){vec2 i=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}float fb(vec2 a){return vn(a)*.5+vn(a*2.03+7.)*.27+vn(a*4.1+3.)*.15+vn(a*8.3)*.08;}`,
FL1=`#version 300 es
precision highp float;in vec2 p,q;uniform sampler2D T,S;uniform vec4 I;uniform float A,H,wide,lo;out vec4 o;${NO}
void main(){vec3 c=texture(T,p/(wide>.5?6.:H)*.5+.5).rgb;c*=c;float n=fb(q*3.1+I.w)-.5,w;
 if(wide>.5){float d=length(p)/6.;w=.0022*exp(-d*d*5.)*(1.+n*1.6)*(1.-smoothstep(.75,1.,max(abs(p.x),abs(p.y))/6.))+1.5e-6*exp(-d*1.2);}
 else{float d=length(p*vec2(1.,.92))+n*.75;w=(1.-smoothstep(.5,1.32,d))*(1.-smoothstep(1.3,1.5,max(abs(p.x),abs(p.y))));w*=w;vec2 u=p/1.5+.5;if(all(lessThan(abs(p),vec2(.75)))){float r=texture(S,u).r;w+=5.*w*exp(-r*r*7.);}}
 if(lo>.5){if(wide>.5)w+=2e-4*exp(-length(p)/6.);w=clamp(wide>.5?w*220.:w,0.,1.)*A;o=vec4(c*w,w);}else{w*=A*48.;o=vec4(c*w,w);}}`,
FC=`#version 300 es
precision highp float;uniform sampler2D T;uniform vec2 V;uniform float tm,ex,raw,al;uniform vec4 C;out vec4 o;${NO}
void main(){vec2 u=gl_FragCoord.xy/V;vec4 a=texture(T,u);vec3 c=sqrt(max(a.rgb/max(a.a,1e-9),0.));if(a.a<=0.)c=vec3(.03,.04,.04);float L=dot(c,vec3(.3,.59,.11));
 vec3 g=mix(vec3(L),c,mix(.92,1.15,raw));g=mix(g,g*vec3(.86,1.,1.05),.55*(1.-raw));
 g=pow(max(g,0.),vec3(mix(1.62,1.16,raw)))*mix(1.42,1.26,raw);
 vec2 w=(gl_FragCoord.xy-.5*V)/C.z;float k=fb(w*.55+vec2(tm*.018,tm*.007));g*=mix(1.-.34*smoothstep(.5,.72,k),1.,raw);
 vec2 e=(u-.5)*vec2(1.,1.06);g*=1.-mix(.78,.45,raw)*smoothstep(.12,.9,dot(e,e)*1.9);
 g*=ex;g+=(h2(gl_FragCoord.xy+fract(tm)*61.)-.5)*.018;o=vec4(g,1);}`,
FR=`#version 300 es
precision highp float;in vec2 p,q;uniform sampler2D S;uniform vec4 I,C;uniform float A,pr,tm,ln,lk,dp,lit;out vec4 o;${NO}
void main(){vec2 u=p/1.5+.5;vec4 s=texture(S,u);float d=s.r*s.r*.12*I.z*C.z,t=s.g,z=C.z;
 float r=clamp(z*.0115*(.72+.5*t),1.15*dp,(1.9+1.6*t)*dp);z=min(min(z,330.*dp),I.z*C.z*.8);r=min(r,I.z*C.z*.06);if(lk>.5){r=.75*dp;}
 float on=1.-smoothstep(pr-.015,pr+.004,t);float core=(1.-smoothstep(max(0.,r-.7*dp),r+min(.7*dp,I.z*C.z*.04),d))*on;
 float f=fract(t*ln*.55-tm*.11+I.w*.37),pu=exp(-pow((f-.5)*9.,2.));float hd=exp(-pow((t-pr)*26.,2.))*step(pr,1.02)*on;
 float g=exp(-d/(z*.012))*.22+exp(-d/(z*.05))*.075;g*=on*(1.+pu*1.1);
 float dk=(exp(-d/(z*.03))*.5+exp(-d/(z*.09))*.22)*on;vec3 w=mix(vec3(.90,.955,.965),vec3(1.,.985,.94),clamp(pu*.8+hd,0.,1.));
 if(lk>.5)core=max(core,(1.-smoothstep(0.,.02,s.r))*.92*on);
 core*=mix(1.,.9+.1*pu,lit);vec3 c=w*core*(.9+.25*pu+hd)+vec3(.55,.80,.90)*g*(1.+2.*hd)*(1.-smoothstep(.08,.12,d/(I.z*C.z)));dk*=(1.-smoothstep(.085,.12,d/(I.z*C.z)));float a=max(core,dk);float e=1.-smoothstep(.68,.75,max(abs(p.x),abs(p.y)));o=vec4(c,a)*A*e;}`,
FH=`#version 300 es
precision highp float;in vec2 p,q;uniform float A;out vec4 o;void main(){float a=A*(1.-smoothstep(.93,1.,abs(p.x)));o=vec4(vec3(.86,.93,.95)*a,a);}`,
VH=`#version 300 es
uniform vec4 R,C;uniform vec2 V,F;out vec2 p,q;const vec2 K[4]=vec2[4](vec2(-1,-1),vec2(1,-1),vec2(-1,1),vec2(1,1));void main(){p=K[gl_VertexID];q=R.xy+p*R.zw;vec2 a=(q-C.xy)*C.z;a=vec2(a.x*F.x-a.y*F.y,a.x*F.y+a.y*F.x);gl_Position=vec4(a/V*2.,0,1);gl_Position.y*=-1.;}`,
VF=`#version 300 es
void main(){vec2 a=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(a,0,1);}`;
const prog=(v,f)=>{const P=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(h));gl.attachShader(P,h)}gl.linkProgram(P);const U={};for(let i=0;i<gl.getProgramParameter(P,gl.ACTIVE_UNIFORMS);i++){const a=gl.getActiveUniform(P,i);U[a.name]=gl.getUniformLocation(P,a.name)}return{P,U}};
const FM=`#version 300 es
precision highp float;in vec2 p,q;uniform sampler2D T;uniform float A,tm;out vec4 o;${NO}
void main(){float v=texture(T,p*.5+.5).r;float w=.75+.5*vn(p*5.+vec2(tm*.25,-tm*.17));o=vec4(vec3(.52,.80,.86)*v*w*A,0.);}`;
const pL=prog(VS,FL1),pC=prog(VF,FC),pR=prog(VS,FR),pH=prog(VH,FH),pM=prog(VH,FM);gl.bindVertexArray(gl.createVertexArray());
let fb=gl.createFramebuffer(),ft=gl.createTexture(),fw=0,fh=0;
function target(w,h){if(w===fw&&h===fh)return;fw=w;fh=h;gl.bindTexture(gl.TEXTURE_2D,ft);gl.texImage2D(gl.TEXTURE_2D,0,FL?gl.RGBA16F:gl.RGBA8,w,h,0,gl.RGBA,FL?gl.HALF_FLOAT:gl.UNSIGNED_BYTE,null);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,ft,0);if(FL&&gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){FL=null;fw=0;target(w,h)}}
const TX=new Map;
/* one letter = two pictures: photos (each row: close, wide) and glow maps. Each is decoded once and cut up */
const PK=new Map,sheet=u=>{let p=PK.get(u);if(!p){p=fetch('g/'+u).then(r=>{if(!r.ok)throw r.status;return r.blob()}).then(b=>createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'}));PK.set(u,p);p.catch(()=>PK.delete(u));p.then(b=>setTimeout(()=>{PK.delete(u);b.close()},9e3))}return p};
const cut=async(f,n)=>{const[i,x,g,y=0]=D.pk[f],im=await sheet(n===2?i+'.png':f+'.webp');return n===2?createImageBitmap(im,x,y,g,g):n?createImageBitmap(im,1024,0,1000,1000):createImageBitmap(im,0,0,1024,1024)};
const tex=(f,n)=>{const mip=n<2,u=f+n;let t=TX.get(u);if(t){t.at=performance.now();return t.p}const e={at:performance.now()};e.p=(async()=>{const im=await cut(f,n),x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,mip?gl.RGB8:gl.RGBA8,mip?gl.RGB:gl.RGBA,gl.UNSIGNED_BYTE,im);if(mip)gl.generateMipmap(gl.TEXTURE_2D);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,n===1?gl.MIRRORED_REPEAT:gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,n===1?gl.MIRRORED_REPEAT:gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);im.close();e.x=x;return x})();e.p.catch(()=>TX.delete(u));TX.set(u,e);return e.p};
const tidy=()=>{if(TX.size<90)return;const live=new Set(items.flatMap(i=>[i.a,i.b,i.c]));for(const[u,e]of[...TX].sort((a,b)=>a[1].at-b[1].at)){if(TX.size<70)break;if(e.x&&!live.has(e.x)){gl.deleteTexture(e.x);TX.delete(u)}}};
/* ---------- the scene ---------- */
const ease=t=>t<=0?0:t>=1?1:1-Math.pow(1-t,4),io=t=>t<=0?0:t>=1?1:t<.5?8*t**4:1-8*(1-t)**4;let items=[],heads=[],word='',scene=null,spot=null,lineOn=1,lineTo=1,dpr=1;
const cam={x:0,y:0,z:200,r:0},from={...cam},to={...cam};let ct=0,cd=1,ce=ease,raw=0,rawTo=0,clock=0;
const fly=(o,ms,e=ease)=>{Object.assign(from,cam);Object.assign(to,cam,o);ct=clock;cd=ms/1000;ce=e};
const view=()=>({w:cv.clientWidth,h:cv.clientHeight}),boxOf=(w,h)=>{const m=w<700?.065:.1;return{x:w*m,y:h*.13,w:w*(1-2*m),h:h*(h<560?.55:.64)}};
const home=(w,h)=>{const s=scene;return{x:0,y:(h/2-s.cy)/s.em,z:s.em,r:0}};
let mapK=0,mapOn=0,mapT=null;const RAD=Math.PI/180,proj=(lo,la)=>{const a=22.5*RAD,f=la*RAD,l=(lo-82)*RAD,k=Math.sqrt(2/(1+Math.sin(a)*Math.sin(f)+Math.cos(a)*Math.cos(f)*Math.cos(l)))*6.371;return[k*Math.cos(f)*Math.sin(l),-k*(Math.cos(a)*Math.sin(f)-Math.sin(a)*Math.cos(f)*Math.cos(l))]};
const mapBox=(W,H)=>{const S=Math.min(W*1.12,H*(H>W?.74:.86))/scene.em,c=home(W,H);return{S,x:c.x+(H>W?.0:0),y:c.y-(H*.035)/scene.em}};
function places(W,H){const b=mapBox(W,H),L=items.filter(i=>!i.out),z=Math.max(.055*b.S,34/scene.em);for(const i of L){const[x,y]=proj(i.g.lo,i.g.la);i.hx=b.x+((x+1.69)/3.5-.5)*b.S;i.hy=b.y+((y+1.70)/3.5-.5)*b.S;i.mx=i.hx;i.my=i.hy;i.ms=i.lake?z*.3:Math.min(z,Math.max(i.s*.5,z*.62))}
 for(let n=0;n<60;n++)for(const a of L)for(const c of L)if(a!==c){const dx=a.mx-c.mx||1e-4,dy=a.my-c.my||1e-4,d=Math.hypot(dx,dy),m=(a.ms+c.ms)*.56;if(d<m){const f=(m-d)/d*.25;a.mx+=dx*f;a.my+=dy*f}}return b}
let job=0;
async function write(text,o={}){const my=++job;word=text;const{w,h}=view(),L=lay(text,w,h,boxOf(w,h));if(!L.P.length)return false;
 const T=await Promise.all(L.P.map(p=>Promise.all([tex(p.g.f,0),tex(p.g.f,1),tex(p.g.f,2)])));if(my!==job)return false;
 if(mapOn){mapOn=0;$('#map').textContent='Where are they?'}for(const i of items)if(!i.out)i.out=clock;for(const i of heads)if(!i.out)i.out=clock;const first=!items.length;scene=L;let d=first?2.5:1.05;const step=Math.min(.42,2.6/L.P.length);
 L.P.forEach((p,i)=>items.push({...p,a:T[i][0],b:T[i][1],c:T[i][2],sd:i*3.7+Math.random()*20,t0:clock+(first?i*.05:0),td:clock+d+i*step,dur:p.lake?.7:1.5}));const end=clock+d+L.P.length*step+.6;for(const q of L.H)heads.push({q,t0:end});scene.end=end+1;lab=scene.end-.6;$('#names').className='';
 if(first){Object.assign(cam,home(w,h));cam.z*=1.3;fly(home(w,h),5200,io)}else fly(home(w,h),1100);tidy();return true}
const tags=()=>{const c={},O=[];for(const i of items){if(i.out||i.lake||!i.g.n||i.s<.3)continue;O.push(i)}O.sort((a,b)=>b.s-a.s);const g=mt.getContext('2d');g.font='500 13px Anek';const B=[];for(const i of O){const t=i.g.n.split(' and ')[0].split(',')[0],w=g.measureText(t).width/scene.em+.07,x=i.x,y=i.by+.13;if(t.length>18||B.some(b=>b.y===y&&Math.abs(b.x-x)<(b.w+w)/2)||Math.abs(x)+w/2>cv.clientWidth/2/scene.em||B.some(b=>b.t===t))continue;B.push({t,x,y,w,i})}return B},mt=document.createElement('canvas');
const mtags=()=>{const B=[],g=mt.getContext('2d');g.font='500 13px Anek';for(const i of items.filter(i=>!i.out).sort((a,b)=>b.s-a.s)){const t=i.g.n?.split(' and ')[0].split(',')[0];if(!t||t.length>20||B.some(b=>b.t===t))continue;const w=g.measureText(t).width/scene.em+.05,x=i.mx,y=i.my+i.ms*.62,hh=17/scene.em;if(B.some(b=>Math.abs(b.y-y)<hh&&Math.abs(b.x-x)<(b.w+w)/2)||items.some(o=>!o.out&&o!==i&&Math.abs(o.mx-x)<(o.ms*.7+w)/2&&y+hh>o.my-o.ms/2&&y<o.my+o.ms/2))continue;B.push({t,x,y,w})}return B};
const label=()=>{const{w,h}=view(),c=home(w,h);$('#names').replaceChildren(...(mapOn?mtags():tags()).map(b=>{const e=document.createElement('span');e.textContent=b.t;const X=(b.x-c.x)*c.z+w/2,hw=b.t.length*3.6+8;e.style.left=Math.max(Math.min(hw,w/2),Math.min(w-Math.min(hw,w/2),X))+'px';e.style.top=(b.y-c.y)*c.z+h/2+'px';return e}));$('#names').className='on'};let lab=0;
const N=i=>i.g.n?i.g.n:i.lake?'A lake':'A stream';
function frame(W,H,k,t,o={}){ // k = real pixels per screen pixel
 target(W,H);const c=o.cam||cam,cs=Math.cos(c.r),sn=Math.sin(c.r),bind=(u,x,n)=>{gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,x);gl.uniform1i(u,n)};
 const com=(U)=>{U.C&&gl.uniform4f(U.C,c.x,c.y,c.z*k,0);U.V&&gl.uniform2f(U.V,W,H);U.F&&gl.uniform2f(U.F,cs,sn)};
 const mk=io(mapK),mb=mk>0?places(W/k,H/k):null,al=i=>{let a=ease((t-i.t0)/1.1);if(i.out)a*=1-ease((t-i.out)/.9);if(spot&&spot!==i)a*=1-spotK*.9999;return a},at=i=>mk>0?[i.x+(i.mx-i.x)*mk,i.y+(i.my-i.y)*mk-Math.sin(mk*Math.PI)*.12*(i.mx-i.x),i.s*Math.pow(i.ms/i.s,mk),i.sd]:[i.x,i.y,i.s,i.sd];
 const key=[W,H,c.x,c.y,c.z,c.r,mk>0].join()+items.map(i=>al(i).toFixed(4)+i.sd+i.x+','+i.s).join();if(key!==lastLand){lastLand=key;gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,FL?gl.ONE:gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(pL.P);com(pL.U);gl.uniform1f(pL.U.lo,FL?0:1);
 
 if(mk<.999)for(const pass of[1,0])for(const i of items){const a=al(i);if(a<=0)continue;gl.uniform4f(pL.U.I,i.x,i.y,i.s,i.sd);gl.uniform1f(pL.U.H,pass?HW:HF);gl.uniform1f(pL.U.wide,pass);gl.uniform1f(pL.U.A,a);bind(pL.U.T,pass?i.b:i.a,0);bind(pL.U.S,i.c,1);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.disable(gl.BLEND);gl.useProgram(pC.P);com(pC.U);bind(pC.U.T,ft,0);gl.uniform1f(pC.U.tm,t);gl.uniform1f(pC.U.ex,(1-mk)*(o.ex??1)*(o.ex!=null?1:ease((t-born)/2.2)));gl.uniform1f(pC.U.raw,raw);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(pR.P);com(pR.U);gl.uniform1f(pR.U.tm,t);gl.uniform1f(pR.U.dp,k);gl.uniform1f(pR.U.H,.75);
 if(mb&&mapT){gl.useProgram(pM.P);com(pM.U);bind(pM.U.T,mapT,0);gl.uniform1f(pM.U.tm,t);gl.uniform4f(pM.U.R,mb.x,mb.y,mb.S/2,mb.S/2);gl.uniform1f(pM.U.A,mk);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.useProgram(pR.P)}
 for(const i of items){let a=1;if(i.out)a=1-ease((t-i.out)/.35);if(spot&&spot!==i)a*=1-spotK;if(spot===i)a*=lineOn;const pr=io((t-i.td)/i.dur)*1.06;if(a<=0||pr<=0)continue;gl.uniform4f(pR.U.I,...at(i));gl.uniform1f(pR.U.A,a);gl.uniform1f(pR.U.pr,pr);gl.uniform1f(pR.U.lit,ease((t-i.td-i.dur-.6)/2.5));gl.uniform1f(pR.U.ln,i.g.tm||1);gl.uniform1f(pR.U.lk,i.lake?1:0);bind(pR.U.S,i.c,0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
 gl.useProgram(pH.P);com(pH.U);for(const h of heads){let a=ease((t-h.t0)/1.2)*.62*(1-Math.min(1,mk*4));if(h.out)a*=1-ease((t-h.out)/.3);a*=1-spotK;if(a<=0)continue;const[x0,x1,y]=h.q,g=ease((t-h.t0)/1.2);gl.uniform4f(pH.U.R,(x0+x1)/2,y,(x1-x0)/2*g,Math.max(.0055,.6/c.z));gl.uniform1f(pH.U.A,a);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}}
let arr=0,lastLand='';let born=0,spotK=0,last=0,hold=0,slow=0,cap=2;
function tick(now){requestAnimationFrame(tick);const dt=Math.min(.05,(now-last)/1000||.016);const real=(now-last)/1000;last=now;if(hold)return;clock+=dt;
 const e=ce((clock-ct)/cd);for(const k of['x','y','r'])cam[k]=from[k]+(to[k]-from[k])*e;cam.z=from.z*Math.pow(to.z/from.z,e);
 spotK+=((spot&&!spot.leave?1:0)-spotK)*(1-Math.exp(-dt*5));if(spot?.leave&&spotK<.004){spot.leave=0;spot=null;spotK=0}mapK=Math.max(0,Math.min(1,mapK+(mapOn?dt:-dt)/2.1));raw+=(rawTo-raw)*(1-Math.exp(-dt*3.2));lineOn+=(lineTo-lineOn)*(1-Math.exp(-dt*6));
 items=items.filter(i=>!i.out||clock-i.out<1);heads=heads.filter(i=>!i.out||clock-i.out<.5);
 slow=slow*.95+(real>.03?1:0)*.05;if(slow>.75&&cap>1&&clock>9){cap=Math.max(1,cap-.4);slow=0}
 dpr=Math.min(cap,devicePixelRatio||1);const W=Math.round(cv.clientWidth*dpr),H=Math.round(cv.clientHeight*dpr);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}if(items.length)frame(W,H,dpr,clock);
 if(touched&&!hold&&!mapOn){for(const i of items)if(!i.out&&!i.felt&&clock>i.td+i.dur*.82){i.felt=1;FX.buzz(items.every(q=>q.out||q.felt)?'land':'tick')}}
 if(arr&&clock>arr){arr=0;FX.buzz('snap')}
 if(lab&&clock>lab&&!spot){lab=0;label();document.body.classList.add('in')}if(!touched&&scene&&clock>scene.end+6.5){demo=(demo+1)%DEMO.length;scene.end=1e9;show(DEMO[demo])}}
/* ---------- hands ---------- */
const DEMO=['नदी','पानी','रेत','LIFE','नींद','घर','WAKE'],say=$('#say');let touched=0,demo=0;
const line='Real rivers of India. Tap a letter to go there.';
async function show(t){const ok=await write(t);if(ok&&t===word&&!spot){say.textContent=line}if(ok&&touched)try{history.replaceState(null,'',here(t))}catch(e){}return ok}
const here=t=>location.pathname+'?w='+encodeURIComponent(t)+(turn?'&r='+turn:'');
const lat=v=>`${Math.abs(v).toFixed(4)}°`;
const ch=c=>c==='र्'?'र':c.length>1&&c.endsWith('्')&&c!=='्'?c.slice(0,-1):'ािीेैुूृॅ्'.includes(c)?'sign':c==='्र'?'stroke':c;
function open(i){touched=1;arr=clock+1.45;spot=i;i.leave=0;lineTo=1;rawTo=1;const{w,h}=view(),z=Math.min(w*.62,h*.46)/i.s;fly({x:i.x,y:i.y+(h*.07)/z,z,r:i.g.r*Math.PI/180},1500,io);document.body.dataset.s=1;$('#bar').classList.add('off');say.classList.add('off');const g=i.g;$('#spot h2').textContent=N(i);$('#spot p').textContent=`${g.p}  ·  ${g.la.toFixed(4)}, ${g.lo.toFixed(4)}`.replace('  ·  ','. ');$('#spot .s').textContent=(i.lake?g.note||'A real round lake, used as the dot.':(i.of>1?`One of ${i.of} rivers that share this ${ch(i.own)}. `:g.c===1?`One river writes this whole ${ch(i.own)}. `:`Streams side by side in one place write this ${ch(i.own)}. `)+`${g.L<10?g.L.toFixed(1):Math.round(g.L)} km from end to end.`+(g.b||Math.abs(g.r)>1?` ${Math.abs(g.r)>1?'North is up here. In the word it leans '+Math.abs(Math.round(g.r))+'°.':''}`:''));
 $('#gm').href=`https://www.google.com/maps/@${g.la},${g.lo},${Math.max(9,Math.min(15,Math.round(14.6-Math.log2(g.L/4))))}z/data=!3m1!1e3`;$('#bare').textContent='Hide the line';$('#spot').classList.add('on');$('#names').className='';
 const s=z*i.s/g.L,n=[.2,.5,1,2,5,10,20,50].findLast(n=>n*s<w*.4)||.2;$('#scale').style.width=n*s+'px';$('#scale span').textContent=n+' km';$('#scale').classList.add('on')}
function shut(){if(!spot)return;spot.leave=1;lineTo=1;rawTo=0;const{w,h}=view();fly(home(w,h),1200,io);$('#spot').classList.remove('on');$('#scale').classList.remove('on');$('#bar').classList.remove('off');say.classList.remove('off');lab=clock+1.1}
$('#back').onclick=shut;$('#bare').onclick=()=>{lineTo=lineTo?0:1;$('#bare').textContent=lineTo?'Hide the line':'Show the line'};
cv.onclick=e=>{if($('#save').classList.contains('on'))return $('#save').classList.remove('on');$('#t').blur();if(spot)return shut();const{w,h}=view(),x=(e.clientX-w/2)/cam.z+cam.x,y=(e.clientY-h/2)/cam.z+cam.y;let b=null,bd=1;for(const i of items){if(i.out)continue;const d=mapOn?Math.hypot(x-i.mx,y-i.my)/i.ms/.75:Math.max(Math.abs(x-i.x),Math.abs(y-i.y))/Math.max(i.s*.62,.12)*(i.s<.35?.9:1);if(d<bd){bd=d;b=i}}if(b){FX.buzz('tap');if(mapOn){map(false);setTimeout(()=>open(b),1500)}else open(b)}};
const inp=$('#t');let tm=0;inp.oninput=()=>{touched=1;clearTimeout(tm);tm=setTimeout(()=>{const v=inp.value.trim();if(v&&v!==word)go(v)},420)};
async function go(v){const busy=setTimeout(()=>{say.textContent='Finding rivers'},500);try{return await go_(v)}finally{clearTimeout(busy)}}
async function go_(v){const bad=[...v].filter(c=>c!==' '&&!M[c]&&!M[c.toUpperCase()]&&!VOW[c]&&!SIGN[c]&&!'।.·़्'.includes(c));if(!await show(v)){say.textContent='Hindi and English letters, and numbers, work here.';return}if(bad.length)say.textContent=`No river for ${bad[0]} yet. The rest is real.`}
$('form').onsubmit=e=>{e.preventDefault();inp.blur()};$('#again').onclick=()=>{touched=1;turn++;show(word)};
const map=async on=>{touched=1;if(on&&!mapT)mapT=await loadMap();if(on===!!mapOn)return;mapOn=on?1:0;arr=clock+2;FX.buzz('tap');$('#names').className='';lab=clock+2;$('#map').textContent=on?'Back to the word':'Where are they?';say.textContent=on?'Every letter, at its true place in India. The map is drawn only by rivers.':line};
const loadMap=async()=>{const im=await createImageBitmap(await(await fetch('india.webp')).blob()),x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);return x};
$('#map').onclick=()=>map(!mapOn);$('#q').onclick=()=>{touched=1;$('#how').classList.add('on')};
$('#how>div').innerHTML=D.how+'<button>Close</button>';$('#how button').onclick=()=>$('#how').classList.remove('on');
addEventListener('keydown',e=>{if(e.key==='Escape'){$('#how').classList.remove('on');$('#save').classList.remove('on');shut()}});
let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(!word||hold)return;const{w,h}=view(),L=lay(word,w,h,boxOf(w,h));const now=items.filter(i=>!i.out);if(L.P.length===now.length){L.P.forEach((p,j)=>Object.assign(now[j],{x:p.x,y:p.y,s:p.s}));heads=L.H.map(q=>({q,t0:clock-9}));L.end=scene.end;scene=L}if(spot)open(spot);else{fly(home(w,h),500);lab=clock+.6;$('#names').className=''}},120)});
/* ---------- keep it ---------- */
$('#keep').onclick=()=>{FX.buzz('tap');touched=1;$('#save').classList.add('on')};
const fn=s=>s.replace(/[\\/:*?"<>|]/g,'');
const save=async f=>{try{if(navigator.canShare?.({files:[f]})&&/Android|iPhone|iPad/.test(navigator.userAgent)){await navigator.share({files:[f]});return}}catch(e){if(e.name==='AbortError')return}const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)};
const ink=(g,W,H,a=1)=>{const u=Math.min(W,H)/1080,u0=u*2.4;g.save();g.globalAlpha=a;g.textAlign='center';{const c=scene;g.shadowColor='#000d';g.shadowBlur=10*u;g.fillStyle='#e9efe9dd';g.font=`500 ${25*u}px Anek`;for(const b of tags())g.fillText(b.t,W/2+b.x*c.em*u0,H/2+(b.y*c.em-(H/u0/2-c.cy))*u0+22*u)}g.shadowColor='#000c';g.shadowBlur=16*u;g.fillStyle='#f0f5f0';g.font=`500 ${40*u}px Anek`;g.fillText('Written by real rivers of India',W/2,H-(H>W?186:112)*u);g.font=`400 ${23*u}px Anek`;g.fillStyle='#e9efe9c8';g.fillText('Photos: Sentinel-2, ESA WorldCover 2021. Rivers: OpenStreetMap',W/2,H-(H>W?142:74)*u);g.fillText('shivanggoria.vercel.app/jalrekha',W/2,H-(H>W?102:36)*u);g.restore()};
const pose=(W,H)=>{const L=lay(word,W,H,{x:W*.08,y:H*.16,w:W*.84,h:H*(H>W?.62:.58)});const now=items.filter(i=>!i.out);L.P.forEach((p,j)=>now[j]&&Object.assign(now[j],{x:p.x,y:p.y,s:p.s}));heads=L.H.map(q=>({q,t0:heads[0]?.t0??clock-9}));scene={...L,end:scene.end};return{x:0,y:(H/2-L.cy)/L.em,z:L.em,r:0}};
document.querySelectorAll('#save button').forEach(b=>b.onclick=async()=>{const k=b.dataset.k,box=$('#save');if(k==='x')return box.classList.remove('on');if(k==='link'){const u=location.origin+here(word);try{if(navigator.share&&/Android|iPhone|iPad/.test(navigator.userAgent))await navigator.share({title:word+' in rivers',url:u});else{await navigator.clipboard.writeText(u);b.textContent='Copied';setTimeout(()=>b.textContent='Copy link',1800)}}catch(e){if(e.name!=='AbortError'){say.textContent=u}}return}const t0=b.textContent;b.textContent='Working';await new Promise(r=>setTimeout(r,60));const[W,H]=k==='wide'?[2560,1440]:k==='tall'?[1440,2560]:cv.clientWidth>cv.clientHeight?[1920,1080]:[1080,1920],u=Math.min(W,H)/1080*2.4;const out=document.createElement('canvas');out.width=W;out.height=H;const g=out.getContext('2d'),nm='jalrekha'+(/^[\w -]+$/.test(word)?'-'+word.trim().replace(/\s+/g,'-'):'');hold=1;cv.style.visibility='hidden';cv.width=W;cv.height=H;const c=pose(W/u,H/u);
 try{if(k!=='film'){frame(W,H,u,Math.max(clock,scene.end+1),{cam:c,ex:1});g.drawImage(cv,0,0);ink(g,W,H);save(new File([await new Promise(r=>out.toBlob(r,'image/png'))],fn(nm)+'.png',{type:'image/png'}))}
 else{const ty=['video/mp4;codecs=avc1.640028','video/mp4','video/webm;codecs=vp9','video/webm'].find(t=>window.MediaRecorder?.isTypeSupported?.(t));if(!ty||!out.captureStream)throw 1;const st=out.captureStream(30),rec=new MediaRecorder(st,{mimeType:ty,videoBitsPerSecond:16e6}),P=[];rec.ondataavailable=e=>e.data.size&&P.push(e.data);const end=new Promise(r=>rec.onstop=r),now=items.filter(i=>!i.out),n=now.length;now.forEach((i,j)=>{i.t0=clock-3;i.td=clock+1.7+j*Math.min(.42,2.2/n)});heads.forEach(h=>h.t0=clock+1.7+2.6);const s0=performance.now(),b0=clock;out.style.cssText='position:fixed;inset:0;width:100%;height:100%;object-fit:contain;background:#070a09;z-index:9';document.body.append(out);
  await new Promise(done=>{const f=()=>{const t=(performance.now()-s0)/1000;clock=b0+t;const e=io(Math.min(1,t/6));frame(W,H,u,clock,{cam:{...c,z:c.z*(1.28-.28*e)},ex:.35+.65*ease(t/3.5)});g.drawImage(cv,0,0);ink(g,W,H,ease((t-5.2)/1.2));if(rec.state==='inactive'&&t<1)rec.start(500);if(t<9)requestAnimationFrame(f);else{rec.stop();done()}};f()});await end;st.getTracks().forEach(t=>t.stop());out.remove();scene.end=clock;save(new File([new Blob(P,{type:ty.split(';')[0]})],fn(nm)+(ty.includes('mp4')?'.mp4':'.webm'),{type:ty.split(';')[0]}))}
 b.textContent=t0}catch(e){console.error(e);out.remove();b.textContent='This browser cannot save that'}
 const{w,h}=view(),L=lay(word,w,h,boxOf(w,h)),now=items.filter(i=>!i.out);L.P.forEach((p,j)=>now[j]&&Object.assign(now[j],{x:p.x,y:p.y,s:p.s}));L.end=scene.end;scene=L;heads=L.H.map(q=>({q,t0:clock-9}));Object.assign(cam,home(w,h));Object.assign(to,cam);Object.assign(from,cam);hold=0;lab=clock+.1;cv.style.visibility='';box.classList.remove('on')});
window.READY=1;window.LP={low(){FL=null;fw=0},map,write:show,open,shut,items:()=>items,cam,set,get clock(){return clock},set clock(v){clock=v},M,G,skip(s){clock+=s;born-=s}};
document.fonts?.load('500 24px Anek');requestAnimationFrame(tick);{const q=new URLSearchParams(location.search),w=(q.get('w')||'').normalize('NFC').trim().slice(0,26);if(w){touched=1;turn=Math.min(99,+q.get('r')||0);inp.value=w;DEMO[0]=w}}
show(DEMO[0]).catch(()=>{say.textContent='The photos did not load. Check the internet and open this again.'});setTimeout(()=>document.body.classList.add('in'),11000);
