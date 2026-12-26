// a small 3D renderer: people built from rounded limbs, mats, a floor, one sun with real shadows
function Gfx(cv){
 const gl=cv.getContext('webgl2',{antialias:true,alpha:false});if(!gl)return null;
 const LD=(v=>{const l=Math.hypot(...v);return v.map(x=>x/l)})([-.62,.74,-.42]);
 const LIGHT=`uniform mat4 Q;uniform highp sampler2DShadow sm;uniform vec3 LD;uniform float mid;
 float win(vec3 p){vec2 q=p.xz-LD.xz*(p.y/LD.y);q=vec2(q.x*.94+q.y*.34,q.y*.94-q.x*.34);vec2 c=vec2(mod(q.x+3.4,6.8)-3.4,mod(q.y+mid,9.)-4.5);vec2 a=smoothstep(vec2(2.55,3.7),vec2(2.25,3.3),abs(c));float bar=smoothstep(.05,.2,abs(c.x))*smoothstep(.05,.2,abs(abs(c.y)-1.2));return a.x*a.y*mix(.35,1.,bar);}
 float sun(vec3 p,vec3 n){vec4 s=Q*vec4(p+n*.03,1.);vec3 c=s.xyz*.5+.5;float r=0.;for(int i=0;i<9;i++)r+=texture(sm,vec3(c.xy+vec2(i%3-1,i/3-1)*.00065,c.z-.0012));return r/9.;}
 vec3 shade(vec3 k,vec3 p,vec3 n,float ao){float d=max(0.,dot(n,LD)),s=sun(p,n),w=mix(.46,1.,win(p));vec3 l=vec3(1.28,1.13,.9)*d*s*w+mix(vec3(.3,.34,.33),vec3(.5,.58,.62),n.y*.5+.5)*ao;return pow(k*l,vec3(.4545));}`;
 const mk=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;precision highp int;\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}return{p,u}};
 const LIMB=`layout(location=0)in vec4 v;layout(location=1)in vec4 a;layout(location=2)in vec4 b;layout(location=3)in vec4 c1;layout(location=4)in vec3 c2;uniform mat4 M;out vec3 P,N,K1,K2;out float T,E;
 void main(){vec3 y=b.xyz-a.xyz;float l=length(y);y=l>1e-4?y/l:vec3(0,1,0);vec3 x=normalize(cross(y,abs(y.z)<.9?vec3(0,0,1):vec3(1,0,0))),z=cross(x,y);N=x*v.x+y*v.y+z*v.z;P=mix(a.xyz,b.xyz,v.w)+N*mix(a.w,b.w,v.w);T=v.w;K1=c1.rgb;K2=c2;E=c1.a;gl_Position=M*vec4(P,1.);}`;
 const BOX=`layout(location=0)in vec3 v;layout(location=1)in vec3 n;layout(location=2)in vec3 o;layout(location=3)in vec3 h;layout(location=4)in vec3 c;uniform mat4 M;out vec3 P,N,K1,L,H;void main(){P=o+v*h;N=n;K1=c;L=v*h;H=h;gl_Position=M*vec4(P,1.);}`;
 const limb=mk(LIMB,LIGHT+`in vec3 P,N,K1,K2;in float T,E;out vec4 o;void main(){vec3 n=normalize(N);vec3 k=T<.5?K1:K2;o=vec4(shade(k,P,n,.55+.45*smoothstep(.05,.9,P.y)),1.);o.rgb=mix(o.rgb,pow(k,vec3(.4545))*1.08+.04,E);}`);
 const box=mk(BOX,LIGHT+`in vec3 P,N,K1,L,H;out vec4 o;void main(){vec2 q=abs(L.xz)-H.xz+.12;if(length(max(q,0.))>.12)discard;vec3 k=K1;if(H.z>1.){float s=smoothstep(.02,.0,abs(abs(L.x)-H.x*.72)-.03);k=mix(k,vec3(.86,.88,.84),s);}o=vec4(shade(k,P,normalize(N),.95),1.);}`);
 const floor=mk(`layout(location=0)in vec2 v;uniform mat4 M;out vec3 P;void main(){P=vec3(v.x*90.,0.,v.y*90.);gl_Position=M*vec4(P,1.);}`,LIGHT+`in vec3 P;out vec4 o;void main(){vec2 t=P.xz/1.5;vec2 f=fwidth(t),g=abs(fract(t)-.5);float ln=max(smoothstep(.5-.012-f.x,.5-.012,g.x),smoothstep(.5-.012-f.y,.5-.012,g.y))*.5;vec2 i=floor(t);float r=fract(sin(dot(i,vec2(12.9,78.2)))*4e4);vec3 k=mix(vec3(.47,.62,.53),vec3(.51,.655,.565),r);k=mix(k,vec3(.36,.5,.42),ln);o=vec4(shade(k,P,vec3(0,1,0),1.),1.);}`);
 const dl=mk(LIMB,`in vec3 P,N,K1,K2;in float T,E;void main(){}`),db=mk(BOX,`in vec3 P,N,K1,L,H;void main(){vec2 q=abs(L.xz)-H.xz+.12;if(length(max(q,0.))>.12)discard;}`);
 // meshes
 const S=12,R=4,V=[],I=[];for(let r=0;r<=2*R+1;r++){const h=r>R?1:0,a=(r-h)/(2*R)*Math.PI-Math.PI/2;for(let s=0;s<=S;s++){const b=s/S*2*Math.PI;V.push(Math.cos(a)*Math.cos(b),Math.sin(a),Math.cos(a)*Math.sin(b),h);if(r<2*R+1&&s<S){const i=r*(S+1)+s,j=i+S+1;I.push(i,j,i+1,i+1,j,j+1)}}}
 const buf=(t,d,u=gl.STATIC_DRAW)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,u);return b};
 const vao=f=>{const v=gl.createVertexArray();gl.bindVertexArray(v);const r=f();gl.bindVertexArray(null);return{v,...r}};
 const at=(l,n,st,o,d=0)=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,st*4,o*4);gl.vertexAttribDivisor(l,d)};
 const ML=1400,MB=320;
 const VL=vao(()=>{buf(gl.ARRAY_BUFFER,new Float32Array(V));at(0,4,4,0);buf(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I));const i=buf(gl.ARRAY_BUFFER,ML*60,gl.DYNAMIC_DRAW);at(1,4,15,0,1);at(2,4,15,4,1);at(3,4,15,8,1);at(4,3,15,12,1);return{i,n:I.length}});
 const VB=vao(()=>{const q=[];for(const[n,u,w]of[[[0,1,0],[1,0,0],[0,0,1]],[[1,0,0],[0,1,0],[0,0,1]],[[-1,0,0],[0,1,0],[0,0,1]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[1,0,0],[0,1,0]]])for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])q.push(...n.map((x,i)=>x+u[i]*a+w[i]*b),...n);buf(gl.ARRAY_BUFFER,new Float32Array(q));at(0,3,6,0);at(1,3,6,3);const i=buf(gl.ARRAY_BUFFER,MB*36,gl.DYNAMIC_DRAW);at(2,3,9,0,1);at(3,3,9,3,1);at(4,3,9,6,1);return{i,n:30}});
 const VF=vao(()=>{buf(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]));at(0,2,2,0);return{}});
 const SZ=2048,st=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,st);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SZ,SZ);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
 const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,st,0);gl.drawBuffers([gl.NONE]);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 const mul=(a,b)=>{const r=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)r[i*4+j]+=b[i*4+k]*a[k*4+j];return r};
 const look=(e,t)=>{const n=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)},c=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],z=n(e.map((x,i)=>x-t[i])),x=n(c([0,1,0],z)),y=c(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-d(x,e),-d(y,e),-d(z,e),1])};
 const LA=new Float32Array(ML*15),BA=new Float32Array(MB*9);let nl=0,nb=0;
 return{gl,mul,look,err:()=>gl.getError(),
  begin(){nl=nb=0},
  limb(ax,ay,az,ra,bx,by,bz,rb,c,d=c,e=0){if(nl>=ML)return;LA.set([ax,ay,az,ra,bx,by,bz,rb,c[0],c[1],c[2],e,d[0],d[1],d[2]],nl++*15)},
  box(x,y,z,hx,hy,hz,c){if(nb>=MB)return;BA.set([x,y,z,hx,hy,hz,c[0],c[1],c[2]],nb++*9)},
  draw(M,W,H,ext,mid){
   gl.bindBuffer(gl.ARRAY_BUFFER,VL.i);gl.bufferSubData(gl.ARRAY_BUFFER,0,LA,0,nl*15);gl.bindBuffer(gl.ARRAY_BUFFER,VB.i);gl.bufferSubData(gl.ARRAY_BUFFER,0,BA,0,nb*9);
   const r=ext,Q=mul(new Float32Array([1/r,0,0,0,0,1/r,0,0,0,0,-1/60,0,0,0,0,1]),look(LD.map(x=>x*30),[0,0,0]));
   const all=(l,b)=>{gl.useProgram(l.p);gl.bindVertexArray(VL.v);gl.drawElementsInstanced(gl.TRIANGLES,VL.n,gl.UNSIGNED_SHORT,0,nl);gl.useProgram(b.p);gl.bindVertexArray(VB.v);gl.drawArraysInstanced(gl.TRIANGLES,0,VB.n,nb)};
   gl.enable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,SZ,SZ);gl.clear(gl.DEPTH_BUFFER_BIT);for(const q of[dl,db]){gl.useProgram(q.p);gl.uniformMatrix4fv(q.u.M,false,Q)}all(dl,db);
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.clearColor(.6,.72,.65,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,st);
   for(const q of[limb,box,floor]){gl.useProgram(q.p);gl.uniformMatrix4fv(q.u.M,false,M);gl.uniformMatrix4fv(q.u.Q,false,Q);gl.uniform1i(q.u.sm,0);gl.uniform3fv(q.u.LD,LD);gl.uniform1f(q.u.mid,mid)}
   gl.bindVertexArray(VF.v);gl.drawArrays(gl.TRIANGLES,0,6);all(limb,box);gl.bindVertexArray(null)}}}
