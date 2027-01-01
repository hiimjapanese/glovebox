/* Glovebox by link: stands in for claude.ai on the public page (GitHub Pages). No accounts and no sign-in.
   Every browser has one garage. Its records are kept on the device first, then sent to the online copy (garage.js on Netlify), scrambled
   with a secret that only exists in the garage's private link (…/glovebox/#g-SECRET). That link opens the garage on any other device.
   The app itself gets the same window.claude.use(...) it expects. Everything it does differently hangs on window.gloveboxHome.

   How records merge: every single value carries the moment it was changed, and the newest wins, so two devices that were both offline never
   overwrite each other's entries. A document is {r: last time it was written whole or deleted, gone: 1 if deleted, l: {"field\nfield": [when, value]}}. */
{
const SYNC='https://glovebox-sync-4531.netlify.app/.netlify/functions/garage',BASE=location.origin+location.pathname.replace(/index\.html$/,'');
const $=i=>document.getElementById(i),el=h=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstElementChild};
const apple=/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
const installed=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
const ABC='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789',LONG=28,CODE=`[${ABC}]{${LONG}}`;
const secretIn=t=>{t=String(t||'').trim();return(t.match(new RegExp('#g-('+CODE+')(?!['+ABC+'])'))||t.match(new RegExp('^('+CODE+')$'))||[])[1]||''};
const random=(n,abc)=>{let s='';while(s.length<n)for(const b of crypto.getRandomValues(new Uint8Array(n*2)))if(b<256-256%abc.length&&s.length<n)s+=abc[b%abc.length];return s};
const COLS=['vehicles','logs','odos','fuel','tread','pads','how','diag'],PATH=new RegExp('^('+COLS.join('|')+')/[A-Za-z0-9_-]{1,120}$'),BAD=new Set(['__proto__','constructor','prototype']);

/* the secret leaves the address bar before anything else runs */
const asked=secretIn(location.hash);if(asked)history.replaceState(null,'',location.pathname+location.search);
/* on iPhones and iPads the page goes without a manifest: "Add to Home Screen" then keeps the whole address, private link included */
if(!apple)document.head.append(el('<link rel="manifest" href="app.webmanifest">'));

/* light, dark, or whatever the device says; kept on this device */
const look=k=>{try{if(k!==undefined)k?localStorage.setItem('glovebox.look',k):localStorage.removeItem('glovebox.look');k=localStorage.getItem('glovebox.look')||''}catch{k||=''}if(k)document.documentElement.dataset.theme=k;else delete document.documentElement.dataset.theme;for(const b of document.querySelectorAll('[data-look]'))b.setAttribute('aria-pressed',b.dataset.look===k)};look();

/* ---------- storage on this device ---------- */
let idb=null;const ram={kv:new Map,photos:new Map};
const opened=new Promise(r=>{const no=()=>r();setTimeout(no,6000);try{const q=indexedDB.open('glovebox',1);q.onupgradeneeded=()=>{q.result.createObjectStore('kv');q.result.createObjectStore('photos')};q.onsuccess=()=>{idb=q.result;idb.onversionchange=()=>idb.close();r()};q.onerror=no}catch{no()}});
const use=(store,mode,f)=>new Promise((ok,no)=>{let out;const t=idb.transaction(store,mode);t.oncomplete=()=>ok(out);t.onerror=t.onabort=()=>no(t.error||new Error('storage'));f(t.objectStore(store),x=>out=x)});
const get=async(s,k)=>idb?use(s,'readonly',(o,r)=>{const q=o.get(k);q.onsuccess=()=>r(q.result)}):ram[s].get(k);
const put=async(s,k,v)=>idb?use(s,'readwrite',o=>{o.put(v,k)}):void ram[s].set(k,v);
const del=async(s,k)=>idb?use(s,'readwrite',o=>{o.delete(k)}):void ram[s].delete(k);
const keysFrom=async p=>idb?use('kv','readonly',(o,r)=>{const q=o.getAllKeys(IDBKeyRange.bound(p,p+'\uffff'));q.onsuccess=()=>r(q.result)}):[...ram.kv.keys()].filter(k=>k.startsWith(p));

