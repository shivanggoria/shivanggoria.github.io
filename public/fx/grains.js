// Draws tens of thousands of grains on the graphics chip: each one a lit bead, its colour averaged with its neighbours.
// Grains(canvas,{W,H,N}) -> null when the browser can't, so a page can keep its plain drawing.
window.Grains=(cv,{W,H,N,bg=[.02,.02,.024],scales=[4.2,3.2,2.4,1.7],back=null})=>{
const gl=cv.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'high-performance'});
if(!gl||!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))return null;
const VS=`#version 300 es
layout(location=0)in float ax;layout(location=1)in float ay;layout(location=2)in float bx;layout(location=3)in float by;layout(location=4)in vec3 col;layout(location=5)in float flag;
uniform vec2 S;uniform float k,r,str,fr;flat out vec4 c;flat out float e,rn;out vec2 p;
void main(){vec2 a=vec2(ax,ay)*k,b=vec2(bx,by)*k,v=a-b;a=b+v*fr;v*=str;float L=length(v),m=min(L,r*5.);vec2 d=L>1e-5?v/L:vec2(1,0),q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;
e=m*.5/r;p=vec2(q.x*(1.+e),q.y);vec2 w=a+d*(q.x*(r+m*.5))+vec2(-d.y,d.x)*q.y*r;rn=fract(float(gl_InstanceID)*.61803);
float l=dot(col,vec3(.333));c=vec4(mix(col,vec3(l*.26,l*.28,l*.33),flag),L);gl_Position=vec4(w/S*2.-1.,0,1);gl_Position.y*=-1.;}`,
F1=`#version 300 es
precision highp float;flat in vec4 c;flat in float e,rn;in vec2 p;out vec4 o;void main(){vec2 u=vec2(max(abs(p.x)-e,0.),p.y);float q=1.-dot(u,u);if(q<=0.)discard;q/=1.+e;o=vec4(c.rgb*q,q);}`,
F2=`#version 300 es
precision highp float;flat in vec4 c;flat in float e,rn;in vec2 p;out vec4 o;void main(){vec2 u=vec2(max(abs(p.x)-e,0.),p.y);float q=1.-dot(u,u);if(q<=0.)discard;o=vec4(sqrt(q)*(.62+.38*rn),min(1.,c.a*.35)*q,0,1);}`,
VF=`#version 300 es
out vec2 u;void main(){u=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);gl_Position=vec4(u*2.-1.,0,1);}`,
F3=`#version 300 es
precision highp float;in vec2 u;uniform sampler2D A,B;uniform vec2 px;uniform vec3 bg;uniform float rel,blo,sc,fl;uniform vec3 li;out vec4 o;
void main(){vec4 a=texture(A,u);vec4 b=texture(B,u);float h=b.r;
 vec2 g=vec2(texture(B,u+vec2(px.x,0)).r-texture(B,u-vec2(px.x,0)).r,texture(B,u+vec2(0,px.y)).r-texture(B,u-vec2(0,px.y)).r)*sc*.42;
 vec3 c=a.a>.001?a.rgb/a.a:bg;vec3 n=normalize(vec3(-g.x,-g.y,1.));vec2 q=(u-li.xy)*vec2(1.,1.78);
 vec3 l=normalize(vec3(-.55,.75,.75)+vec3(-q,.0)*li.z);float d=max(dot(n,l),0.),s=pow(max(dot(n,normalize(l+vec3(0,0,1.))),0.),26.);
 float ao=mix(.22,1.,smoothstep(.0,.75,h));vec3 lit=c*(.46+.80*d)*ao+vec3(1.,.95,.86)*s*.30*smoothstep(.2,.9,h);
 lit+=c*b.g*.55; vec3 fin=mix(c,lit,rel);fin=mix(bg,fin,clamp(a.a*3.,0.,1.));
 vec4 m=textureLod(A,u,4.),m2=textureLod(A,u,6.);vec3 bl=m.rgb/max(m.a,.02),b2=m2.rgb/max(m2.a,.02);fin+=max(bl-.42,0.)*blo*.4+b2*b2*blo*.09;
 vec2 v=u-.5;fin*=1.-dot(v,v)*.42*rel;fin+=fl*vec3(1.,.93,.8)*exp(-dot(q,q)*5.);o=vec4(fin,1);}`;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
