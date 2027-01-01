import {check} from './core.js';import {$,nf,toast,copy,save,csv,esc} from '/fx/tool.js';
const A=$('#a'),B=$('#b'),msg=$('#msg'),out=$('#out');let R=null;
const EX=[`Call with the supplier, 14 January 2027

We agreed on 2,400 units of part BRK-2207 at ₹318 each, down from ₹342.
Delivery is in two lots: 1,500 on 9 February and 900 on 2 March.
Payment is 30% now and 70% within 45 days of each lot.
Anything over 2% defective goes back at their cost.
The drawing to use is final/brk-2207-rev4.pdf, not rev 3.
Call Meera before 4:30 pm if the truck hasn't left. Order number PO-88154.`,
`The supplier agreed to a lower price for 2,400 units. Delivery comes in two lots, in February and March. Payment is 30% upfront and the rest within 60 days. Defective parts above a small limit can be returned. Use the latest drawing and call Meera if there are delays.`];
const li=f=>`<li><b>${esc(f.v)}</b> <span class="k">${f.kind}</span><br><span class="c">${esc(f.before)}<mark>${esc(f.v)}</mark>${esc(f.after)}</span></li>`;
const go=()=>{const a=A.value.trim(),b=B.value.trim();if(!a||!b){msg.textContent=!a&&!b?'Paste the original on the left and its summary on the right.':!a?'The original is empty. Paste the longer text first.':'The summary is empty. Paste it on the right.';(a?B:A).focus();return}
 R=check(a,b,{small:$('#small').checked});const n=R.facts.length,l=R.lost.length,[w1,w2]=R.words;
 if(!n){msg.textContent='No exact values were found in the original: no numbers, dates, links, file names or codes. This check can\u2019t say anything about a text like that.';out.hidden=true;return}
 msg.textContent='';$('#say').innerHTML=l?`The summary dropped <b>${nf.format(l)} of ${nf.format(n)}</b> exact facts.`:`The summary kept all <b>${nf.format(n)}</b> exact facts.`;
 $('#facts').innerHTML=`<div><b>${Math.round(R.kept/n*100)}%</b>of exact facts kept</div><div><b>${Math.round(w2/w1*100)}%</b>of the length, ${nf.format(w2)} of ${nf.format(w1)} words</div>${R.fresh.length?`<div><b>${R.fresh.length}</b>${R.fresh.length===1?'value':'values'} in the summary that the original doesn\u2019t have</div>`:''}`;
 $('#lostbox').hidden=!l;$('#lost').innerHTML=R.lost.slice(0,300).map(li).join('');$('#lostmore').textContent=l>300?`The first 300 are shown. The file has all ${nf.format(l)}.`:'';
 $('#newbox').hidden=!R.fresh.length;$('#new').innerHTML=R.fresh.slice(0,100).map(li).join('');
 const k=R.facts.filter(f=>f.kept);$('#keptbox').hidden=!k.length;$('#keptsum').textContent=`The ${k.length} it kept`;$('#kept').textContent=k.map(f=>f.v).join(' \u00b7 ');
 out.hidden=false;$('#say').focus({preventScroll:true});out.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
$('#f').onsubmit=e=>{e.preventDefault();go()};$('#small').onchange=()=>{if(R)go()};
$('#ex').onclick=()=>{A.value=EX[0];B.value=EX[1];go()};
$('#cp').onclick=()=>copy('Exact facts the summary left out. Keep these word for word:\n'+R.lost.map(f=>`- ${f.v}  (${(f.before+f.v+f.after).trim()})`).join('\n'),'Copied. Paste it under the summary');
$('#dl').onclick=()=>save('summary-check.csv',csv([['fact','kind','kept','times_in_original','where_it_stood'],...R.facts.map(f=>[f.v,f.kind,f.kept?'yes':'no',f.times,f.before+f.v+f.after]),...R.fresh.map(f=>[f.v,f.kind,'only in the summary','',f.before+f.v+f.after])]),'text/csv;charset=utf-8');
for(const[i,t]of[['#fa',A],['#fb',B]])$(i).onchange=async e=>{const f=e.target.files[0];if(!f)return;if(f.size>8e6){msg.textContent='That file is over 8 MB. Paste the part you need instead.';return}const s=await f.text();if(/\u0000/.test(s.slice(0,4000))){msg.textContent='That isn\u2019t a plain text file. Copy the words out of it and paste them here.';return}t.value=s;msg.textContent=`Opened ${f.name}.`};