/* ---------- merging ---------- */
let G=null,changes=0,last=0;/* G = {secret, v: version online, dirty, kept: the person has their private link, docs} */
const tick=()=>last=Math.max(last+1,Date.now()*1000+Math.floor(Math.random()*1000));
const seen=D=>{for(const p in D){const d=D[p];if(d.r>last)last=d.r;for(const k in d.l)if(d.l[k][0]>last)last=d.l[k][0]}};
/* bring B into A; true if A learned something */
const join=(A,B)=>{let news=false;for(const p in B){const b=B[p];if(!PATH.test(p)||!b||typeof b.r!=='number')continue;let a=A[p];if(!a){A[p]={r:b.r,...b.gone?{gone:1}:{},l:{...b.l}};news=true;continue}
  if(b.r>a.r){a.r=b.r;if(b.gone)a.gone=1;else delete a.gone;news=true}
  if(a.gone){a.l={};continue}
  for(const k in b.l)if(b.l[k][0]>=a.r&&!(a.l[k]?.[0]>=b.l[k][0])){a.l[k]=b.l[k];news=true}
  for(const k in a.l)if(a.l[k][0]<a.r)delete a.l[k]}
 return news};
const plain=v=>v&&typeof v==='object'&&!Array.isArray(v);
const leaves=(d,pre,out)=>{for(const k of Object.keys(d)){if(BAD.has(k))continue;const p=pre?pre+'\n'+k:k,v=d[k];if(plain(v)&&Object.keys(v).length)leaves(v,p,out);else out[p]=v}return out};
const view={};/* documents as the app sees them, made when first asked for */
const read=p=>{if(p in view)return view[p];const x=G.docs[p];if(!x||x.gone)return view[p]=null;const o={},keys=Object.keys(x.l).map(k=>[k.split('\n'),k]).sort((a,b)=>a[0].length-b[0].length);
 for(const[P,k]of keys){const[t,v]=x.l[k];if(P.some(n=>BAD.has(n))||P.some((_,i)=>i&&x.l[P.slice(0,i).join('\n')]?.[0]>t))continue;let n=o;for(const s of P.slice(0,-1))n=plain(n[s])?n[s]:n[s]={};n[P.at(-1)]=plain(v)?{...v}:v}
 return view[p]=o};
const has=(d,P)=>{for(const s of P){if(!plain(d)||!(s in d))return false;d=d[s]}return plain(d)};
const apply=(p,op,data)=>{if(!PATH.test(p))throw new Error('path');const T=tick(),x=G.docs[p];
 if(op==='delete')G.docs[p]={r:T,gone:1,l:{}};
 else{const d=JSON.parse(JSON.stringify(data)),L=leaves(d,'',{});
  if(op==='set'||!x)G.docs[p]={r:T,l:Object.fromEntries(Object.entries(L).map(([k,v])=>[k,[T,v]]))};
  else if(x.gone)return;/* deleted meanwhile: an update must not bring half of it back */
  else{const now=read(p);for(const k in L){if(plain(L[k])&&has(now,k.split('\n')))continue;/* {} adds nothing to what is there */for(const o in x.l)if(o.startsWith(k+'\n'))delete x.l[o];x.l[k]=[T,L[k]]}}}
 delete view[p];changes++;G.dirty=true};

/* Other tabs write to the same record, so what they saved is taken in first. clean = the online copy has everything of ours. */
const wire='BroadcastChannel'in self?new BroadcastChannel('glovebox'):null;let off=false;
const save=async(clean=false)=>{if(clean)G.dirty=false;if(off)return;if(!idb){ram.kv.set('garage',G);return}let news=false,other=false;
 await use('kv','readwrite',s=>{const q=s.get('garage');q.onsuccess=()=>{const o=q.result;if(o&&o.secret!==G.secret){other=true;return}if(o){news=join(G.docs,o.docs);if(news||o.dirty&&!clean)G.dirty=true;if(o.kept)G.kept=true}s.put(G,'garage')}});
 if(other){off=true;location.reload();return}
 if(news){seen(G.docs);refresh()}wire?.postMessage(G.secret)};
if(wire)wire.onmessage=async e=>{if(!G||off)return;if(e.data!==G.secret){off=true;location.reload();return}const o=await get('kv','garage').catch(()=>null);if(!o||o.secret!==G.secret)return;if(o.kept&&!G.kept){G.kept=true;paint()}if(join(G.docs,o.docs)){seen(G.docs);if(o.dirty)G.dirty=true;else G.v=o.v;refresh()}};

