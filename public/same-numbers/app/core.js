// The same search as the Python package, for two tables in the page. Nothing leaves the browser.
const NUM=/(?<![\w.])\d{1,3}(?:,\d{3})+(?:\.\d+)?|(?<![A-Za-z\d.])\d+(?:[.·]\d+)?/g,CIT=/\[[\d,;–\- ]+\]/g;
const plain=s=>{if(s.includes('.')){let[a,b]=s.split('.');b=b.replace(/0+$/,'');a=a.replace(/^0+/,'')||'0';return b?a+'.'+b:a}return s.replace(/^0+/,'')||'0'};
function informative(c){const o=[];for(const m of String(c).replace(CIT,' ').match(NUM)||[]){const s=m.replace(/,/g,'').replace('·','.'),d=s.replace('.','').replace(/^0+/,'');
 if(d.length<3||s.length>12||d.replace(/0+$/,'').length<2)continue;if(!s.includes('.')){const v=+s;if(v>=1900&&v<=2100||v%100===0)continue}o.push(plain(s))}return o}
// every run of four neighbours, with the places [row, cell, which number in the cell] it was read from
function runs(rows){const F=new Map(),cells=rows.map((r,i)=>r.map((c,j)=>informative(c).map((n,k)=>[n,i,j,k]))),seq=cells.map(r=>r.flat()),w=Math.min(40,Math.max(0,...cells.map(r=>r.length)));
 for(let j=0;j<w;j++)for(const k of[0,1])seq.push(cells.filter(r=>r.length>j&&r[j].length>k).map(r=>r[j][k]));
 for(const q of seq)for(let i=0;i+4<=q.length;i++){const at=q.slice(i,i+4),run=at.map(x=>x[0]),v=run.map(Number),d=v[1]-v[0];if(new Set(run).size<3)continue;
  if(Math.abs(v[2]-v[1]-d)<1e-9&&Math.abs(v[3]-v[2]-d)<1e-9)continue;
  if(!run.some(x=>x.includes('.'))&&(Math.max(...v)-Math.min(...v)<30||Math.min(...v)<1000))continue;const key=run.join('|');if(!F.has(key))F.set(key,at.map(x=>x.slice(1)))}return F}
const fingerprints=rows=>new Set(runs(rows).keys());
const shape=n=>{const[a,b='']=n.split('.');return a.replace(/^0+/,'').length+'.'+b.length};
const prob=n=>BG.common[n]!==undefined?BG.common[n]/BG.tables:(BG.shape[shape(n)]??BG.floor);
function surprise(a,b){let x=new Set(a),y=new Set(b);if(y.size<x.size)[x,y]=[y,x];const all=[...x].filter(n=>y.has(n)).length,r=[...x].map(n=>[prob(n),n]).sort((p,q)=>p[0]-q[0]);
 let best={s:0,shared:all,expected:0},E=0,k=0,i=0;for(const L of[1e-4,1e-3,1e-2,1]){while(i<r.length&&r[i][0]<=L){E+=Math.min(1,10*r[i][0]*y.size/BG.mean_size);k+=y.has(r[i][1])?1:0;i++}
  if(k>E&&E>0){const s=k*Math.log10(k/E)-(k-E)/Math.LN10;if(s>best.s)best={s,shared:k,expected:E}}}return best}
function compareTables(A,B){const f=runs(A),g=runs(B),both=[...f.keys()].filter(x=>g.has(x)),a=A.flat().flatMap(informative),b=B.flat().flatMap(informative),s=surprise(a,b),bs=new Set(b);
 return{runs:both.length,...s,at:both.map(k=>[k,f.get(k),g.get(k)]),common:new Set(a.filter(x=>bs.has(x))),na:new Set(a).size,nb:bs.size,found:both.length>=3&&s.s>=12}}
// invented surveys: every answer is random, nothing is copied. Four questions, four possible answers each.
function chance(N,n,rnd=Math.random){const e=()=>-Math.log(rnd()+1e-300),P=new Map();
 for(let r=0;r<4;r++){const idx=new Map();for(let s=0;s<N;s++){const p=[e(),e(),e(),e()],t=p[0]+p[1]+p[2]+p[3],c=[0,0,0,0];for(let i=0;i<n;i++){let u=rnd()*t,k=0;while(k<3&&u>=p[k])u-=p[k++];c[k]++}
   const k=c.join(),q=idx.get(k);if(q){for(const o of q){const id=o*N+s,x=P.get(id);if(x)x.k++;else P.set(id,{a:o,b:s,k:1,q:r,c})}q.push(s)}else idx.set(k,[s])}}
 const o=[0,0,0],list=[...P.values()];for(const x of list)o[Math.min(x.k,3)-1]++;return{pairs:N*(N-1)/2,o,list}}
if(typeof module!=='undefined')module.exports={informative,runs,fingerprints,surprise,compareTables,chance};