const mk=(v,f)=>{const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,v));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(P);const U={};for(let i=0;i<gl.getProgramParameter(P,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(P,i).name;U[n]=gl.getUniformLocation(P,n)}return{P,U}};
let p1,p2,p3;try{p1=mk(VS,F1);p2=mk(VS,F2);p3=mk(VF,F3)}catch(e){console.warn(e);return null}
const buf=[0,1,2,3].map(()=>gl.createBuffer()),cb=gl.createBuffer(),fb0=gl.createBuffer(),va=gl.createVertexArray(),ve=gl.createVertexArray();let type=0,flagged=false;
gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,cb);gl.bufferData(gl.ARRAY_BUFFER,N*3,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,3,gl.UNSIGNED_BYTE,true,0,0);gl.vertexAttribDivisor(4,1);
function setType(t){type=t;gl.bindVertexArray(va);buf.forEach((b,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,N*4,gl.STREAM_DRAW);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,1,t,false,0,0);gl.vertexAttribDivisor(i,1)})}
const T=[gl.createTexture(),gl.createTexture()],FB=[gl.createFramebuffer(),gl.createFramebuffer()];let w=0,h=0,tier=0,ok=true;
function size(t){tier=t;const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,3),s=Math.min(scales[t],Math.max(1.6,(r.width||W)*d/W)),nw=Math.round(W*s),nh=Math.round(H*s);if(nw===w&&nh===h)return;w=cv.width=nw;h=cv.height=nh;
 T.forEach((x,i)=>{gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,i?gl.RGBA8:gl.RGBA16F,w,h,0,gl.RGBA,i?gl.UNSIGNED_BYTE:gl.HALF_FLOAT,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,i?gl.LINEAR:gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER,FB[i]);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,x,0);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)ok=false})}
size(0);if(!ok)return null;
let last=0,slow=0,fr=0;const bk=back&&back.getContext('2d',{alpha:false});
const G={get tier(){return tier},get size(){return[w,h]},fixed:false,
 color(c){gl.bindBuffer(gl.ARRAY_BUFFER,cb);gl.bufferSubData(gl.ARRAY_BUFFER,0,c)},
 // flags: one byte a grain, 1 = shown grey
 flags(f){gl.bindVertexArray(va);if(!f){if(flagged){gl.disableVertexAttribArray(5);flagged=false}return}gl.bindBuffer(gl.ARRAY_BUFFER,fb0);gl.bufferData(gl.ARRAY_BUFFER,f,gl.STREAM_DRAW);if(!flagged){gl.enableVertexAttribArray(5);gl.vertexAttribPointer(5,1,gl.UNSIGNED_BYTE,false,0,0);gl.vertexAttribDivisor(5,1);flagged=true}},
 // o: k position scale, r colour radius, bead radius, str how far a moving grain is drawn out, rel relief 0..1, blo glow, li [x,y,strength], fl flash
 draw(x,y,px,py,o={}){const now=performance.now();if(!G.fixed&&o.live){const d=now-last;if(d<200)slow=slow*.95+d*.05;if(slow>27&&tier<scales.length-1&&(++fr>50)){fr=0;slow=16;size(tier+1)}}last=now;
  const t=x instanceof Int32Array?gl.INT:gl.FLOAT;if(t!==type)setType(t);[x,y,px,py].forEach((a,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,buf[i]);gl.bufferSubData(gl.ARRAY_BUFFER,0,a instanceof Float64Array?Float32Array.from(a):a)});
  const{k=1,r=1.35,bead=1.02,str=1,rel=1,blo=1,li=[.5,.5,0],frac=1,fl=0}=o;gl.viewport(0,0,w,h);gl.enable(gl.BLEND);gl.bindVertexArray(va);
  for(const[i,p,R]of[[0,p1,r],[1,p2,bead]]){gl.bindFramebuffer(gl.FRAMEBUFFER,FB[i]);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.blendEquation(i?gl.MAX:gl.FUNC_ADD);gl.blendFunc(gl.ONE,gl.ONE);gl.useProgram(p.P);gl.uniform2f(p.U.S,W,H);gl.uniform1f(p.U.k,k);gl.uniform1f(p.U.r,R);gl.uniform1f(p.U.str,str);gl.uniform1f(p.U.fr,frac);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,N)}
  gl.disable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,T[1]);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,T[0]);gl.generateMipmap(gl.TEXTURE_2D);
  gl.useProgram(p3.P);gl.bindVertexArray(ve);gl.uniform1i(p3.U.A,0);gl.uniform1i(p3.U.B,1);gl.uniform2f(p3.U.px,1/w,1/h);gl.uniform3fv(p3.U.bg,bg);gl.uniform1f(p3.U.rel,rel);gl.uniform1f(p3.U.blo,blo);gl.uniform1f(p3.U.sc,w/W*bead);gl.uniform3f(p3.U.li,li[0],1-li[1],li[2]);gl.uniform1f(p3.U.fl,fl);gl.drawArrays(gl.TRIANGLES,0,3);
  if(bk&&(G.n=(G.n||0)+1)%6===1)bk.drawImage(cv,0,0,back.width,back.height)},
 resize(){size(tier)}};
return G};
