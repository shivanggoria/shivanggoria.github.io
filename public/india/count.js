// What is under your thumb: real people, places, trains, quakes, rock and crops inside a circle, counted in well under a millisecond.
// Units: 1 = 1,000 km. x east, z south, zero at 22.5 N 82 E (the same true-area map as slab.js), so a circle is the same size anywhere.
const X0=-1.42,Z0=-1.66,C=.0025,W=1180,H=1352,GC=.01,GW=295,GH=338,B=.06,BW=52,BH=60;
export const ROCK=['not mapped','river mud and sand','Deccan lava, 66 million years old','young soft rock, 3 to 66 million years old','granite','ancient basement rock, over 540 million years old','changed rock','other lava','old layered rock, 66 to 540 million years old'];
// json, gzipped and carried in a picture's pixels; the plain file is the fallback
const zj=async u=>{try{const b=await(await fetch(u+'.webp')).blob(),i=await createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none'}),c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);const d=g.getImageData(0,0,c.width,c.height).data,o=new Uint8Array(d.length/4*3);for(let k=0,j=0;k<d.length;k+=4){o[j++]=d[k];o[j++]=d[k+1];o[j++]=d[k+2]}const n=new DataView(o.buffer).getUint32(0,true);return await new Response(new Blob([o.subarray(4,4+n)]).stream().pipeThrough(new DecompressionStream('gzip'))).json()}catch{return(await fetch(u+'.json')).json()}};
const px=async u=>{const b=await(await fetch(u)).blob(),i=await createImageBitmap(b,{colorSpaceConversion:'none',premultiplyAlpha:'none'}),c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);return g.getImageData(0,0,i.width,i.height)};
export async function load(base='d/',o={}){
 const[pp,gr,D,Wl]=await Promise.all([px(base+'people.webp'),px(base+'ground.webp'),zj(base+'points'),zj(base+'wells').then(j=>j.w)]);
 // running sums along each row: a circle is then only 40 subtractions
 const P=new Float64Array((W+1)*H),V=new Uint32Array((W+1)*H),L=new Uint32Array((W+1)*H),K=new Uint32Array((W+1)*H),den=new Float32Array(W*H);
 for(let j=0,d=pp.data;j<H;j++)for(let i=0;i<W;i++){const q=(j*W+i)*4,k=d[q]*256+d[q+1],n=k<32768?k:32768+(k-32768)*24,a=j*(W+1)+i;den[j*W+i]=n;P[a+1]=P[a]+n;V[a+1]=V[a]+(d[q+2]&63);K[a+1]=K[a]+((d[q+2]>>6&1)&(d[q+2]>>7));L[a+1]=L[a]+(d[q+2]>>7)}
 const g=(x,z,o,c)=>{const i=(x-X0)/GC|0,j=(z-Z0)/GC|0;return i<0||j<0||i>=GW||j>=GH?0:gr.data[(j*GW*2+i+(o?GW:0))*4+c]};
 // points in buckets
 const bk=(n,f)=>{const b=Array.from({length:BW*BH},()=>[]);for(let k=0;k<n;k++){const[x,z]=f(k),i=(x-X0)/B|0,j=(z-Z0)/B|0;if(i>=0&&j>=0&&i<BW&&j<BH)b[j*BW+i].push(k)}return b};
 const each=(b,x,z,r,f)=>{for(let j=Math.max(0,(z-r-Z0)/B|0);j<=Math.min(BH-1,(z+r-Z0)/B|0);j++)for(let i=Math.max(0,(x-r-X0)/B|0);i<=Math.min(BW-1,(x+r-X0)/B|0);i++)for(const k of b[j*BW+i])f(k)};
 const Q=D.quakes,qn=Q.length/5,qb=bk(qn,k=>[Q[k*5]/1e3,Q[k*5+1]/1e3]),St=D.stations,sb=bk(St.length/2,k=>[St[k*2]/1e3,St[k*2+1]/1e3]),Tw=D.towns,wb=bk(Wl.length/3,k=>[Wl[k*3],Wl[k*3+1]]),tb=bk(Tw.length,k=>[Tw[k][2]/1e3,Tw[k][3]/1e3]);
 const rp=[];D.rivers.forEach((r,k)=>{for(let i=1;i<r.length;i+=2)rp.push(k,r[i]/1e3,r[i+1]/1e3)});const rb=bk(rp.length/3,k=>[rp[k*3+1],rp[k*3+2]]);
 const area=new Uint32Array(D.names.length);for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const q=(j*GW*2+i+GW)*4;area[gr.data[q]*256+gr.data[q+1]]++}
 // trains: every point is place and minute; each train is on the line between two of them
 // they come after the first picture, so the map is live sooner
 const T=[];let nt=5175;const trainsIn=(o.after||Promise.resolve()).then(()=>px(base+'trains.webp')).then(tr=>{const by=tr.data;let c=0;const u8=()=>{const v=by[(c/3|0)*4+c%3];c++;return v},u16=()=>u8()*256+u8();nt=u16();for(let t=0;t<nt;t++){const n=u16(),a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=(u16()-2000)/1e3;a[i*3+1]=(u16()-2000)/1e3;a[i*3+2]=u16()}T.push(a)}return nt})
 const now=()=>{const d=new Date;return(d.getUTCHours()*60+d.getUTCMinutes()+330+d.getUTCSeconds()/60)%1440};
 // where every train is at a minute of the day, as if each one ran daily: [x,z,x,z,...]
 const trains=(m=now(),out=[])=>{let n=0;for(const a of T){const e=a[a.length-1];for(let t=m;t<=e;t+=1440){if(t<a[2])continue;let i=1;while(i*3+2<a.length-1&&a[i*3+2]<t)i++;const p=(i-1)*3,q=i*3,f=Math.min(1,Math.max(0,(t-a[p+2])/Math.max(1e-6,a[q+2]-a[p+2])));out[n++]=a[p]+(a[q]-a[p])*f;out[n++]=a[p+1]+(a[q+1]-a[p+1])*f}}out.length=n;return out};
 // the last `back` minutes of every moving train: K places each, oldest first. [x,z]*K per train
 const NK=7,at1=(a,t)=>{let i=1;const n=a.length/3;while(i<n-1&&a[i*3+2]<t)i++;const p=(i-1)*3,q=i*3,f=Math.min(1,Math.max(0,(t-a[p+2])/Math.max(1e-6,a[q+2]-a[p+2])));return[a[p]+(a[q]-a[p])*f,a[p+1]+(a[q+1]-a[p+1])*f]};
 const trails=(m=now(),back=42)=>{const o=[];for(const a of T){const e=a[a.length-1];for(let t=m;t<=e;t+=1440){if(t<a[2])continue;for(let k=0;k<NK;k++)o.push(...at1(a,Math.max(a[2],t-back*(1-k/(NK-1)))))}}return new Float32Array(o)};
 const dseen=new Map,cs=new Float64Array(D.crops.length);
 const at=(x,z,r=.05,tp=null)=>{const o={people:0,places:0,land:0,counted:0};let all=0;
  for(let j=Math.ceil((z-r-Z0)/C-.5);j<=(z+r-Z0)/C-.5;j++){const dz=Z0+(j+.5)*C-z,h=Math.sqrt(Math.max(0,r*r-dz*dz));let a=Math.ceil((x-h-X0)/C-.5),b=Math.floor((x+h-X0)/C-.5)+1;all+=Math.max(0,b-a);if(j<0||j>=H)continue;a=Math.min(W,Math.max(0,a));b=Math.min(W,Math.max(a,b));const q=j*(W+1);o.people+=P[q+b]-P[q+a];o.places+=V[q+b]-V[q+a];o.land+=L[q+b]-L[q+a];o.counted+=K[q+b]-K[q+a]}
  o.counted/=o.land||1;o.land/=all||1; // land: share of the circle that is India. counted: share of that land the people map covers. places: only what volunteers have mapped, never compare it between states
  const R2=r*r,inn=(a,b)=>(a-x)**2+(b-z)**2<R2;
  {const w=[];each(wb,x,z,r,k=>{if(inn(Wl[k*3],Wl[k*3+1]))w.push(Wl[k*3+2])});w.sort((a,b)=>a-b);o.wells=w.length;o.water=w.length>2?w[w.length>>1]:null;o.deepest=w.length?w[w.length-1]:0}
  o.quakes=0;o.big=null;each(qb,x,z,r,k=>{if(inn(Q[k*5]/1e3,Q[k*5+1]/1e3)){o.quakes++;if(!o.big||Q[k*5+3]>o.big.mag*10)o.big={mag:Q[k*5+3]/10,year:Q[k*5+4],depth:Q[k*5+2]}}});
  // a much bigger one just outside the circle must be named, or the count misleads (Bhuj, 2001)
  o.near=null;each(qb,x,z,r*2,k=>{const m=Q[k*5+3]/10,d=Math.hypot(Q[k*5]/1e3-x,Q[k*5+1]/1e3-z);if(d<r*2&&d>=r&&m>=6.5&&m>(o.big?o.big.mag:0)&&m>(o.near?o.near.mag:0))o.near={mag:m,year:Q[k*5+4],km:Math.round(d*1000)}});
  o.stations=0;each(sb,x,z,r,k=>{if(inn(St[k*2]/1e3,St[k*2+1]/1e3))o.stations++});
  o.town=null;let tk=-1;each(tb,x,z,r,k=>{const t=Tw[k];if(inn(t[2]/1e3,t[3]/1e3)){const s=t[4]*1e9+t[5];if(s>tk){tk=s;o.town=[t[0],t[1]]}}});
  const rs=new Map;each(rb,x,z,r,k=>{if(inn(rp[k*3+1],rp[k*3+2])){const n=D.rivers[rp[k*3]][0];rs.set(n,Math.max(rs.get(n)||0,D.rivers[rp[k*3]].length))}});o.rivers=rs.size;o.river=[...rs].sort((a,b)=>b[1]-a[1])[0]?.[0]||null;
  if(tp){o.trains=0;for(let i=0;i<tp.length;i+=2)if(inn(tp[i],tp[i+1]))o.trains++}
  const rk=new Uint16Array(9);dseen.clear();let mo=0,se=0,n=0;for(let b=z-r+GC/2;b<z+r;b+=GC)for(let a=x-r+GC/2;a<x+r;a+=GC)if(inn(a,b)&&g(a,b,1,2)){rk[g(a,b,0,0)]++;mo+=g(a,b,0,1)/3;se+=g(a,b,0,2)/12;n++;const d=g(a,b,1,0)*256+g(a,b,1,1);d&&dseen.set(d,(dseen.get(d)||0)+1)}
  let bi=0;for(let i=1;i<9;i++)if(rk[i]>rk[bi]||!bi&&rk[i])bi=i;o.rock=bi;o.rockName=ROCK[bi];o.crust=n?mo/n:0;o.sediment=n?se/n:0;o.districts=dseen.size;
  cs.fill(0);for(const[d,k]of dseen)for(const[i,s]of D.crop[d]||[])cs[i]+=s/100*k/area[d];o.crops=cs;let ci=0;for(let i=1;i<cs.length;i++)if(cs[i]>cs[ci])ci=i;o.crop=cs[ci]>0?[D.crops[ci],cs[ci]]:null; // percent of all India's
  return o};
 // the crop a district matters most for: [name, percent of all India's]
 const best=(x,z)=>{let b=null;for(const[i,s]of D.crop[g(x,z,1,0)*256+g(x,z,1,1)]||[])if(!b||s>b[1]*100)b=[D.crops[i],s/100];return b};
 return{at,best,lines:T,trainsIn,wells:Wl,trains,trails,K:NK,ground:gr,now,den,grid:{X0,Z0,C,W,H},quakes:Q,towns:Tw,rivers:D.rivers,stations:St,trainCount:nt,cropNames:D.crops}}
