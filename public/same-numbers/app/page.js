const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),D=document,wait=ms=>new Promise(r=>setTimeout(r,ms));
const calm=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches||!Element.prototype.animate;
// a small buzz where the phone has one; the same moment is always drawn as well
const buzz=p=>{try{navigator.vibrate&&!calm()&&navigator.vibrate(p)}catch(e){}};
const EASE='cubic-bezier(.2,.75,.2,1)';

/* ---------- embedding in the article: app/index.html#embed-tables, #embed-odds or #embed-chance ---------- */
const part=window.PART||(location.hash.match(/^#embed-(tables|odds|chance)$/)||[])[1];
if(part){D.documentElement.classList.add('embed');for(const s of['tables','odds','chance'])$(s).hidden=s!==part;
 const post=()=>parent.postMessage({type:'embed-height',height:D.querySelector('main').getBoundingClientRect().height},'*');
 if(typeof ResizeObserver==='function')new ResizeObserver(post).observe(D.querySelector('main'));addEventListener('load',post)}

/* ---------- the two tables ---------- */
const H=DEMO['honey-from-five-hills'],HEAD=['','Shop A','Shop B','Shop C','Shop D','Shop E'],LAB=['Loaves per day','Queue, minutes','Flour, kg','Oven, minutes','Sold by noon','Left at night'];
let mode='demo',rows=false,cols=true,lit=false,last=null,token=0,busy=false;
// a fixed order of cells and of new last digits, so the slider moves smoothly and can be undone
let seed=5;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;const CELLS=[...Array(30).keys()].map(i=>[rnd(),i]).sort((a,b)=>a[0]-b[0]); for(const c of [22,9]){const k=CELLS.findIndex(x=>x[1]===c);CELLS.unshift(...CELLS.splice(k,1))}for(let k=0;k<30;k++)CELLS[k]=CELLS[k][1];
const RO=[3,0,5,2,4,1],CO=[3,1,5,2,4];let TA=[],TB=[];
const value=(i,j,n)=>{const s=H[i+1][j],c=i*5+j-1,at=CELLS.indexOf(c);if(at>=n)return s;const d=+s.slice(-1);return s.slice(0,-1)+(c===9?7:c===22?1:(d+3+c%4)%10||9)};
const orderR=()=>rows?RO:[0,1,2,3,4,5],orderC=()=>cols?CO:[1,2,3,4,5];
// cells from a spreadsheet come with tabs; a CSV has commas, which must not be taken for thousands
const csvRows=s=>{const R=[];let r=[],c='',q=0;for(let i=0;i<s.length;i++){const x=s[i];if(q){if(x==='"')s[i+1]==='"'?(c+='"',i++):q=0;else c+=x}else if(x==='"'&&!c)q=1;else if(x===','){r.push(c);c=''}else if(x==='\n'||x==='\r'){if(x==='\r'&&s[i+1]==='\n')i++;r.push(c);R.push(r);r=[];c=''}else c+=x}r.push(c);R.push(r);return R.filter(r=>r.some(c=>c.trim()))};
const isCsv=s=>{const L=s.trim().split(/\r?\n/).slice(0,40).filter(l=>l.trim());if(L.length<2||L.some(l=>/\t|\||;/.test(l)))return false;const R=csvRows(L.join('\n')),w=R[0].length;return w>1&&R.filter(r=>r.length===w).length>=R.length*.8&&!L.every(l=>/ {2,}/.test(l))};
const read=s=>{s=s.replace(/^\ufeff/,'');return isCsv(s)?csvRows(s):s.trim().split(/\r?\n/).map(l=>l.includes('\t')?l.split('\t'):l.split(/\s*[|;]\s*|\s{2,}/))};
const cell=c=>esc(c).replace(/\d[\d,]*(?:[.·]\d+)?/g,m=>{const n=informative(m)[0];return n?`<i class="n" data-v="${n}">${m}</i>`:m});
const sheet=(el,t,R)=>{el.classList.toggle('wide',mode==='own');el.innerHTML=`<h3>${esc(t)}</h3><table>${R.slice(0,80).map(r=>'<tr>'+r.map(c=>`<td>${cell(c)}</td>`).join('')+'</tr>').join('')}</table>`};
let KEEP=null; // the example's own number elements, kept so that they can travel when the order changes
function build(){const n=+$('edit').value;KEEP=null;$('stage').classList.toggle('demo',mode!=='own');
 if(mode==='demo'){TA=H;sheet($('A'),'Honey from five hills',TA);
  TB=[HEAD,...orderR().map((i,k)=>[LAB[k],...orderC().map(j=>value(i,j,n))])];sheet($('B'),'Five bakeries in one street',TB);
  KEEP={};const tr=$('B').querySelectorAll('tr');orderR().forEach((i,k)=>orderC().forEach((j,m)=>KEEP[i+'-'+j]=tr[k+1].children[m+1].firstElementChild))}
 else if(mode==='plain'){TA=DEMO['bread-rising-at-altitude'];TB=DEMO['ice-cream-sales-and-shade'];sheet($('A'),'Bread rising at altitude',TA);sheet($('B'),'Ice cream sales and shade',TB)}
 else{TA=read($('ta').value);TB=read($('tb').value);sheet($('A'),'First table',TA);sheet($('B'),'Second table',TB)}
 last=compareTables(TA,TB);
 $('ov').textContent=n+' of 30';$('ec').hidden=mode!=='demo';$('sr').hidden=$('sc').hidden=mode!=='demo';$('honest').hidden=mode==='own';$('back').hidden=mode!=='own';$('take').hidden=true;$('exh').textContent=mode==='own'?'Your two tables':'See it work on an example';$('exl').hidden=$('cmp').hidden=mode==='own';
 $('sr').setAttribute('aria-pressed',rows);$('sc').setAttribute('aria-pressed',cols);$('honest').setAttribute('aria-pressed',mode==='plain')}
const marks=el=>[...el.querySelectorAll('.n')];
function words(r){const n=r.common.size,few=r.na<8||r.nb<8,own=mode==='own';
 const t=r.found?'Match. Chance alone is a very unlikely reason.':few?'Too few specific numbers to say.':n===0?'Nothing in common.':r.s>=12?(own?'Many numbers match.':'Missed by the search.'):'Too little in common. It could be chance.';
 const s=r.found?'':few?'The search needs at least 8 numbers with three digits or more in each table.':n===0?'That’s what almost every pair looks like.':r.s>=12?(own?'Too few of them stand in telling runs of four for the search to call it a match. Compare the marked numbers yourself.':'Too few of them stand next to each other for the search to notice.'):'';
 return[t,s]}
const count=n=>{$('cnt').textContent=mode==='demo'?`${n} of 30 numbers in common`:`${n} number${n===1?'':'s'} in common`};
function verdict(r,moment){const was=$('v').classList.contains('yes'),[t,s]=words(r);count(r.common.size);$('vt').textContent=t;$('vs').textContent=s;$('v').classList.toggle('yes',r.found);$('bar').style.transform=`scaleX(${Math.min(1,r.s/72)})`;
 if(r.found&&(moment||!was)){$('v').classList.remove('hit');void $('v').offsetWidth;$('v').classList.add('hit');buzz([16,55,34])}else if(was&&!r.found)buzz(12);
 clearTimeout(verdict.t);verdict.t=setTimeout(()=>{$('say').textContent=`${$('cnt').textContent}. ${t} ${s}`},350)}
function idle(){$('v').classList.remove('yes','hit');$('cnt').textContent='Two tables, two different subjects';$('vt').textContent='Do they share any numbers?';$('vs').textContent='';$('bar').style.transform='scaleX(0)';wire(null)}
const paint=()=>{for(const id of['A','B'])for(const m of marks($(id)))m.classList.toggle('on',lit&&last.common.has(m.dataset.v))};

/* one surviving run of four, outlined in both tables and joined by a line */
let wired='';
function wire(r,draw){const w=$('wire');if(!r||!r.found||mode==='own'&&!r.at.length){w.innerHTML='';wired='';return}
 // prefer a run read down a column, since that is what survives when the columns move
 const pick=r.at.find(x=>x[0]===wired)||r.at.find(x=>x[1][0][1]===x[1][1][1]&&x[2][0][1]===x[2][1][1])||r.at[0],s=$('stage').getBoundingClientRect(),G=[];
 for(const[id,at]of[['A',pick[1]],['B',pick[2]]]){const tr=$(id).querySelectorAll('tr'),q=at.map(([i,j,k])=>tr[i]&&tr[i].children[j]&&tr[i].children[j].querySelectorAll('.n')[k]).filter(Boolean).map(e=>e.getBoundingClientRect());if(q.length<4){w.innerHTML='';return}
  const z=$(id).getBoundingClientRect();if(q.some(e=>e.left<z.left||e.right>z.right)){w.innerHTML='';return}
  G.push({l:Math.min(...q.map(e=>e.left))-s.left-3,t:Math.min(...q.map(e=>e.top))-s.top-3,r:Math.max(...q.map(e=>e.right))-s.left+3,b:Math.max(...q.map(e=>e.bottom))-s.top+3})}
 const[a,b]=G,side=b.l>a.r+20&&Math.abs(a.t-b.t)<200,ax=a.r,ay=(a.t+a.b)/2,bx=b.l,by=(b.t+b.b)/2,mx=(ax+bx)/2; // one above the other, a line would cross other numbers
 const box=g=>`<rect x="${g.l}" y="${g.t}" width="${g.r-g.l}" height="${g.b-g.t}" rx="6" pathLength="1"/>`;
 w.innerHTML=box(a)+(side?`<path pathLength="1" d="M${ax} ${ay}C${mx} ${ay} ${mx} ${by} ${bx} ${by}"/>`:'')+box(b);wired=pick[0];
 if(draw&&!calm())[...w.children].forEach((e,i)=>{e.style.strokeDasharray='1 1';const an=e.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:i===1?300:260,delay:[0,190,430][i],easing:'ease-in-out',fill:'backwards'});an.onfinish=()=>e.style.strokeDasharray=''})}

