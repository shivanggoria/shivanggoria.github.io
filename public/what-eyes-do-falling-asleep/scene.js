// Two closed eyes in lamp light. A height field, lit from one side, so the front of each eyeball shows as a moving bump under the lid.
const V=`attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
const F=`precision highp float;uniform vec2 R;uniform float U,CY,G,L,B,T;
float hs(vec2 p){p=mod(p,289.);vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ns(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float ga(float x,float s){x/=s;return exp(-x*x);}
float line(float u){return -.17-.15*(1.-u*u)+.05*u;}
float H(vec2 p){
 float s=p.x<0.?-1.:1.,ax=sqrt(p.x*p.x+.02);vec2 e=vec2(ax-1.,p.y);float u=e.x/.62;
 float h=1.15-.16*ax*ax-.05*p.y*p.y-.035*ax*ax*ax;
 h+=(.26+.34*smoothstep(.55,-1.4,p.y))*ga(p.x,.27+.15*smoothstep(-.3,-1.5,p.y))*smoothstep(1.3,-.2,p.y)*smoothstep(-2.3,-1.7,p.y);
 float by=.74-.16*e.x*e.x+.07*e.x;h+=.16*ga(p.y-by,.26)*smoothstep(1.25,.5,abs(e.x-.05));
 h-=.27*exp(-(e.x*e.x/.70+(p.y-.1)*(p.y-.1)/.34));
 float r2=e.x*e.x/.56+(p.y+.02)*(p.y+.02)/.34;h+=.35*pow(max(0.,1.-r2),1.45);
 vec2 c=vec2(p.x-s-G*.30,p.y+.06);h+=.092*exp(-dot(c,c)/.046)*smoothstep(1.,.45,r2);
 float cr=.30+.12*(1.-u*u)-.04*u;h-=.035*ga(p.y-cr,.03)*smoothstep(1.12,.75,abs(u));
 float ly=line(u);h-=.034*ga(p.y-ly,.024)*smoothstep(1.1,.95,abs(u));h+=.028*ga(p.y-ly+.075,.045)*smoothstep(1.05,.6,abs(u));
 h-=.03*ga(p.y+.62+.10*e.x,.10)*smoothstep(.85,.2,abs(e.x+.1));
 h+=.17*exp(-((ax-1.15)*(ax-1.15)/.5+(p.y+1.45)*(p.y+1.45)/.4));
 return h;}
float seg(vec2 p,vec2 a,vec2 b,out float k){vec2 d=b-a;k=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*k);}
void main(){
 vec2 p=(gl_FragCoord.xy-vec2(R.x*.5,R.y*CY))/U;p*=1.-B*.006;p.y-=B*.008;float px=1./U;
 float h=H(p),d=.012;vec3 n=normalize(vec3(h-H(p+vec2(d,0)),h-H(p+vec2(0,d)),d));
 float s=p.x<0.?-1.:1.,ax=abs(p.x);vec2 e=vec2(ax-1.,p.y);float u=e.x/.62;
 float po=ns(p*70.)-.5,p2=ns(p*31.+7.)-.5;n=normalize(n+vec3(po*.11+p2*.08,(ns(p*70.+40.)-.5)*.11,0.));
 vec3 l=normalize(vec3(-.74,.50,.50));
 float sh=1.,t=.03;for(int i=0;i<12;i++){vec2 q=p+l.xy*t;float g=h+l.z*t-H(q);sh=min(sh,.5+g*4.6/(.22+t));t*=1.28;}sh=smoothstep(0.,1.,sh);
 float df=max(0.,dot(n,l)),wr=max(0.,(dot(n,l)+.35)/1.35);
 vec3 sk=vec3(.62,.36,.235);float lid=exp(-(e.x*e.x/.42+(p.y+.02)*(p.y+.02)/.13));
 sk=mix(sk,vec3(.55,.265,.19),lid*.55);sk*=.93+.14*ns(p*5.)+.10*(ns(p*18.)-.5);sk=mix(sk,vec3(.60,.27,.18),.35*exp(-((ax-1.2)*(ax-1.2)/.5+(p.y+1.4)*(p.y+1.4)/.4)));
 vec3 warm=vec3(1.,.70,.42)*1.28*L,cool=vec3(.24,.36,.60);
 vec3 c=sk*(warm*(df*sh*.92+wr*.13*vec3(1.,.55,.4)*(.4+.6*sh))+cool*(.10+.30*max(0.,dot(n,normalize(vec3(.75,.35,.55))))));
 vec3 hv=normalize(l+vec3(0,0,1));float sp=pow(max(0.,dot(n,hv)),26.)*(.6+.8*ns(p*90.));c+=warm*sp*sh*.13;c+=cool*pow(max(0.,dot(n,normalize(vec3(.62,.35,1.)))),20.)*.07;
 float ly=line(u);float in1=smoothstep(1.06,.98,abs(u));
 c*=1.-.72*ga(p.y-ly,.016)*in1;
 // brows
 float bx=e.x-.02,by=.80-.17*bx*bx+.08*bx,bw=.105*(1.-smoothstep(.05,.78,bx)*.72)*smoothstep(-.70,-.52,bx)*smoothstep(.82,.55,bx);
 vec2 bq=vec2(bx,p.y-by);float an=mix(1.25,.18,smoothstep(-.6,.1,bx));vec2 bd=vec2(cos(an),sin(an));vec2 bb=vec2(dot(bq,bd),dot(bq,vec2(-bd.y,bd.x)));
 float st=.5*ns(vec2(bb.x*4.,bb.y*120.+s*20.))+.5*ns(vec2(bb.x*6.+9.,bb.y*175.+s*31.)),bm=smoothstep(1.15,.35,abs(bq.y)/(bw+.001))*step(.004,bw);c*=1.-bm*(.38+.52*smoothstep(.34,.60,st));
 // lashes
 float la=0.,id=floor((u+1.)*17.);for(int k=-4;k<=4;k++){float j=id+float(k);if(j<0.||j>33.)continue;float r=hs(vec2(j,3.+s)),v=(j+.5+(r-.5)*.7)/17.-1.;
  vec2 a0=vec2(v*.62,line(v));float ln=(.13+.085*r)*(1.-.35*v*v)*(1.+.25*v);vec2 a1=a0+vec2((v*.80+(r-.5)*.22)*ln*.52,-ln*.56),a2=a1+vec2((v*1.0+(r-.5)*.30)*ln*.62,-ln*.33);
  float k1,k2,d1=seg(e,a0,a1,k1),d2=seg(e,a1,a2,k2);float w1=mix(.0080,.0058,k1),w2=mix(.0058,.0008,k2);la=max(la,max(smoothstep(w1+px,w1-px*.5,d1),smoothstep(w2+px,w2-px*.5,d2)*(1.-k2*.5)));}
 c=mix(c,vec3(.018,.012,.012)+warm*.012,la*.94);
 float f=smoothstep(2.75,1.55,ax+.12*p.y*p.y)*smoothstep(-2.35,-.75,p.y)*smoothstep(2.35,1.0,p.y);c*=f;
 c=1.-exp(-c*2.1);c=pow(c,vec3(.80,.86,.90));c+=(hs(gl_FragCoord.xy+floor(T*12.)*7.)-.5)*.014;
 gl_FragColor=vec4(max(c,vec3(.016,.017,.024)),1.);}`;
function Face(cv){const g=cv.getContext('webgl',{antialias:false,powerPreference:'low-power'});if(!g)return null;
 const P=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,V],[g.FRAGMENT_SHADER,F]]){const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS)){console.error(g.getShaderInfoLog(o));return null}g.attachShader(P,o)}
 g.linkProgram(P);g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(P,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
 const u={};for(const k of['R','U','CY','G','L','B','T'])u[k]=g.getUniformLocation(P,k);let q=1.5,W,Hh,S;
 const fit=()=>{W=cv.clientWidth;Hh=cv.clientHeight;const r=Math.min(devicePixelRatio||1,q);cv.width=W*r|0;cv.height=Hh*r|0;S=cv.width/W;g.viewport(0,0,cv.width,cv.height)};fit();
 return{fit,lower(){if(q>.8){q=Math.max(.8,q*.85);fit()}},unit:()=>Math.min(W/3.55,Hh/3.5),draw(G,L,B,T){g.uniform2f(u.R,cv.width,cv.height);g.uniform1f(u.U,this.unit()*S);g.uniform1f(u.CY,W>=900?.50:.515);g.uniform1f(u.G,G);g.uniform1f(u.L,L);g.uniform1f(u.B,B);g.uniform1f(u.T,T%60);g.drawArrays(g.TRIANGLES,0,3)}}}
