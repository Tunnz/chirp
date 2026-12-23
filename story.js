/* History as a slider, and a guessing game. */
const PAST=[
  [1783,'Dark stars','John Michell, an English clergyman, works out that a big enough star would hold back its own light. He suggests looking for them by watching stars that circle nothing. Two centuries later, that works.'],
  [1915,'Einstein’s gravity','Einstein finishes general relativity. Mass bends space and time, and that bend is gravity.'],
  [1916,'The first exact answer','Karl Schwarzschild solves the equations for a single round mass while serving in the German army in the First World War. His answer contains an edge at r = 2GM/c². He dies that May.'],
  [1919,'Bent starlight','Eddington’s eclipse photographs show stars shifted around the Sun by about the amount Einstein predicted. Einstein becomes famous overnight.'],
  [1930,'Too heavy to hold','On a boat from India to England, 19-year-old Subrahmanyan Chandrasekhar calculates that a white dwarf above about 1.4 suns cannot hold itself up.'],
  [1939,'Collapse','Robert Oppenheimer and Hartland Snyder show that a heavy star, once it starts to fall in, would cut itself off from the rest of the universe.'],
  [1963,'Spin','Roy Kerr, from New Zealand, finds the exact solution for a spinning black hole. Real ones all seem to follow it.'],
  [1965,'No way out','Roger Penrose proves that once an edge has formed, a singularity has to follow. It does not matter how lumpy the star was.'],
  [1971,'Cygnus X-1','A strong X-ray source turns out to be a blue star circling something heavy and invisible. Stephen Hawking bets against it being a black hole, and later pays up.'],
  [1974,'Black holes glow','Hawking adds quantum physics and finds that black holes leak heat, and will one day disappear.'],
  [1979,'The first picture','Jean-Pierre Luminet computes how a hole with a glowing disk would look, and draws it by hand in ink dots.'],
  [2002,'A star around nothing','Teams led by Reinhard Genzel and Andrea Ghez track the star S2 whipping round an invisible point in the middle of the Milky Way. It weighs about four million suns.'],
  [2015,'The first chirp','On 14 September LIGO feels two black holes merge over a billion light-years away. This is GW150914, the one in the olympiad problem.'],
  [2019,'A photograph','The Event Horizon Telescope, eight observatories working as one, shows the shadow of M87*.'],
  [2020,'A Nobel Prize','Penrose, Genzel and Ghez share the physics prize for black holes.'],
  [2022,'Our own giant','The Event Horizon Telescope releases a picture of Sagittarius A*. It took longer because gas goes round it in minutes, so it would not hold still.'],
  [2025,'Hawking was right','The clearest signal so far, GW250114, shows two holes merging into one with a larger surface than both together. Hawking predicted that in 1971. The same year brings GW231123, which left a hole of about 225 suns.'],
  [2026,'490 and counting','In December the LIGO, Virgo and KAGRA detectors add 100 more signals to their list, for a total of 490 since 2015.']
];
const CAUGHT=[[2015,3],[2018,11],[2020,50],[2021,90],[2025,218],[2026,490]];
chapter({
  id:'history',name:'History',ground:'#ffffff',ask:'How did anyone work this out?',
  lead:'It took 240 years, and for most of that time hardly anyone believed it. Slide through time. Each dot at the end is a collision we have felt.',
  alt:'A large year with a growing field of black dots',howTitle:'The whole story',
  sliders:{y:{label:'Year',min:0,max:PAST.length-1,step:1,val:12,fmt:v=>PAST[Math.round(v)][0]}},
  buttons:[['Earlier',k=>k.set('y',k.s.y-1)],['Later',k=>k.set('y',k.s.y+1)]],
  start(k){k.m.seen=new Set();k.m.n=0},
  draw(k){
    const{g,w,h}=fit(k.cv),p=PAST[k.s.y];k.m.seen.add(k.s.y);g.fillStyle='#fff';g.fillRect(0,0,w,h);
    const want=[0,...CAUGHT.filter(c=>c[0]<=p[0]).map(c=>c[1])].pop();k.m.n+=(want-k.m.n)*(1-Math.exp(-k.dt*4));
    const n=490,cell=Math.sqrt(w*h/(n*1.06)),cols=Math.ceil(w/cell),rows=Math.ceil(n/cols);
    for(let i=0;i<Math.round(k.m.n);i++){const c=i%cols,r=Math.floor(i/cols);disc(g,(c+.5)*w/cols,h-(r+.5)*h/rows,cell*(.2+.17*((i*7919)%13)/13))}
    const z=Math.min(h*.34,w*.24);word(g,String(p[0]),w/2,h*.42,{size:z,face:LOUD,weight:400,align:'center',bg:'#fff'});
    word(g,p[1],w/2,h*.42+z*.92,{size:clamp(w*.032,17,28),align:'center',bg:'#fff'});
    if(want)word(g,want+' found so far',w-Math.max(16,w*.03),h-22,{size:14,align:'right',bg:'#fff'});
  },
  say:k=>PAST[k.s.y][2],
  goals:[['Visit every year on the slider',k=>k.m.seen.size===PAST.length]],
  how:PAST.map(p=>[p[0]+'. '+p[1],p[2]]),
  art(g,w,h){const n=11;for(let i=0;i<n*n;i++){const x=(i%n+.5)/n*w,y=h*.36+(Math.floor(i/n)+.5)/n*h*.64;disc(g,x,y,Math.max(.8,w/n*.46*((i+4)/(n*n))**1.4))}}
});