/* the numbers leave the first table and land on their twins in the second */
async function compare(){const my=++token;busy=true;lit=false;paint();wire(null);$('v').classList.remove('yes','hit');$('bar').style.transform='scaleX(0)';$('vt').textContent='Comparing';$('vs').textContent='';count(0);
 const stage=$('stage'),at=stage.getBoundingClientRect();if(at.top<0||at.bottom>innerHeight)stage.scrollIntoView&&stage.scrollIntoView({behavior:calm()?'auto':'smooth',block:'start'});
 if(!calm()){
  for(const id of['A','B']){const e=D.createElement('div');e.className='scan';$(id).append(e);e.animate([{transform:'translateX(-100%)'},{transform:'translateX(300%)'}],{duration:520,easing:'ease-in-out'}).onfinish=()=>e.remove()}
  await wait(430);if(my!==token)return;
  const B=new Map();for(const m of marks($('B')))B.has(m.dataset.v)?B.get(m.dataset.v).push(m):B.set(m.dataset.v,[m]);
  const s=stage.getBoundingClientRect(),seen=new Set(),L=[];
  for(const m of marks($('A'))){const v=m.dataset.v;if(!last.common.has(v))continue;if(seen.has(v)){m.classList.add('on');continue}seen.add(v);L.push([v,m,B.get(v)])}
  const fit=(r,b)=>r.left>=b.left-2&&r.right<=b.right+2,ra=$('A').getBoundingClientRect(),rb=$('B').getBoundingClientRect();
  const J=L.map(([v,m,t])=>({v,m,t,a:m.getBoundingClientRect(),b:t[0].getBoundingClientRect()})).map(x=>({...x,go:fit(x.a,ra)&&fit(x.b,rb)&&x.b.top<innerHeight+300}));
  const step=Math.min(46,1100/Math.max(1,J.length)),fs=getComputedStyle($('A').querySelector('table')).fontSize;let landed=0,flown=0;
  const f=D.createDocumentFragment(),jobs=[];
  for(const[i,x]of J.entries()){const land=()=>{if(my!==token)return;x.t.forEach(e=>e.classList.add('on'));count(++landed)};
   if(!x.go||flown>=60){jobs.push(wait(i*step+500).then(land));setTimeout(()=>my===token&&x.m.classList.add('on'),i*step);continue}flown++;
   const c=D.createElement('span');c.className='fly';c.setAttribute('aria-hidden','true');c.textContent=x.m.textContent;c.style.fontSize=fs;f.append(c);x.c=c;
   x.run=()=>{const ax=x.a.left-s.left,ay=x.a.top-s.top,bx=x.b.left-s.left,by=x.b.top-s.top,far=Math.abs(bx-ax)>Math.abs(by-ay),lift=far?-Math.min(54,18+Math.abs(bx-ax)*.08):0,bow=far?0:((i%5)-2)*13;
    const at=(k)=>`translate(${ax+(bx-ax)*k+bow*4*k*(1-k)}px,${ay+(by-ay)*k+lift*4*k*(1-k)}px) scale(${1+.5*k*(1-k)})`;
    const an=c.animate([0,.2,.4,.6,.8,1].map(k=>({transform:at(k)})),{duration:560,delay:i*step,easing:'cubic-bezier(.45,.05,.25,1)',fill:'both'});
    setTimeout(()=>my===token&&x.m.classList.add('on'),i*step);
    return new Promise(r=>an.onfinish=()=>{c.remove();land();if(my===token)x.t[0].animate([{transform:'scale(1.22)'},{transform:'none'}],{duration:240,easing:EASE});r()})}}
  stage.append(f);await Promise.all([...jobs,...J.filter(x=>x.run).map(x=>x.run())]);
  if(my!==token)return;await wait(110);if(my!==token)return}
 lit=true;busy=false;paint();wire(last,true);verdict(last,true);$('take').hidden=mode!=='own'||!last.common.size;$('cmp').textContent='Compare again'}
