// Finding a name without waiting for all 6.5 lakh: the list is cut into 37 small files by the first two letters of each word.
import {bin} from './bin.js';import {latin,HI,nagari,spell} from './lang.js';import {indic,latin as roman,towns,town} from './script.js';
export const fold=s=>latin(s).toLowerCase().replace(/x/g,'ksh').replace(/ee/g,'i').replace(/oo/g,'u').replace(/ph/g,'f').replace(/w/g,'v').replace(/q/g,'k').replace(/([a-z])\1/g,'$1');
const FIRST=["a\n","ar","ba","bc","bh","bi","ch","ci","dh","du","ga","gi","ha","ii","jh","ka","kb","kh","ki","ku","lo","ma","mb","mu","na","ne","pa","pb","pu","ra","ri","sa","se","si","su","th","up"];
// which small file holds every name with a word that starts like this. -1: too short to tell
export const slot=v=>{const f=fold(v.trim());if(f.length<2||!/^[a-z]/.test(f))return-1;const p=f.slice(0,2);let i=0;while(i+1<FIRST.length&&FIRST[i+1]<=p)i++;return i};
const open_=z=>new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
export const parse=async z=>{const b=await open_(z),h=new Uint32Array(b,0,4),n=h[0],m=h[1];let o=16;const ct=new Uint16Array(b,o,m);o+=m*2;const p=new Uint8Array(b,o,n*4),X=new Float32Array(n),Z=new Float32Array(n);for(let i=0;i<n;i++){X[i]=(p[i]*256+p[n+i])/65535*3.5-1.69;Z[i]=(p[2*n+i]*256+p[3*n+i])/65535*3.5-1.70}o+=n*4;const P=new Uint8Array(b,o,n);o+=n;const W=h[3]?new Uint8Array(b,o,n):null;if(W)o+=n;
 const txt=new TextDecoder('latin1').decode(new Uint8Array(b,o,h[2])).replace(/ (Ct|Og|Tmc|M Cl|Cl|E M|W M|M)$/gm,'').replace(/^Bbmp$/gm,'Bengaluru').replace(/\b(Ii|Iii|Iv|Vii|Viii|Ix)\b/g,x=>x.toUpperCase()),N=txt.split('\n'),lo='\n'+txt.toLowerCase()+'\n',fo='\n'+fold(txt)+'\n',at=new Uint32Array(m+1),own=new Uint32Array(n);for(let i=0,s=0;i<m;i++){at[i]=s;own.fill(i,s,s+=ct[i])}at[m]=n;
 await new Promise(r=>setTimeout(r));
 // squares of 14 km, to find who is near
 const G=250,gs=new Uint32Array(G*G+1),gi=new Uint32Array(n),sq=new Uint32Array(n);for(let i=0;i<n;i++){const k=sq[i]=Math.min(G-1,(Z[i]+1.70)/3.5*G|0)*G+Math.min(G-1,(X[i]+1.69)/3.5*G|0);gs[k+1]++}for(let k=0;k<G*G;k++)gs[k+1]+=gs[k];const w=gs.slice();for(let i=0;i<n;i++)gi[w[sq[i]]++]=i;
 return{n,m,X,Z,P,W,N,lo,fo,at,own,G,gs,gi}};
