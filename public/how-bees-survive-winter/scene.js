// The hive, drawn with WebGL 2. Bees, comb and wood are drawn; the light follows the real date and hour.
const Scene=(()=>{let gl,P={},bee,box,ball,quad,inst,ibuf,W=1,H=1;const NB=1500,F=12,dat=new Float32Array(NB*F),bees=[];
const m4=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
const nrm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const look=(e,c)=>{const z=nrm(e.map((v,i)=>v-c[i])),x=nrm(crs([0,1,0],z)),y=crs(z,x),d=(a)=>-(a[0]*e[0]+a[1]*e[1]+a[2]*e[2]);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,d(x),d(y),d(z),1])};
const HEAD=`#version 300 es
precision highp float;`;
const LIGHT=`uniform vec3 uSky,uSun,uSunC,uGlow;uniform float uT,uFrost;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.5+ns(p*2.1+3.)*.25+ns(p*4.3+7.)*.125+ns(p*8.7+1.)*.0625;}
vec3 lit(vec3 c,vec3 n,vec3 p,float ao){float inn=smoothstep(.95,.2,p.z)*step(abs(p.x),1.62)*step(-.02,p.y)*step(p.y,4.75);
 vec3 s=uSky*(.45+.55*n.y*.5+.35*max(n.z,0.))*mix(1.,.5,inn);s+=uSunC*max(dot(n,uSun),0.)*mix(1.,.55,inn);
 vec3 g=vec3(0.,2.35,.45)-p;float d=dot(g,g);s+=uGlow*(max(dot(n,normalize(g)),0.)*.8+.35)/(1.+d*1.1)*inn;
 vec3 door=vec3(0.,.28,1.5)-p;d=dot(door,door);s+=uGlow*.35*max(dot(n,normalize(door)),0.)/(1.+d*5.)*(1.-inn);return c*s*ao;}
vec3 tone(vec3 c){c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}`;
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,HEAD+s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)-1;i>=0;i--){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}return{p,u}}
function mesh(v,ix,sizes,cap){const a=gl.createVertexArray();gl.bindVertexArray(a);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);const st=sizes.reduce((x,y)=>x+y)*4;let o=0;sizes.forEach((s,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,s,gl.FLOAT,false,st,o);o+=s*4});const e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);return{a,n:ix.length}}
function init(cv){gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'low-power'});if(!gl)return false;
 // one bee, 1 unit long, head towards +x, back towards +z. part: 0 belly, 1 chest, 2 head, 3 wing, 4 leg
 const v=[],ix=[];const el=(cx,cz,rx,ry,rz,pt,nu,nv)=>{const b=v.length/7;for(let i=0;i<=nv;i++)for(let j=0;j<=nu;j++){const a=i/nv*Math.PI,q=j/nu*6.2832,n=[-Math.cos(a),Math.sin(a)*Math.cos(q),Math.sin(a)*Math.sin(q)];v.push(cx+n[0]*rx,n[1]*ry,cz+n[2]*rz,n[0],n[1],n[2],pt)}for(let i=0;i<nv;i++)for(let j=0;j<nu;j++){const p=b+i*(nu+1)+j;ix.push(p,p+nu+1,p+1,p+1,p+nu+1,p+nu+2)}};
 el(-.22,.13,.31,.145,.135,0,8,7);el(.17,.16,.16,.15,.15,1,8,6);el(.38,.12,.09,.12,.1,2,7,5);
 for(const k of[-1,1]){const b=v.length/7;for(const[x,y,z]of[[.14,.07,.29],[.0,.16,.3],[-.3,.24,.28],[-.42,.17,.26],[-.3,.06,.27]])v.push(x,y*k,z,0,0,1,3);for(let i=1;i<4;i++)ix.push(b,b+i,b+i+1);
  for(const[x,dx]of[[.25,.12],[.15,0],[.06,-.14]]){const c=v.length/7;v.push(x,.1*k,.1,0,0,1,4,x+.025,.1*k,.1,0,0,1,4,x+dx,.3*k,.0,0,0,1,4);ix.push(c,c+1,c+2)}}
 bee=mesh(v,ix,[3,3,1]);ibuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ibuf);gl.bufferData(gl.ARRAY_BUFFER,dat.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<3;i++){gl.enableVertexAttribArray(3+i);gl.vertexAttribPointer(3+i,4,gl.FLOAT,false,F*4,i*16);gl.vertexAttribDivisor(3+i,1)}
 // unit cube
 {const v=[],ix=[];for(let a=0;a<3;a++)for(const s of[-1,1]){const b=v.length/6,n=[0,0,0];n[a]=s;for(const[p,q]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const c=[0,0,0];c[a]=s;c[(a+1)%3]=p;c[(a+2)%3]=q;v.push(...c,...n)}ix.push(b,b+1,b+2,b,b+2,b+3)}box=mesh(v,ix,[3,3])}
 {const v=[],ix=[];for(let i=0;i<=14;i++)for(let j=0;j<=20;j++){const a=i/14*Math.PI,q=j/20*6.2832,n=[Math.sin(a)*Math.cos(q),Math.cos(a),Math.sin(a)*Math.sin(q)];v.push(...n,...n)}for(let i=0;i<14;i++)for(let j=0;j<20;j++){const p=i*21+j;ix.push(p,p+21,p+1,p+1,p+21,p+22)}ball=mesh(v,ix,[3,3])}
 P.fw=prog(`layout(location=0)in vec2 a;layout(location=1)in float z;layout(location=2)in vec4 c;out vec3 v;void main(){v=c.rgb;gl_PointSize=z*3.2;gl_Position=vec4(a,.999,1);}`,`in vec3 v;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.;o=vec4(v*(exp(-r*r*7.)*1.3+.12*max(0.,1.-r)),1);}`);fa=gl.createVertexArray();gl.bindVertexArray(fa);fb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,fb);gl.bufferData(gl.ARRAY_BUFFER,fd.byteLength,gl.DYNAMIC_DRAW);[[2,0],[1,8],[4,12]].forEach(([n,o],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,28,o)});
 quad=mesh([-1,-1,3,-1,-1,3],[0,1,2],[2]);
 P.sky=prog(`layout(location=0)in vec2 a;out vec2 q;void main(){q=a;gl_Position=vec4(a,.9999,1);}`,`in vec2 q;out vec4 o;uniform vec3 uTop,uHor;uniform vec2 uR,uSp;uniform float uStar,uHz,uSunV;${LIGHT}
 void main(){vec2 p=q*vec2(uR.x/uR.y,1.);float y=(q.y-uHz)/(1.-uHz);vec3 c=mix(uHor,uTop,pow(clamp(y,0.,1.),.55));
  vec2 g=floor(gl_FragCoord.xy/uR.y*230.);float s=h1(g+3.);vec2 f=fract(gl_FragCoord.xy/uR.y*230.)-.5;c+=uStar*step(.988,s)*smoothstep(.34,.0,length(f))*(.3+.7*h1(g))*smoothstep(0.,.3,y);
  vec2 d=p-uSp*vec2(uR.x/uR.y,1.);float r=length(d);c+=uSunV*(vec3(1.,.72,.42)*.5*exp(-r*3.2)+vec3(1.,.9,.72)*4.*smoothstep(.055,.045,r));
  float t=uHz+.05+.05*fb(vec2(p.x*3.+4.,1.))+.055*ns(vec2(p.x*26.,2.))*ns(vec2(p.x*5.,9.));c=mix(c,mix(uHor*.28,uTop*.2,.5),smoothstep(.004,-.004,q.y-t));o=vec4(tone(c),1);}`);
 P.box=prog(`layout(location=0)in vec3 a;layout(location=1)in vec3 b;uniform mat4 uM;uniform vec3 uC,uS;uniform float uTilt;out vec3 p,n,l;void main(){vec3 q=a*uS;n=b;float c=cos(uTilt),s=sin(uTilt);q.xy=mat2(c,s,-s,c)*q.xy;n.xy=mat2(c,s,-s,c)*n.xy;p=q+uC;l=a*uS;gl_Position=uM*vec4(p,1);}`,`in vec3 p,n,l;out vec4 o;uniform vec3 uCol,uS;uniform float uK;${LIGHT}
 vec2 hx(vec2 u,out float e){u*=1./.054;vec2 r=vec2(1.,1.7320508),h=r*.5,a=mod(u,r)-h,b=mod(u-h,r)-h;vec2 g=dot(a,a)<dot(b,b)?a:b;vec2 q=abs(g);e=.5-max(q.x,dot(q,normalize(r)));return u-g;}
 void main(){vec3 N=normalize(n),c=uCol;float ao=1.;
  if(uK<.5){vec2 u=uS.y>uS.x?l.yx:l.xy;if(abs(n.x)>.5)u=l.yz;if(abs(n.y)>.5)u=l.xz;float g=fb(vec2(u.x*1.2,u.y*16.)+fb(u*2.)*2.);c*=.62+.75*g;c*=1.-.35*smoothstep(.45,.62,ns(vec2(u.x*.7,u.y*42.)));N=normalize(N+vec3(0,(g-.45)*.35,0));
   float up=smoothstep(.5,.9,n.y);c=mix(c,vec3(.86,.92,1.),uFrost*up*smoothstep(.3,.6,fb(p.xz*3.)+.18));c=mix(c,vec3(.8,.88,1.),uFrost*.35*smoothstep(.55,.75,fb(p.xy*7.))*step(1.,p.z));}
  else if(uK<1.5){float e;vec2 id=hx(p.xy,e);float r=h1(id),cap=smoothstep(2.9,3.5,p.y+.5*fb(p.xy*2.)+abs(p.x)*.25);float w=smoothstep(.0,.13,e);vec3 wax=vec3(.72,.43,.13),deep=vec3(.09,.04,.012)+r*vec3(.05,.022,.004);vec3 hon=mix(vec3(.86,.62,.28),vec3(.7,.42,.12),fb(p.xy*9.));c=mix(wax,mix(deep,hon,cap),w);ao=mix(1.,.85+.15*r,w);N=normalize(vec3((r-.5)*.25*cap,(h1(id+9.)-.5)*.25*cap,1.));}
  else if(uK>2.5){float g=ns(p.xy*26.)*.6+ns(p.xy*55.)*.4;c=mix(vec3(.05,.02,.006),vec3(.34,.15,.035),g*g);ao=.35+.5*max(n.z,0.);}
  else{float s=fb(p.xz*1.4),d=length(p.xz-vec2(0,1.));vec3 grass=mix(vec3(.12,.115,.05),vec3(.2,.17,.08),s)*(0.6+.8*ns(p.xz*vec2(30.,9.)));vec3 sn=vec3(.82,.88,.97)*(.86+.2*s);c=mix(grass,sn,smoothstep(.12,.5,uFrost+(s-.42)*.55*step(.02,uFrost)));N=normalize(vec3((fb(p.xz*2.+.1)-fb(p.xz*2.))*2.,1.,(fb(p.xz*2.+vec2(0,.1))-fb(p.xz*2.))*2.));ao=mix(.42,1.,smoothstep(1.2,3.4,d));}
  if(uK<2.5)if(p.z<1.1&&uK<.5&&abs(p.x)<1.6)ao*=mix(.55,1.,smoothstep(-.6,1.,p.z));
  vec3 k=lit(c,N,p,ao);float dst=uK>1.5&&uK<2.5?smoothstep(6.,26.,-p.z+length(p.x)*.3):0.;o=vec4(tone(mix(k,uSky*.6,dst)),1);}`);
 P.bee=prog(`layout(location=0)in vec3 a;layout(location=1)in vec3 b;layout(location=2)in float t;layout(location=3)in vec4 i0;layout(location=4)in vec4 i1;layout(location=5)in vec4 i2;uniform mat4 uM;out vec3 p,n,l;out float k,sh,al;flat out float id;
 void main(){vec3 N=normalize(i1.xyz),X=normalize(i2.xyz-N*dot(i2.xyz,N)),Y=cross(N,X);vec3 q=a;float fl=i2.w;if(t>2.5&&t<3.5){float s=sign(a.y);float an=fl*(.9*sin(float(gl_InstanceID)*2.+a.x)+.25);q.y=mix(a.y,a.y*2.1+s*.08,fl);q.x=mix(a.x,a.x*.45+.12,fl);q.z+=abs(q.y)*an;}
  p=i0.xyz+(X*q.x+Y*q.y+N*q.z)*i0.w;n=X*b.x+Y*b.y+N*b.z;l=a;k=t;sh=i1.w;al=fl;id=float(gl_InstanceID);gl_Position=uM*vec4(p,1);}`,`in vec3 p,n,l;in float k,sh,al;flat in float id;out vec4 o;uniform vec3 uEye;${LIGHT}
 void main(){vec3 N=normalize(n),V=normalize(uEye-p),c;float r=fract(id*.618),sp=.25;if(k>2.5&&k<3.5){vec3 g=lit(vec3(.7,.75,.8),faceforward(N,-V,N),p,sh);o=vec4(tone(g+.04),mix(.32,.2,al));return;}
  if(k>3.5)c=vec3(.05,.025,.012);else if(k<.5){float s=sin((l.x+.53)*36.);c=mix(vec3(.045,.02,.01),mix(vec3(.46,.19,.03),vec3(.34,.12,.02),r),smoothstep(-.25,.35,s)*smoothstep(-.52,-.4,l.x));sp=.5;}else if(k<1.5){c=mix(vec3(.24,.115,.035),vec3(.36,.19,.06),r)*(.7+.6*h1(l.yx*37.+id));sp=.08;}else c=vec3(.06,.032,.018);
  vec3 q=lit(c,N,p,sh);q+=c*uGlow*(1.-al)*(.10+.42*max(N.z,0.)*max(N.y*.4+.75,0.))*sh;float f=pow(1.-max(dot(N,V),0.),3.);q+=uSky*f*.22*sh;vec3 hv=normalize(V+normalize(vec3(.1,.7,.6)));q+=(uSky*.6+uGlow*.12+uSunC*.3)*sp*pow(max(dot(N,hv),0.),26.)*sh;o=vec4(tone(q),1);}`);
 // bees: seats on a ball, golden-angle spaced
 let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<NB;i++){const u=(i+.5)/NB,z=1-u*1.12,r=Math.sqrt(1-z*z),f=i*2.399963;bees.push({n:[Math.cos(f)*r,Math.sin(f)*r,z],a:R()*6.283,w:R(),r:R(),d:R(),sp:.6+R()*.9,ph:R()*6.283,fx:R()*2-1,fy:R(),fz:R()})}
 gl.enable(gl.DEPTH_TEST);return true}
