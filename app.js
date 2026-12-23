/* The wall of posters, and moving between chapters by the address hash. */
{
chapter({id:'waves',name:'Crash',ground:'#ffcf24',ask:'What does it sound like when two black holes crash?',
  lead:'Two black holes circle, crash and shake space itself. Set them up, listen, and match the signals LIGO really caught.',
  custom:wavesPage,goals:SIGNALS.map(()=>0),
  art(g,w,h,t=0){const x=w*.5,y=h*.6,R=Math.min(w,h)*.17,c=Math.cos(t),s=Math.sin(t),H=[{x:x+R*1.5*c,y:y-R*1.5*s*.9,r:R*.62},{x:x-R*1.25*c,y:y+R*1.25*s*.9,r:R*.76}];
    engrave(g,w,h,{gap:Math.max(8,h/42),weight:Math.max(1.6,h/210),holes:H,wave:(a,b)=>{const d=Math.hypot(a-x,b-y);return .75*Math.cos(2*Math.atan2(y-b,a-x)-2*t+d/(R*.62))*clamp((d-R*1.7)/(R*1.6),0,1)*Math.min(1,R*5/(d+1))}});
    for(const q of H)hole(g,q.x,q.y,q.r,'#ffcf24')}
});
const ORDER=['waves','squeeze','sizes','orbits','lens','look','spin','time','tides','hawking','history','guess'];
CHAPTERS.sort((a,b)=>ORDER.indexOf(a.id)-ORDER.indexOf(b.id));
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
  ['TON 618','https://en.wikipedia.org/wiki/TON_618']
];
const app=$('app');let stop=null;
const done=c=>doneOf(c.id).length, all=CHAPTERS.reduce((s,c)=>s+c.goals.length,0);
window.tally=()=>{};

function home(){
  const n=CHAPTERS.reduce((s,c)=>s+done(c),0);
  document.documentElement.style.setProperty('--ground','#fff');
  app.innerHTML=`<div id="hero"><h1>Chirp</h1><p>Twelve things to do with a black hole. Every poster is a toy with sliders. Break something, then read why it broke. <b>${n} of ${all} challenges done.</b></p></div>
  <div id="wall">${CHAPTERS.map(c=>`<a href="#${c.id}" class="${c.id==='waves'?'large':c.id==='look'?'wide':''}" style="background:${c.artInk?INK:c.ground};color:${c.artInk||INK}"><canvas aria-hidden="true"></canvas><span><strong><em style="background:${c.artInk?INK:c.ground}">${c.name}</em></strong><em style="background:${c.artInk?INK:c.ground}">${c.ask}</em></span><i role="img" aria-label="${done(c)} of ${c.goals.length} challenges done" style="background:${c.artInk?INK:c.ground}">${c.goals.map((_,i)=>`<u class="${i<done(c)?'on':''}"></u>`).join('')}</i></a>`).join('')}</div>
  <footer id="from"><h2>Where the numbers come from</h2><ul>${SOURCES.map(([a,b])=>`<li><a href="${b.replace(/&/g,'&amp;')}">${a}</a></li>`).join('')}</ul></footer>`;
  const cvs=[...document.querySelectorAll('#wall canvas')];
  const one=(c,cv,t)=>{const{g,w,h}=fit(cv);if(!w)return;g.fillStyle=c.artInk?INK:c.ground;g.fillRect(0,0,w,h);c.art(g,w,h,t)};
  const paint=()=>cvs.forEach((cv,i)=>one(CHAPTERS[i],cv,.7));
  paint();document.fonts?.ready.then(paint);const ro=new ResizeObserver(paint);ro.observe($('wall'));
  let alive=true,seen=true;const io=new IntersectionObserver(e=>seen=e[0].isIntersecting);io.observe(cvs[0]);
  const t0=performance.now()-700;const loop=n=>{if(!alive)return;if(seen)one(CHAPTERS[0],cvs[0],(n-t0)/1000);requestAnimationFrame(loop)};if(!CALM)requestAnimationFrame(loop);
  return()=>{alive=false;ro.disconnect();io.disconnect()};
}
function page(c){
  const i=CHAPTERS.indexOf(c),a=CHAPTERS[(i+CHAPTERS.length-1)%CHAPTERS.length],b=CHAPTERS[(i+1)%CHAPTERS.length];
  document.documentElement.style.setProperty('--ground',c.ground);
  app.innerHTML=`<header><nav aria-label="Pages"><a class="brand" href="#wall">All posters</a><a class="step" href="#${a.id}">Back</a><a class="step" href="#${b.id}">Next</a></nav><div class="top"><h1>${c.name}</h1><p>${c.lead}</p></div></header><div id="body"></div><nav class="turn" aria-label="More posters"><a href="#${a.id}">${a.name}</a><a href="#${b.id}">${b.name}</a></nav>`;
  return c.custom?c.custom(c,$('body')):run(c,$('body'));
}
function go(first){
  const c=CHAPTERS.find(c=>c.id===location.hash.slice(1));
  stop?.();stop=c?page(c):home();if(first!==true)scrollTo(0,0);
}
addEventListener('hashchange',go);
/* progress from the first version of this page */
try{const q=JSON.parse(localStorage.getItem('chirp'));if(q?.won)store.done.waves=q.won}catch(e){}
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({store}));
const begin=d=>{if(d?.store)Object.assign(store,d.store);go(true)};
if(hot?.ready)hot.ready(begin);else begin(hot?.data??{});
}