/* ---------- scrambling ---------- */
const enc=s=>new TextEncoder().encode(s),sha=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',enc(s))),memo={};
const keysOf=s=>memo[s]??=(async()=>({room:[...await sha('room:'+s)].map(b=>b.toString(16).padStart(2,'0')).join('').slice(0,40),key:await crypto.subtle.importKey('raw',await sha('key:'+s),'AES-GCM',false,['encrypt','decrypt'])}))();
const b64=a=>{let s='';for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode(...a.subarray(i,i+32768));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const raw=t=>Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const squeeze=async(a,C)=>new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new C('gzip'))).arrayBuffer());
const lock=async(s,bytes,what)=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc(what)},(await keysOf(s)).key,bytes)),o=new Uint8Array(12+c.length);o.set(iv);o.set(c,12);return b64(o)};
const unlock=async(s,t,what)=>{const a=raw(t);return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:a.subarray(0,12),additionalData:enc(what)},(await keysOf(s)).key,a.subarray(12)))};
const pack=async(s,docs)=>{const t=enc(JSON.stringify({g:1,docs})),z='CompressionStream'in self,b=z?await squeeze(t,CompressionStream):t,o=new Uint8Array(b.length+1);o[0]=z?1:0;o.set(b,1);return lock(s,o,'garage')};
const unpack=async(s,t)=>{const a=await unlock(s,t,'garage'),b=a.subarray(1),o=JSON.parse(new TextDecoder().decode(a[0]?await squeeze(b,DecompressionStream):b));if(o.g!==1||!plain(o.docs))throw new Error('unreadable');return o.docs};

/* ---------- the online copy ---------- */
const call=async(secret,q,body)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),body?40000:20000);try{const r=await fetch(SYNC+'?r='+(await keysOf(secret)).room+q,{cache:'no-store',signal:c.signal,...body?{method:'POST',body:JSON.stringify(body)}:{}});return{s:r.status,...r.status===204?{}:await r.json()}}finally{clearTimeout(t)}};
const note={at:0,bad:0,why:''};
const takeIn=async r=>{const D=await unpack(G.secret,r.d),news=join(G.docs,D);G.v=r.v;if(news){seen(G.docs);refresh()}};
const push=async()=>{for(let i=0;i<8;i++){const n=changes,r=await call(G.secret,'',{v:G.v,d:await pack(G.secret,G.docs)});
  if(r.s===200){G.v=r.v;await save(n===changes);return}
  if(r.s===409){await takeIn(r);continue}
  if(r.s===404){G.v='';continue}
  throw new Error('online '+r.s)}
 throw new Error('busy')};
const pull=async()=>{const r=await call(G.secret,'&v='+encodeURIComponent(G.v));if(r.s===204)return;if(r.s===200){await takeIn(r);return save()}if(r.s===404){G.v='';G.dirty=true;return push()}throw new Error('online '+r.s)};
const pictures=async()=>{for(const k of await keysFrom('up:')){const id=k.slice(3),s=await get('kv',k),p=await get('photos',id);if(p&&s){const r=await call(s,'',{p:id,d:await lock(s,join2(enc(p.type+'\n'),new Uint8Array(p.b)),'photo:'+id)});if(r.s!==200&&r.s!==413)throw new Error('photo '+r.s)}await del('kv',k)}};
const join2=(a,b)=>{const o=new Uint8Array(a.length+b.length);o.set(a);o.set(b,a.length);return o};
let running=null,again=false,soon=0;
const sync=()=>{clearTimeout(soon);if(off||!G||!G.v&&!Object.keys(G.docs).length)return Promise.resolve();if(running){again=true;return running}
 return running=(async()=>{try{do{again=false;try{if(G.dirty)await push();else await pull();await pictures();note.at=Date.now();note.bad=0;note.why='';if(G.dirty)again=true}
   catch(e){note.bad||=Date.now();note.why=String(e?.message||e);again=false;soon=setTimeout(sync,document.hidden?60000:15000)}}while(again)}finally{running=null;paint()}})()};
const later=()=>{clearTimeout(soon);soon=setTimeout(sync,350);paint()};