// one small file, ahead of everything else that is loading
const got={};export const part=i=>got[i]||=(window.HOT?.(1),bin('n/'+i,{priority:'high'}).finally(()=>window.HOT?.(-1)).then(parse).then(d=>(d.part=i,d)).catch(e=>{delete got[i];throw e}));
// the whole list as it travels, telling how far it is. Asked for once, whoever asks first
const zip=()=>raw||=(async()=>{const r=await fetch('d/vill.json',{priority:'low'});if(!r.ok)throw 0;const rd=r.body.getReader(),A=[];let k=0;for(;;){const{done,value}=await rd.read();if(done)break;A.push(value);k+=value.length;far.v=Math.min(1,k/6252210)}const u=new Uint8Array(k);let o=0;for(const a of A){u.set(a,o);o+=a.length}const s=new TextDecoder().decode(u.subarray(1,k-1));let z;if(Uint8Array.fromBase64)z=Uint8Array.fromBase64(s);else{const b=atob(s);z=new Uint8Array(b.length);for(let i=0;i<b.length;i++)z[i]=b.charCodeAt(i)}far.v=1;return z})().catch(e=>{raw=null;throw e});
// only where they are and how many live there, for drawing: no names, so it takes a few hundredths of a second
export const spots=async()=>{const b=await open_(await zip()),h=new Uint32Array(b,0,4),n=h[0],o=16+h[1]*2,p=new Uint8Array(b,o,n*4),P=new Uint8Array(b,o+n*4,n),X=new Float32Array(n),Z=new Float32Array(n),G=250,gs=new Uint32Array(G*G+1),gi=new Uint32Array(n),sq=new Uint32Array(n);for(let i=0;i<n;i++){const x=(p[i]*256+p[n+i])/65535,z=(p[2*n+i]*256+p[3*n+i])/65535;X[i]=x*3.5-1.69;Z[i]=z*3.5-1.70;gs[(sq[i]=Math.min(G-1,z*G|0)*G+Math.min(G-1,x*G|0))+1]++}for(let k=0;k<G*G;k++)gs[k+1]+=gs[k];const w=gs.slice();for(let i=0;i<n;i++)gi[w[sq[i]]++]=i;return{X,Z,P,G,gs,gi}};
// the whole list, read
let all=null,raw=null;export const far={v:0};let go_;const asked=new Promise(r=>go_=r);// it lets the smaller files go first, unless someone is waiting for it
export const whole=now=>{if(now)go_();return all||=(async()=>{if(window.CALM)await Promise.race([asked,CALM()]);return parse(await zip())})().catch(e=>{all=null;throw e})};
// names that hold one of the keys: at the start of a word, or at its end
export const find=(D,s,keys)=>{const seen=new Uint8Array(D.m),out=[];for(const k of keys){let p=0,i=0,e=s.indexOf('\n',1);const lead=k[0]==='\n'||k[0]===' ';while((p=s.indexOf(k,p))>=0){const h=lead?p+1:p;while(e>=0&&e<h){e=s.indexOf('\n',e+1);i++}if(i<D.m&&!seen[i]){seen[i]=1;out.push(i)}if(e<0)break;p=e}}return out};
export const starts=(D,v)=>{const f=fold(v.trim());return find(D,D.fo,['\n'+f,' '+f])};
// the spelling the village list uses. Typed in Hindi letters: big towns by their recorded Hindi name, the rest by whichever spelling most villages use.
// Typed in English and nothing found: some cities are down under another spelling (Howrah is Haora)
const told={};let HT=null;const key=s=>s.trim().normalize('NFC').replace(/म्(?=[पफबभ])/g,'ं').replace(/ँ/g,'ं').replace(/\s+/g,' '),sq=s=>fold(s.replace(/-/g,' ')).replace(/ /g,''),book=()=>HT||=fetch('d/hi.json').then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>{HT=null;return{hi:{},en:{}}});
const other=async v=>{const k=key(v);if(told[k])return told[k];const c_=await towns().then(()=>town(v.trim())).catch(()=>null);if(c_)return told[k]=c_[0];const S=[...new Set(roman(k).map(fold))],c={};for(const f of S){const i=slot(f);if(i>=0)c[i]=(c[i]||0)+1}const at=+Object.keys(c).sort((a,b)=>c[b]-c[a])[0];let b=S[0]||k,m=0;for(const f of S)if(slot(f)===at){const n=await tally(f);if(n>m){m=n;b=f}}return told[k]=cap(b)};
export const read=async v=>{if(indic(v)&&!nagari(v))return other(v);if(!nagari(v)){const l=(await book()).en[sq(v)];if(l)told[key(v)]=l;return l||v}
 const k=key(v);if(told[k])return told[k];const T=(await book()).hi;if(T[k])return told[k]=T[k];const S=spell(k);let b=S[0],m=0;if(S.length>1&&slot(b)>=0){const seen=new Set();for(const s of S){const f=fold(s);if(seen.has(f))continue;seen.add(f);const n=await tally(s);if(n>m){m=n;b=s}}}return told[k]=cap(b)};
const tally=async v=>{const i=slot(v);if(i<0)return null;const D=await part(i);let n=0;for(const k of starts(D,v))n+=D.at[k+1]-D.at[k];return n};
export const count=async v=>{const l=indic(v)?await read(v):v,n=await tally(l);if(n!==0||l!==v)return n;const o=await read(v),m=o===v?0:await tally(o);if(m)return m;/* towns the census files under another name, like Kurukshetra */return towns().then(()=>town(v)?1:0).catch(()=>0)};
export const cap=s=>s.replace(/(^|[\s-])([a-z])/g,(_,a,b)=>a+b.toUpperCase());
const nf=new Intl.NumberFormat('en-IN');
export const line=(v,n)=>HI?(n?`${nf.format(n)} ${n===1?'जगह':'जगहें'}`:'ऐसी जगह नहीं मिली'):n?`${nf.format(n)} ${n===1?'place':'places'}`:'Nothing found yet';
export const starting=(v,n)=>HI?(n?`“${v}” से शुरू होते हैं`:`“${v}” से शुरू होने वाला`):`${n===1||!n?'starts':'start'} with ${told[key(v)]||cap(v)}`;