const stop=()=>{token++;busy=false;D.querySelectorAll('.fly,.scan').forEach(e=>e.remove())};

/* changing numbers: only the changed ones turn over */
function edit(){if(mode!=='demo')return;if(busy){stop();lit=true}const n=+$('edit').value;$('ov').textContent=n+' of 30';
 TB=[HEAD,...orderR().map((i,k)=>[LAB[k],...orderC().map(j=>value(i,j,n))])];
 for(let i=0;i<6;i++)for(let j=1;j<6;j++){const e=KEEP[i+'-'+j],v=value(i,j,n);if(e.textContent!==v){e.textContent=v;e.dataset.v=informative(v)[0]||'';if(!calm())e.animate([{transform:'rotateX(80deg)',opacity:.2},{transform:'none',opacity:1}],{duration:260,easing:EASE})}}
 last=compareTables(TA,TB);if(lit){paint();wire(last);verdict(last)}}
/* changing the order: every number slides to its new place */
function reorder(){if(busy){stop();lit=true}const quiet=calm(),was={};if(!quiet)for(const k in KEEP)was[k]=KEEP[k].getBoundingClientRect();
 const tr=$('B').querySelectorAll('tr');orderR().forEach((i,k)=>orderC().forEach((j,m)=>tr[k+1].children[m+1].append(KEEP[i+'-'+j])));
 TB=[HEAD,...orderR().map((i,k)=>[LAB[k],...orderC().map(j=>KEEP[i+'-'+j].textContent)])];last=compareTables(TA,TB);
 $('sr').setAttribute('aria-pressed',rows);$('sc').setAttribute('aria-pressed',cols);buzz(8);
 if(!quiet){wire(null);const my=++token;for(const k in KEEP){const e=KEEP[k],b=e.getBoundingClientRect(),dx=was[k].left-b.left,dy=was[k].top-b.top;if(dx||dy)e.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],{duration:520,easing:'cubic-bezier(.3,.7,.1,1)'})}
  if(lit)setTimeout(()=>{if(my===token){paint();wire(last,true);verdict(last)}},500)}else if(lit){paint();wire(last);verdict(last)}}
