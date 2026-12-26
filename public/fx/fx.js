// Small shared pieces for the interactive pages: a tap you can feel, and calm for people who ask for less motion.
window.FX=(()=>{const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,hero=name==='hero';
const P={tick:8,tap:14,snap:[10,28,22],land:[0,16,40,34],reveal:[12,40,12,40,46],fall:[26,30,18,30,12,30,7],stop:[34],no:[18,50,18]};let last=0;
const buzz=k=>{if(calm||hero||!navigator.vibrate)return false;const t=performance.now();if(t-last<(k==='tick'?45:0))return false;last=t;try{return navigator.vibrate(P[k]||k)}catch(e){return false}};
if(hero)document.documentElement.classList.add('hero');
// inside another page: tell it which moment is showing, and rest when out of sight
const tell=i=>{if(hero&&parent!==self)parent.postMessage({hero:i},'*')};let seen=true;if(hero&&self.IntersectionObserver)new IntersectionObserver(e=>{seen=e.at(-1).isIntersecting}).observe(document.documentElement);
return{buzz,calm,hero,tell,get seen(){return seen&&!document.hidden}}})();
