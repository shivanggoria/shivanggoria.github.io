// What's under your home? find(): your town, in any spelling. rare(): the one thing about its piece that is hardest to find elsewhere.
import {nagari,spell,HI,L as hx,num as hnum} from './lang.js';
const CROP={cotton:'कपास','red chillies':'लाल मिर्च',cardamom:'इलायची','black pepper':'काली मिर्च',jute:'जूट',peanuts:'मूँगफली',mustard:'सरसों',soya:'सोयाबीन',sugarcane:'गन्ने',wheat:'गेहूँ',rice:'चावल',ragi:'रागी',castor:'अरंडी',bajra:'बाजरे',guar:'ग्वार'};// 'India's cotton': the word before it follows the crop's gender
export const crop=t=>'भारत '+(/^(red|card|black|pea|must|ragi|castor|guar)/.test(t)?'की ':'के ')+(CROP[t]||t);
const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z\u0600-\u06ff\u0900-\u0d7f]/g,'');
const near=(a,b,m)=>{if(Math.abs(a.length-b.length)>m)return 9;let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=q}return p[b.length]};
// spelling by ear: kanpoor = kanpur, vizianagram = vijayanagaram stays apart
const ear=s=>s.replace(/oo|ou/g,'u').replace(/ee|ie|y/g,'i').replace(/aa/g,'a').replace(/w/g,'v').replace(/ph/g,'f').replace(/([bcdgjkpst])h/g,'$1').replace(/(.)\1/g,'$1');
let memo=null;export const homes=(base='d/')=>memo||=homes_(base).catch(e=>{memo=null;throw e});
async function homes_(base){
 const[{t},Q]=await Promise.all([fetch(base+'towns.json').then(r=>r.json()),fetch(base+'rare.json').then(r=>r.json())]);
 const K=t.map(x=>[fold(x[0]),...(x[2]?x[2].split('|').map(fold):[]),fold(x[0]+x[1])]),E=K.map(k=>k.map(ear)),Y=t.map(x=>fold(x[1])); // a state's name finds its towns, so Goa is not Goalpara

 // t is biggest first, so equal matches stay biggest first
 const nas=s=>s.replace(/[ङञणनम]्(?=[क-भ])/g,'ं').replace(/ँ/g,'ं');let KN=null;
 const find=(s,n=5)=>{if(nagari(s)){KN||=K.map(k=>k.map(nas));const h=nas(fold(s)),V=spell(s).map(v=>fold(v)),S=[];KN.forEach((k,i)=>{let b=9;for(const a of k){if(a===h)b=Math.min(b,0);else if(a.startsWith(h))b=Math.min(b,1.2)}for(const v of V){if(k[0]===v)b=Math.min(b,.1);else if(k[0].startsWith(v))b=Math.min(b,1.3);else if(k.includes(v))b=Math.min(b,.6)}if(b<9)S.push([b,i])});if(S.length)return top(S,n);s=spell(s)[0]}const q=fold(s);if(!q)return[];const S=[];K.forEach((k,i)=>{let b=9;for(let j=0;j<k.length;j++){const a=k[j],c=a===q?0:a.startsWith(q)?1.2:9;b=Math.min(b,c+(j?.5:0))}if(b>1.1&&(Y[i]===q||q.length>5&&Y[i].endsWith(q)))b=1.1;if(b<9)S.push([b,i])});
  if(q.length>3){const e=ear(q),had=new Map(S.map(x=>[x[1],x]));K.forEach((k,i)=>{let b=9;E[i].forEach((w,j)=>{b=Math.min(b,(w===e?0:w.startsWith(e)?1.2:9)+(j?.5:0))});if(b<9){b+=.6;const h=had.get(i);if(!h)S.push([b,i]);else if(b<h[0])h[0]=b}})}
  if(!S.length&&q.length>3){const m=q.length>6?2:1;K.forEach((k,i)=>{let b=9;for(const a of k)b=Math.min(b,near(a,q,m),q.length>4?near(a.slice(0,q.length),q,1)+.5:9);if(b<=m+.5)S.push([b+3,i])})}
  return top(S,n)};
 const top=(S,n)=>S.sort((a,b)=>a[0]-b[0]+(a[1]-b[1])/4000).slice(0,n).map(([,i])=>({name:t[i][0],state:t[i][1],x:t[i][3],z:t[i][4]}));
 // share of all towns whose piece has at least / at most this much. 101 steps, measured on every town in the list
 const over=(k,v)=>{const a=Q.q[k];let i=100;while(i>=0&&a[i]>=v)i--;return(100-i)/101},under=(k,v)=>{const a=Q.q[k];let i=0;while(i<=100&&a[i]<=v)i++;return i/101};
 const nf=new Intl.NumberFormat('en-IN'),z=x=>x.toFixed(1).replace('.0',''),many=n=>n>=1e7?z(n/1e7)+' crore':n>=1e5?z(n/1e5)+' lakh':nf.format(Math.round(n/100)*100),nice=n=>n<10?z(n):''+Math.round(n);
 const ROCK=HI?{1:'यहाँ की ज़मीन नदियों की लाई मिट्टी है, जो आज भी जम रही है।',2:'यहाँ की ज़मीन ठंडा हुआ लावा है, 6.6 करोड़ साल पुराना, डायनासोरों के आख़िरी दौर का।',4:'यहाँ की ज़मीन ग्रेनाइट है: वह चट्टान जो एक बार पिघली और गहराई में जम गई।',5:'यहाँ की चट्टान 54 करोड़ साल से ज़्यादा पुरानी है, हड्डी वाले हर जीव से पुरानी।'}:{1:'The ground here is soil laid down by rivers, and still growing.',2:'The ground here is cooled lava, 66 million years old, from the end of the dinosaurs.',4:'The ground here is granite: rock that melted once and froze deep down.',5:'The rock here is over 540 million years old, older than any animal with bones.'};
 // one fact per layer, two short sentences: what is here, then how few towns can say the same.
 // left out on purpose: few earthquakes (would falsely reassure) and shallow water (a watching well says nothing about your tap)
 const ORDER=['rock','deep','quakes','wells','few','land','people'],STEP=[.01,.02,.03,.05,.1,.2,.35];
 const rare=a=>{const c=[],add=(p,k,layer,fact,more)=>{if(p>0&&fact)c.push({p,k,layer,text:p>.2?fact:hx(`${fact} ${p<.01?'Fewer than 1':(p<=.1?'Only ':'')+Math.max(1,Math.round(p*100))} in 100 Indian towns ${more}`,`${fact} भारत के 100 में से ${p<.01?'एक से भी कम शहर':(p<=.1?'सिर्फ़ ':'')+Math.max(1,Math.round(p*100))+(Math.round(p*100)>1?' शहरों':' शहर')} ${more}`)})};
  if(a.counted>.95){const f=hx(`About ${many(a.people)} people lived within 50 km in 2020.`,`2020 में 50 किमी के अंदर करीब ${hnum(a.people).replace('.0','')} लोग रहते थे।`),o=over('people',a.people),u=under('people',a.people);o<u?add(o,'people','people',f,hx('had more.','के पास इससे ज़्यादा लोग थे।')):add(u,'few','people',f,hx('had fewer.','के पास इससे कम लोग थे।'))}
  if(a.wells>4&&a.water>8)add(over('water',a.water),'wells','wells',hx(`Half the government wells around here go below ${nice(a.water)} m to reach water.`,`यहाँ के आधे सरकारी कुओं में पानी ${nice(a.water)} मीटर से भी नीचे है।`),hx('have deeper water.','में पानी इससे गहरा है।'));
  if(a.quakes>9)add(over('quakes',a.quakes),'quakes','deep',hx(`${nf.format(a.quakes)} recorded earthquakes within 50 km since 1900.`,`1900 से अब तक 50 किमी के अंदर ${nf.format(a.quakes)} भूकंप दर्ज हुए।`),hx('have had more.','के पास इससे ज़्यादा भूकंप आए हैं।'));
  {const o=over('crust',a.crust),u=under('crust',a.crust),f=hx(`Earth\u2019s crust is about ${Math.round(a.crust)} km thick here.`,`यहाँ धरती की पपड़ी करीब ${Math.round(a.crust)} किमी मोटी है।`);o<u?add(o,'deep','deep',f,hx('have it thicker.','के नीचे यह इससे मोटी है।')):add(u,'deep','deep',f,hx('have it thinner.','के नीचे यह इससे पतली है।'))}
  add(Q.rock[a.rock],'rock','rock',ROCK[a.rock],hx('stand on the same.','के नीचे ऐसी ही ज़मीन है।'));
  // each crop against the same crop everywhere, so a small town can be the capital of something
  let b=null;C_.forEach((n,i)=>{const v=a.crops[i];if(v<1)return;const t=Q.crops[n].findIndex(x=>v>=x);if(t<0)return;const p=Q.TP[t];if(!b||p<b[0]||p===b[0]&&v>b[1])b=[p,v,n]});
  if(b)add(b[0],'land','land',hx(`About ${nice(b[1])}% of India\u2019s ${b[2]} grows within 50 km.`,`${crop(b[2])} का करीब ${nice(b[1])}% हिस्सा 50 किमी के अंदर उगता है।`),hx('have more of it around them.','के आसपास यह इससे ज़्यादा उगता है।'));
  const g=x=>{const i=STEP.findIndex(s=>x.p<s);return i<0?9:i};return c.sort((p,q)=>g(p)-g(q)||ORDER.indexOf(p.k)-ORDER.indexOf(q.k))},C_=Object.keys(Q.crops);
 return{find,rare,count:t.length,all:t}}