function swap(m){stop();mode=m;lit=false;build();idle();$('cmp').textContent='Compare the two tables';if(!calm())for(const id of['A','B'])$(id).animate([{opacity:.2,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:320,easing:EASE})}
$('cmp').onclick=()=>{stop();compare()};$('edit').oninput=edit;$('sr').onclick=()=>{rows=!rows;reorder()};$('sc').onclick=()=>{cols=!cols;reorder()};
$('honest').onclick=()=>swap(mode==='plain'?'demo':'plain');
const toOwn=()=>{$('own').scrollIntoView({block:'start',behavior:calm()?'auto':'smooth'});$('ta').focus({preventScroll:true})};$('toown').onclick=toOwn;if(location.hash==='#own')setTimeout(toOwn,60);
for(const[f,t]of[['fa','ta'],['fb','tb']])$(f).onchange=async e=>{const x=e.target.files[0];if(!x)return;if(x.size>3e6){$('need').textContent='That file is over 3 MB. Keep only the table you want to compare.';return}const s=await x.text();if(/\u0000/.test(s.slice(0,2000))){$('need').textContent='That is not a CSV file. In Excel, use Save as and pick CSV, or copy the cells and paste them.';return}$(t).value=s;$('need').textContent='Opened '+x.name+'.'};
// taking the answer away: which numbers, and where they stand in each table
const places=(T)=>{const M=new Map;T.forEach((r,i)=>r.forEach((c,j)=>informative(c).forEach(n=>{M.has(n)||M.set(n,[]);M.get(n).push(`row ${i+1}, column ${j+1}`)})));return M};
$('tsave').onclick=()=>{const a=places(TA),b=places(TB),q=v=>'"'+String(v).replace(/"/g,'""')+'"',L=[['number','in the first table','in the second table'],...[...last.common].map(n=>[n,(a.get(n)||[]).join('; '),(b.get(n)||[]).join('; ')])],u=URL.createObjectURL(new Blob(['\ufeff'+L.map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'})),l=D.createElement('a');l.href=u;l.download='shared-numbers.csv';D.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),4e3)};
$('tcopy').onclick=async()=>{const[t,x]=words(last),T=`Two tables compared at shivanggoria.vercel.app/same-numbers/app/\n${last.common.size} specific numbers in common (${last.na} in the first table, ${last.nb} in the second). ${last.runs} runs of four neighbours match.\n${t} ${x}\nShared: ${[...last.common].slice(0,60).join(', ')}${last.common.size>60?' and more':''}\nA match does not show why the tables agree.`;let ok=false;try{await navigator.clipboard.writeText(T);ok=true}catch(e){}$('tcopy').textContent=ok?'Copied':'Your browser blocked copying';setTimeout(()=>$('tcopy').textContent='Copy the result',2200)};
$('mine').onclick=()=>{if(!$('ta').value.trim()||!$('tb').value.trim()){$('need').textContent='Paste something into both boxes first.';return}$('need').textContent='';swap('own');compare()};$('back').onclick=()=>swap('demo');
build();idle();
let tw;addEventListener('resize',()=>{clearTimeout(tw);tw=setTimeout(()=>lit&&wire(last),120)});if(D.fonts&&D.fonts.ready)D.fonts.ready.then(()=>lit&&wire(last));

