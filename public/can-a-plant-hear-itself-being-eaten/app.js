const $=i=>document.getElementById(i),cl=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,cv=$('cv'),gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'low-power'});
const HD='#version 300 es\nprecision highp float;precision highp int;\n',NOISE=`float h1(vec2 p){uvec2 q=floatBitsToUint(p+.5);uint n=q.x*1597334677u^q.y*3812015801u;n=(n^(n>>15))*2246822519u;n=(n^(n>>13))*3266489917u;n^=n>>16;return float(n>>8)/16777216.;}vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+7.1));}
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.5+vn(p*2.03)*.25+vn(p*4.1)*.125+vn(p*8.2)*.0625;}\n`;
let W=2,H=2,P={},Q,bake,tex,mask,mk=document.createElement('canvas'),mx=mk.getContext('2d'),D=null,ok=false;
let step=0,run=false,t0=0,nb=0,ex=.1,EX=.1,cat=1,CAT=1,disc=0,DISC=0,gold=0,GOLD=0,clock=0,last=0,rip=[],ac=null,src=null,buf=null,mouth={x:.1,y:.1},MT={x:.1,y:.1},bite=0,px=0,PX=0,shake=0;
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[35633,v],[35632,f]]){const o=gl.createShader(t);gl.shaderSource(o,HD+s);gl.compileShader(o);if(!gl.getShaderParameter(o,35713))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);const u={};for(let i=0;i<gl.getProgramParameter(p,35718);i++){const n=gl.getActiveUniform(p,i).name.replace('[0]','');u[n]=gl.getUniformLocation(p,n)}return{p,u}}
const VQ='layout(location=0)in vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0,1);}';
function init(){
 // leaf anatomy, drawn once: r=veins g=blade thickness b=cell number a=distance to cell wall
 P.bake=prog(VQ,NOISE+`in vec2 v;out vec4 o;uniform vec2 S;
 vec3 vor(vec2 p){vec2 i=floor(p),f=p-i;float a=9.,b=9.,id=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),c=g+.5+.42*(h2(i+g)*2.-1.)-f;float d=length(c);if(d<a){b=a;a=d;id=h1(i+g+3.7);}else b=min(b,d);}return vec3(b-a,id,a);}
 void main(){vec2 p=(v-.5)*S/S.y;vec2 w=p+(vec2(vn(p*5.+31.),vn(p*5.+49.))-.5)*.035;float asp=S.x/S.y,mx=-.17*min(1.,asp/.5)-.03-.12*smoothstep(.6,1.6,asp),m=w.x-(mx+w.y*.16+w.y*w.y*.12),am=abs(m);
 float rib=smoothstep(.0135-.006*w.y,.004,am)+.35*smoothstep(.03,.0,am);
 float s=w.y-am*.72+am*am*.5+(m>0.?.05:0.),q=s/.165,f=abs(fract(q)-.5)*.165,lw=.0058*(1.-.55*smoothstep(0.,.45,am));float lat=smoothstep(lw,lw*.25,f)*smoothstep(.7,.3,am)+.25*smoothstep(lw*3.5,0.,f);
 vec3 A=vor(w*vec2(19.,21.)+vec2(40.3,40.7)),B=vor(w*52.+90.4),C=vor(p*150.+210.6);
 float ne=smoothstep(.085,.02,A.x)*.55+smoothstep(.10,.02,B.x)*.27;
 o=vec4(min(1.,max(rib,lat)+ne*(1.-max(rib,lat))),.5+.5*(fbm(p*6.+23.)-.45)+.16*smoothstep(0.,.35,B.x)+.05*C.x,C.y,smoothstep(.03,.22,C.x)*smoothstep(.62,.3,C.z));}`);
 P.leaf=prog(VQ,NOISE+`in vec2 v;out vec4 o;uniform vec2 S;uniform sampler2D L,M;uniform vec4 R[10];uniform float t,ex,cat,disc,gold,px;uniform vec2 B[6];
 float edge(float y){return ex-.42*y*y+.012*sin(y*17.+1.)+.006*sin(y*41.);}
 float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/(dot(d,d)+1e-6),0.,1.));}
 void main(){vec2 p=(v-.5)*S/S.y;vec2 g=vec2(0);float hh=0.;
 for(int i=0;i<10;i++){float T=t-R[i].z;if(R[i].w<=0.||T>1.1)continue;vec2 d=p-R[i].xy;float r=length(d)+1e-4,x=r-T*1.15,e=exp(-x*x*420.)*R[i].w*exp(-T*2.6)/(1.+r*2.2);float k=95.;hh+=e*sin(x*k);g+=d/r*e*cos(x*k);}
 vec2 q=v+(g*.0042+vec2(px*.004,0.))*vec2(S.y/S.x,1.);
 vec4 l=texture(L,q);vec2 e=1.5/S;float gx=texture(L,q+vec2(e.x,0)).y-l.y+(texture(L,q+vec2(e.x,0)).x-l.x)*.5,gy=texture(L,q+vec2(0,e.y)).y-l.y+(texture(L,q+vec2(0,e.y)).x-l.x)*.5;
 vec3 n=normalize(vec3(-gx*2.2-g.x*.55,-gy*2.2-g.y*.55,1.));
 float m=texture(M,vec2(v.x,1.-v.y)).a,dm=edge(p.y)-p.x+hh*.0015,cut=smoothstep(.62,.38,m),in_=smoothstep(-.0012,.0012,dm)*smoothstep(.54,.46,m);
 // sunlit garden, far out of focus
 vec2 b=p*vec2(1.,1.);float f1=fbm(b*3.2+4.),f2=fbm(b*5.+20.);vec3 bg=mix(vec3(.10,.24,.09),vec3(.62,.78,.36),smoothstep(.22,.72,f1+.35*p.y));bg=mix(bg,vec3(1.,.95,.66),smoothstep(.42,.85,f2+.55*p.y)*.75);
 for(int i=0;i<7;i++){vec2 c=vec2(h1(vec2(i,3.))-.35,h1(vec2(i,8.))-.45)*vec2(1.1,.95)+vec2(ex*.4+px*.02,0.);float r=.035+.04*h1(vec2(i,1.)),d=length(p-c);bg+=vec3(.30,.32,.14)*smoothstep(r,r*.86,d)*(.45+.55*smoothstep(r*.6,r,d))*.55;}
 // blade lit from behind
 float sun=.62+.75*exp(-dot(p-vec2(.16,.30),p-vec2(.16,.30))*3.2);
 vec3 deep=vec3(.045,.20,.028),lit=vec3(.42,.70,.10),ve=vec3(.80,.93,.42);
 vec3 c=mix(deep,lit,clamp(l.y*.95-.05,0.,1.))*sun*1.12;c=mix(c,ve*sun,l.x*.62);
 vec3 lt=normalize(vec3(.55,.62,.55));float df=dot(n,lt)-.55;c*=1.+df*1.15;c+=vec3(1.,1.,.8)*pow(max(0.,dot(reflect(-lt,n),vec3(0,0,1))),26.)*.16;c*=1.+hh*.34;
 float da=smoothstep(.0,.05,dm);c*=mix(1.22,1.,da);
 float wound=smoothstep(.06,.46,m);c=mix(c,vec3(.70,.72,.28)*sun,wound*.75);
 // caterpillar's shadow, the shaker's shadow
 float s=9.;for(int i=0;i<5;i++)s=min(s,seg(p-vec2(-.012,-.010),B[i],B[i+1]));c*=1.-.62*cat*smoothstep(.05,.012,s);
 float dd=length(p-vec2(-.01,-.06));c*=1.-disc*.66*smoothstep(.052,.040,dd);c+=disc*vec3(.25,.3,.12)*smoothstep(.007,0.,abs(dd-.049))*.35;c*=1.-disc*.5*smoothstep(.0075,.005,abs(p.x+.01+(p.y+.06)*.18))*step(p.y,-.10);
 // defence compounds: the gold rises to 46% of the screen against 46 x 1.32
 float top=(p.x<0.?.46:.6072)*smoothstep(0.,1.,gold),yy=v.y+(l.z-.5)*.016,hit=l.w*step(yy,top)*(.55+.45*l.z),on=step(.004,gold),line=smoothstep(.012,.0,abs(yy-top))*gold;float tw=.85+.15*sin(t*1.6+l.z*90.);
 c=mix(c,c*.42,gold*.8);c=mix(c,mix(c,vec3(.72,.42,.04),.55),step(yy,top)*on);c=mix(c,vec3(1.,.74,.16)*1.12*tw,hit*on*.92);c+=vec3(1.,.8,.3)*line*.35;c=mix(c,vec3(1.,1.,.9),gold*smoothstep(1.6/S.y,.4/S.y,abs(p.x))*.8);
 vec3 r=mix(bg,c,in_);r=r/(1.+max(vec3(0),r-.75)*.55);o=vec4(pow(r,vec3(.92))+(h1(gl_FragCoord.xy)-.5)/200.,1);}`);
 P.body=prog(`layout(location=0)in vec3 a;layout(location=1)in vec3 n;layout(location=2)in vec2 u;out vec3 N,X;out vec2 U;uniform float asp;uniform vec4 T;uniform vec3 K;uniform float ball;void main(){vec3 q=a;N=n;if(ball>.5){float c=cos(K.z),s=sin(K.z);vec3 b=a*vec3(T.w*K.x,T.w*K.y,T.w);b.xy=mat2(c,s,-s,c)*b.xy;q=b+T.xyz;N.xy=mat2(c,s,-s,c)*N.xy;}X=q;U=u;gl_Position=vec4(q.x*2./asp,q.y*2.,-q.z*3.,1);}`,NOISE+`in vec3 N,X;in vec2 U;out vec4 o;uniform vec3 col;uniform float ball,al;void main(){vec3 n=normalize(N);float hr=0.;vec3 c=col;
 if(ball<.5){float s=U.x*13.,f=abs(fract(s)-.5),cr=smoothstep(.36,.5,f);float fold=.5+.5*cos(fract(s)*6.2831*3.);c=mix(vec3(.30,.50,.13),vec3(.46,.66,.24),smoothstep(-.3,.9,n.z));c=mix(c,vec3(.86,.82,.28),smoothstep(.10,.03,abs(U.y-.25))*.7);c+=vec3(.6,.55,.1)*smoothstep(.02,.006,length(vec2((fract(s)-.5)*.08,U.y-.40)));c*=1.-.34*cr-.07*fold;hr=h1(floor(vec2(U.x*420.,U.y*150.)));c*=.90+.2*hr;}
 vec3 l=normalize(vec3(.55,.62,.55));float d=max(0.,dot(n,l)),r=pow(1.-max(0.,n.z),2.2);c*=.42+.95*d;c+=(col*.5+vec3(.45,.5,.2))*r*(.35+.65*max(0.,dot(n.xy,vec2(.66,.75))))*(ball<.5?1.:.35);c+=vec3(1,1,.85)*pow(max(0.,dot(reflect(-l,n),vec3(0,0,1))),ball>.5?40.:14.)*(ball>.5?.35:.10);o=vec4(pow(c,vec3(.92))*al,al);}`);
 Q=gl.createVertexArray();gl.bindVertexArray(Q);gl.bindBuffer(34962,gl.createBuffer());gl.bufferData(34962,new Float32Array([-1,-1,3,-1,-1,3]),35044);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,5126,false,0,0);
 // caterpillar body tube and one ball for head, legs and jaws
 const mesh=(n,m)=>{const a=gl.createVertexArray(),b=gl.createBuffer(),i=gl.createBuffer(),I=[];gl.bindVertexArray(a);gl.bindBuffer(34962,b);gl.bufferData(34962,(n+1)*(m+1)*32,35048);[[3,0],[3,12],[2,24]].forEach(([s,o],k)=>{gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,s,5126,false,32,o)});for(let y=0;y<n;y++)for(let x=0;x<m;x++){const p=y*(m+1)+x;I.push(p,p+1,p+m+1,p+1,p+m+2,p+m+1)}gl.bindBuffer(34963,i);gl.bufferData(34963,new Uint16Array(I),35044);return{a,b,n,m,c:I.length,d:new Float32Array((n+1)*(m+1)*8)}};
 tube=mesh(110,20);ball=mesh(14,18);let k=0;for(let y=0;y<=14;y++)for(let x=0;x<=18;x++){const f=y/14*Math.PI,g=x/18*Math.PI*2,v=[Math.sin(f)*Math.cos(g),Math.cos(f),Math.sin(f)*Math.sin(g)];ball.d.set([...v,...v,x/18,y/14],k);k+=8}gl.bindBuffer(34962,ball.b);gl.bufferSubData(34962,0,ball.d);
 mask=gl.createTexture();size()}
