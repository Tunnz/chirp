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
  'split','stretch','tiny','bounce','air','quiet','cold','quantum','build','dig','where','glitch','gold','future'];
CHAPTERS.sort((a,b)=>ORDER.indexOf(a.id)-ORDER.indexOf(b.id));
const partOf=c=>c.part||1, PARTS={1:CHAPTERS.filter(c=>partOf(c)===1),2:CHAPTERS.filter(c=>partOf(c)===2)}, SIZE={waves:'large',look:'wide',split:'large',dig:'wide',where:'wide',future:'wide'};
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
  ['Next observing runs','https://observing.docs.ligo.org/plan/']
];
const app=$('app');let stop=null;
const done=c=>doneOf(c.id).length;
window.tally=()=>{};

const tile=c=>{const bg=c.artInk?INK:c.ground;return`<a href="#${c.id}" class="${SIZE[c.id]||''}" style="background:${bg};color:${c.artInk||INK}"><canvas data-c="${c.id}" aria-hidden="true"></canvas><span><strong><em style="background:${bg}">${c.name}</em></strong><em style="background:${bg}">${c.ask}</em></span><i role="img" aria-label="${done(c)} of ${c.goals.length} challenges done" style="background:${bg}">${c.goals.map((_,i)=>`<u class="${i<done(c)?'on':''}"></u>`).join('')}</i></a>`};
const score=p=>`<b>${PARTS[p].reduce((s,c)=>s+done(c),0)} of ${PARTS[p].reduce((s,c)=>s+c.goals.length,0)} challenges done.</b>`;
function home(){
  document.documentElement.style.setProperty('--ground','#fff');
  app.innerHTML=`<div id="hero"><h1>Chirp</h1><div><p>Two walls of posters. Every one is a toy with sliders. Break something, then read why it broke.</p><nav aria-label="Walls"><a href="#holes">Black holes</a><a href="#detectors">Detectors</a></nav></div></div>
  <section class="band" id="holes"><h2>Black holes</h2><p>Twelve things to do with one. ${score(1)}</p></section>
  <div class="wall">${PARTS[1].map(tile).join('')}</div>
  <section class="band" id="detectors"><h2>Detectors</h2><p>How LIGO, Virgo and KAGRA hear a crash a billion light-years away, by measuring something smaller than a proton. ${score(2)}</p></section>
  <div class="wall">${PARTS[2].map(tile).join('')}</div>
  <footer id="from"><h2>Where the numbers come from</h2><ul>${SOURCES.map(([a,b])=>`<li><a href="${b.replace(/&/g,'&amp;')}">${a}</a></li>`).join('')}</ul></footer>`;
  const cvs=[...document.querySelectorAll('.wall canvas')],by=id=>CHAPTERS.find(c=>c.id===id);
  const one=(cv,t)=>{const c=by(cv.dataset.c),{g,w,h}=fit(cv);if(!w)return;g.fillStyle=c.artInk?INK:c.ground;g.fillRect(0,0,w,h);c.art(g,w,h,t)};
  const paint=()=>cvs.forEach(cv=>one(cv,.7));
  paint();document.fonts?.ready.then(paint);const ro=new ResizeObserver(paint);document.querySelectorAll('.wall').forEach(e=>ro.observe(e));
  const moving=cvs.filter(cv=>SIZE[cv.dataset.c]==='large'),seen=new Set();let alive=true;const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?seen.add(e.target):seen.delete(e.target)));moving.forEach(cv=>io.observe(cv));
  const t0=performance.now()-700;const loop=n=>{if(!alive)return;seen.forEach(cv=>one(cv,(n-t0)/1000));requestAnimationFrame(loop)};if(!CALM)requestAnimationFrame(loop);
  return()=>{alive=false;ro.disconnect();io.disconnect()};
}
function page(c){
  const L=PARTS[partOf(c)],i=L.indexOf(c),a=L[(i+L.length-1)%L.length],b=L[(i+1)%L.length];
  document.documentElement.style.setProperty('--ground',c.ground);
  app.innerHTML=`<header><nav aria-label="Pages"><a class="brand" href="#${partOf(c)===2?'detectors':'holes'}">All posters</a><a class="step" href="#${a.id}">Back</a><a class="step" href="#${b.id}">Next</a></nav><div class="top"><h1>${c.name}</h1><p>${c.lead}</p></div></header><div id="body"></div><nav class="turn" aria-label="More posters"><a href="#${a.id}">${a.name}</a><a href="#${b.id}">${b.name}</a></nav>`;
  return c.custom?c.custom(c,$('body')):run(c,$('body'));
}
function go(first){
  const c=CHAPTERS.find(c=>c.id===location.hash.slice(1));
  const id=location.hash.slice(1),wall=id==='holes'||id==='detectors';
  if(wall&&$(id)){$(id).scrollIntoView();return}
  stop?.();stop=c?page(c):home();if(wall)$(id).scrollIntoView();else if(first!==true)scrollTo(0,0);
}
addEventListener('hashchange',go);
/* progress from the first version of this page */
try{const q=JSON.parse(localStorage.getItem('chirp'));if(q?.won)store.done.waves=q.won}catch(e){}
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({store}));
const begin=d=>{if(d?.store)Object.assign(store,d.store);go(true)};
if(hot?.ready)hot.ready(begin);else begin(hot?.data??{});
}
