// The rivers a train crosses, in order: [index on the ride, name, land drained above in sq km]. Uses the flow and the names of rain.js.
import {river} from './rain.js';
const X0=-1.69,Z0=-1.66,CE=.0025,W=1348,H=1352;let once=null;
export const waters=C=>once||=river(C).catch(e=>{once=null;throw e});
export function crossings(R,P,min=2500){const got=[],last=new Map;let pk=-1;
 for(let i=1;i<P.length;i++){const[ax,az]=P[i-1],[bx,bz]=P[i],n=Math.max(1,Math.ceil(Math.hypot(bx-ax,bz-az)/CE*4));
  for(let s=1;s<=n;s++){const x=ax+(bx-ax)*s/n,z=az+(bz-az)*s/n,a=(x-X0)/CE|0,b=(z-Z0)/CE|0,k=b*W+a;if(a<1||b<1||a>=W-1||b>=H-1||k===pk)continue;pk=k;if(R.D[k]<0||R.area[k]<min)continue;const m=R.name(k);if(!m)continue;const l=last.get(m);last.set(m,i);if(l!==undefined&&i-l<18)continue;const o=got.at(-1);if(o&&i-o[0]<4&&Math.abs(o[2]/R.area[k]-1)<.12)continue;got.push([i,m,Math.round(R.area[k])])}}
 return got}