/* ---------- what the app gets ---------- */
const subs=[],inCol=c=>Object.keys(G.docs).filter(p=>p.startsWith(c+'/')&&read(p)).map(p=>({id:p.slice(c.length+1),data:()=>read(p)}));
const fire=c=>{for(const s of[...subs])if(!c||s.c===c)s.f({docs:inCol(s.c),metadata:{fromCache:false}})};
const refresh=()=>{for(const p in view)delete view[p];fire();paint()};
const send=async(p,op,data)=>{apply(p,op,data);fire(p.split('/')[0]);await save();later()};
const doc=p=>({id:p.split('/')[1],set:d=>send(p,'set',d),update:d=>send(p,'update',d),delete:()=>send(p,'delete')});
const db={doc,collection:c=>({doc:i=>doc(c+'/'+(i||random(20,'abcdefghijklmnopqrstuvwxyz0123456789'))),onSnapshot:f=>{const s={c,f};subs.push(s);queueMicrotask(()=>f({docs:inCol(c),metadata:{fromCache:false}}));return()=>subs.splice(subs.indexOf(s),1)}})};
const assets={
 async upload(b){const id=random(24,'abcdefghijklmnopqrstuvwxyz0123456789');await put('photos',id,{type:b.type||'image/jpeg',b:await b.arrayBuffer()});await put('kv','up:'+id,G.secret);later();return{id}},
 async delete(id){await del('photos',id);await del('kv','up:'+id);call(G.secret,'',{p:id,del:1}).catch(()=>{})}};
const KIND={html:'text/html',csv:'text/csv',ics:'text/calendar',json:'application/json'};
const downloads={save:async({filename,data})=>{const u=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type:(KIND[filename.split('.').pop()]||'text/plain')+';charset=utf-8'})),a=document.createElement('a');a.href=u;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(u),60000);return{status:'saved'}}};
const HAS={db,assets,downloads};

/* photos: the build turns the app's picture addresses into data-photo and data-see */
const urls={};
const photo=id=>urls[id]??=(async()=>{let p=await get('photos',id);if(!p){const r=await call(G.secret,'&p='+encodeURIComponent(id));if(r.s!==200)throw new Error('photo '+r.s);const a=await unlock(G.secret,r.d,'photo:'+id),i=a.indexOf(10);p={type:new TextDecoder().decode(a.subarray(0,i)),b:a.slice(i+1).buffer};await put('photos',id,p).catch(()=>{})}
 if(!/^image\/(jpeg|png|webp)$/.test(p.type))throw new Error('type');return urls[id]=URL.createObjectURL(new Blob([p.b],{type:p.type}))})().catch(e=>{delete urls[id];throw e});
const fill=i=>{const id=decodeURIComponent(i.dataset.photo);if(typeof urls[id]==='string')i.src=urls[id];else photo(id).then(u=>i.src=u,()=>{i.alt='This photo is not on this device yet'})};
new MutationObserver(L=>{for(const m of L)for(const n of m.addedNodes)if(n.nodeType===1){if(n.matches('img[data-photo]'))fill(n);for(const i of n.querySelectorAll('img[data-photo]'))fill(i)}}).observe(document.documentElement,{childList:true,subtree:true});
addEventListener('click',async e=>{const a=e.target.closest?.('[data-see]');if(!a)return;e.preventDefault();e.stopPropagation();let u;try{u=await photo(decodeURIComponent(a.dataset.see))}catch{return}
 const d=el('<dialog class="see" aria-label="Photo"><button type="button" class="x" aria-label="Close">×</button><img alt="Photo, full size"></dialog>');d.querySelector('img').src=u;d.onclick=()=>d.close();d.onclose=()=>d.remove();document.body.append(d);d.showModal()},true);

/* ---------- opening ---------- */
const ask=({h,p,b,x=''})=>new Promise(done=>{const d=el(`<dialog class="lk" aria-labelledby="lk-h"><div class="sh"><div class="hd"><h2 id="lk-h">${h}</h2></div>${p.map(t=>`<p>${t}</p>`).join('')}${x}<p class="err" role="alert"></p><div class="row">${b.map(([t,,k],i)=>`<button type="button" class="${k||'btn'}" data-i="${i}">${t}</button>`).join('')}</div></div></dialog>`);
 const end=v=>{d.close();d.remove();done(v)};d.addEventListener('cancel',e=>{e.preventDefault();if(b.some(y=>y[1]===''))end('')});
 d.querySelector('.row:last-child').onclick=async e=>{const i=e.target.closest('[data-i]')?.dataset.i;if(i===undefined)return;const v=b[i][1];if(typeof v!=='function')return end(v);const E=d.querySelector('.err');E.textContent='';e.target.disabled=true;const r=await v(d);e.target.disabled=false;if(typeof r==='string')E.textContent=r;else end(r)};
 document.body.append(d);d.showModal()});