function B(c,s,col,k=0,t=0){const u=P.box.u;gl.uniform3fv(u.uC,c);gl.uniform3fv(u.uS,s);gl.uniform3fv(u.uCol,col);gl.uniform1f(u.uK,k);gl.uniform1f(u.uTilt,t);gl.drawElements(gl.TRIANGLES,box.n,gl.UNSIGNED_SHORT,0)}
// s: t seconds, sky{top,hor,sky,sun,sunC,star,sunV}, loose 0-1, hum 0-1, fly 0-1, glow 0-1, frost 0-1, yaw, pit, frame{x0,y0,x1,y1 in 0-1}
const FW=600,fd=new Float32Array(FW*7);let fw=[],fb=null,fa=null,fl=0;
function works(rate,t,dt,hz){ // soft fireworks far behind the hive, never more than about two bursts a second
 fl+=rate*2.1*dt;if(fl>=1&&fw.length<8){fl=Math.random()*.4;const h=[[1.,.55,.18],[1.,.25,.2],[.45,.75,1.],[.55,1.,.5],[1.,.85,.45],[.85,.45,1.]][Math.random()*6|0],n=46+Math.random()*28|0,sz=.10+Math.random()*.13,p=[];for(let i=0;i<n;i++){const a=i*2.39996,z=1-2*(i+.5)/n,r=Math.sqrt(1-z*z)*(.85+Math.random()*.3);p.push([Math.cos(a)*r*sz,Math.sin(a)*r*sz])}const side=Math.random()<.5?-1:1;fw.push(W<H?{x:Math.random()*1.7-.85,y:.44+Math.random()*.3,t,h,p}:{x:side*(.4+Math.random()*.5),y:hz+.2+Math.random()*.5,t,h,p})}
 fw=fw.filter(b=>t-b.t<2.6);let k=0;const as=W/H;for(const b of fw){const a=t-b.t,e=1-Math.exp(-a*2.6),f=Math.min(1,a*9)*Math.pow(Math.max(0,1-a/2.6),1.6);for(const q of b.p){if(k>=FW)break;fd.set([b.x+q[0]*e/as*(as<1?.95:1.2),b.y+q[1]*e*(as<1?.62:1.2)-a*a*.018,(2.2+1.6*f)*H/900,b.h[0]*f,b.h[1]*f,b.h[2]*f,1],k*7);k++}}
 if(!k)return;gl.useProgram(P.fw.p);gl.bindVertexArray(fa);gl.bindBuffer(gl.ARRAY_BUFFER,fb);gl.bufferSubData(gl.ARRAY_BUFFER,0,fd);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.drawArrays(gl.POINTS,0,k);gl.disable(gl.BLEND)}
