// The sums behind "Villages near a place". Nothing here touches the page, so it can be tested on its own.
const RAD=Math.PI/180;
// the India map keeps places in thousands of km on an equal-area map centred on 22.5 N, 82 E. Back to latitude and longitude:
export const ll=(x,z)=>{const y=-z,r=Math.hypot(x,y)+1e-9,k=2*Math.asin(r/2/6.371),a=22.5*RAD;return[Math.asin(Math.cos(k)*Math.sin(a)+y*Math.sin(k)*Math.cos(a)/r)/RAD,82+Math.atan2(x*Math.sin(k),r*Math.cos(a)*Math.cos(k)-y*Math.sin(a)*Math.sin(k))/RAD]};
export const xz=(la,lo)=>{const a=22.5*RAD,p=la*RAD,l=(lo-82)*RAD,k=Math.sqrt(2/(1+Math.sin(a)*Math.sin(p)+Math.cos(a)*Math.cos(p)*Math.cos(l)));return[6.371*k*Math.cos(p)*Math.sin(l),-6.371*k*(Math.cos(a)*Math.sin(p)-Math.sin(a)*Math.cos(p)*Math.cos(l))]};
export const km=(a,b)=>{const s=Math.sin((b[0]-a[0])*RAD/2)**2+Math.cos(a[0]*RAD)*Math.cos(b[0]*RAD)*Math.sin((b[1]-a[1])*RAD/2)**2;return 2*6371*Math.asin(Math.sqrt(s))};
const DIR=['north','north-east','east','south-east','south','south-west','west','north-west'];
export const way=(a,b)=>{const y=Math.sin((b[1]-a[1])*RAD)*Math.cos(b[0]*RAD),x=Math.cos(a[0]*RAD)*Math.sin(b[0]*RAD)-Math.sin(a[0]*RAD)*Math.cos(b[0]*RAD)*Math.cos((b[1]-a[1])*RAD);return DIR[Math.round(((Math.atan2(y,x)/RAD+360)%360)/45)%8]};
// people are stored in steps of about 6%, so they are shown rounded. 255 means 24.9 lakh or more
export const people=P=>P?2**(P/12):0;
export const round=v=>v<100?Math.round(v/5)*5:v<1e3?Math.round(v/10)*10:v<1e4?Math.round(v/100)*100:v<1e5?Math.round(v/1e3)*1e3:Math.round(v/1e4)*1e4;
export const big=v=>v>=1e7?(v/1e7).toFixed(1).replace('.0','')+' crore':v>=1e5?(v/1e5).toFixed(1).replace('.0','')+' lakh':new Intl.NumberFormat('en-IN').format(round(v));
const OFFICE=/ (M Corp|M Cl|M C|Mc|Np|Npp|Nac|Cb|Nagar Panchayat|Town Council|Municipality|Municipal Board|Cantonment Board|(Municipal|City) (Corporation|Council|Committee)|Corporation|Corp|Rv|Tp)( Ct)?$/;
export const tidy=s=>({Bbmp:'Bengaluru','Greater Mumbai':'Mumbai','Jaipur Heritage':'Jaipur','Jodhpur South':'Jodhpur','Kota South':'Kota'}[s]||s.replace(/^(Municipal (Committee|Council|Corporation)|Nagar Palika) /,'').replace(OFFICE,'')||s);
export const WATER=[['tap',3],['hand pump or borewell',24],['well',4],['spring',32],['river, canal or pond',192]];
export const drank=w=>w?WATER.filter(e=>w&e[1]).map(e=>e[0]).join(', '):'';
// every village whose middle lies within r km of c ([lat, lon])
export const within=(D,c,r)=>{const[x,z]=xz(...c),q=r/1e3*1.03,G=D.G,a=Math.max(0,(x-q+1.69)/3.5*G|0),b=Math.min(G-1,(x+q+1.69)/3.5*G|0),e=Math.max(0,(z-q+1.70)/3.5*G|0),f=Math.min(G-1,(z+q+1.70)/3.5*G|0),O=[],seen=new Set;
 for(let j=e;j<=f;j++)for(let i=a;i<=b;i++)for(let k=D.gs[j*G+i];k<D.gs[j*G+i+1];k++){const v=D.gi[k];if((D.X[v]-x)**2+(D.Z[v]-z)**2>q*q)continue;const p=ll(D.X[v],D.Z[v]),d=km(c,p);if(d>r)continue;const n=tidy(D.N[D.own[v]]),key=n+'|'+p[0].toFixed(3)+'|'+p[1].toFixed(3);if(seen.has(key))continue;seen.add(key);O.push({i:v,name:n,lat:p[0],lon:p[1],km:d,way:d<.3?'':way(c,p),P:D.P[v],people:people(D.P[v])})}
 return O.sort((p,q)=>p.km-q.km)};
// a short round: nearest first, then untangle it. Good enough for a day out, not a promise of the shortest road
export const tour=(c,L)=>{const left=[...L],T=[];let at=[c[0],c[1]];while(left.length){let b=0;left.forEach((p,i)=>{if(km(at,[p.lat,p.lon])<km(at,[left[b].lat,left[b].lon]))b=i});const p=left.splice(b,1)[0];T.push(p);at=[p.lat,p.lon]}
 const len=t=>{let s=0,a=c;for(const p of t){const q=[p.lat,p.lon];s+=km(a,q);a=q}return s+km(a,c)};let best=len(T),go=1;while(go){go=0;for(let i=0;i<T.length-1;i++)for(let j=i+1;j<T.length;j++){const t=[...T.slice(0,i),...T.slice(i,j+1).reverse(),...T.slice(j+1)],l=len(t);if(l<best-1e-6){T.splice(0,T.length,...t);best=l;go=1}}}return{stops:T,km:best}};
