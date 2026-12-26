// the view beside a black hole: light paths worked out once per distance, then looked up for each pixel
const Hole=(()=>{const N=400,PI=Math.PI;let gl,pr,U={},tab,sky,ok=false,arr=new Float32Array(N),lastD=0,ps=0;
const VS=`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
const FS=`#version 300 es
precision highp float;out vec4 o;uniform vec2 R,C;uniform float F,ps,ex,A,heat,t;uniform mat3 M;uniform vec3 wd;uniform float wa;uniform vec4 S[10];uniform sampler2D tab,sky;
const float PI=3.14159265;
float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 bg(vec3 d){vec3 c=textureLod(sky,vec2(.5-atan(d.y,d.x)/6.2831853,.5-asin(clamp(d.z,-1.,1.))/PI),0.).rgb;return pow(c,vec3(2.5))*.55;}
void main(){vec2 q=(gl_FragCoord.xy-C)/R.y*2.*F;vec3 d=normalize(vec3(q,1.));float l=length(d.xy),psi=atan(l,d.z);vec2 e=l>1e-6?d.xy/l:vec2(1,0);
 float s=sqrt(max(psi-ps,0.)/(PI-ps))*${N-1}.;int i=int(min(s,${N-2}.));float ph=mix(texelFetch(tab,ivec2(i,0),0).r,texelFetch(tab,ivec2(i+1,0),0).r,fract(min(s,${N-1}.-.001)));
 vec3 od=vec3(e*sin(ph),-cos(ph)),w=M*od;float px=2.*F/R.y;vec3 c=vec3(0);
 if(psi>ps){c=bg(w)*ex;float a=length(w-wd);c+=wa*vec3(.62,.86,1.)*(3.2*exp(-a*a/3.2e-5)+.55*exp(-a/.012)+.10*exp(-a/.05));}
 c*=smoothstep(ps-px,ps+px,psi);
 if(A>0.){float best=1e9;vec3 sc=vec3(0);float g=0.;for(int k=0;k<10;k++){vec3 p=S[k].xyz;float r=S[k].w,b=dot(p,d),q2=dot(p,p)-b*b;float dd=sqrt(max(q2,0.));g+=r*r/max(q2,r*r)*.035+.16*exp(-max(dd-r,0.)/(r*.22));
   if(q2<r*r&&b>0.){float z=b-sqrt(r*r-q2);if(z<best){best=z;vec3 nn=(d*z-p)/r;float mu=clamp(-dot(nn,d),0.,1.);vec3 m=nn*9.+float(k)*7.+vec3(0,0,t*.25);float f=n(m)*.5+n(m*2.3)*.3+n(m*5.1)*.2;
    vec3 col=mix(vec3(.75,.10,.004),vec3(1.05,.50,.085),pow(mu,.6))*(.30+1.25*f*f+.25*f)*(.35+.75*mu);sc=mix(col*1.55,vec3(1.6,1.75,2.),heat);}}}
  c=c*(1.-A)+A*(best<1e8?sc:vec3(0))+A*g*mix(vec3(1.,.34,.05),vec3(.8,.9,1.),heat)*(.7+heat*1.6);}
 c=1.-exp(-c*1.5);o=vec4(pow(c,vec3(1./2.2))+(h(vec3(gl_FragCoord.xy,1.))-.5)/255.,1.);}`;
function table(D){ps=Math.asin(2.598076*Math.sqrt(1-1/D)/D);const u0=1/D;
 for(let i=0;i<N;i++){const s=Math.max(i,.12)/(N-1),psi=ps+(PI-ps)*s*s,b=D*Math.sin(psi)/Math.sqrt(1-1/D);if(b<1e-7||i===N-1){arr[i]=0;continue}
  let u=u0,v=Math.sqrt(Math.max(0,1/(b*b)-u*u*(1-u)))*(psi<PI/2?1:-1),f=0,H=psi>PI*.9?.01:.045,k=0;
  for(;k<700;k++){const a1=-u+1.5*u*u,u2=u+H/2*v,v2=v+H/2*a1,a2=-u2+1.5*u2*u2,u3=u+H/2*v2,v3=v+H/2*a2,a3=-u3+1.5*u3*u3,u4=u+H*v3,v4=v+H*a3,a4=-u4+1.5*u4*u4;
   const un=u+H/6*(v+2*v2+2*v3+v4),vn=v+H/6*(a1+2*a2+2*a3+a4);if(un<=0){f+=H*u/(u-un);break}if(un>1){f+=H;break}u=un;v=vn;f+=H}
  arr[i]=f}
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tab);gl.texImage2D(gl.TEXTURE_2D,0,gl.R32F,N,1,0,gl.RED,gl.FLOAT,arr);lastD=D}
function init(cv,skyCanvas){gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'low-power'});if(!gl)return false;
 const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
 pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.bindAttribLocation(pr,0,'a');const a=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 for(const k of['R','C','F','ps','ex','A','heat','t','M','wd','wa','S','tab','sky'])U[k]=gl.getUniformLocation(pr,k);
 const tx=()=>{const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);return x},P=(f,w)=>{gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)};
 gl.activeTexture(gl.TEXTURE0);tab=tx();P(gl.NEAREST,gl.CLAMP_TO_EDGE);gl.activeTexture(gl.TEXTURE1);sky=tx();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,skyCanvas);P(gl.LINEAR,gl.REPEAT);
 gl.uniform1i(U.tab,0);gl.uniform1i(U.sky,1);return ok=true}
function draw(v){if(!ok)return;const c=gl.canvas;if(Math.abs(v.D-lastD)>1e-6*v.D)table(v.D);gl.viewport(0,0,c.width,c.height);gl.uniform2f(U.R,c.width,c.height);gl.uniform2f(U.C,c.width*v.cx,c.height*(1-v.cy));
 gl.uniform1f(U.F,v.F);gl.uniform1f(U.ps,ps);gl.uniform1f(U.ex,v.ex);gl.uniform1f(U.A,v.A);gl.uniform1f(U.heat,v.heat);gl.uniform1f(U.t,v.t);gl.uniformMatrix3fv(U.M,false,v.M);gl.uniform3fv(U.wd,v.wd);gl.uniform1f(U.wa,v.wa);if(v.S)gl.uniform4fv(U.S,v.S);gl.drawArrays(gl.TRIANGLES,0,3)}
return{init,draw,get ps(){return ps}}})();
if(typeof module!=='undefined')module.exports=Hole;
