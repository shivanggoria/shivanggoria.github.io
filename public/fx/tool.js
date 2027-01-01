// Small helpers the tool pages share: copy, save a file, say something, tidy CSV.
export const $=s=>document.querySelector(s),nf=new Intl.NumberFormat('en-IN');
let tm;export const toast=t=>{let e=$('.toast');if(!e){e=document.createElement('div');e.className='toast';e.setAttribute('role','status');document.body.append(e)}e.hidden=false;e.textContent=t;clearTimeout(tm);tm=setTimeout(()=>e.hidden=true,2600)};
export const copy=async(t,said='Copied')=>{try{await navigator.clipboard.writeText(t);toast(said);return true}catch{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;inset:20% 5% auto;height:40%;width:90%;z-index:60';document.body.append(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch{}if(ok){a.remove();toast(said)}else{toast('Select the text and copy it');a.onblur=()=>a.remove()}return ok}};
export const save=(name,text,type='text/plain;charset=utf-8')=>{const u=URL.createObjectURL(text instanceof Blob?text:new Blob([text],{type})),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4e3)};
// a cell that starts like a formula gets a quote mark in front, so a spreadsheet never runs it
export const csv=rows=>'\ufeff'+rows.map(r=>r.map(v=>{let s=v==null?'':String(v);if(typeof v==='string'&&/^[=+\-@\t\r]/.test(s))s="'"+s;return/[",\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s}).join(',')).join('\r\n')+'\r\n';
export const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// what you see goes in the address, so the address can be sent
export const put=o=>{const u=new URL(location.href);u.search='';for(const[k,v]of Object.entries(o))if(v!==''&&v!=null)u.searchParams.set(k,v);u.hash='';history.replaceState(null,'',u);return u.href};
