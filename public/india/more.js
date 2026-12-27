// More of India, each file loaded only when it's first asked for: phone signal, the family health survey, flights.
const once=f=>{let p=null;return()=>p||=f().catch(e=>{p=null;throw e})};
const pic=async u=>{const b=await(await fetch(u)).blob(),i=await createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none'}),c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);return g.getImageData(0,0,i.width,i.height)};
// bytes, gzipped and carried in a picture's pixels
export const bytes=async u=>{const{data:d}=await pic(u),o=new Uint8Array(d.length/4*3);for(let k=0,j=0;k<d.length;k+=4){o[j++]=d[k];o[j++]=d[k+1];o[j++]=d[k+2]}const n=new DataView(o.buffer).getUint32(0,true);return new Response(new Blob([o.subarray(4,4+n)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()};
const kept={};export const more=(base='d/')=>kept[base]||=make(base);
const make=base=>{
 // every 600 m square of India where somebody measured their phone's speed, Jul to Sep 2026 (Ookla open data, CC BY-NC-SA 4.0)
 const signal=once(async()=>{const b=await bytes(base+'signal.webp'),n=new DataView(b).getUint32(0,true),dz=new Uint16Array(b.slice(4,4+n*2)),x0=new Uint16Array(b.slice(4+n*2,4+n*4)),code=new Uint8Array(b,4+n*4,n),tests=new Uint8Array(b,4+n*5,n),x=new Float32Array(n),z=new Float32Array(n);for(let i=0,s=0;i<n;i++){s+=dz[i];z[i]=s/65535*3.5-1.70;x[i]=x0[i]/65535*3.5-1.69}
  const mb=c=>2**(c/32)-1,lo=v=>{let a=0,b=n;while(a<b){const m=a+b>>1;z[m]<v?a=m+1:b=m}return a};
  // around a place: how many squares, how many tests, and the middle speed (every test counts once)
  const around=(X,Z,r)=>{const h=new Float64Array(256);let sq=0,ts=0;for(let i=lo(Z-r);i<n&&z[i]<=Z+r;i++)if((x[i]-X)**2+(z[i]-Z)**2<=r*r){sq++;ts+=tests[i];h[code[i]]+=tests[i]}let c=0,a=0;while(c<255&&(a+=h[c])<ts/2)c++;return{squares:sq,tests:ts,mbps:ts?mb(c):null}};
  return{n,x,z,code,tests,mb,from:lo,around}});
 // National Family Health Survey 5 (2019-21), 704 districts, 14 answers each
 const survey=once(async()=>{const[j,d]=await Promise.all([bytes(base+'survey.webp').then(b=>JSON.parse(new TextDecoder().decode(b))),pic(base+'district.webp')]),L=j.districts.map((q,i)=>({i:i+1,name:q[0],state:q[1],x:q[2],z:q[3],people:q[4],v:q[5]})),W=d.width,H=d.height,id=new Uint16Array(W*H);for(let k=0;k<W*H;k++)id[k]=d.data[k*4]*256+d.data[k*4+1];
  const at=(x,z)=>{const i=(x+1.42)/.0025|0,k=(z+1.66)/.0025|0;return i<0||k<0||i>=W||k>=H?null:L[id[k*W+i]-1]||null};
  const sorted=j.asks.map((_,a)=>L.map(q=>q.v[a]).filter(v=>v!==null).sort((a,b)=>a-b));
  // of 100 districts, how many have a smaller number for this question
  const below=(a,v)=>{const s=sorted[a];let n=0;while(n<s.length&&s[n]<v)n++;return n/s.length*100};
  return{asks:j.asks,list:L,at,id,W,H,X0:-1.42,Z0:-1.66,C:.0025,sorted,below}});
 // passengers a month between airports, counted by India's aviation regulator
 const air=once(async()=>{const j=await(await fetch(base+'air.json')).json(),P=j.airports.map(a=>({code:a[0],name:a[1],x:a[2],z:a[3],people:a[4],home:!!a[5],lon:a[6],lat:a[7]}));return{airports:P,pairs:j.pairs.map(p=>({a:P[p[0]],b:P[p[1]],people:p[2]}))}});
 // a normal year of rain, month by month, and the winds that carry it (CHPclim v2, UC Santa Barbara; NCEP/NCAR reanalysis 1991-2020, NOAA)
 const monsoon=once(async()=>{const[j,d]=await Promise.all([fetch(base+'monsoon.json').then(r=>r.json()),pic(base+'rain12.webp')]),S=512,D=d.data,w=j.wind;
  // millimetres in month m (0 to 11) at a place on land
  const mm=(x,z,m)=>{const i=Math.max(0,Math.min(S-1,(x+1.69)/3.5*S|0)),k=Math.max(0,Math.min(S-1,(z+1.70)/3.5*S|0)),q=m/3|0;return(D[((k+(q>>1)*S)*S*2+i+(q&1)*S)*4+m%3]/255)**2*3300};
  // wind towards the east and the north, metres a second, at a longitude and latitude
  const wind=(lon,lat,m)=>{const c=Math.max(0,Math.min(w.cols-1.001,(lon-w.lon0)/w.step)),r=Math.max(0,Math.min(w.rows-1.001,(w.lat0-lat)/w.step)),i=c|0,k=r|0,a=c-i,b=r-k,f=g=>{const G=g[m],p=k*w.cols+i;return(G[p]*(1-a)+G[p+1]*a)*(1-b)+(G[p+w.cols]*(1-a)+G[p+w.cols+1]*a)*b};return[f(w.u),f(w.v)]};
  return{image:d,size:S,mm,wind,year:(x,z)=>Array.from({length:12},(_,m)=>mm(x,z,m)),india:j.india_mm,people100:j.people_100mm}});
 // real places a traveller would point at, best known first. x, z in thousands of km
 const sights=once(async()=>{const j=await(await fetch(base+'sights.json')).json(),all=j.s.map((r,i)=>({name:r[0],kind:j.k[r[1]],x:r[2]/1e4,z:r[3]/1e4,fact:r[4],rank:i}));
  // what you pass on a way given as [x,z] points: the nearest point on it, which side, how far off
  const along=(P,within=20,top=1600)=>{const o=[],R=within/1e3;for(const s of all.slice(0,top)){let d=1e9,k=-1;for(let i=0;i<P.length;i++){const u=P[i][0]-s.x,v=P[i][1]-s.z;if(u>R||u<-R||v>R||v<-R)continue;const w=u*u+v*v;if(w<d){d=w;k=i}}if(k<0||d>R*R)continue;const a=P[Math.max(0,k-3)],b=P[Math.min(P.length-1,k+3)],dx=b[0]-a[0],dz=b[1]-a[1];o.push({...s,i:k,km:Math.round(Math.sqrt(d)*1e3),side:(s.x-P[k][0])*dz-(s.z-P[k][1])*dx>0?'left':'right'})}return o};
  return{all,along,kinds:j.k}});
 return{signal,survey,air,monsoon,sights}};
