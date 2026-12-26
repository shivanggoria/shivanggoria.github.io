// where things are: pure numbers, no page
const D=Math.PI/180,C=299792.458,V=369.82,YR=31557600e3,AU=149597870.7,LYAU=63241.077;
const VD=[-0.9707623853865148,0.20737085464293306,-0.12090376249641047],BACK=VD.map(x=>-x);
const LYPY=V/C; // light years moved per year
const STOPS=[
 {n:'1969',t:Date.UTC(1969,6,20,20,17),y:'20 July 1969',h:'People first walked on the Moon here.'},
 {n:'1947',t:Date.UTC(1947,7,14,18,30),y:'15 August 1947',h:'India became free here.'},
 {n:'Taj Mahal',a:1648,y:'1648',h:'The Taj Mahal was finished here.'},
 {n:'Ashoka',a:-260,y:'about 261 BC',h:'Ashoka fought at Kalinga here.'},
 {n:'Mohenjo-daro',a:-2499,y:'about 2500 BC',h:'Mohenjo-daro was built here.'},
 {n:'First farmers',a:-9999,y:'about 10,000 BC',h:'People first learned to farm around here.'},
 {n:'First people',a:-313000,y:'about 315,000 years ago',h:'The first people we know of lived here.'}];
const yearNow=t=>{const d=new Date(t),y=d.getUTCFullYear();return y+(t-Date.UTC(y,0,1))/YR};
const ageOf=(s,now)=>s.t!==undefined?(now-s.t)/YR:yearNow(now)-s.a;
function sun(t){const n=t/864e5-10957.5,g=(357.528+.9856003*n)*D,l=(280.46+.9856474*n+1.915*Math.sin(g)+.02*Math.sin(2*g))*D,e=23.439*D;return[Math.cos(l),Math.cos(e)*Math.sin(l),Math.sin(e)*Math.sin(l)]}
// from the Earth now to the Earth then, in light years: the Sun's drift plus where the Earth was in its yearly circle
function spot(then,now){const s=(now-then)/YR*LYPY,a=sun(then),b=sun(now);return[0,1,2].map(i=>BACK[i]*s+(b[i]-a[i])/LYAU)}
const norm=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)};
function altaz(v,lat,lon,t){const u=norm(v),ra=Math.atan2(u[1],u[0]),de=Math.asin(u[2]),g=(280.46061837+360.98564736629*(t/864e5-10957.5)+lon)*D,H=g-ra,f=lat*D;
 const alt=Math.asin(Math.sin(f)*Math.sin(de)+Math.cos(f)*Math.cos(de)*Math.cos(H)),az=Math.atan2(-Math.cos(de)*Math.sin(H),Math.sin(de)*Math.cos(f)-Math.cos(de)*Math.cos(H)*Math.sin(f));return[alt/D,(az/D+360)%360]}
if(typeof module!=='undefined')module.exports={spot,altaz,sun,STOPS,ageOf,LYPY,BACK,D};