let lt=0;
function draw(s){const cv=gl.canvas;W=cv.width;H=cv.height;gl.viewport(0,0,W,H);gl.clear(gl.DEPTH_BUFFER_BIT);
 const cy=2.45,dist=15,e=[Math.sin(s.yaw)*Math.cos(s.pit)*dist,cy+Math.sin(s.pit)*dist,Math.cos(s.yaw)*Math.cos(s.pit)*dist],v=look(e,[0,cy,.3]);
 const f0=s.frame,ph=(f0.y1-f0.y0)*H,pw=(f0.x1-f0.x0)*W,k=Math.min(ph/6.7,pw/4.7),fy=k*dist*2/H,fx=k*dist*2/W,n=2,f=70,ox=(f0.x0+f0.x1)-1,oy=1-(f0.y0+f0.y1);
 const pr=new Float32Array([fx,0,0,0,0,fy,0,0,-ox,-oy,-(f+n)/(f-n),-1,0,0,-2*f*n/(f-n),0]),M=m4(pr,v);
 const common=p=>{gl.useProgram(p.p);const u=p.u,g=(n,m,v)=>u[n]!==undefined&&gl[m](u[n],v);g('uSky','uniform3fv',s.sky.sky);g('uSun','uniform3fv',s.sky.sun);g('uSunC','uniform3fv',s.sky.sunC);g('uGlow','uniform3fv',s.glow);g('uT','uniform1f',s.t);g('uFrost','uniform1f',s.frost);g('uEye','uniform3fv',e);if(u.uM)gl.uniformMatrix4fv(u.uM,false,M);return u};
 gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);{const u=common(P.sky);gl.uniform3fv(u.uTop,s.sky.top);gl.uniform3fv(u.uHor,s.sky.hor);gl.uniform2f(u.uR,W,H);gl.uniform2f(u.uSp,s.sky.sp[0],s.sky.sp[1]);gl.uniform1f(u.uStar,s.sky.star);gl.uniform1f(u.uSunV,s.sky.sunV);const hz=M[13]+M[5]*0+M[9]*-60,hw=M[15]+M[11]*-60;gl.uniform1f(u.uHz,hz/hw);gl.bindVertexArray(quad.a);gl.drawElements(gl.TRIANGLES,3,gl.UNSIGNED_SHORT,0);const dt=Math.min(.05,Math.max(0,s.t-lt));lt=s.t;if(s.works>.01||fw.length)works(s.works||0,s.t,dt,hz/hw)}
 gl.enable(gl.DEPTH_TEST);common(P.box);gl.bindVertexArray(box.a);const wd=[.40,.27,.15],pl=[.30,.36,.36];
 B([0,-.62,-20],[60,.02,42],[1,1,1],2);for(const x of[-1.25,1.25])for(const z of[-.35,1])B([x,-.33,z],[.12,.29,.12],wd);
 B([0,-.06,.4],[1.78,.07,1.25],wd);B([0,2.35,-.62],[1.78,2.4,.07],wd);for(const x of[-1.7,1.7]){B([x,2.35,.4],[.08,2.4,1.02],pl);B([x*1.0,2.35,1.44],[.085,2.4,.03],wd)}
 B([0,.62,1.42],[1.62,.10,.05],wd);B([0,.10,1.42],[1.62,.06,.05],wd);for(const x of[-1.1,1.1])B([x,.34,1.42],[.52,.19,.05],wd);B([0,.0,1.75],[.85,.03,.34],wd);
 B([0,4.45,.02],[1.6,.09,.16],wd);for(const x of[-1.5,1.5])B([x,2.55,.02],[.05,1.9,.14],wd);B([0,.72,.02],[1.5,.05,.12],wd);B([0,2.58,-.06],[1.46,1.82,.05],[1,1,1],1);
 B([0,4.8,.4],[1.86,.07,1.18],wd);for(const k of[-1,1])B([k*.98,5.13,.4],[1.12,.06,1.36],[.23,.25,.27],0,-k*.3);
 // bees
 const R=1.02+.42*s.loose,C=[0,2.35+.12*s.loose,.1],t=s.t;let j=0;for(let i=0;i<NB;i++){const b=bees[i],o=j*F,out=b.w<s.fly*.62;let x,y,z,nx,ny,nz,hx,hy,hz,sh=1,w=0;
  if(out){const T=(t*.17*b.sp+b.ph*3)%1,q=T;const lx=b.fx*.45,sw=Math.sin(q*9+b.ph)*.35;if(q<.5){const a=q/.5,g=a*a;x=lx+b.fx*4.2*g+sw*a;y=.32+(b.fy*5.6-.4)*Math.pow(a,1.3)+Math.sin(a*7+b.ph)*.25*a;z=1.5+(1+b.fz*4.2)*a}else{const a=(1-q)/.5,g=a*a;x=lx-b.fx*3.6*g+sw*a;y=.32+(b.r*4.6)*Math.pow(a,1.2)+Math.cos(a*6+b.ph)*.22*a;z=1.5+(1+b.d*3.8)*a}
   const p=b.p||[x-.01,y,z];hx=x-p[0];hy=y-p[1];hz=z-p[2];if(Math.hypot(hx,hy,hz)>1||hx*hx+hy*hy+hz*hz<1e-9){hx=b.fx;hy=.2;hz=.5}b.p=[x,y,z];nx=0;ny=1;nz=.25;w=1}
  else{b.p=null;const loose=s.loose,wr=t*.05*(.3+s.hum*1.6+loose)*b.sp;const c=Math.cos(wr*.35+b.ph*.02),q=Math.sin(wr*.35+b.ph*.02);nx=b.n[0]*c-b.n[1]*q;ny=b.n[0]*q+b.n[1]*c;nz=b.n[2];const rr=R*(1+(b.d-.5)*(.05+.10*loose))+(b.r>.985?.05:0);const flat=1-.35*loose;x=C[0]+nx*rr*(1+.02*loose);y=C[1]+ny*rr*1.16;z=C[2]+nz*rr*.82*flat;
   const a=b.a+wr*1.7*(b.r-.5)+Math.sin(t*.31*b.sp+b.ph)*.25,up=Math.abs(ny)>.9?[1,0,0]:[0,1,0],e1=nrm(crs(up,[nx,ny,nz])),e2=crs([nx,ny,nz],e1);hx=e1[0]*Math.cos(a)+e2[0]*Math.sin(a);hy=e1[1]*Math.cos(a)+e2[1]*Math.sin(a);hz=e1[2]*Math.cos(a)+e2[2]*Math.sin(a);
   const am=.006+.016*s.hum;x+=Math.sin(t*61*b.sp+b.ph)*am;y+=Math.cos(t*53*b.sp+b.ph*2)*am;sh=.42+.58*Math.max(0,nz)**.7*(.75+.5*b.d);w=.12*(b.r>.8?s.hum:0)}
  dat[o]=x;dat[o+1]=y;dat[o+2]=z;dat[o+3]=out?.2:.235;dat[o+4]=nx;dat[o+5]=ny;dat[o+6]=nz;dat[o+7]=sh;dat[o+8]=hx;dat[o+9]=hy;dat[o+10]=hz;dat[o+11]=w;j++}
 {common(P.box);gl.bindVertexArray(ball.a);const u=P.box.u,q=R*.93*(1-.75*s.loose),sw=1+.012*Math.sin(s.t*1.3);gl.uniform3fv(u.uC,C);gl.uniform3fv(u.uS,[q*sw,q*1.16*sw,q*.82*(1-.35*s.loose)]);gl.uniform1f(u.uK,3);gl.uniform1f(u.uTilt,0);if(s.loose<.8)gl.drawElements(gl.TRIANGLES,ball.n,gl.UNSIGNED_SHORT,0)}
 common(P.bee);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(bee.a);gl.bindBuffer(gl.ARRAY_BUFFER,ibuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,dat);gl.drawElementsInstanced(gl.TRIANGLES,bee.n,gl.UNSIGNED_SHORT,0,j);gl.disable(gl.BLEND)}
return{init,draw,get gl(){return gl}}})();