/* ---------- chance: surveys on a circle, a line for every pair that matches ---------- */
const cv=$('ring'),f=x=>Math.round(x).toLocaleString('en-US');let sim=null,frame=0;
const hue=n=>getComputedStyle(D.documentElement).getPropertyValue(n),probe=n=>{const e=D.createElement('i');e.style.color=`var(${n})`;D.body.append(e);const c=getComputedStyle(e).color;e.remove();return c};
function ring(k){const g=cv.getContext&&cv.getContext('2d');if(!g||!sim)return;const S=Math.max(200,cv.clientWidth||300),q=Math.min(2,devicePixelRatio||1);if(cv.width!==Math.round(S*q))cv.width=cv.height=Math.round(S*q);
 g.setTransform(q,0,0,q,0,0);g.clearRect(0,0,S,S);const c=S/2,R=c-9,N=sim.N,P=i=>{const a=i/N*Math.PI*2-Math.PI/2;return[c+R*Math.cos(a),c+R*Math.sin(a)]};
 g.fillStyle=sim.col[1];const dots=Math.min(N,360);for(let i=0;i<dots;i++){const a=i/dots*Math.PI*2;g.beginPath();g.arc(c+(R+4)*Math.cos(a),c+(R+4)*Math.sin(a),1.1,0,7);g.fill()}
 const L=sim.list,upto=k*L.length,thin=L.length>500?.55:.85;g.lineCap='round';
 for(const two of[0,1]){g.beginPath();for(let i=0;i<upto;i++){const x=L[i];if((x.k>1)!=two)continue;const[ax,ay]=P(x.a),[bx,by]=P(x.b),t=Math.min(1,(upto-i)/Math.max(1,L.length*.12)+.05);
   // each line bends towards the middle, and grows from one survey to the other
   const mx=c+(ax+bx-2*c)*.22,my=c+(ay+by-2*c)*.22;g.moveTo(ax,ay);if(t>=1||k>=1)g.quadraticCurveTo(mx,my,bx,by);else{const ux=ax+(mx-ax)*t,uy=ay+(my-ay)*t,vx=mx+(bx-mx)*t,vy=my+(by-my)*t;g.quadraticCurveTo(ux,uy,ux+(vx-ux)*t,uy+(vy-uy)*t)}}
  g.globalAlpha=two?1:thin;g.strokeStyle=sim.col[two?2:0];g.lineWidth=two?3:L.length>300?1:1.6;g.stroke()}
 g.globalAlpha=1}