const fetchGarage=async s=>{let r;try{r=await call(s,'')}catch{return'far'}if(r.s===404)return'none';if(r.s!==200)return'far';try{return{secret:s,v:r.v,dirty:false,kept:true,docs:await unpack(s,r.d)}}catch{return'none'}};
const SAY={far:'Can’t reach the online copy right now. Check your connection, then try again.',none:'There is no garage behind that link. Check that the whole link was copied.'};
const wipe=async()=>{for(const k of await keysFrom(''))if(k!=='hash')await del('kv',k);if(idb)await use('photos','readwrite',o=>{o.clear()});try{localStorage.removeItem('glovebox.car')}catch{}};
const adopt=async g=>{if(G||await get('kv','garage'))await wipe();await put('kv','garage',g);wire?.postMessage(g.secret)};
const cars=g=>Object.entries(g?.docs||{}).filter(([p,d])=>p.startsWith('vehicles/')&&!d.gone&&d.l.gone?.[1]!==true).length;
const dom=new Promise(r=>document.readyState==='loading'?addEventListener('DOMContentLoaded',r):r());
const ready=(async()=>{await opened;await dom;let g=await get('kv','garage').catch(()=>null);
 if(asked){const again=installed&&g&&await get('kv','hash')===asked;/* a home screen icon passes its link along every time */
  if(g?.secret===asked){if(!g.kept){g.kept=true;await put('kv','garage',g)}}
  else if(!again){let go=true;if(cars(g))go=await ask({h:'Open the other garage here?',p:[`This device already has a garage with ${cars(g)===1?'a car':cars(g)+' cars'} in it. The link you opened belongs to a different one.`,g.dirty?'<b>Some entries here are not online yet.</b> Stay with this garage and connect to the internet first, or they will be lost.':'Yours stays online. Copy its private link first, so you can come back to it.'],x:`<button type="button" class="link" data-copy="${BASE}#g-${g.secret}">Copy the link of the garage that is here now</button>`,b:[['Open the other one',true],['Stay with this one',false,'btn alt']]});
   while(go){const n=await fetchGarage(asked);if(typeof n!=='string'){await adopt(n);g=n;break}if(!await ask({h:'That garage did not open',p:[SAY[n]],b:[['Try again',true],[g?'Open the one on this device':'Start a new one',false,'btn alt']]}))break}}
  if(installed)await put('kv','hash',asked)}
 if(!g){g={secret:random(LONG,ABC),v:'',dirty:false,kept:false,docs:{}};/* two tabs opened at once must agree on one */
  if(idb)await use('kv','readwrite',s=>{const q=s.get('garage');q.onsuccess=()=>{if(q.result)g=q.result;else s.put(g,'garage')}}).catch(()=>{});else ram.kv.set('garage',g)}
 G=g;seen(G.docs);build();sync();
 setInterval(()=>{if(!document.hidden)sync()},30000);document.addEventListener('visibilitychange',()=>{sync();if(!document.hidden)navigator.serviceWorker?.getRegistration().then(r=>r?.update()).catch(()=>{})});addEventListener('online',sync);addEventListener('pageshow',sync);
 navigator.storage?.persist?.().catch(()=>{})})();
window.claude={use:async n=>{await ready;return HAS[n]||null}};
addEventListener('hashchange',()=>{const s=secretIn(location.hash);if(s)location.reload()});
const carOf=v=>({year:v.year,make:v.make,model:v.model,version:v.version,trim:v.trim,engine:v.engine});
window.gloveboxHome={recalls:v=>gloveboxCars.recalls(carOf(v)),reports:(v,told)=>gloveboxCars.reports(carOf(v),told)};

