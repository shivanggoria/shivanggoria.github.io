// Which exact facts did a summary drop? Finds values in the original that can be checked letter for letter, then looks for each one in the summary.
// It reads patterns, not meaning. Kept apart from the page so that it can be tested.
const MON='jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?';
const UNIT='(?:%|percent|per cent|points?|px|ms|s|sec(?:onds?)?|min(?:utes?)?|h(?:rs?|ours?)?|days?|weeks?|months?|years?|°[cf]|[kmgt]i?b|[kmg]?hz|k?w(?:h)?|v|mm|cm|km|m|mi(?:les?)?|ft|kg|g|mg|lb|l|ml|lakhs?|crores?|thousand|million|billion|trillion|bn|mn|k|x|times|tokens?|lpa)';
const KINDS=[
 ['link',/\bhttps?:\/\/[^\s<>"')\]]+/gi],
 ['email',/\b[\w.+-]+@[\w-]+(?:\.[\w-]+)+\b/g],
 ['file or path',/(?:~|\.{1,2})?(?:\/[\w.@-]+){2,}\/?|\b[A-Za-z]:\\[\w\\.@ -]+|\b[\w-]+(?:\/[\w.-]+)*\.(?:py|js|ts|tsx|jsx|json|ya?ml|toml|ini|cfg|conf|env|md|txt|csv|tsv|xlsx?|docx?|pptx?|pdf|sql|sh|ps1|bat|rs|go|java|kt|c|h|cpp|hpp|cs|rb|php|html?|css|log|lock|xml|gguf|zip|png|jpe?g|webp|svg)\b/g],
 ['date',new RegExp(`\\b\\d{4}-\\d{2}-\\d{2}(?:[T ]\\d{2}:\\d{2}(?::\\d{2})?Z?)?\\b|\\b\\d{1,2}[\\/.]\\d{1,2}[\\/.]\\d{2,4}\\b|\\b\\d{1,2}(?:st|nd|rd|th)?\\s+(?:${MON})\\b\\.?(?:,?\\s+\\d{4})?|\\b(?:${MON})\\.?\\s+\\d{1,2}(?:st|nd|rd|th)?\\b(?:,?\\s+\\d{4})?`,'gi')],
 ['time',/\b\d{1,2}[:.]\d{2}\s?(?:[ap]\.?m\.?)(?![a-z])|\b\d{1,2}\s?(?:am|pm)\b|\b(?:[01]?\d|2[0-3]):[0-5]\d(?::[0-5]\d)?\b/gi],
 ['money',new RegExp(`(?:₹|rs\\.?|inr|usd|eur|gbp|\\$|€|£)\\s?\\d[\\d,]*(?:\\.\\d+)?(?:\\s?(?:lakhs?|crores?|thousand|million|billion|trillion|bn|mn|k|m|b)\\b)?`,'gi')],
 ['version',/\bv\d+(?:\.\d+)*(?:-[\w.]+)?\b|\b\d+\.\d+\.\d+(?:[.-][\w.]+)?\b/gi],
 ['code or ID',/\b(?=[A-Za-z0-9_-]*\d)(?=[A-Za-z0-9_-]*[A-Za-z])[A-Za-z0-9]+(?:[_-][A-Za-z0-9]+)+\b|\b[A-Z]{2,}[0-9]{2,}[A-Z0-9]*\b|\b(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{7,40}\b|#\d{2,}\b/g],
 ['name in code',/\b[a-z][a-z0-9]*(?:_[a-z0-9]+)+\b|\b[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+\b|\b[a-z]+[a-z0-9]*(?:[A-Z][a-z0-9]+)+\b(?=\(|\.|\s|,|:|;|$|\)|\])|`[^`\n]{2,60}`/g],
 ['number',new RegExp(`[-+\u2212]?\\b\\d[\\d,]*(?:\\.\\d+)?(?:\\s?${UNIT}(?![A-Za-z]))?`,'gi')]];
const WORD={zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90,hundred:100};
const clean=s=>s.normalize('NFKC').replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/[\u2010-\u2013\u2212]/g,'-').replace(/\u00a0/g,' ');
const num=s=>{const m=s.replace(/(\d),(?=\d)/g,'$1').match(/-?\d+(?:\.\d+)?/);return m?parseFloat(m[0]):null};
const MUL={lakh:1e5,lakhs:1e5,crore:1e7,crores:1e7,thousand:1e3,k:1e3,million:1e6,mn:1e6,billion:1e9,bn:1e9,trillion:1e12};
// the size a number stands for, so that 1.2 million and 1,200,000 count as the same
const size=s=>{const v=num(s);if(v==null)return null;const u=(s.toLowerCase().match(/[a-z%°]+\.?$/)||[''])[0];return v*(MUL[u]||1)};
const MO=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
const day=s=>{let m=s.match(/(\d{4})-(\d{2})-(\d{2})/);if(m)return[+m[3],+m[2],+m[1]];m=s.toLowerCase().match(/(\d{1,2})(?:st|nd|rd|th)?\s+([a-z]{3})[a-z]*\.?(?:,?\s+(\d{4}))?/);if(m&&MO.includes(m[2]))return[+m[1],MO.indexOf(m[2])+1,+m[3]||0];m=s.toLowerCase().match(/([a-z]{3})[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(\d{4}))?/);if(m&&MO.includes(m[1]))return[+m[2],MO.indexOf(m[1])+1,+m[3]||0];return null};
export const facts=(text,{small=false}={})=>{const t=clean(text),used=new Uint8Array(t.length+1),out=[],seen=new Map;
 for(const[kind,re]of KINDS){re.lastIndex=0;let m;while((m=re.exec(t))){if(!m[0]){re.lastIndex++;continue}let v=m[0],at=m.index;const tail=v.match(/[.,;:]+$/);if(tail&&kind!=='file or path')v=v.slice(0,-tail[0].length);v=v.replace(/^`|`$/g,'').trim();if(!v)continue;let hit=0;for(let i=at;i<at+v.length;i++)if(used[i]){hit=1;break}if(hit)continue;
   if(kind==='number'){if(/^[-+]/.test(v)&&/[\w)]/.test(t[at-1]||''))v=v.slice(1);const n=num(v),bare=/^-?\d+$/.test(v.replace(/,/g,''));if(n==null)continue;if(bare&&Math.abs(n)<10&&!small)continue;
    // the 1. 2. 3. in front of a list isn't a fact
    if(bare&&/(^|\n)\s*$/.test(t.slice(Math.max(0,at-12),at))&&/^[.)]\s/.test(t.slice(at+v.length,at+v.length+2)))continue}
   for(let i=at;i<at+m[0].length;i++)used[i]=1;const key=kind+'|'+v.toLowerCase().replace(/\s+/g,' ');if(seen.has(key)){seen.get(key).times++;continue}
   const a=Math.max(0,t.lastIndexOf('\n',at-1)+1,at-70),b0=t.indexOf('\n',at+v.length),b=Math.min(b0<0?t.length:b0,at+v.length+50),o={kind,v,at,times:1,before:(a>0&&t[a-1]!=='\n'?'\u2026':'')+t.slice(a,at),after:t.slice(at+v.length,b)+(b<t.length&&t[b]!=='\n'?'\u2026':'')};seen.set(key,o);out.push(o)}}
 return out.sort((a,b)=>a.at-b.at)};
export const check=(source,summary,opt)=>{const L=facts(source,opt),s=clean(summary),low=s.toLowerCase(),F=facts(summary,{small:true}),sizes=F.filter(f=>['number','money'].includes(f.kind)).map(f=>({n:size(f.v),pc:/%|percent|per cent/i.test(f.v)})),days=F.filter(f=>f.kind==='date').map(f=>day(f.v)).filter(Boolean);for(const m of low.matchAll(/([a-z]+)(\s+(?:percent|per cent|%))?/g))if(m[1] in WORD)sizes.push({n:WORD[m[1]],pc:!!m[2]});
 const edge=(v)=>{const q=v.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/\s+/g,'\\s+');return new RegExp(`(^|[^a-z0-9_])${q}(?![a-z0-9_])`,'i').test(low)};
 for(const f of L){f.kept=edge(f.v);if(f.kept)continue;if(f.kind==='number'||f.kind==='money'){const n=size(f.v),pc=/%|percent|per cent/i.test(f.v);f.kept=sizes.some(x=>x.n!=null&&Math.abs(x.n-n)<=1e-9*Math.max(1,Math.abs(n))&&(!pc||x.pc))}
  else if(f.kind==='date'){const d=day(f.v);f.kept=!!d&&days.some(x=>x[0]===d[0]&&x[1]===d[1]&&(!x[2]||!d[2]||x[2]===d[2]))}
  else if(f.kind==='file or path'){const b=f.v.split(/[\\/]/).filter(Boolean).pop();f.part=edge(b);f.kept=f.part}}
 // values in the summary that the original never has: worth a look, they may be made up
 const S=clean(source).toLowerCase(),src=facts(source,{small:true}),ss=src.filter(f=>['number','money'].includes(f.kind)).map(f=>size(f.v)),sd=src.filter(f=>f.kind==='date').map(f=>day(f.v)).filter(Boolean);for(const w of S.match(/[a-z]+/g)||[])if(w in WORD)ss.push(WORD[w]);
 const fresh=facts(summary,opt).filter(f=>{if(S.includes(f.v.toLowerCase()))return false;if(f.kind==='number'||f.kind==='money'){const n=size(f.v);return!ss.some(x=>x!=null&&Math.abs(x-n)<=1e-9*Math.max(1,Math.abs(n)))}if(f.kind==='date'){const d=day(f.v);return!(d&&sd.some(x=>x[0]===d[0]&&x[1]===d[1]))}return true});
 return{facts:L,kept:L.filter(f=>f.kept).length,lost:L.filter(f=>!f.kept),fresh,words:[clean(source),s].map(x=>(x.match(/\S+/g)||[]).length)}};
