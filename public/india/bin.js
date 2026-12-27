// Numbers in files that every visitor can open: base64 inside a .json, back to bytes here.
const M={},get=(u,o)=>fetch(u+'.json',o).then(r=>{if(!r.ok)throw 0;return r.json()}).then(s=>{if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s).buffer;const b=atob(s),o=new Uint8Array(b.length);for(let i=0;i<b.length;i++)o[i]=b.charCodeAt(i);return o.buffer});
// the wires serve two features: fetch them once, and sooner if someone is waiting
export const bin=(u,o)=>{if(u!=='d/power')return get(u,o);if(M[u]){if(o?.priority)window.BUMP?.(u+'.json');return M[u]}return M[u]=get(u,o).catch(e=>{delete M[u];throw e})};