function numbers(k){$('p').textContent=f(sim.pairs*k);[1,2,3].forEach(i=>$('l'+i).textContent=f(sim.o[i-1]*k))}
function example(){const x=sim.list.find(x=>x.k>1)||sim.list[0];$('eg').style.opacity=1;$('eg').innerHTML=x?`Survey ${f(x.a+1)} and survey ${f(x.b+1)} gave the same answers to question ${x.q+1}:<br>${x.c.map((v,i)=>`<span>${'ABCD'[i]} ${v}</span>`).join('')}`:'No two surveys share a row this time.'}
function run(tap){const N=+$('r1').value,n=+$('r2').value;sim={...chance(N,n),N,col:[probe('--ink'),probe('--dim'),probe('--red')]};cancelAnimationFrame(frame);
 if(calm()||typeof requestAnimationFrame!=='function'){numbers(1);ring(1);example();return}
 $('eg').style.opacity=0;let t0=0;const T=1500,go=t=>{t0=t0||t;const u=Math.min(1,(t-t0)/T),k=1-(1-u)**2.2;numbers(k);ring(k);if(u<1)frame=requestAnimationFrame(go);else{numbers(1);ring(1);example();if(tap)buzz(14)}};frame=requestAnimationFrame(go)}
const labels=()=>{$('o1').textContent=f(+$('r1').value);$('o2').textContent=$('r2').value};
$('go').onclick=()=>run(true);$('r1').oninput=$('r2').oninput=labels;$('r1').onchange=$('r2').onchange=()=>run(true);labels();
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>sim&&ring(1),150)});
if(!part||part==='chance'){if(typeof IntersectionObserver==='function'){let out=true;const io=new IntersectionObserver(e=>{const x=e.at(-1);if(x.isIntersecting&&out){out=false;run()}else if(!x.intersectionRatio)out=true},{threshold:[0,.35]});io.observe(cv)}else run()}