const QUIZ=[
  ['How wide would the Earth be as a black hole?',-4,5,17.74e-3,v=>len(v),'1.8 cm. About as wide as a marble.'],
  ['How many times heavier than the Sun is the black hole in the middle of our galaxy?',0,11,4.3e6,v=>sunsOf(v),'4.3 million suns, measured by watching stars circle it.'],
  ['How far away is the nearest black hole we know of?',0,9,1560,v=>big(v)+' light-years','1,560 light-years. It is called Gaia BH1. There are surely nearer ones we have not found.'],
  ['How many black hole and neutron star mergers had been caught by the end of 2026?',0,5,490,v=>big(v,3),'490, and more than two thirds of them were announced in the last two years.'],
  ['The first signal ever caught stretched LIGO’s arms by a tiny part of a proton’s width. One part in how many?',0,9,420,v=>'1 in '+big(v),'About 1 in 400. Its arms are 4 km long and changed by 4 billion-billionths of a metre.'],
  ['How fast does the star S2 go as it passes our galaxy’s black hole?',0,5.4768,7700,v=>big(v,3)+' km/s','About 7,700 km/s, or 2.6% of the speed of light. Osaka to Tokyo in a twentieth of a second.'],
  ['How much mass did the first collision turn into gravitational waves?',-4,2,3.1,v=>sunsOf(v),'About 3 suns, gone in a fifth of a second.'],
  ['You cross the edge of the giant M87*, falling freely. How long until you hit the centre?',-3,9,42700,v=>time(v),'About 12 hours. In a hole of 10 suns it would take 66 millionths of a second.'],
  ['How hot is a black hole of one sun?',-12,9,6.17e-8,v=>big(v)+' K','62 billionths of a degree above absolute zero. Far colder than empty space.'],
  ['How heavy is TON 618, one of the biggest known?',0,13,4.07e10,v=>sunsOf(v),'About 41 billion suns. That is more than all the stars in some galaxies.']
];
const points=(a,b)=>{const d=Math.abs(Math.log10(a/b));return d<.06?100:Math.round(100*Math.max(0,1-(d-.06)/3))};
chapter({
  id:'guess',name:'Guess',ground:'#ffb8cc',ask:'How good is your gut?',
  lead:'Ten questions, one slider. Get within a factor of ten and you are doing well. Nobody knows these off the top of their head.',
  alt:'Your guess and the right answer on a long scale',howTitle:'Good to know',
  sliders:{g:{label:'Your guess',min:0,max:1,step:.001,val:.5,fmt:(v,k)=>k.m.fmt?k.m.fmt(v):''}},
  buttons:[['Lock it in',k=>k.m.go(k)]],
  live:k=>[['Question',(k.m.i+1)+' of 10'],['Score',k.m.score],['Best',store.best||'–']],
  start(k){
    k.m.i=0;k.m.score=0;k.m.shown=false;k.m.over=false;const q=()=>QUIZ[k.m.i];
    k.m.x=v=>10**(q()[1]+(q()[2]-q()[1])*v);k.m.fmt=v=>q()[4](k.m.x(v));
    k.m.go=k=>{
      if(k.m.over){k.m.i=0;k.m.score=0;k.m.over=k.m.shown=false}
      else if(!k.m.shown){k.m.shown=true;k.m.lock=k.s.g;k.m.got=points(k.m.x(k.s.g),q()[3]);k.m.score+=k.m.got;k.m.p=0;if(k.m.i===9){store.best=Math.max(store.best||0,k.m.score);keep()}}
      else if(k.m.i<9){k.m.i++;k.m.shown=false}
      else k.m.over=true;
      if(!k.m.shown&&!k.m.over)k.set('g',.5);
      k.press(0,k.m.over?'Play again':k.m.shown?(k.m.i===9?'See the total':'Next question'):'Lock it in');
    };
  },
  draw(k){
    const{g,w,h}=fit(k.cv),q=QUIZ[k.m.i],P=Math.max(w*.06,28);g.fillStyle=k.ground;g.fillRect(0,0,w,h);
    if(k.m.over){word(g,String(k.m.score),w/2,h*.42,{size:h*.42,face:LOUD,weight:400,align:'center'});word(g,'out of 1,000',w/2,h*.74,{size:22,align:'center'});return}
    const size=clamp(w*.034,19,34),lines=[];g.font=`400 ${size}px ${LOUD}`;let l='';for(const x of q[0].split(' ')){if(g.measureText(l+x).width>w-2*P){lines.push(l);l=''}l+=x+' '}lines.push(l);
    lines.forEach((s,i)=>word(g,s.trim(),P,h*.12+i*size*1.3+8,{size,face:LOUD,weight:400}));
    const y=h*.62,X=v=>P+v*(w-2*P),v=k.m.shown?k.m.lock:k.v.g;g.fillStyle=INK;g.fillRect(P,y-1.5,w-2*P,3);
    for(let d=Math.ceil(q[1]);d<=q[2];d++){const x=X((d-q[1])/(q[2]-q[1]));g.fillRect(x-1,y-9,2,18)}
    disc(g,X(v),y,17,k.ground);disc(g,X(v),y,13);
    if(k.m.shown){k.m.p=Math.min(1,k.m.p+k.dt*1.8);const t=(Math.log10(q[3])-q[1])/(q[2]-q[1]),e=1-(1-k.m.p)**3,x=X(v+(t-v)*e);g.strokeStyle='#e2331d';g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(X(v),y);g.lineTo(x,y);g.stroke();disc(g,x,y,17,k.ground);disc(g,x,y,13,'#e2331d');disc(g,X(v),y,13);
      word(g,'+'+k.m.got,clamp(x,P+30,w-P-30),y-42,{size:30,face:LOUD,weight:400,align:'center',bg:k.ground})}
  },
  say:k=>k.m.over?(k.m.score>=700?'Excellent. You could teach this.':k.m.score>=400?'Not bad at all. The other posters have most of the answers.':'Black holes are hard to guess. Play with the other posters and come back.'):k.m.shown?QUIZ[k.m.i][5]:'Each tick is ten times bigger than the one before.',
  goals:[['Score 700 or more',()=>store.best>=700]],
  how:[
    ['Black holes are not vacuum cleaners','From a distance they pull exactly like any star of the same mass. You have to get within a few widths before anything odd happens.'],
    ['They are not holes','Or balls. The edge is not made of anything. It is just the place where going back out would mean going faster than light.'],
    ['What we still do not know','What is really at the centre. What happens to the information that falls in. How the giants grew so big so early. If you are choosing something to study, there is room.']
  ],
  art(g,w,h){word(g,'?',w/2,h*.62,{size:Math.min(w,h)*.78,face:LOUD,weight:400,align:'center'})}
});
