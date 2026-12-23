/* The wall of posters, and moving between chapters by the address hash. */
{
chapter({id:'waves',name:'Crash',ground:'#ffcf24',ask:'What does it sound like when two black holes crash?',
  lead:'Two black holes circle, crash and shake space itself. Set them up, listen, and match the signals LIGO really caught.',
  custom:wavesPage,goals:SIGNALS.map(()=>0),
  art(g,w,h,t=0){const x=w*.5,y=h*.6,R=Math.min(w,h)*.17,c=Math.cos(t),s=Math.sin(t),H=[{x:x+R*1.5*c,y:y-R*1.5*s*.9,r:R*.62},{x:x-R*1.25*c,y:y+R*1.25*s*.9,r:R*.76}];
    engrave(g,w,h,{gap:Math.max(8,h/42),weight:Math.max(1.6,h/210),holes:H,wave:(a,b)=>{const d=Math.hypot(a-x,b-y);return .75*Math.cos(2*Math.atan2(y-b,a-x)-2*t+d/(R*.62))*clamp((d-R*1.7)/(R*1.6),0,1)*Math.min(1,R*5/(d+1))}});
    for(const q of H)hole(g,q.x,q.y,q.r,'#ffcf24')}
});
const ORDER=['waves','squeeze','sizes','orbits','lens','look','spin','time','tides','hawking','history','guess',
  'split','stretch','tiny','bounce','air','quiet','cold','quantum','build','dig','where','glitch','gold','future','jump','far','moon','seasons','livable','rock','mirror','rainbow','shade','thumb','hidden','zoom','past','grow','dark','bang','merge'];
CHAPTERS.sort((a,b)=>ORDER.indexOf(a.id)-ORDER.indexOf(b.id));
const partOf=c=>c.part||1, SIZE={waves:'large',look:'wide',split:'large',dig:'wide',where:'wide',future:'wide',jump:'large',far:'wide',seasons:'wide',rock:'wide',mirror:'large',zoom:'large',past:'wide',grow:'wide',bang:'wide'};
const by=id=>CHAPTERS.find(c=>c.id===id);
/* the walls, in the order you meet them: part, address, name, the line after it, poster on the button */
const WALLS=[
  [1,'holes','Black holes.','Twelve things to do with one, and nobody gets hurt.','squeeze'],
  [3,'planets','Planets.','Jump on them, throw rocks at them, find one to live on.','livable'],
  [4,'telescopes','Telescopes.','Nearly all we know about space came down to us as light.','mirror'],
  [5,'galaxies','Galaxies.','The big stuff, all the way back to the first minute.','merge'],
  [2,'detectors','Detectors.','How LIGO, Virgo and KAGRA hear a crash a billion light-years away.','split']
].map(([p,id,name,line,icon])=>({id,name,line,icon,list:CHAPTERS.filter(c=>partOf(c)===p)}));
const wallOf=c=>WALLS.find(w=>w.list.includes(c));
const FIRST=['jump','far','zoom','past','squeeze','orbits','time','waves'];
const SOURCES=[
  ['IPhO 2018, Theory 1 solution','https://ipho.physics.bme.hu/pdfs/ipho_probs/2018/T1_solution.pdf'],
  ['Caltech: 490 gravitational wave signals, December 2026','https://www.caltech.edu/about/news/ligo-virgo-and-kagra-detect-nearly-500-gravitational-wave-signals'],
  ['GW231123, the 225-sun merger','https://arxiv.org/abs/2507.08219'],
  ['GW250114 and Hawking’s area law','https://arxiv.org/abs/2509.08054'],
  ['Euclid’s Einstein ring in NGC 6505','https://arxiv.org/abs/2502.06505'],
  ['A lone black hole, OGLE-2011-BLG-0462','https://arxiv.org/abs/2503.07820'],
  ['Luminet’s 1979 picture','https://ui.adsabs.harvard.edu/abs/1979A&A....75..228L/abstract'],
  ['History of black hole imaging','https://arxiv.org/abs/1902.11196'],
  ['ESA: Gaia’s black holes','https://www.esa.int/ESA_Multimedia/Images/2024/04/Gaia_black_holes'],
  ['Cygnus X-1 weighed again','https://arxiv.org/abs/2102.09091'],
  ['S2 and gravitational redshift','https://ui.adsabs.harvard.edu/abs/2018A&A...615L..15G'],
  ['TON 618','https://en.wikipedia.org/wiki/TON_618'],
  ['LIGO’s recording of GW150914, open data','https://gwosc.org/eventapi/html/GWTC-1-confident/GW150914/v3/'],
  ['LIGO Lab: how the interferometer works','https://www.ligo.caltech.edu/page/ligos-ifo'],
  ['LIGO Lab: vibration isolation','https://www.ligo.caltech.edu/page/vibration-isolation'],
  ['LIGO Lab: vacuum','https://www.ligo.caltech.edu/page/vacuum'],
  ['LIGO’s performance in the fourth run','https://arxiv.org/abs/2411.14607'],
  ['Design of KAGRA','https://arxiv.org/abs/2005.05574'],
  ['KAGRA’s cold mirrors: the heat model','https://arxiv.org/abs/1804.09894'],
  ['KAGRA and the Noto earthquake','https://en.wikipedia.org/wiki/KAGRA'],
  ['How ravens caused a LIGO glitch','https://www.sciencenews.org/article/how-ravens-caused-ligo-data-glitch'],
  ['Glitches in the LIGO detectors','https://arxiv.org/abs/1804.07592'],
  ['Big Dog, the planted signal','https://ligo.org/blind-injection/'],
  ['GW170817','https://en.wikipedia.org/wiki/GW170817'],
  ['LISA','https://en.wikipedia.org/wiki/Laser_Interferometer_Space_Antenna'],
  ['Next observing runs','https://observing.docs.ligo.org/plan/'],
  ['NASA: planet facts','https://nssdc.gsfc.nasa.gov/planetary/factsheet/'],
  ['NASA: planets around other stars','https://science.nasa.gov/exoplanets/'],
  ['Earth Impact Effects, the crater maths','https://doi.org/10.1111/j.1945-5100.2005.tb00157.x'],
  ['Chelyabinsk, 2013','https://en.wikipedia.org/wiki/Chelyabinsk_meteor'],
  ['MoM-z14, the furthest galaxy','https://en.wikipedia.org/wiki/MoM-z14'],
  ['Will Andromeda hit us? The 2025 study','https://arxiv.org/abs/2408.00064'],
  ['Toomre and Toomre, 1972','https://ui.adsabs.harvard.edu/abs/1972ApJ...178..623T/abstract'],
  ['How fast the Milky Way turns','https://arxiv.org/abs/1810.09466'],
  ['Planck: what the universe is made of','https://arxiv.org/abs/1807.06209']
];
const app=$('app');let stop=null;
const done=c=>doneOf(c.id).length;
window.tally=()=>{};
const bar=here=>`<nav id="bar-top" aria-label="Main"><a class="brand" href="#start">Chirp</a><div>${[['zero','From zero'],...WALLS.map(w=>[w.id,w.name.slice(0,-1)]),['kitchen','At home'],['words','Words']].map(([i,n])=>`<a href="#${i}"${i===here?' aria-current="page"':''}>${n}</a>`).join('')}</div></nav>`;
const dots=c=>`<i role="img" aria-label="${done(c)} of ${c.goals.length} challenges done">${c.goals.map((_,i)=>`<u class="${i<done(c)?'on':''}"></u>`).join('')}</i>`;
const tile=c=>{const bg=c.artInk?INK:c.ground;return`<a href="#${c.id}" class="${SIZE[c.id]||''}" style="--g:${bg};color:${c.artInk||INK}"><canvas data-c="${c.id}" aria-hidden="true"></canvas><span><strong><em>${c.name}</em></strong><em>${c.ask}</em></span>${dots(c)}</a>`};
const wall=w=>{const all=w.list.reduce((s,c)=>s+c.goals.length,0),got=w.list.reduce((s,c)=>s+done(c),0);return`<section class="band" id="${w.id}"><h2>${w.name} <span>${w.line}</span></h2>${got?`<p>${got} of ${all} challenges done</p>`:''}</section><div class="wall">${w.list.map(tile).join('')}</div>`};
const shelf=(id,title,line,cards)=>`<section class="band shelfhead" id="${id}"><h2>${title} <span>${line}</span></h2><p class="arrows"><button type="button" data-go="-1" aria-label="Scroll back">‹</button><button type="button" data-go="1" aria-label="Scroll on">›</button></p></section><div class="shelf" tabindex="0" role="group" aria-label="${title}">${cards}</div>`;
function home(){
  document.documentElement.style.setProperty('--ground','#fff');
  const first=FIRST.map((id,i)=>{const c=by(id);return`<a class="card" href="#${id}" style="--g:${c.ground}"><canvas data-c="${id}" aria-hidden="true"></canvas><span><small>${i+2}</small><strong>${c.name}</strong>${c.ask}</span></a>`}).join('');
  const kitchen=CHAPTERS.filter(c=>PLAIN[c.id]?.home).sort((a,b)=>WALLS.indexOf(wallOf(a))-WALLS.indexOf(wallOf(b))).map(c=>{const q=PLAIN[c.id].home,g=c.ground==='#ffffff'?'#e9e9e6':c.ground;return`<div class="card lab" style="--g:${g}"><strong>${q[0]}</strong><p><b>You need</b> ${q[1]}.</p><p>${q[2]}</p><a href="#${c.id}">Then play ${c.name}</a></div>`}).join('');
  app.innerHTML=`${bar('start')}<div id="home"><div id="hero"><h1 id="start">Chirp</h1><div><p>Black holes, planets, galaxies, and how we know. <span>You don’t need to know anything yet.</span></p><p><a class="pill" href="#zero">Start from zero</a><a class="pill line" href="#holes">Go straight to the toys</a></p></div></div>
  <div id="jumpto">${WALLS.map(w=>`<a href="#${w.id}"><canvas data-c="${w.icon}" aria-hidden="true"></canvas>${w.name.slice(0,-1)}</a>`).join('')}</div>
  ${shelf('first','New here?','Take these in order.',`<a class="card" href="#zero" style="--g:#ffd24d"><canvas data-c="@zero" aria-hidden="true"></canvas><span><small>1</small><strong>From zero</strong>What’s a black hole? Scroll and find out. Five minutes.</span></a>`+first)}
  ${WALLS.map(wall).join('')}
  ${shelf('kitchen','At home.','Real experiments, with things you’ve already got.',kitchen)}
  <footer id="from"><p>No ads, no accounts. What you’ve solved is remembered on this device only.</p><details><summary>Where the numbers come from</summary><ul>${SOURCES.map(([a,b])=>`<li><a href="${b.replace(/&/g,'&amp;')}">${a}</a></li>`).join('')}</ul></details></footer></div>`;
  const cvs=[...document.querySelectorAll('#home canvas')];
  const one=(cv,t)=>{const id=cv.dataset.c,{g,w,h}=fit(cv);if(!w)return;if(id==='@zero'){g.fillStyle='#ffd24d';g.fillRect(0,0,w,h);TALE[2][4](g,w/2,h*.62,Math.min(w,h)*.5,.8,.35);return}const c=by(id);g.fillStyle=c.artInk?INK:c.ground;g.fillRect(0,0,w,h);const small=cv.closest('#jumpto');if(small){g.save();const k=1.5;g.translate(w/2,h/2);g.scale(k,k);g.translate(-w/2,-h*.62);c.art(g,w,h,t);g.restore()}else c.art(g,w,h,t)};
  /* paint only what is near the screen, once; keep the big ones moving */
  const near=new Set(),fresh=new Set(),seen=new Set();let alive=true;
  const look=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){near.add(e.target);if(!fresh.has(e.target)){fresh.add(e.target);one(e.target,.7)}}else near.delete(e.target)}),{rootMargin:'500px 900px'});
  const moving=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?seen.add(e.target):seen.delete(e.target)));
  cvs.forEach(cv=>{look.observe(cv);if(SIZE[cv.dataset.c]==='large'&&cv.closest('.wall'))moving.observe(cv)});
  const again=()=>{fresh.clear();near.forEach(cv=>{fresh.add(cv);one(cv,.7)})};document.fonts?.ready.then(again);const ro=new ResizeObserver(again);ro.observe($('home'));
  document.querySelectorAll('.arrows').forEach(p=>{const s=p.parentNode.nextElementSibling,[l,r]=p.children,set=()=>{l.disabled=s.scrollLeft<8;r.disabled=s.scrollLeft>s.scrollWidth-s.clientWidth-8};p.addEventListener('click',e=>{const b=e.target.closest('button');if(b)s.scrollBy({left:b.dataset.go*s.clientWidth*.8,behavior:CALM?'auto':'smooth'})});s.addEventListener('scroll',set,{passive:true});set()});
  const t0=performance.now()-700,loop=n=>{if(!alive)return;seen.forEach(cv=>one(cv,(n-t0)/1000));requestAnimationFrame(loop)};if(!CALM)requestAnimationFrame(loop);
  return()=>{alive=false;ro.disconnect();look.disconnect();moving.disconnect()};
}
function wordsPage(){
  document.documentElement.style.setProperty('--ground','#ffd24d');
  app.innerHTML=`${bar('words')}<div id="list"><h1>Words</h1><p>All the odd ones, in plain English. On the other pages you can tap any word with a dotted line under it.</p><dl>${Object.entries(WORDS).map(([w,[t]])=>`<div><dt>${w}</dt><dd>${t}</dd></div>`).join('')}</dl></div>`;
  return()=>{};
}
function page(c){
  const W=wallOf(c),L=W.list,i=L.indexOf(c),a=L[(i+L.length-1)%L.length],b=L[(i+1)%L.length];
  document.documentElement.style.setProperty('--ground',c.ground);
  app.innerHTML=`<header><nav aria-label="Pages"><a class="brand" href="#${W.id}">All posters</a><a class="step" href="#${a.id}">Back</a><a class="step" href="#${b.id}">Next</a></nav><div class="top"><h1>${c.name}</h1><p>${explain(c.lead)}</p></div></header><div id="body"></div><nav class="turn" aria-label="More posters"><a href="#${a.id}">${a.name}</a><a href="#${b.id}">${b.name}</a></nav>`;
  return c.custom?c.custom(c,$('body')):run(c,$('body'));
}
let at='';
function go(first){
  const id=location.hash.slice(1),c=by(id),spot=['start','first','kitchen',...WALLS.map(w=>w.id)].includes(id);
  if(!c&&(spot||!id)&&at==='home'){if(id&&id!=='start')$(id).scrollIntoView({behavior:CALM?'auto':'smooth'});else scrollTo({top:0,behavior:CALM?'auto':'smooth'});return}
  stop?.();at=c?id:id==='zero'||id==='words'?id:'home';
  stop=c?page(c):id==='zero'?(app.innerHTML=bar('zero')+'<div id="tale"></div>',zeroPage($('tale'))):id==='words'?wordsPage():home();
  document.title=c?c.name+' · Chirp':'Chirp';
  if(spot&&id!=='start')$(id).scrollIntoView({behavior:'auto'});else if(first!==true)scrollTo(0,0);
}
addEventListener('hashchange',go);
/* progress from the first version of this page */
try{const q=JSON.parse(localStorage.getItem('chirp'));if(q?.won)store.done.waves=q.won}catch(e){}
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({store}));
const begin=d=>{if(d?.store)Object.assign(store,d.store);go(true)};
if(hot?.ready)hot.ready(begin);else begin(hot?.data??{});
}