/* A code to scan (QR version 5, correction level M, mask 0: room for 84 letters). Returns rows of 0 and 1. web/test_link.py part 3 compares it with another maker. */
const qr=text=>{const B=enc(text),N=37,D=86,E=24,bits=[],add=(v,n)=>{for(let i=n-1;i>=0;i--)bits.push(v>>i&1)};if(B.length>84)return null;
 add(4,4);add(B.length,8);for(const b of B)add(b,8);for(let i=0;i<4&&bits.length<D*8;i++)bits.push(0);while(bits.length%8)bits.push(0);
 const d=[];for(let i=0;i<bits.length;i+=8)d.push(parseInt(bits.slice(i,i+8).join(''),2));for(let i=0;d.length<D;i++)d.push(i%2?17:236);
 const X=[],L=[];for(let i=0,x=1;i<255;i++){X[i]=x;L[x]=i;x<<=1;if(x&256)x^=285}const mul=(a,b)=>a&&b?X[(L[a]+L[b])%255]:0;
 let g=[1];for(let i=0;i<E;i++){const n=Array(g.length+1).fill(0);g.forEach((c,j)=>{n[j]^=c;n[j+1]^=mul(c,X[i])});g=n}
 const fix=a=>{const r=[...a,...Array(E).fill(0)];for(let i=0;i<a.length;i++){const f=r[i];if(f)g.forEach((c,j)=>{r[i+j]^=mul(c,f)})}return r.slice(a.length)};
 const P=[d.slice(0,43),d.slice(43)],Q=P.map(fix),out=[];for(let i=0;i<43;i++)out.push(P[0][i],P[1][i]);for(let i=0;i<E;i++)out.push(Q[0][i],Q[1][i]);
 const M=Array.from({length:N},()=>Array(N).fill(null)),ring=(r,c,n)=>{for(let y=-n;y<=n;y++)for(let x=-n;x<=n;x++)if(M[r+y]&&r+y>=0&&c+x>=0&&c+x<N){const k=Math.max(Math.abs(x),Math.abs(y));M[r+y][c+x]=n===4?+(k!==2&&k!==4):+(k!==1)}};
 for(let i=0;i<N;i++)M[6][i]=M[i][6]=+(i%2===0);ring(3,3,4);ring(3,N-4,4);ring(N-4,3,4);ring(30,30,2);
 const F=0x5412,f=i=>F>>i&1;/* level M, mask 0 */for(let i=0;i<15;i++){if(i<6)M[i][8]=f(i);else if(i<8)M[i+1][8]=f(i);else if(i<9)M[8][7]=f(i);else M[8][14-i]=f(i);if(i<8)M[8][N-1-i]=f(i);else M[N-15+i][8]=f(i)}M[N-8][8]=1;
 let k=0,up=true;for(let c=N-1;c>0;c-=2){if(c===6)c--;for(let i=0;i<N;i++){const r=up?N-1-i:i;for(const x of[c,c-1])if(M[r][x]===null){const b=k<out.length*8?out[k>>3]>>7-k%8&1:0;k++;M[r][x]=b^+((r+x)%2===0)}}up=!up}
 return M};
const qrPic=t=>{const M=qr(t);if(!M)return'';let p='';M.forEach((R,y)=>R.forEach((v,x)=>{if(v)p+=`M${x+4} ${y+4}h1v1h-1z`}));return`<svg viewBox="0 0 45 45" role="img" aria-label="Code to scan" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h45v45H0z"/><path fill="#000" d="${p}"/></svg>`};

/* ---------- the private link, in the garage window and on the home page ---------- */
const mine=()=>BASE+'#g-'+G.secret,MSG='My private Glovebox link. It opens my garage, so it is only for me.';
const kept=()=>{if(!G.kept){G.kept=true;save().catch(()=>{})}paint()};
const copy=async(t,b)=>{let ok=true;try{await navigator.clipboard.writeText(t)}catch{const i=el('<textarea readonly class="gone"></textarea>');i.value=t;(b.closest('dialog')||document.body).append(i);i.select();ok=document.execCommand('copy');i.remove()}
 const was=b.dataset.was??=b.textContent;b.textContent=ok?'Copied':'Could not copy';clearTimeout(b.t);b.t=setTimeout(()=>{b.textContent=was},2500);return ok};
const ago=t=>{const s=(Date.now()-t)/1000;return s<90?'just now':s<3600?Math.round(s/60)+' minutes ago':'at '+new Date(t).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})};
const wait=()=>G.dirty&&note.bad&&Date.now()-note.bad>2500;
const paint=()=>{const S=$('lk-s'),N=$('nudge');if(!S||!N)return;const any=!!cars(G);
 S.textContent=!any?'Your private link is ready once you add a car.':G.dirty?(note.bad?'Not online yet. Your latest entries are on this device only, and go online when the connection is back.':'Saving online…'):note.at?`Saved on this device and online, ${ago(note.at)}.`:note.bad?'Saved on this device. Can’t reach the online copy right now.':'Checking the online copy…';
 S.className=G.dirty&&note.bad?'err':'dim';for(const b of document.querySelectorAll('#lk [data-l=copy],#lk [data-l=send]'))b.disabled=!any||!G.v;
 N.hidden=!any||!(wait()||!G.kept&&!N.dataset.later&&G.v);N.dataset.k=wait()?'off':'link'};