let tube,ball;
function size(){const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,r.width>900?1.5:2);W=cv.width=Math.max(2,r.width*d|0);H=cv.height=Math.max(2,r.height*d|0);
 if(tex)gl.deleteTexture(tex);tex=gl.createTexture();gl.bindTexture(3553,tex);gl.texImage2D(3553,0,32856,W,H,0,6408,5121,null);for(const[a,b]of[[10241,9729],[10240,9729],[10242,33071],[10243,33071]])gl.texParameteri(3553,a,b);
 const f=gl.createFramebuffer();gl.bindFramebuffer(36160,f);gl.framebufferTexture2D(36160,36064,3553,tex,0);gl.viewport(0,0,W,H);gl.disable(2929);gl.useProgram(P.bake.p);gl.uniform2f(P.bake.u.S,W,H);gl.bindVertexArray(Q);gl.drawArrays(4,0,3);gl.bindFramebuffer(36160,null);gl.deleteFramebuffer(f);
 mk.width=Math.round(W/2);mk.height=Math.round(H/2);const n=nb;clean();if(step===0||step===1)for(let i=0;i<n;i++)chew(i);nb=n}
const edge=y=>.1-.42*y*y+.012*Math.sin(y*17+1)+.006*Math.sin(y*41);
// the bites sweep down towards the body, then start again a little deeper: that's how they feed
function spot(i){const n=[11,13,14],s=i<11?0:i<24?1:2,j=i-[0,11,24][s],k=j/(n[s]-1),r=[.018,.043,.068][s],a=mix(1.25,-1.15,k),y=.045+Math.sin(a)*(r+.052);return{x:edge(.045)-Math.cos(a)*(r+.004)+.004,y,r:.0185}}
function clean(){mx.clearRect(0,0,mk.width,mk.height);nb=0;up()}
function up(){gl.bindTexture(3553,mask);gl.texImage2D(3553,0,6408,6408,5121,mk);for(const[a,b]of[[10241,9729],[10240,9729],[10242,33071],[10243,33071]])gl.texParameteri(3553,a,b)}
function chew(i){const s=spot(i),h=mk.height,x=mk.width/2+s.x*h,y=h/2-s.y*h,r=s.r*h;for(const[o,q]of[[0,1],[.75,.6]]){const X=x+o*r*1.1,g=mx.createRadialGradient(X,y,r*.72,X,y,r*1.28);g.addColorStop(0,'#000f');g.addColorStop(.42,'#0009');g.addColorStop(1,'#0000');mx.fillStyle=g;mx.fillRect(X-r*1.4,y-r*1.4,r*2.8,r*2.8)}up()}
function spine(){const M=mouth,br=Math.sin(clock*1.7)*.0012,A=[M.x+.016,M.y-.006+bite*.004],e=y=>edge(y)+.010,a=-.075+(M.y-.05)*.22;return[[M.x+.012,M.y+.004],[M.x+.034,M.y-.018],[Math.max(e(a)-.004,M.x+.040)+br,mix(M.y-.045,a,.5)],[e(a)-.006,a-.03],[e(-.17)-.007+br,-.17],[e(-.25)-.008,-.25+br]]}
function cr(P,t){const n=P.length-1,x=cl(t,0,.9999)*n,i=x|0,f=x-i,g=k=>P[cl(k,0,n)],a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);return[0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(3*b[k]-a[k]-3*c[k]+d[k])*f*f*f))}
function draw(){
 gl.viewport(0,0,W,H);gl.disable(2929);gl.disable(3042);const S=spine(),slide=(1-cat)*.42,u=P.leaf.u;gl.useProgram(P.leaf.p);gl.uniform2f(u.S,W,H);gl.uniform1f(u.t,clock);gl.uniform1f(u.ex,ex);gl.uniform1f(u.cat,cat);gl.uniform1f(u.disc,disc);gl.uniform1f(u.gold,gold);gl.uniform1f(u.px,px);
 const R=new Float32Array(40);rip.slice(-10).forEach((r,i)=>R.set(r,i*4));gl.uniform4fv(u.R,R);gl.uniform2fv(u.B,new Float32Array(S.flatMap(p=>[p[0]+slide,p[1]])));
 gl.activeTexture(33984);gl.bindTexture(3553,tex);gl.uniform1i(u.L,0);gl.activeTexture(33985);gl.bindTexture(3553,mask);gl.uniform1i(u.M,1);gl.activeTexture(33984);gl.bindVertexArray(Q);gl.drawArrays(4,0,3);
 if(cat>.02){gl.enable(2929);gl.clear(256);const b=P.body.u;gl.useProgram(P.body.p);gl.uniform1f(b.asp,W/H);gl.uniform1f(b.al,1);
  let k=0;const n=tube.n,m=tube.m,d=tube.d;for(let i=0;i<=n;i++){const t=i/n,p=cr(S,t),q=cr(S,Math.min(1,t+.01)),o=cr(S,Math.max(0,t-.01));let tx=q[0]-o[0],ty=q[1]-o[1],l=Math.hypot(tx,ty)||1;tx/=l;ty/=l;const s=t*13,f=Math.abs(s%1-.5),r=.0225*Math.pow(Math.sin(Math.PI*(.13+t*.70)),.55)*Math.sqrt(Math.max(0,1-Math.pow(sm(.9,1,t)*.5+cl((t-.9)/.1,0,1)*.5,2)))*(1-.10*sm(.34,.5,f))*(1+.03*Math.sin(clock*2.2-t*9));for(let j=0;j<=m;j++){const a=j/m*Math.PI*2,c=Math.cos(a),z=Math.sin(a);d.set([p[0]+slide-ty*c*r,p[1]+tx*c*r,z*r+.03,-ty*c,tx*c,z,t,j/m],k);k+=8}}
  gl.bindVertexArray(tube.a);gl.bindBuffer(34962,tube.b);gl.bufferSubData(34962,0,d);gl.uniform1f(b.ball,0);gl.uniform3f(b.col,.36,.56,.2);gl.drawElements(4,tube.c,5123,0);
  gl.bindVertexArray(ball.a);gl.uniform1f(b.ball,1);const B=(x,y,z,r,sx,sy,an,c)=>{gl.uniform4f(b.T,x+slide,y,z,r);gl.uniform3f(b.K,sx,sy,an);gl.uniform3f(b.col,...c);gl.drawElements(4,ball.c,5123,0)};
  const h=S[0],an=Math.atan2(S[0][1]-S[1][1],S[0][0]-S[1][0]),c=Math.cos(an),s=Math.sin(an),at=(f,g)=>[h[0]+c*f-s*g,h[1]+s*f+c*g],G=[.42,.58,.22],K=[.20,.12,.05],j=.0045*(1-bite)+.0012;
  B(h[0],h[1],.034,.0162,1,1.04,an,G);for(const[f,g]of[[.004,.0085],[.0075,.0065],[.001,.0105]]){const p=at(f,g);B(p[0],p[1],.0445,.0014,1,1,0,[.05,.05,.04])}
  for(const g of[-1,1]){const p=at(.0165,g*j);B(p[0],p[1],.036,.0052,1.25,.62,an-g*(.35-.35*bite),K)}
  for(const[t,z]of[[.10,.7],[.15,.8],[.20,.9],[.52,1.25],[.61,1.25],[.70,1.25],[.79,1.25],[.95,1.2]]){const p=cr(S,t);B(p[0]-.018,p[1],.026,.0062*z,1.5,.8,0,t<.3?[.34,.42,.16]:[.38,.56,.2])}
 }}
