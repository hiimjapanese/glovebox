/* Glovebox drawings: the cars, the landscape and the icons. Everything here only returns SVG text. */
window.Art=(()=>{

/* ---------- paint: key, name, body color, accent and its text on light pages, then on dark pages ---------- */
const PAINTS=[
 ['red','Red','#c8201c','#b51a17','#fff','#ff6a5e','#1c0504'],
 ['maroon','Maroon','#6d1420','#7a1624','#fff','#f0798a','#23050a'],
 ['orange','Orange','#e8641b','#b84708','#fff','#ff9350','#251001'],
 ['yellow','Yellow','#f2bf1d','#f2bf1d','#1c1500','#f7cd45','#1c1500'],
 ['green','Green','#2f6a4a','#23583b','#fff','#7cc79d','#06180e'],
 ['teal','Teal','#16808a','#0d6771','#fff','#5ec6d0','#021a1d'],
 ['blue','Blue','#1f63c4','#1a57b0','#fff','#74adff','#03142e'],
 ['navy','Navy','#1c2f5c','#22396e','#fff','#93b0f2','#050c1f'],
 ['purple','Purple','#5b3a8e','#55348a','#fff','#bb9cf0','#12062a'],
 ['tan','Sand','#b79a72','#76592f','#fff','#dcc099','#1f1607'],
 ['brown','Brown','#5c4030','#61422f','#fff','#d3a88d','#1d0f06'],
 ['white','White','#eef0f1','#17191b','#fff','#f2f2f0','#17191b'],
 ['silver','Silver','#b9c0c5','#17191b','#fff','#f2f2f0','#17191b'],
 ['gray','Gray','#6c747b','#17191b','#fff','#f2f2f0','#17191b'],
 ['black','Black','#1b1d20','#17191b','#fff','#f2f2f0','#17191b']];
const paintOf=k=>PAINTS.find(p=>p[0]===k)||PAINTS[0];

/* ---------- cars: side view, nose to the right, 460 x 190, tires stand on y=180 ----------
   w wheels x, r tire radius, b body, g glass panes, d door seams, h handles, m mirror, hl/tl lamps */
const CARS={
 sedan:{n:'Sedan',w:[104,363],r:31,
  b:'M13 147L11 119Q11 105 22 100L32 95Q58 89 86 86Q132 53 190 49Q242 46 274 62Q304 77 328 92Q392 97 426 108Q445 115 447 129L449 149Q449 159 439 160H21Q13 158 13 147Z',
  g:['M108 86Q142 62 188 58H211V89L118 90Q108 90 108 86Z','M220 58Q250 57 268 68Q290 80 305 92L220 89Z'],
  d:'M216 57V152M112 90Q104 112 134 128M310 95Q318 124 306 152M134 128L140 152',h:[[176,101],[272,103]],m:'M296 88q12-6 18 0q2 7-3 9h-14z',
  hl:'M408 107Q434 109 443 122Q424 124 406 117Z',tl:'M13 106Q26 98 52 96Q50 106 14 114Z',belt:97,fuel:[86,108]},
 suv:{n:'SUV',w:[108,362],r:35,clad:1,
  b:'M13 146L10 100Q10 84 16 72L34 34Q39 23 56 21L228 19Q254 20 272 32L318 72Q394 76 428 87Q445 93 447 110L449 147Q449 158 438 159H22Q13 157 13 146Z',
  g:['M42 69L55 40Q59 32 69 32H98V70H47Q41 71 42 69Z','M106 32H184V70H106Z','M192 32H227Q244 32 257 43L290 71L192 70Z'],
  d:'M102 30V78M188 30V150M112 78Q104 100 146 122M302 76Q310 116 298 150',h:[[150,84],[250,85]],m:'M280 66q13-7 20 0q3 9-4 11h-15z',
  hl:'M408 87Q436 90 443 103L414 103Q404 96 408 87Z',tl:'M12 80Q20 70 33 70V100L11 103Z',belt:79,fuel:[76,94],rack:'M64 17H226'},
 truck:{n:'Truck',w:[98,372],r:34,clad:1,
  b:'M12 149L10 90Q10 84 17 84H168L180 43Q184 33 198 32H268Q286 33 297 45L328 82Q398 85 430 93Q446 98 447 113L449 149Q449 159 439 159H20Q12 158 12 149Z',
  g:['M187 78L195 47Q197 41 204 41H233V79H188Z','M241 41H266Q278 42 286 51L309 80L241 79Z'],
  d:'M237 40V150M172 84V152M318 86Q326 118 314 150M14 94H168',h:[[208,92],[270,93]],m:'M300 74q13-8 20 0q3 10-4 12h-15z',
  hl:'M412 93Q438 95 444 106L442 116H416Q408 104 412 93Z',tl:'M11 90H24V120H12Z',belt:90,fuel:[142,106]},
 hatch:{n:'Hatchback',w:[110,350],r:31,
  b:'M33 148L29 110Q29 96 40 87L72 56Q82 46 104 44H194Q232 44 258 60L306 90Q374 96 406 107Q425 114 427 129L429 150Q429 160 419 160H43Q34 158 33 148Z',
  g:['M61 84L86 60Q92 54 104 54H113V86H64Q58 87 61 84Z','M121 54H184V88L121 86Z','M192 54Q224 54 246 67L284 91L192 88Z'],
  d:'M117 52V94M188 52V152M120 94Q112 112 146 128M292 94Q300 124 288 152',h:[[152,100],[246,102]],m:'M274 86q12-6 18 0q2 8-3 10h-14z',
  hl:'M388 106Q416 109 423 121L392 118Z',tl:'M31 98Q38 90 54 88V106L31 112Z',belt:95,fuel:[88,106]},
 coupe:{n:'Coupe',w:[112,366],r:33,
  b:'M14 146L12 118Q13 105 25 101L36 95Q64 89 92 86Q142 56 196 53Q246 51 280 71Q302 84 314 92Q390 96 425 108Q445 115 447 130L449 150Q449 160 439 161H22Q14 158 14 146Z',
  g:['M124 87Q146 72 170 66V88L130 90Q120 91 124 87Z','M178 64Q188 62 200 62Q246 61 268 75Q284 84 294 93L178 89Z'],
  d:'M176 90Q164 118 178 152M302 95Q312 126 300 152',h:[[196,104]],m:'M282 88q12-6 18 0q2 8-3 10h-14z',
  hl:'M404 107Q434 110 443 123L402 116Z',tl:'M13 108L52 97V107L13 116Z',belt:98,fuel:[92,108]},
 van:{n:'Van',w:[106,362],r:31,
  b:'M14 148L11 80Q12 46 36 33Q48 28 66 28H214Q252 29 282 49L340 90Q402 98 431 110Q445 116 447 131L449 150Q449 160 439 161H22Q14 158 14 148Z',
  g:['M33 76Q33 42 62 40H104V78H36Q33 78 33 76Z','M112 40H196V80L112 78Z','M204 40H214Q246 41 270 57L304 84L204 80Z'],
  d:'M108 38V84M200 38V152M108 84Q104 104 138 124M312 90Q320 124 308 152M60 88H196',h:[[182,96],[228,97]],m:'M292 78q13-7 19 0q3 9-4 11h-14z',
  hl:'M410 107Q436 110 443 123L414 121Z',tl:'M13 52Q18 44 25 42V88H12Z',belt:88,fuel:[80,104]}};

const RIMS={
 five:{n:'Five spoke',f:R=>[0,72,144,216,288].map(a=>`<path d="M-2.6 0L-4.6 ${-R}H4.6L2.6 0Z" transform="rotate(${a})"/>`).join('')},
 multi:{n:'Multi spoke',f:R=>[...Array(10)].map((_,i)=>`<path d="M-1.3 0L-2 ${-R}H2L1.3 0Z" transform="rotate(${i*36})"/>`).join('')},
 rugged:{n:'Rugged',f:R=>[0,60,120,180,240,300].map(a=>`<path d="M-4 0L-3.4 ${-R*.72}L-6.4 ${-R}H6.4L3.4 ${-R*.72}L4 0Z" transform="rotate(${a})"/>`).join('')}};

let n=0;
/* o: rim, night (lamps lit), flat (no ground shadow) */
const car=(type,o={})=>{
 const c=CARS[type]||CARS.sedan,u='a'+ ++n,R=c.r*.68,rim=RIMS[o.rim]||RIMS.five,by=180-c.r,[w0,w1]=c.w,B=c.belt;
 const wheel=x=>`<g transform="translate(${x} ${by})">
  <circle r="${c.r}" fill="#141517"/><circle r="${c.r-1.2}" fill="none" stroke="#34373b" stroke-width="1.4"/><circle r="${(c.r+R)/2+1}" fill="none" stroke="#24272a" stroke-width="1.6"/>
  <circle r="${R+1.6}" fill="#08090a"/><circle r="${R*.72}" fill="#5d6367"/><circle r="${R*.72}" fill="none" stroke="#7d8488" stroke-width="1"/>
  <path d="M${-R*.8} ${-R*.28}A${R*.85} ${R*.85} 0 0 1 ${-R*.28} ${-R*.8}L${-R*.2} ${-R*.5}A${R*.55} ${R*.55} 0 0 0 ${-R*.5} ${-R*.2}Z" fill="#c4261d"/>
  <g class="wh"><g fill="url(#${u}m)">${rim.f(R)}</g>${[0,72,144,216,288].map(a=>`<circle r="1" cy="${-R*.23}" fill="#2a2d30" transform="rotate(${a+36})"/>`).join('')}</g>
  <circle r="${R}" fill="none" stroke="url(#${u}m)" stroke-width="2.6"/><circle r="${R*.14}" fill="#22262a" stroke="#d5dade" stroke-width=".8"/></g>`;
 const clip=`url(#${u}c)`;
 return`<defs>
  <clipPath id="${u}c"><path d="${c.b}"/></clipPath>
  <linearGradient id="${u}p" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".3" stop-color="#fff" stop-opacity=".12"/><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset=".8" stop-color="#000" stop-opacity=".26"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>
  <linearGradient id="${u}s" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset=".45" stop-color="#fff" stop-opacity=".62"/><stop offset=".8" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity=".05"/></linearGradient>
  <linearGradient id="${u}g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${o.night?'#1a2230':'#5f7786'}"/><stop offset=".55" stop-color="${o.night?'#10151e':'#26333c'}"/><stop offset="1" stop-color="#0d1216"/></linearGradient>
  <linearGradient id="${u}m" x1="0" x2="1" y1="0" y2="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(${-R} ${-R}) scale(${2*R})"><stop offset="0" stop-color="#fbfcfc"/><stop offset=".5" stop-color="#aeb5ba"/><stop offset="1" stop-color="#70777d"/></linearGradient>
  <radialGradient id="${u}d"><stop offset="0" stop-color="#000" stop-opacity=".62"/><stop offset=".7" stop-color="#000" stop-opacity=".38"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  ${o.night?`<linearGradient id="${u}b" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff3c9" stop-opacity=".62"/><stop offset="1" stop-color="#fff3c9" stop-opacity="0"/></linearGradient><radialGradient id="${u}r"><stop offset="0" stop-color="#ff3a26" stop-opacity=".75"/><stop offset="1" stop-color="#ff3a26" stop-opacity="0"/></radialGradient><radialGradient id="${u}w"><stop offset="0" stop-color="#fff8df" stop-opacity=".95"/><stop offset="1" stop-color="#fff8df" stop-opacity="0"/></radialGradient>`:''}</defs>
 ${o.flat?'':`<ellipse cx="231" cy="181" rx="236" ry="9" fill="url(#${u}d)"/>`}
 ${o.night?`<path d="M436 ${B+18}L900 ${B-34}V196L436 ${B+30}Z" fill="url(#${u}b)"/>`:''}
 ${c.rack?`<path d="${c.rack}" stroke="#1a1c1e" stroke-width="3.4" stroke-linecap="round"/><path d="M76 17v5M146 16v5M214 17v4" stroke="#1a1c1e" stroke-width="4"/>`:''}
 <path class="cb" d="${c.b}"/>
 <g clip-path="${clip}">
  <path d="${c.b}" fill="url(#${u}p)"/>
  <path d="M0 ${B+1}Q200 ${B-3} 460 ${B+15}V${B+21}Q220 ${B+4} 0 ${B+8}Z" fill="url(#${u}s)"/>
  <path d="M0 ${B+22}Q130 ${B+15} 240 ${B+21}T460 ${B+30}V190H0Z" fill="#000" opacity=".15"/>
  <path d="M${w0+c.r+8} 141Q${(w0+w1)/2} 134 ${w1-c.r-8} 138" fill="none" stroke="#fff" stroke-width="2" opacity=".3" stroke-linecap="round"/>
  <path d="M${w0+c.r+8} 143.5Q${(w0+w1)/2} 137 ${w1-c.r-8} 141" fill="none" stroke="#000" stroke-width="2" opacity=".2"/>
  <path d="${c.b}" fill="none" stroke="#fff" stroke-width="3" opacity=".34"/>
  <path d="M0 153H460V170H0Z" fill="#111315" opacity="${c.clad?1:.86}"/>
  ${c.clad?[w0,w1].map(x=>`<circle cx="${x}" cy="${by}" r="${c.r+11}" fill="#17191b"/>`).join(''):''}
  ${[w0,w1].map(x=>`<circle cx="${x}" cy="${by}" r="${c.r+5.5}" fill="#060707"/>`).join('')}
  <path d="M398 153l8-16h54v20zM0 137h30l10 16H0z" fill="#111315" opacity="${c.clad?1:.5}"/>
  <path d="M421 131H460V143H415Z" fill="#0b0c0d" opacity=".82"/>
 </g>
 <path d="${c.b}" fill="none" stroke="#000" stroke-width="1" opacity=".38"/>
 <g fill="none" stroke="#000" stroke-width="1.5" opacity=".42"><path d="${c.d}"/><rect x="${c.fuel[0]}" y="${c.fuel[1]}" width="15" height="13" rx="3.5"/></g>
 ${c.g.map((p,i)=>`<path d="${p}" fill="url(#${u}g)" stroke="#0b0d0f" stroke-width="2.6"/>`).join('')}
 <clipPath id="${u}k">${c.g.map(p=>`<path d="${p}"/>`).join('')}</clipPath>
 <g clip-path="url(#${u}k)"><g fill="#050607" opacity=".6"><rect x="${w0+42}" y="${B-27}" width="15" height="18" rx="5"/><rect x="${w0+132}" y="${B-27}" width="15" height="18" rx="5"/><path d="M${w0+38} ${B-6}q10-6 24 0v14h-24zM${w0+128} ${B-6}q10-6 24 0v14h-24z"/></g><path d="M150 0H188L120 120H82ZM204 0H214L146 120H136ZM300 0H326L258 120H232Z" fill="#fff" opacity="${o.night?.08:.2}"/></g>
 ${c.h.map(([x,y])=>`<rect x="${x}" y="${y}" width="21" height="5" rx="2.5" fill="#000" opacity=".4"/><rect x="${x}" y="${y-1.2}" width="21" height="3.6" rx="1.8" class="cb"/><rect x="${x+1}" y="${y-1}" width="19" height="1.4" rx=".7" fill="#fff" opacity=".55"/>`).join('')}
 <path d="${c.m}" class="cb"/><path d="${c.m}" fill="#000" opacity=".28"/>
 <path d="${c.hl}" fill="#e9eff2" stroke="#1c2023" stroke-width="1.6"/><path d="${c.hl}" fill="${o.night?'#fff7d8':'#fff'}" opacity="${o.night?1:.55}" transform="translate(${o.night?0:42.6} ${o.night?0:11.4}) scale(${o.night?1:.9})"/>
 <path d="${c.tl}" fill="#b3140e" stroke="#3a0705" stroke-width="1.2"/><path d="${c.tl}" fill="#ff5a45" opacity="${o.night?1:.45}" transform="translate(${o.night?0:5} ${o.night?0:20.5}) scale(${o.night?1:.8})"/>
 ${o.night?`<circle cx="430" cy="${B+20}" r="34" fill="url(#${u}w)"/><circle cx="18" cy="${B+12}" r="40" fill="url(#${u}r)"/>`:''}
 ${c.w.map(wheel).join('')}`};

/* ---------- the landscape ---------- */
const rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* sky top, sky middle, horizon, mountain light, mountain shade, rock, far hills, near hills, tree, tree light, near tree, field, road */
const LIGHT={
 day:['#1d62ad','#5d9fd8','#d3e8f2','#fbfdfe','#a9c3dc','#5f7489','#8fb0c4','#5c8494','#2c5a4c','#4c8169','#173a30','#6f9364','#3a3f45'],
 dawn:['#3d5596','#b98bb0','#ffd3b0','#ffe9df','#a595bd','#5d5676','#a58fae','#716687','#38405f','#5b5d7c','#1f2540','#5d5a68','#33343f'],
 dusk:['#26306b','#a4567f','#ffb077','#ffdcc4','#7d6a9b','#4a4168','#7f6189','#54476f','#2a2c4d','#53406a','#151833','#3f3b52','#2b2b38'],
 night:['#060a1a','#111c42','#2c3d6e','#a9b8dc','#3d4c7a','#28345a','#26345d','#1a2648','#0f1a33','#22325a','#070d1d','#141d33','#1a1d27']};
const NAMES={day:'Daytime',dawn:'Sunrise',dusk:'Sunset',night:'Night'};
/* sunrise and sunset from the date, near 42 degrees north, plus an hour in summer time */
const sun=(d=new Date())=>{const y=d.getFullYear(),N=(d-new Date(y,0,0))/864e5,dec=-.4091*Math.cos(2*Math.PI*(N+10)/365),h=Math.acos(Math.max(-1,Math.min(1,-Math.tan(.733)*Math.tan(dec))))*12/Math.PI,
 dst=d.getTimezoneOffset()<Math.max(new Date(y,0,1).getTimezoneOffset(),new Date(y,6,1).getTimezoneOffset())?1:0;return{up:12-h+dst,down:12+h+dst}};
const timeOf=(d=new Date())=>{const t=d.getHours()+d.getMinutes()/60,{up,down}=sun(d);return t<up-.7||t>down+.8?'night':t<up+1.1?'dawn':t>down-1.1?'dusk':'day'};
const seasonOf=(d=new Date())=>[ 'winter','winter','spring','spring','spring','summer','summer','summer','fall','fall','fall','winter'][d.getMonth()];

const tree=(x,y,h,r,T)=>{/* a fir: stacked skirts, wider going down, light on the right side */
 const w=h*.2,f=v=>v.toFixed(1);let L='',Q='';
 for(let i=0;i<T;i++){const a=y-h+h*.72*i/T,b=y-h+h*(.3+.64*i/(T-1)),k=w*(.36+.64*i/(T-1))*(.9+r()*.2);L+=`M${f(x)} ${f(a)}L${f(x+k)} ${f(b)}L${f(x)} ${f(b-h*.035)}L${f(x-k)} ${f(b)}Z`;Q+=`M${f(x)} ${f(a)}L${f(x+k)} ${f(b)}L${f(x+k*.35)} ${f(b-h*.02)}Z`}
 return[L+`M${f(x-h*.013)} ${f(y-h*.09)}h${f(h*.026)}v${f(h*.1)}h${f(-h*.026)}z`,Q]};
const wood=(seed,x0,x1,gap,h0,h1,y,T)=>{const r=rnd(seed);let L='',Q='';for(let x=x0;x<x1;x+=gap*(.45+r()*1.1)){const[a,b]=tree(x,y+r()*5,h0+(h1-h0)*r()*r(),r,T);L+=a;Q+=b}return[L,Q]};
const FAR=wood(7,-900,1960,17,30,66,452,3),MID=wood(21,-900,2300,36,62,128,488,5),NEAR=wood(5,-900,3400,170,120,205,520,7);

/* 1600 x 520, ground at the bottom edge; the layers carry data-p, how far each slides while the car drives */
const land=(time,season,id='l',sx=1330)=>{const c=LIGHT[time],snow=season==='winter',ni=time==='night',cap=snow?(ni?'#8fa3cf':time==='day'?'#eef5f9':'#f1dbe0'):null;
 const r=rnd(3),field=snow?(ni?'#46557f':time==='day'?'#e4edf2':time==='dawn'?'#d9c3cf':'#a58aa8'):c[11];
 const stars=ni?[...Array(210)].map(()=>`<circle cx="${(r()*2700-700).toFixed(0)}" cy="${(r()*r()*330).toFixed(0)}" r="${(.5+r()*1.25).toFixed(2)}" opacity="${(.35+r()*.65).toFixed(2)}"/>`).join(''):'';
 const cloud=(x,y,s,o)=>`<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}"><path d="M-150 20Q-120 -4 -78 2Q-54 -30 -10 -22Q30 -44 66 -14Q104 -18 118 4Q152 2 166 20Q120 29 0 28Q-110 29 -150 20Z" fill="url(#${id}cl)"/></g>`;
 return`<defs>
  <linearGradient id="${id}sk" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset=".48" stop-color="${c[1]}"/><stop offset=".86" stop-color="${c[2]}"/></linearGradient>
  <linearGradient id="${id}hz" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${c[2]}" stop-opacity="0"/><stop offset="1" stop-color="${c[2]}" stop-opacity="${ni?.35:.9}"/></linearGradient>
  <linearGradient id="${id}cl" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${ni?'#4a5b8e':'#fff'}" stop-opacity=".9"/><stop offset="1" stop-color="${c[2]}" stop-opacity=".15"/></linearGradient>
  <radialGradient id="${id}su"><stop offset="0" stop-color="${ni?'#dfe8ff':'#fff6da'}" stop-opacity="${ni?.4:.95}"/><stop offset=".25" stop-color="${time==='day'?'#fff4cf':ni?'#9db2ea':'#ffd49a'}" stop-opacity="${ni?.16:.45}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
 <rect x="-1000" y="-900" width="4000" height="901" fill="${c[0]}"/><rect x="-1000" width="4000" height="520" fill="url(#${id}sk)"/><g fill="#fff">${stars}</g>
 ${ni?`<circle cx="${sx}" cy="96" r="120" fill="url(#${id}su)"/><circle cx="${sx}" cy="96" r="25" fill="#f2f5ff"/><g fill="#cdd7f0"><circle cx="${sx-8}" cy="90" r="5.5"/><circle cx="${sx+8}" cy="103" r="4"/><circle cx="${sx+4}" cy="85" r="2.6"/></g>`
  :time==='day'?`<circle cx="${sx}" cy="84" r="210" fill="url(#${id}su)"/><circle cx="${sx}" cy="84" r="27" fill="#fffbe9"/>`:`<circle cx="${sx}" cy="330" r="330" fill="url(#${id}su)"/><circle cx="${sx}" cy="338" r="30" fill="#fff3d2"/>`}
 <g class="cloud">${cloud(300,235,1.15,ni?.35:.75)}${cloud(720,150,.72,ni?.25:.6)}${cloud(1500,215,1,ni?.3:.65)}</g>
 <g data-p=".02">
  <path d="M430 520L556 438L642 396L700 356L742 330L790 300L826 262L858 236L896 204L926 170L950 146L972 122L992 106L1010 100L1030 109L1046 130L1076 156L1108 200L1156 242L1198 288L1262 330L1334 384L1424 430L1570 520Z" fill="${c[3]}"/>
  <path d="M1010 100L992 106L972 122L950 146L926 170L896 204L858 236L826 262L790 300L742 330L700 356L642 396L556 438L430 520H812L842 470L826 430L872 388L862 350L914 312L902 276L950 246L944 212L980 184L974 156L1004 138Z" fill="${c[4]}"/>
  <path d="M1030 109L1046 130L1076 156L1108 200L1096 214L1078 190L1064 196L1052 164L1036 150ZM1156 242L1198 288L1262 330L1244 350L1204 322L1186 330L1164 292L1140 282L1132 250ZM1022 200L1044 236L1036 268L1062 300L1050 334L1030 300L1010 288L1016 250ZM1110 300L1132 336L1168 356L1176 396L1140 384L1118 392L1104 346Z" fill="${c[4]}" opacity=".72"/>
  <path d="M950 146L926 170L934 186L960 164ZM896 204L858 236L872 252L904 226ZM826 262L790 300L812 306L838 282ZM1218 372L1262 392L1300 432L1252 420Z" fill="${c[5]}" opacity=".6"/>
  <path d="M380 520V430Q700 380 1000 396T1620 440V520Z" fill="url(#${id}hz)"/></g>
 <g data-p=".05"><path d="M-1000 520V384Q-700 350 -420 382T20 372T330 392T640 408T940 398T1240 404T1500 372T2200 392V520Z" fill="${c[6]}"/></g>
 <g data-p=".1"><path d="M-1000 520V430Q-600 452 -240 432T160 424T560 440T980 432T1400 420T2200 438V520Z" fill="${c[7]}"/><path d="${FAR[0]}" fill="${c[7]}"/>${cap?`<path d="${FAR[1]}" fill="${cap}" opacity=".45"/>`:''}</g>
 <g data-p=".3"><path d="M-1000 520V474Q-300 484 200 472T700 474T1500 468T2700 476V520Z" fill="${c[8]}"/><path d="${MID[0]}" fill="${c[8]}"/><path d="${MID[1]}" fill="${cap||c[9]}" opacity="${cap?.72:.6}"/></g>
 <g data-p="1"><path d="M-1000 524V496Q-400 502 100 494T500 498T1300 494T2100 500T3500 496V524Z" fill="${field}"/><path d="${NEAR[0]}" fill="${c[10]}"/><path d="${NEAR[1]}" fill="${cap||c[9]}" opacity="${cap?.85:.42}"/>
  <path d="M-1000 524V512Q0 507 900 512T2000 509T3500 512V524Z" fill="${field}"/></g>`};

/* ---------- a brake, 200 x 200: rotor, hub and a caliper in the car's paint. Light comes from the upper left ---------- */
const brake=(id,rear)=>{const pt=(a,r)=>{const t=a*Math.PI/180;return`${(100+r*Math.cos(t)).toFixed(1)} ${(100+r*Math.sin(t)).toFixed(1)}`},wedge=(a,b)=>`<path d="M100 100L${pt(a,86)}A86 86 0 0 1 ${pt(b,86)}Z" fill="#fff" opacity=".3"/>`,
 A=rear?-34:-44,B=rear?34:44,ro=97,ri=rear?56:52,sec=(a,b,o,i)=>`M${pt(a,o)}A${o} ${o} 0 0 1 ${pt(b,o)}L${pt(b,i)}A${i} ${i} 0 0 0 ${pt(a,i)}Z`;
 return`<defs><linearGradient id="${id}m" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d9dde0"/><stop offset="1" stop-color="#7f868c"/></linearGradient><linearGradient id="${id}h" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#7a8086"/><stop offset="1" stop-color="#33373b"/></linearGradient><linearGradient id="${id}c" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#fff" stop-opacity=".42"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></linearGradient></defs>
 <ellipse cx="102" cy="104" rx="90" ry="89" opacity=".2"/><circle cx="100" cy="100" r="90" fill="#555b60"/><circle cx="100" cy="100" r="87" fill="url(#${id}m)"/>${wedge(-150,-122)}${wedge(-112,-104)}${wedge(38,64)}${wedge(72,79)}
 <g fill="none" stroke="#000" stroke-opacity=".1">${[80,73,66,59,52].map(r=>`<circle cx="100" cy="100" r="${r}"/>`).join('')}</g>
 <g fill="#2b2f33">${[...Array(24)].map((_,i)=>{const r=i%2?77:62,[x,y]=pt(i*15+4,r).split(' ');return`<circle cx="${x}" cy="${y}" r="2.300"/>`}).join('')}</g>
 <circle cx="100" cy="100" r="45" fill="#23272a"/><circle cx="100" cy="100" r="42" fill="url(#${id}h)"/><circle cx="100" cy="100" r="33" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="2"/>
 ${[...Array(5)].map((_,i)=>{const[x,y]=pt(i*72-90,25).split(' ');return`<circle cx="${x}" cy="${y}" r="5.500" fill="#1b1e21"/><circle cx="${x}" cy="${y}" r="3.600" fill="#c3c8cc"/>`}).join('')}<circle cx="100" cy="100" r="11" fill="#15181a"/><circle cx="98.500" cy="98.500" r="7.500" fill="#3f454a"/>
 <path d="${sec(A-5,B+5,92,ri+4)}" fill="#1d2023" stroke="#1d2023" stroke-width="6" stroke-linejoin="round"/>
 <g stroke-linejoin="round"><path d="${sec(A,B,ro,ri)}" class="cb" style="stroke:var(--b)" stroke-width="8"/><path d="${sec(A,B,ro,ri)}" fill="url(#${id}c)" stroke="url(#${id}c)" stroke-width="8"/></g>
 <path d="${sec(-13,13,88,ri+9)}" fill="#14171a" stroke="#14171a" stroke-width="5" stroke-linejoin="round"/><path d="${sec(-11,11,86,ri+13)}" fill="#6d5b4c"/><path d="M${pt(0,86)}L${pt(0,ri+13)}" stroke="#14171a" stroke-width="3"/>
 ${[A+8,B-8].map(a=>{const[x,y]=pt(a,76).split(' ');return`<circle cx="${x}" cy="${y}" r="7" fill="#1d2023"/><circle cx="${x}" cy="${y}" r="4.500" fill="#b9bfc4"/>`}).join('')}`};

/* ---------- icons, 24 x 24 line ---------- */
const PADI='<path d="M2.500 10.500C8 6 16 6 21.500 10.500V17c-5.500-3.500-13.500-3.500-19 0z"/><path d="M5 8.800V6.500c4.500-3 9.500-3 14 0v2.300M12 7.200v7.200"/>';
const I={
 oil:'<path d="M12 3s6.5 7 6.5 11.5a6.5 6.5 0 0 1-13 0C5.500 10 12 3 12 3z"/><path d="M9 15a3.200 3.200 0 0 0 3 3"/>',
 tires:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.200"/><path d="M12 3v4.800M12 16.200V21M3 12h4.800M16.200 12H21"/>',
 brakes:'<circle cx="11" cy="13" r="8"/><circle cx="11" cy="13" r="2.500"/><path d="M14 3.500a9.800 9.800 0 0 1 7 7l-3.600 1a6.200 6.200 0 0 0-4.300-4.300z"/><path d="M7 10v.01M7 16v.01M14.500 17v.01"/>',
 padsf:PADI,padsr:PADI,
 airf:'<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 6v12M11 6v12M15 6v12M19 9v6"/>',
 cabin:'<path d="M3 8h10a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7a2.500 2.500 0 1 1-2.500 2.500"/>',
 wipers:'<path d="M2.500 17C5 9 8.500 6 12 6s7 3 9.500 11"/><path d="M6 19l9-9.500M13 19l4.500-6"/>',
 batt:'<rect x="3" y="8" width="18" height="11" rx="2"/><path d="M6 8V5h3v3M15 8V5h3v3M6.500 13.500h4M14 13.500h4M16 11.500v4"/>',
 bfluid:'<path d="M8 3h8v4H8zM6 7h12l1 5v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7z"/><path d="M5 13.500h14"/>',
 coolant:'<path d="M10 4a2 2 0 0 1 4 0v8.500a4 4 0 1 1-4 0z"/><path d="M12 9v7M17 5h3M17 9h3"/>',
 trans:'<circle cx="5" cy="5" r="2"/><circle cx="12" cy="5" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="12" cy="19" r="2"/><path d="M5 7v10M12 7v10M19 7v5H5"/>',
 plugs:'<path d="M10 2h4v5h-4zM8 7h8v4H8zM9.500 11h5v5h-5zM12 16v3M9 21.500h5v-2.500"/>',
 belt:'<circle cx="7" cy="16" r="4"/><circle cx="17.500" cy="7" r="3"/><path d="M4 13.300L15.500 4.800M10 18.700L20 8.800"/>',
 align:'<path d="M6 4v16M18 4v16M3 6v12M21 6v12M9 12h6M9 12l2-2M9 12l2 2M15 12l-2-2M15 12l-2 2"/>',
 diff:'<circle cx="12" cy="12" r="5"/><path d="M2 12h5M17 12h5M12 2v5M2 9v6M22 9v6"/>',
 fuelf:'<rect x="7" y="7" width="10" height="11" rx="2"/><path d="M12 2v5M12 18v4M7 11h10"/>',
 wrench:'<path d="M20.500 6.500l-3.800 3.800-3-3 3.800-3.800a5.500 5.500 0 0 0-7 7L3.500 17.500a2.100 2.100 0 0 0 3 3l7-7a5.500 5.500 0 0 0 7-7z"/>',
 gas:'<path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M2.500 21h13M7 7h4v4H7zM14 12h2a1.500 1.500 0 0 1 1.500 1.500V17a1.800 1.800 0 0 0 3.600 0V9l-3.300-3.300"/>',
 paper:'<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>',
 home:'<path d="M4 18a9 9 0 1 1 16 0"/><path d="M12 14l4-5"/><circle cx="12" cy="14.500" r="1.500"/><path d="M5.500 12.500h.01M8 7.800h.01M18.500 12.500h.01"/>',
 book:'<path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h12M9 8h6"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 car:'<path d="M3 16v-3.500l2.200-.9L7.800 7h7.400l3 4.600 2.800.9V16h-2M9 16h6M3 16h2"/><circle cx="7" cy="16.500" r="2"/><circle cx="17" cy="16.500" r="2"/><path d="M6 11.500h12"/>',
 ask:'<path d="M4 5h16v11H11l-5 4v-4H4z"/><path d="M8.500 9.500h7M8.500 12.500h4"/>',
 camera:'<path d="M4 8h3.500l1.500-2.500h6L16.500 8H20v11H4z"/><circle cx="12" cy="13" r="3.500"/>',
 mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3M9 21h6"/>',
 odo:'<rect x="2.500" y="7" width="19" height="10" rx="2"/><path d="M8.800 7v10M15.200 7v10M5.600 10.500v3M12 10.500v3M18.300 10.500v3"/>',
 road:'<path d="M8 3L3 21M16 3l5 18M12 4v3M12 10.500v3M12 17v3"/>',
 cal:'<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
 bell:'<path d="M12 3a6 6 0 0 1 6 6v4l2 3H4l2-3V9a6 6 0 0 1 6-6zM10 19.500a2 2 0 0 0 4 0"/>',
 down:'<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
 alert:'<path d="M12 4l9.500 16h-19zM12 10v5M12 17.500v.01"/>',
 copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',
 go:'<path d="M9 5l7 7-7 7"/>',
 play:'<path d="M8 5.500v13l11-6.500z" fill="currentColor"/>',
 flag:'<path d="M6 21V4M6 5c4-2.500 7 2 12 0v8.500c-5 2-8-2.500-12 0"/>',
 find:'<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/>',
 engine:'<path d="M7 9V6.500h7V9M10.500 6.500V4M8 4h5M5 9h10l2.500 3H20v6h-2.500L15 20H8l-3-3zM5 11H2.500v5H5"/>',
 strut:'<path d="M12 2v3M12 19v3M8 5h8M8 19h8M16 5L8 8.500l8 3.500-8 3.500 8 3.500"/>',
 exhaust:'<path d="M2 9h4.500M2 13h4.500M17.500 11H22"/><rect x="6.500" y="6.500" width="11" height="9" rx="4"/><path d="M10 9.500v3M14 9.500v3M5 20h14"/>',
 seat:'<path d="M8 3.500l-1.500 1L9 15h8.500a2 2 0 0 1 2 2v1H8.500a2 2 0 0 1-2-1.600L4.500 6a2 2 0 0 1 1.700-2.400zM9 18v3M17 18v3M12 11h5"/>',
 bulb:'<path d="M9 17a6.500 6.500 0 1 1 6 0v1.500H9zM9.500 21.500h5M12 17v-5M10 10l2 2 2-2"/>',
 pump:'<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="2"/><path d="M12 10c0-3 1.500-4 3.500-4M14 12c3 0 4 1.500 4 3.500M12 14c0 3-1.500 4-3.500 4M10 12c-3 0-4-1.500-4-3.500"/>',
 rad:'<path d="M4 4h16v3H4zM4 17h16v3H4zM6 7v10M9 7v10M12 7v10M15 7v10M18 7v10M20 5.500h2M2 18.500h2"/>',
 alt:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 6v1.500M12 16.500V18M6 12h1.500M16.500 12H18M7.800 7.800l1 1M15.200 15.200l1 1M16.200 7.800l-1 1M8.800 15.200l-1 1M5 5.500L3 3.500M19 18.500l2 2"/>',
 starter:'<rect x="3" y="10" width="13" height="8" rx="2"/><rect x="5" y="5.500" width="9" height="4.500" rx="1.500"/><path d="M16 12h2.500v4H16M18.500 11v6M21 11.500v5M7 10v8"/>',
 hub:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 6v.01M17.700 10.200v.01M15.500 16.800v.01M8.500 16.800v.01M6.300 10.200v.01" stroke-width="2.600"/>',
 axle:'<path d="M8.500 12h7M2 12h1.500M20.500 12H22M3.500 8.500v7l5-1.800v-3.400zM20.500 8.500v7l-5-1.800v-3.400z"/>',
 snow:'<path d="M12 2.500v19M3.800 7.200l16.400 9.600M20.200 7.200L3.800 16.800M9.500 4L12 6.500 14.500 4M9.500 20l2.500-2.500 2.500 2.500"/>',
 window:'<path d="M3 13L8.500 5.500A3 3 0 0 1 11 4.200h8a2 2 0 0 1 2 2V13zM3 13v7h18v-7M15 16.500h3"/><path d="M12.500 11V7.500M11 9l1.500-1.500L14 9"/>',
 lock:'<rect x="5" y="10.500" width="14" height="10" rx="2"/><path d="M8 10.500V7.500a4 4 0 0 1 8 0v3M12 14.500v2.500"/>',
 radio:'<rect x="2.500" y="5" width="19" height="14" rx="2.500"/><rect x="6" y="8" width="8.500" height="5" rx="1"/><circle cx="18" cy="10.500" r="1.200"/><path d="M6 16h12"/>',
 hitch:'<path d="M2 14h9a2 2 0 0 0 2-2v-1h5M15.500 11V9M18 11h-5M8 14v4M4 18h8"/><circle cx="15.500" cy="6.500" r="2.500"/>',
 diag:'<path d="M6 3H4.500v5a4.500 4.500 0 0 0 9 0V3H12M9 12.500V16a4.800 4.800 0 0 0 9.600 0v-2"/><circle cx="18.600" cy="11.500" r="2.300"/>',
 sound:'<path d="M3.500 9.500v5h3.500l4.500 4V5.500L7 9.500zM15 9a4.500 4.500 0 0 1 0 6M17.800 6.200a8.500 8.500 0 0 1 0 11.600"/>',
 key:'<circle cx="7.500" cy="15.500" r="4.500"/><path d="M10.800 12.200L20 3M16 7l3 3M13.200 9.800l2 2"/>',
 wheel:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.500"/><path d="M3.300 10.500l6.300.700M20.700 10.500l-6.300.700M12 14.500V21"/>',
 bolt:'<path d="M13 2.500L5 13.500h6L10.500 21.500 19 10h-6.300z"/>',
 ok:'<path d="M4.500 12.500l5 5 10-11"/>',
 parts:'<path d="M9 2.500h5v4H9zM9 6.500h5l4 3.500v9.500a2 2 0 0 1-2 2H7.500a2 2 0 0 1-2-2V9.500zM5.500 13H18M5.500 17.500H18"/>',
 cart:'<path d="M3 4h2.500l2.400 11.500h10.300L20.500 8H6.300"/><circle cx="9.500" cy="19.500" r="1.500"/><circle cx="16.500" cy="19.500" r="1.500"/>',
 stop:'<path d="M8 3h8l5 5v8l-5 5H8l-5-5V8zM8.500 12h7"/>',
 star:'<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/>'};
const icon=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[k]||I.wrench}</svg>`;

/* ---------- dashboard warning lights, 48 x 48. sev: 2 stop, 1 soon, 0 when you can ---------- */
const LAMPS=[
 {k:'engine',n:'Check engine',sev:1,d:'<path d="M14 18h5v-4h-4v-3h13v3h-5v4h7l4 4h3v-3h4v15h-4v-3h-3l-4 5H18l-4-5h-3v4H7V21h4v4h3z"/>',
  t:'The engine computer noticed something, from a loose gas cap to a misfire.',s:'Steady light: you can usually drive gently and get the code read this week. Many parts stores read it for free.',x:'Flashing light: ease off right away and stop when it is safe. A misfire can ruin the catalytic converter.'},
 {k:'oilp',n:'Oil pressure',sev:2,d:'<path d="M12 22h16l4 4 9-5 2 3-12 11H14l-3-6-7-4 2-4zM18 22v-5M13 17h10"/><path d="M42 29s2.500 3 2.500 5a2.500 2.500 0 0 1-5 0c0-2 2.500-5 2.500-5z"/>',
  t:'Oil may not be reaching the moving parts of the engine.',s:'Pull over and switch the engine off now. Check the dipstick once it has sat for a few minutes, and top up if it is low.',x:'If the light stays on with enough oil, do not drive. Have it towed.'},
 {k:'temp',n:'Engine too hot',sev:2,d:'<path d="M20 8a4 4 0 0 1 8 0v15a6.500 6.500 0 1 1-8 0zM24 14v13M28 11h6M28 17h6"/><path d="M5 38c3-3 6-3 9 0M34 38c3-3 6-3 9 0M12 43c4-3 8-3 12 0s8 3 12 0"/>',
  t:'The engine is overheating.',s:'Turn the heater to full hot, pull over and shut the engine off. Wait at least 30 minutes.',x:'Never open a hot radiator cap. If it heats up again, have it towed.'},
 {k:'brake',n:'Brakes',sev:2,d:'<circle cx="24" cy="24" r="12"/><path d="M24 17v9M24 30.500v.5M9 11a19 19 0 0 0 0 26M39 11a19 19 0 0 1 0 26"/>',
  t:'The parking brake is on, or the brake fluid is low.',s:'Release the parking brake fully. If the light stays on, check the fluid level and drive only to a shop, slowly.',x:'If the pedal feels soft or sinks, do not drive the car.'},
 {k:'charge',n:'Battery',sev:2,d:'<path d="M6 16h36v22H6zM11 16v-5h7v5M30 16v-5h7v5M12 26h8M29 26h8M33 22v8"/>',
  t:'The battery is not being charged. Often the alternator or its belt.',s:'Turn off the heater fan, radio and heated seats, then drive straight home or to a shop. You may have under an hour.',x:'Do not switch the engine off on the way. It may not start again.'},
 {k:'steer',n:'Power steering',sev:2,d:'<circle cx="20" cy="24" r="14"/><circle cx="20" cy="24" r="3.500"/><path d="M6.500 21l10-.5M33.500 21l-10-.5M20 28v10M41 14v13M41 32v.5"/>',
  t:'The steering assist has a fault, so the wheel may turn heavy.',s:'Stop somewhere safe and restart the car once. If the light clears, still have it checked soon.',x:'If the wheel is hard to turn, do not drive on.'},
 {k:'tpms',n:'Tire pressure',sev:1,d:'<path d="M15 41c-10-7-12-21-6-31M33 41c10-7 12-21 6-31M11 41h26M13 41v3M19 41v3M24 41v3M29 41v3M35 41v3"/><path d="M24 14v13M24 32v.5"/>',
  t:'At least one tire is well under pressure. Common on the first cold morning.',s:'Check all four and fill them to the number on the driver’s door sticker, while the tires are cold.',x:'If a tire looks flat, or the light returns within days, you have a leak.'},
 {k:'abs',n:'ABS',sev:1,d:'<circle cx="24" cy="24" r="13"/><path d="M8 11a20 20 0 0 0 0 26M40 11a20 20 0 0 1 0 26"/><text x="24" y="28" text-anchor="middle" font-size="10.500" font-weight="700" fill="currentColor" stroke="none">ABS</text>',
  t:'Anti-lock braking is off. The normal brakes still work.',s:'Leave more room and book a check. Take it easy on wet, icy or gravel roads.',x:'If the red brake light is on too, stop driving.'},
 {k:'airbag',n:'Airbag',sev:1,d:'<circle cx="15" cy="9" r="4"/><path d="M11 17l3 14 13 1 6 9M14 20l8 4 6-1M11 17c3-3 6-2 7 1"/><circle cx="33" cy="17" r="7"/>',
  t:'The airbags or belt tensioners may not work in a crash.',s:'The car drives normally, but book a shop soon. Keep everyone belted.',x:'Do not poke around under the seats or in the steering wheel yourself.'},
 {k:'skid',n:'Traction control',sev:0,d:'<path d="M9 20l4-9h22l4 9v9H9zM9 20h30M14 25h3M31 25h3"/><path d="M15 33c-4 3 4 5 0 9M33 33c-4 3 4 5 0 9"/>',
  t:'Flashing means it is working because the tires are slipping.',s:'Flashing: slow down, the road is slick. Steady: it is off or has a fault. Try the button first.',x:'A steady light with the ABS light on usually means a wheel sensor. Book a check.'},
 {k:'washer',n:'Washer fluid',sev:0,d:'<path d="M5 36c3-17 11-22 19-22s16 5 19 22zM24 36V22"/><path d="M24 20c-1-6-5-9-9-9M24 20c1-6 5-9 9-9M24 9v.5"/>',
  t:'The washer bottle is nearly empty.',s:'Top it up under the hood, at the blue cap with the windshield symbol. Use a winter mix in the cold.',x:'Plain water freezes and can crack the bottle.'},
 {k:'maint',n:'Maintenance due',sev:0,d:'<path d="M41 13l-8 8-6-6 8-8a11.500 11.500 0 0 0-14 14.500L6.500 36a4 4 0 0 0 5.700 5.700L26.500 27A11.500 11.500 0 0 0 41 13z"/>',
  t:'A timer says a service is due, usually the oil. It is not a fault.',s:'Compare it with your log here. After an oil change the shop resets it.',x:'If it was just serviced, the reset was probably forgotten.'}];
const lamp=l=>`<svg viewBox="0 0 48 48" aria-hidden="true">${l.d}</svg>`;

return{PAINTS,paintOf,CARS,RIMS,car,brake,land,LIGHT,NAMES,timeOf,seasonOf,sun,icon,I,LAMPS,lamp}})();