const SEND=navigator.share?'<button type="button" class="btn alt" data-l="send">Send it to myself</button>':'';
let prompt=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;const b=$('lk-inst');if(b)b.hidden=false});
const build=()=>{
 $('demo').after(el(`<div class="in" id="nudge" hidden><section class="card n-link"><h2>Don’t lose your garage</h2><p>Save your private link somewhere safe, like your notes. It brings everything back if this device breaks, and opens your garage on your other ones.</p><div class="row"><button type="button" class="btn" data-l="copy">Copy my private link</button>${SEND}<button type="button" class="link" data-l="later">Later</button></div></section><section class="card n-off"><p><b>No connection to the online copy.</b> Your latest entries are saved on this device and go online by themselves.</p></section></div>`));
 document.querySelector('#d-cars .sh').append(el(`<section id="lk"><div class="lk-look" role="group" aria-label="Light or dark"><button type="button" data-l="look" data-look="light">Light</button><button type="button" data-l="look" data-look="dark">Dark</button><button type="button" data-l="look" data-look="">Same as my device</button></div><h2>Your private link</h2><p>Open it on your other phones and computers to see this same garage. If this device breaks, it brings everything back.</p><p><b>Keep it to yourself.</b> Anyone who has it can see and change your cars.</p>
  <div class="row"><button type="button" class="btn" data-l="copy">Copy my private link</button>${SEND}</div><p id="lk-s" role="status"></p>
  <details id="lk-qr"><summary>Open it on my phone with a code</summary><div><p>Point your phone’s camera at this, then tap the link that shows up.</p><div id="lk-code"></div></div></details>
  ${installed?'':`<details id="lk-home"><summary>Put Glovebox on the home screen</summary><div>${apple?'<p>Keep this window open. Tap the Share button in Safari, then <b>Add to Home Screen</b>.</p><p class="dim">The icon opens your own garage, so don’t send this page to anyone while this window is open.</p>':'<button type="button" class="btn alt" data-l="install" id="lk-inst" hidden>Install Glovebox</button><p>You can also open your browser’s menu and choose <b>Add to Home screen</b> or <b>Install</b>.</p>'}</div></details>`}
  <details><summary>Give Glovebox to someone else</summary><div><p>This link opens an empty garage of their own. They can’t see yours.</p><button type="button" class="btn alt" data-l="app">Copy the link for others</button></div></details>
  <details><summary>Backup, and other garages</summary><div><button type="button" class="btn alt" data-l="backup">Save a backup file</button><label class="btn alt">Bring in a backup file<input type="file" class="gone" id="lk-file" accept=".json,application/json"></label><button type="button" class="btn alt" data-l="other">Open another garage with its link</button><button type="button" class="link" data-l="leave">Take my garage off this device</button><p class="err" id="lk-e" role="alert"></p></div></details></section>`));
 $('demoB').after(el('<button type="button" class="link" id="lk-have" data-l="other">I already have a garage</button>'));
 if(prompt&&$('lk-inst'))$('lk-inst').hidden=false;
 $('lk-qr').addEventListener('toggle',e=>{$('lk-code').innerHTML=!e.target.open?'':cars(G)&&G.v?qrPic(mine()):'<p>The code is ready once you add a car and it is saved online.</p>'});$('d-cars').addEventListener('close',()=>{$('lk-qr').open=false});
 /* while the iPhone steps are open, the address is the private link, so the home screen icon opens this garage */
 if(apple&&$('lk-home')){const D=$('lk-home'),box=$('d-cars');let was=null;const set=()=>{const on=D.open&&box.open&&cars(G)&&G.v;if(on&&was===null){was=location.hash;history.replaceState(null,'','#g-'+G.secret)}else if(!on&&was!==null){history.replaceState(null,'',location.pathname+location.search+was);was=null;if(D.open)D.open=false}};D.addEventListener('toggle',set);box.addEventListener('close',set);new MutationObserver(set).observe(box,{attributes:true,attributeFilter:['open']})}
 new MutationObserver(()=>{if($('d-cars').open){$('lk-e').textContent='';paint();sync()}}).observe($('d-cars'),{attributes:true,attributeFilter:['open']});
 $('lk-file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(f)$('lk-e').textContent=await bringIn(f)||''};
 setInterval(paint,3000);paint();look()};
const ACT={
 async copy(b){if(await copy(mine(),b))kept()},async app(b){await copy(BASE,b)},
 async send(){try{await navigator.share({title:'My Glovebox',text:MSG,url:mine()});kept()}catch{}},
 look(b){look(b.dataset.look)},later(){$('nudge').dataset.later=1;paint()},
 async install(){if(prompt){prompt.prompt();await prompt.userChoice;prompt=null;$('lk-inst').hidden=true}},
 async backup(){const docs={},photos={};for(const p in G.docs){const d=read(p);if(!d)continue;docs[p]=d;for(const id of[d.pic,...Object.values(plain(d.docs)?d.docs:{})])if(typeof id==='string'&&id)try{await photo(id);const x=await get('photos',id);photos[id]={type:x.type,d:b64(new Uint8Array(x.b))}}catch{}}
  const t=new Date();await downloads.save({filename:`Glovebox backup ${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}.json`,data:JSON.stringify({glovebox:1,made:t.toISOString(),docs,photos})})},
 async other(){const r=await ask({h:'Open a garage',p:['Paste the private link of the garage you want to open here. On the device that has it: tap the car’s name at the top, then <b>Copy my private link</b>.'],x:'<label class="w">Private link<input id="lk-in" autocomplete="off" autocapitalize="off" spellcheck="false"></label>',b:[['Open it',d=>{const s=secretIn(d.querySelector('#lk-in').value);return!s?'That is not a whole private link. It ends in #g- and 28 letters and numbers.':s===G.secret?'That garage is already open here.':{s}}],['Cancel','','btn alt']]});
  if(r?.s){location.hash='g-'+r.s}},
 async leave(){const ok=await ask({h:'Take your garage off this device?',p:[G.dirty?'<b>Some entries are not online yet, and would be lost.</b> Connect to the internet and wait until it says they are saved online.':'It stays online and on your other devices. To open it here again you need your private link, so copy it first.'],x:cars(G)&&G.v?`<button type="button" class="link" data-copy="${mine()}">Copy my private link</button>`:'',b:[...G.dirty&&cars(G)?[]:[['Take it off',true]],['Keep it','','btn alt']]});
  if(ok){off=true;await wipe();wire?.postMessage('');location.replace(location.pathname)}}};
/* before the app's own click handler, and never passed on to it */
addEventListener('click',e=>{const c=e.target.closest?.('[data-copy]');if(c){copy(c.dataset.copy,c);return}const b=e.target.closest?.('[data-l]');if(b){e.preventDefault();e.stopPropagation();Promise.resolve(ACT[b.dataset.l](b)).catch(x=>{const E=$('lk-e');if(E)E.textContent='That did not work. Try again.';console.warn(x)})}},true);
const bringIn=async f=>{let o;try{o=JSON.parse(await f.text())}catch{}if(o?.glovebox!==1||!plain(o.docs))return'That is not a Glovebox backup file.';const L=Object.entries(o.docs).filter(([p,d])=>PATH.test(p)&&plain(d)),n=L.filter(([p,d])=>p.startsWith('vehicles/')&&!d.gone).length,at=new Date(o.made);
 if(!await ask({h:'Bring in this backup?',p:[`It has ${n} ${n===1?'car':'cars'} and ${L.length-L.filter(([p])=>p.startsWith('vehicles/')).length} entries${isNaN(at)?'':', saved '+at.toLocaleDateString([],{month:'long',day:'numeric',year:'numeric'})}.`,'Everything in it is put back the way it was that day. Entries you added later stay.'],b:[['Bring it in',true],['Cancel','','btn alt']]}))return'';
 for(const[id,x]of Object.entries(plain(o.photos)?o.photos:{}))if(/^[a-z0-9]{8,40}$/.test(id)&&typeof x?.d==='string'){await put('photos',id,{type:String(x.type),b:raw(x.d).buffer});await put('kv','up:'+id,G.secret)}
 for(const[p,d]of L)apply(p,'set',d);refresh();await save();later();return'The backup is in.'};

/* for web/garage.py, which reads and changes a garage from the home computer */
window.gloveboxLink={ready,qr,dump:()=>Object.fromEntries(Object.keys(G.docs).filter(read).map(p=>[p,read(p)])),secret:()=>G.secret,async write(L){for(const[p,op,d]of L)apply(p,op,d);refresh();await save();await sync();return{online:!G.dirty,why:note.why}},state:()=>({v:G.v,dirty:G.dirty,kept:G.kept,why:note.why,n:Object.keys(G.docs).length}),sync,old:async n=>{const r=await call(G.secret,'&day='+n);return r.s===200?unpack(G.secret,r.d):null}};
if('serviceWorker'in navigator&&/^https:|^http:\/\/(127\.0\.0\.1|localhost)/.test(location.href)){addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
 /* on the very first visit the parts list arrives before the offline copy is ready: ask for it again, so that is kept too */
 navigator.serviceWorker.addEventListener('controllerchange',()=>setTimeout(()=>{for(const e of performance.getEntriesByType('resource'))if(e.name.includes('/parts/'))fetch(e.name).catch(()=>{})},1500))}
}