function rr(x,y,a){rip.push([x,y,clock,a]);if(rip.length>10)rip.shift()}
function buzz(p){try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}}
function pattern(lag=0){const p=[];let t=-Math.round(lag*1000);for(const[b,a]of D.B){const w=Math.round(14+34*a),s=Math.round(b*1000);p.push(Math.max(1,s-t),w);t=s+w}return[1,...p.slice(0,97)]} // [on 1ms, wait, on, wait, on ...]
function stop(){run=false;buzz(0);if(src){try{src.stop()}catch(e){}src=null}}
function play(){stop();nb=0;if(step<2)clean();
 let lag=0;try{ac=ac||new(window.AudioContext||webkitAudioContext)();ac.resume();if(!buf){const b=atob(D.S),n=b.length/2;buf=ac.createBuffer(1,n,D.sr);const c=buf.getChannelData(0);for(let i=0;i<n;i++){let v=b.charCodeAt(2*i)|b.charCodeAt(2*i+1)<<8;c[i]=(v>32767?v-65536:v)/32768}}src=ac.createBufferSource();src.buffer=buf;src.connect(ac.destination);src.start(ac.currentTime+.06);lag=.06+Math.min(.25,ac.outputLatency||0)}catch(e){}
 buzz(pattern(Math.max(0,lag-.03)));t0=performance.now()/1000+lag;run=true;ui()}
const SAY=[
 ['A real caterpillar, eating a real leaf. A laser recorded every tiny shake. Turn your sound up.','Feel it eat',null],
 ['The leaf moved by less than a hundredth of a millimetre. Is that enough for a plant to notice?','Shake a leaf nobody is eating','Again'],
 ['Scientists shook leaves like this for two hours, with nothing eating them. Then they let real caterpillars in.','See what the plant did','Again'],
 ['The shaken leaf made a third more of the compounds that give mustard its bite. It has no ears, but it seems to feel.','Start again',null]],NOW=['Each shake is one real bite, about four every second.','The same shaking, with no caterpillar. A small device behind the leaf plays the recording.'];
// step 0 ready, 1 after the bites, 2 after the empty shake, 3 result
function say(s){const p=$('p');if(p.dataset.t===s)return;p.dataset.t=s;p.classList.add('off');setTimeout(()=>{p.textContent=p.dataset.t;p.classList.remove('off')},p.textContent?200:0)}
let part=0;
function ui(){const s=SAY[step];say(run?NOW[part]:s[0]);$('go').textContent=run?'Stop':s[1];$('go').className=run?'q':'';$('ag').hidden=run||!s[2];$('st').classList.toggle('res',step===3)}
function go(){if(!ok)return;if(run){stop();step=part===0?0:1;nb=0;if(part===0)clean();ui();return}
 if(step===0){part=0;play()}else if(step===1){part=1;clean();ex=-.75;EX=.17;CAT=0;DISC=1;step=2;play()}else if(step===2){step=3;EX=1.6;DISC=0;GOLD=1;ui()}else{step=0;part=0;EX=.1;CAT=1;DISC=0;GOLD=0;clean();ui()}}
function again(){if(step===1){step=0;part=0;play()}else if(step===2){part=1;play()}}
function done(){run=false;src=null;step=part===0?1:2;ui()}
function tick(n){requestAnimationFrame(tick);const now=performance.now()/1000,dt=Math.min(.1,Math.max(0,now-last));last=now;if(!ok)return;clock+=dt;
 if(run){const T=now-t0;while(nb<D.B.length&&T>=D.B[nb][0]){const a=D.B[nb][1];if(part===0){chew(nb);const s=spot(nb);rr(s.x,s.y,a*1.25)}else rr(-.01,-.06,a*1.25);bite=1;nb++;}if(T>D.E.length/50+.5)done();if(part===0){const s=spot(Math.min(nb,D.B.length-1));MT=s}}
 else if(step===0){MT=spot(0)}else MT=step===1?{x:edge(-.04)-.0,y:-.02}:MT;
 const k=1-Math.exp(-dt*11),q=1-Math.exp(-dt*2.6);mouth.x+=(MT.x-.006-mouth.x)*k;mouth.y+=(MT.y-mouth.y)*k;bite*=Math.exp(-dt*13);ex+=(EX-ex)*(1-Math.exp(-dt*(EX>1?1.4:3)));cat+=(CAT-cat)*q;disc+=(DISC-disc)*q;gold+=(GOLD-gold)*(1-Math.exp(-dt*(GOLD?.9:4)));px+=(PX-px)*k*.4;
 if(vis&&!document.hidden)draw()}
let vis=true;
new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(!vis&&run)go()}).observe(cv);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&run)go()});
$('go').onclick=go;$('ag').onclick=again;cv.onclick=()=>{if(!run&&step<2&&step===0)go()};
if(!calm)$('st').addEventListener('pointermove',e=>{PX=e.clientX/innerWidth*2-1});
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(ok)size()},120)});
fetch('data.json').then(r=>r.json()).then(d=>{D=d;init();last=performance.now()/1000;MT=spot(0);mouth={x:MT.x-.006,y:MT.y};ok=true;ui();requestAnimationFrame(tick)}).catch(e=>{$('p').textContent='This page needs WebGL to draw the leaf. The answer is written below.';console.error(e)});
