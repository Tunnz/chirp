/* The detectors, part three: cleaning real data, finding the place, spotting fakes, gold, and what comes next. */

/* ---------- Dig it out ---------- */
const SR=1024, DN=4096, CRASH=3*SR;
function fft(re,im,inv){
  const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]]}}
  for(let L=2;L<=n;L<<=1){const a=(inv?1:-1)*TAU/L,wr=Math.cos(a),wi=Math.sin(a);for(let i=0;i<n;i+=L){let cr=1,ci=0;for(let k=0;k<L/2;k++){const p=i+k,q=p+L/2,x=re[q]*cr-im[q]*ci,y=re[q]*ci+im[q]*cr;re[q]=re[p]-x;im[q]=im[p]-y;re[p]+=x;im[p]+=y;const t=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=t}}}
  if(inv)for(let i=0;i<n;i++){re[i]/=n;im[i]/=n}
}
/* the steady hums in each detector that day, read off the full recording, in hertz */
const HUMS={H:[35.88,41,60,120,180,299.62,303.25,331.88],L:[34.75,60,180,300,306.25,307.5,315.12,331.25]};
const tape={};
function load(d){
  if(tape[d])return tape[d];const[q,b]=STRAIN[d],s=atob(b),x=new Float64Array(DN);let m=0;
  for(let i=0;i<DN;i++){let v=s.charCodeAt(2*i)|s.charCodeAt(2*i+1)<<8;if(v>32767)v-=65536;x[i]=v*q;m+=x[i]/DN}
  const re=x.map((v,i)=>{const e=Math.min(i,DN-1-i)/(DN/8);return(v-m)*(e<1?.5-.5*Math.cos(Math.PI*e):1)}),im=new Float64Array(DN);fft(re,im);
  const A=new Float64Array(DN/2);for(let i=0;i<DN/2;i++)A[i]=Math.hypot(re[i],im[i]);
  return tape[d]={re,im,A,x};
}
const pass=(d,i,lo,hi,hum)=>{const f=i*SR/DN;let v=1/Math.sqrt(1+(lo/Math.max(f,.01))**16)/Math.sqrt(1+(f/hi)**16);if(hum>0)for(const c of HUMS[d])v*=1-hum*Math.exp(-(((f-c)/1.3)**4));return v};
function clean(d,lo,hi,hum){
  const q=load(d),re=new Float64Array(DN),im=new Float64Array(DN);
  for(let i=0;i<=DN/2;i++){const v=pass(d,i,lo,hi,hum);re[i]=q.re[i]*v;im[i]=q.im[i]*v;if(i&&i<DN/2){re[DN-i]=re[i];im[DN-i]=-im[i]}}
  fft(re,im,true);return re;
}
function alike(a,b,shift=0,from=-120,to=20){let sa=0,sb=0,sc=0;for(let i=from;i<to;i++){const x=a[CRASH+i],p=CRASH+i-shift,j=Math.floor(p),y=b[j]+(b[j+1]-b[j])*(p-j);sa+=x*x;sb+=y*y;sc+=x*y}return sc/Math.sqrt(sa*sb)}
const BEST={};const best=d=>BEST[d]||=clean(d,43,250,1);
let ear=null;
function listen(k){
  const x=k.m.H||k.m.L;if(!x)return;ear||=new(window.AudioContext||window.webkitAudioContext)();ear.resume?.();
  const up=8,n=Math.floor(1.1*SR),a=CRASH-Math.floor(.8*SR),b=ear.createBuffer(1,n*up,SR*up),o=b.getChannelData(0);let m=0;for(let i=0;i<n;i++)m=Math.max(m,Math.abs(x[a+i]));
  for(let i=0;i<n*up;i++){const p=i/up,j=Math.floor(p),e=Math.min(1,i/900,(n*up-i)/900);o[i]=(x[a+j]+(x[a+j+1]-x[a+j])*(p-j))/m*.8*e}
  const s=ear.createBufferSource();s.buffer=b;s.playbackRate.value=1.6;s.connect(ear.destination);s.start();
}
/* lined up on the wave itself, not on the rumble underneath: Livingston felt it about 7 ms earlier */
const sameWave=k=>k.s.sh>5&&k.s.sh<9.5&&10**k.s.lo>=20;
chapter({
  id:'dig',part:2,name:'Dig it out',ground:'#f6f1e4',artInk:'#f6f1e4',ask:'Can you find the first wave in the real data?',
  lead:'This is LIGO’s own recording from 14 September 2015, not a simulation. There’s a black hole crash in the middle of it. Cut away what isn’t a wave until you see it.',
  alt:'The real LIGO recording around the moment of the crash',stripAlt:'Loudness of the recording at each pitch, before and after your cuts',
  picks:[['H','Hanford'],['L','Livingston'],['both','Lay them on top']],
  buttons:[['Listen to it',listen]],
  sliders:{
    lo:{label:'Cut everything below',min:0,max:2,step:.005,val:0,fmt:v=>big(10**v)+' Hz'},
    hi:{label:'Cut everything above',min:80,max:500,step:2,val:500,fmt:v=>Math.round(v)+' Hz'},
    hum:{label:'Take out the hums',min:0,max:1,step:.01,val:0,fmt:v=>Math.round(v*100)+'%'},
    sh:{label:'Slide Livingston later by',min:-12,max:12,step:.1,val:0,fmt:v=>v.toFixed(1)+' ms',on:['both']}
  },
  live:k=>[['Height of the line',big(k.m.amp)],k.pick==='both'?['They agree',Math.max(0,100*k.m.same).toFixed(0)+'%']:['Chirp showing',Math.max(0,100*k.m.score).toFixed(0)+'%']],
  start(k){k.m.key='';k.m.y=null},
  draw(k){
    const lo=10**k.s.lo,hi=k.s.hi,hu=k.s.hum,two=k.pick==='both',key=[k.pick,lo,hi,hu].join();
    if(k.m.key!==key){k.m.key=key;k.m.H=k.pick!=='L'?clean('H',lo,hi,hu):null;k.m.L=k.pick!=='H'?clean('L',lo,hi,hu):null}
    const sh=k.s.sh/1000*SR,neg=two?k.m.neg=k.m.L.map(v=>-v):null;k.m.score=two?0:alike(k.m[k.pick],best(k.pick));k.m.same=two?alike(k.m.H,neg,sh):0;
    const a=CRASH-Math.round(.2*SR),n=Math.round(.25*SR);let m=0;for(const s of[k.m.H,k.m.L])if(s)for(let i=0;i<n;i++)m=Math.max(m,Math.abs(s[a+i]));
    k.m.amp=m;k.m.y=k.m.y==null?Math.log(m):k.m.y+(Math.log(m)-k.m.y)*(1-Math.exp(-k.dt*6));
    const{g,w,h}=fit(k.cv),S=h*.36/Math.exp(k.m.y),cy=h*.47,X=i=>i/(n-1)*w;g.fillStyle=INK;g.fillRect(0,0,w,h);
    g.fillStyle=k.ground;for(let i=0;i<=5;i++)g.fillRect(X((i*.05)*SR)-1,h-12,2,12);
    word(g,'the crash',X(.2*SR),h*.045+4,{align:'center',c:k.ground,size:13});g.fillRect(X(.2*SR)-1,h*.045+16,2,h*.05);
    const line=(s,c,W,f=1,o=0)=>{g.strokeStyle=c;g.lineWidth=W;g.lineJoin='round';g.beginPath();for(let i=-1;i<=n*2;i++){const p=a+i/2-o,j=Math.floor(p),v=s[j]+(s[j+1]-s[j])*(p-j);g.lineTo(X(i/2),clamp(cy-v*f*S,-50,h+50))}g.stroke()};
    if(k.m.L)line(k.m.L,two?RED:k.ground,two?5:4,two?-1:1,two?sh:0);if(k.m.H)line(k.m.H,k.ground,4);
    if(two)word(g,'red: Livingston, upside down',Math.max(16,w*.03),h-26,{c:'#ff7a63',size:13});
  },
  strip(k){
    const d=k.pick==='L'?'L':'H',A=load(d).A,at=(x,cut)=>{const f=10**x,i0=Math.floor(f*DN/SR),i1=Math.max(i0+1,Math.ceil(10**(x+.006)*DN/SR));let m=0;for(let i=i0;i<=i1&&i<DN/2;i++)m=Math.max(m,A[i]*(cut?pass(d,i,10**k.s.lo,k.s.hi,k.s.hum):1));return Math.log10(Math.max(m,1e-26))};
    plot(k.ch,{x0:.9,x1:2.69,y0:-20.8,y1:-16.3,curves:[{f:x=>at(x),c:col.rule,w:2},{f:x=>at(x,1),w:2.4}],xs:[[1,'10 Hz'],[1.544,'35 Hz'],[1.778,'60 Hz, mains'],[2.255,'180 Hz'],[2.52,'331 Hz, test tone']],ys:[]});
  },
  say(k){
    if(k.pick==='both')return k.m.same>.7&&!sameWave(k)?'They match, but only because the slow rumbles happen to line up. That isn’t the wave. Clean the recordings first: cut below 35 Hz or so, and take out the hums.':k.m.same>.7?'Two detectors 3,000 km apart wrote down the same thing. Nothing on Earth does that. This is what convinced everyone.':'The arms of the two detectors point different ways, so one sees the wave upside down. Livingston felt it first. Slide it until the two lines agree.';
    const s=k.m.score;return s>.9?'There it is. Two black holes, about 1.4 billion light-years away, going round faster and faster and then stopping. Now try the other detector.':10**k.s.lo<18?'Almost all of this is slow rumbling from the ground, hundreds of times bigger than the wave. Cut the low notes first.':k.s.hum<.6?'Closer. The sharp spikes in the chart are hums: mains power, test tones, wires that ring. Take those out.':'Nearly. The wave lives between about 35 and 250 Hz. Trim both ends.';
  },
  goals:[
    ['Dig the crash out of Hanford’s recording',k=>k.pick==='H'&&k.m.score>.9],
    ['Do the same for Livingston',k=>k.pick==='L'&&k.m.score>.9],
    ['Slide the two on top of each other until they agree',k=>k.pick==='both'&&k.m.same>.72&&sameWave(k)]
  ],
  how:[
    ['1 part in 600','That’s how small the wave is next to the raw line. But the noise and the wave sit at different pitches, so you can split them, the way you can hear a flute through the rumble of a train.'],
    ['Where the hums come from','60 Hz is the American mains, with echoes at 120 and 180. Near 35 and 331 Hz engineers shake the mirrors on purpose, to check the scale. Some of the others, near 300 Hz, are wires ringing like guitar strings.'],
    ['How LIGO really does it','They slide 250,000 or so predicted waves along the data and look for the one that fits. That finds signals you would never see by eye. You did it with a filter, which is how the picture on the front pages in 2016 was made.'],
    ['About the data','Four seconds from the Gravitational Wave Open Science Center, thinned to 1,024 samples a second. It’s free, and the whole archive is there if you want to hunt for more. The sound is sped up 1.6 times so small speakers can play it.']
  ],
  art(g,w,h){const d=best('H'),a=CRASH-Math.round(.14*SR),n=Math.round(.18*SR);g.strokeStyle='#f6f1e4';g.lineWidth=Math.max(2.5,h*.018);g.lineJoin='round';g.beginPath();for(let i=0;i<n;i++)g.lineTo(i/(n-1)*w,h*.64-d[a+i]/1.1e-21*h*.24);g.stroke()}
});

/* ---------- Where ---------- */
const SITES={H:['Hanford',46.455,-119.408],L:['Livingston',30.563,-90.774],V:['Virgo',43.631,10.505],K:['KAGRA',36.412,137.306],I:['India',19.613,77.031]};
const vec=(la,lo)=>{const a=la*Math.PI/180,b=lo*Math.PI/180;return[Math.cos(a)*Math.cos(b),Math.cos(a)*Math.sin(b),Math.sin(a)]};
const lateBy=(s,n)=>{const r=vec(SITES[s][1],SITES[s][2]);return -(r[0]*n[0]+r[1]*n[1]+r[2]*n[2])*6.371e6/CC*1e3};      // ms, against the centre of the Earth
let ATLAS;const land=(la,lo)=>{ATLAS||=atob(LAND);const i=clamp(Math.floor((90-la)/2),0,89)*180+(Math.floor((lo+180)/2)%180+180)%180;return ATLAS.charCodeAt(i>>3)>>(7-i%8)&1};
const NETS={HL:['H','L'],HLV:['H','L','V'],HLVK:['H','L','V','K'],all:['H','L','V','K','I']};
function fits(net,obs,s,n){const d=net.map((q,i)=>lateBy(q,n)-obs[i]),m=d.reduce((a,b)=>a+b)/d.length;return Math.exp(-d.reduce((a,b)=>a+(b-m)**2,0)/(2*s*s))}
function patch(net,obs,s){                                   // square degrees holding 90% of the chance
  const v=[];let T=0;for(let la=-89;la<90;la+=1.5)for(let lo=-180;lo<180;lo+=1.5){const p=fits(net,obs,s,vec(la,lo));if(p>1e-4){const c=Math.cos(la*Math.PI/180);v.push([p,c]);T+=p*c}}
  v.sort((a,b)=>b[0]-a[0]);let q=0,A=0;for(const[p,c]of v){q+=p*c;A+=c*2.25;if(q>=.9*T)break}return A;
}
chapter({
  id:'where',part:2,name:'Where',ground:'#7ea6ff',ask:'How do they know where it came from?',
  lead:'A detector hears the whole sky at once and can’t point. But a wave takes time to cross the Earth. Compare who felt it first, by thousandths of a second, and you can work out the direction.',
  alt:'A map with the detectors, and the area of sky the wave could have come from in red',stripAlt:'When the wave reached each detector',
  picks:[['HL','Two LIGOs'],['HLV','Add Virgo'],['HLVK','Add KAGRA'],['all','Add India']],
  sliders:{
    lo:{label:'Crash is above longitude',min:-180,max:180,step:.5,val:-40,fmt:v=>Math.abs(v).toFixed(0)+'° '+(v<0?'west':'east')},
    la:{label:'and latitude',min:-89,max:89,step:.5,val:-25,fmt:v=>Math.abs(v).toFixed(0)+'° '+(v<0?'south':'north')},
    s:{label:'How well you time it',min:-1.3,max:.3,step:.01,val:-.45,fmt:v=>'to '+sig(10**v,2)+' ms'}
  },
  live:k=>[['Hanford to Livingston',Math.abs(k.m.hl).toFixed(1)+' ms'],['Search area',big(k.m.A)+' sq. deg.'],['Full Moons',big(k.m.A/.2)]],
  start(k){k.m.key=''},
  drag(k,x,y,w,h){k.set('lo',x/w*360-180);k.set('la',90-y/h*180)},
  draw(k){
    const{g,w,h}=fit(k.cv),net=NETS[k.pick],s=10**k.v.s,n=vec(k.v.la,k.v.lo),obs=k.m.obs=net.map(q=>lateBy(q,n));k.m.hl=lateBy('H',n)-lateBy('L',n);
    const key=[k.pick,k.s.lo,k.s.la,k.s.s].join();if(k.m.key!==key&&(k.m.wait=(k.m.wait||0)+k.dt)>.12){k.m.key=key;k.m.wait=0;const m=vec(k.s.la,k.s.lo);k.m.A=patch(net,net.map(q=>lateBy(q,m)),10**k.s.s)}k.m.A??=400;
    g.fillStyle=k.ground;g.fillRect(0,0,w,h);const rows=38,gap=h/rows,X=lo=>(lo+180)/360*w,Y=la=>(90-la)/180*h,step=w<620?4:6;
    for(let r=0;r<rows;r++){
      const y=(r+.5)*gap,la=90-y/h*180,seg=[],hot=[];
      for(let x=0;x<=w;x+=step){const lo=x/w*360-180;seg.push([x,land(la,lo)?gap*.62:gap*.13]);hot.push([x,fits(net,obs,Math.max(s,.12),vec(la,lo))])}
      const band=(q,c)=>{g.fillStyle=c;g.beginPath();q.forEach(([x,t])=>g.lineTo(x,y-t/2));for(let i=q.length;i--;)g.lineTo(q[i][0],y+q[i][1]/2);g.fill()};
      band(seg,INK);if(hot.some(q=>q[1]>.03))band(hot.map(([x,p])=>[x,p>.03?gap*(.25+.75*p):0]),RED);
    }
    for(const q of net){const[nm,la,lo]=SITES[q],x=X(lo),y=Y(la);slab(g,x,y,20,20,'#fff');slab(g,x,y,12,12);word(g,nm,x+(q==='K'?-16:16),y+(q==='L'?13:-6),{bg:'#fff',size:w<620?11:14,align:q==='K'?'right':'left'})}
    const x=X(k.v.lo),y=Y(k.v.la),R=15;for(const[W,c]of[[11,'#fff'],[5,INK]]){g.strokeStyle=c;g.lineWidth=W;g.lineCap='round';for(let i=0;i<4;i++){const a=i*Math.PI/4;g.beginPath();g.moveTo(x-Math.cos(a)*R,y-Math.sin(a)*R);g.lineTo(x+Math.cos(a)*R,y+Math.sin(a)*R);g.stroke()}}
  },
  strip(k){const net=NETS[k.pick],o=k.m.obs,m=Math.min(...o),n=net.length;plot(k.ch,{x0:-1,x1:42,y0:-.6,y1:n-.2,dots:net.map((q,i)=>[o[i]-m,n-1-i,o[i]===m?col.red:col.text]),xs:[0,10,20,30,40].map(x=>[x,x?x+' ms later':'first']),ys:net.map((q,i)=>[n-1-i,SITES[q][0]])})},
  say(k){const n=NETS[k.pick].length,A=k.m.A;return n===2?'With two detectors, one delay fits a whole ring around the sky. The crash could be anywhere on the red.':n===3?'Two rings cross in two places. How loudly each detector heard it usually tells you which one is right.':A<30?'One small patch. Telescopes can now start looking.':'One patch, though timing errors still smear it. Try sharpening the clock.'},
  goals:[
    ['Make both LIGOs feel it at the same instant',k=>Math.abs(k.m.hl)<.12],
    ['Find the longest possible delay between the two LIGOs',k=>Math.abs(k.m.hl)>9.95],
    ['Shrink the search area below 28 square degrees, as in 2017',k=>k.m.key===[k.pick,k.s.lo,k.s.la,k.s.s].join()&&k.m.A<28]
  ],
  how:[
    ['10 ms','The two LIGOs are 3,002 km apart, and waves travel at the speed of light, so the delay is never longer than that. A signal that takes longer to cross isn’t a gravitational wave.'],
    ['Why KAGRA and India matter','More detectors far from the others means sharper corners, and someone is always awake. LIGO’s two detectors were both listening only 53% of the time early in the fourth run. A third LIGO is planned at Hingoli in India for around 2030.'],
    ['What’s left out','Only timing is used here. Real searches also compare how loud and how twisted the wave was in each place, which shrinks the patch further. The map shows the sky straight above each point on Earth at that moment.']
  ],
  art(g,w,h){const rows=22,gap=h*.74/rows,n=vec(-8,-60),o=NETS.HLV.slice(0,2).map(q=>lateBy(q,n));for(let r=0;r<rows;r++){const y=h*.26+(r+.5)*gap,la=82-(r+.5)/rows*150;for(const hot of[0,1]){g.fillStyle=hot?RED:INK;g.beginPath();const q=[];for(let x=0;x<=w;x+=3){const lo=-170+x/w*340;q.push([x,hot?(p=>p>.04?gap*(.2+.75*p):0)(fits(['H','L'],o,.7,vec(la,lo))):land(la,lo)?gap*.62:gap*.12])}q.forEach(([x,t])=>g.lineTo(x,y-t/2));for(let i=q.length;i--;)g.lineTo(q[i][0],y+q[i][1]/2);g.fill()}}}
});

/* ---------- Wave or raven ---------- */
const bump=(x,s)=>Math.exp(-x*x/(s*s));
const chirpUp=(t,f,tc,lo,k,wd=.055)=>{if(t>tc+.015)return 0;const F=lo+k*(Math.max(0,tc-t)+.012)**-.375;return bump(f-F,wd+Math.max(0,F-lo)*.09)*(.55+.45*bump(t-tc,.25))};
const TAPS=[.08,.16,.3,.35,.52,.66,.71,.9];
/* name, 1 = a real wave, how long the picture lasts, picture here, picture in the other detector, the story */
const CASES=[
  ['GW150914',1,'0.4 s',(t,f)=>chirpUp(t,f,.68,.02,.125,.06),(t,f)=>.9*chirpUp(t,f,.67,.02,.125,.06),'The first wave ever caught, 14 September 2015. It sweeps up in pitch and stops, and both detectors have it.'],
  ['Thirsty ravens',0,'8 s',(t,f)=>Math.max(...TAPS.map((x,i)=>bump(t-x,.011)*bump(f-.38,.12+i%3*.02))),0,'Ravens! In the hot summer of 2017 they pecked at ice on a frozen pipe outside Hanford. Microphones heard the taps, and someone went out and found the beak marks.'],
  ['A blip',0,'0.4 s',(t,f)=>bump(t-.5,.018+.03*(1-f))*bump(f-.45,.34),0,'A blip: a short pop at every pitch at once. They turn up many times a day, in one detector at a time, and nobody is fully sure why.'],
  ['GW190521',1,'0.5 s',(t,f)=>bump(t-.52,.09)*bump(f-.26-.12*(t-.5),.1),(t,f)=>.85*bump(t-.51,.09)*bump(f-.26-.12*(t-.5),.1),'Real, and it looks like nothing much. The holes were so heavy, about 85 and 66 suns, that only the last tenth of a second was high enough to hear.'],
  ['Scattered light',0,'20 s',(t,f)=>{const a=Math.abs(Math.sin(t*TAU*1.6));return Math.max(bump(f-.02-.3*a,.04),.6*bump(f-.02-.6*a,.05))},0,'A little stray laser light bounced off something that sways with the ground, and found its way back into the beam. It draws arches.'],
  ['GW170817',1,'30 s',(t,f)=>Math.max(chirpUp(t,f,.9,.03,.12,.035),1.2*bump(t-.845,.012)*bump(f-.5,.6)),(t,f)=>.9*chirpUp(t,f,.9,.03,.12,.035),'Real, and the most famous neutron star crash of all. It had a loud pop right on top of it in Livingston. People almost missed it.'],
  ['Mains hum',0,'4 s',(t,f)=>bump(f-.3,.03)*(.55+.45*bump(t-.4,.12))+.35*bump(f-.48,.025)*bump(t-.4,.12),0,'60 Hz, the rhythm of American mains power, with an echo at 120. Some machine nearby switched on.'],
  ['A whistle',0,'1 s',(t,f)=>bump(f-.98+1.1*Math.max(0,.42-Math.abs(t-.5))*1.6,.05),0,'Two radio signals inside the electronics drifted past each other and beat together, like tuning an old radio.'],
  ['Big Dog',2,'0.6 s',(t,f)=>chirpUp(t,f,.72,.02,.115,.055),(t,f)=>.8*chirpUp(t,f,.71,.02,.115,.055),'Perfect in both detectors, and fake. In September 2010 a small team secretly planted it to test everyone else. Hundreds of scientists worked on it for six months before the envelope was opened. We count either answer.']
];
function grain(g,x0,y0,w,h,e,seed,c=INK){const n=Math.round(w/(h/24)),s=w/n,m=Math.round(h/s);for(let i=0;i<n;i++)for(let j=0;j<m;j++){const b=BLOBS[(i*37+j*101+seed*53)%900],v=.13+.2*b[0]*b[1]+(e?1.0*Math.min(1,e((i+.5)/n,1-(j+.5)/m)):0);disc(g,x0+(i+.5)*s,y0+(j+.5)*s,Math.min(.56,v*.56)*s,c)}}
chapter({
  id:'glitch',part:2,name:'Wave or raven',ground:'#ffa63d',ask:'Can you tell a black hole from a bird?',
  lead:'LIGO hears everything: trucks, thunder, birds. Each picture shows pitch going up and time going right, with bigger dots for louder. Is it a real wave, or just noise?',
  alt:'A picture of a sound, pitch against time, made of dots',
  buttons:[['A real wave',k=>k.m.act(1)],['Just noise',k=>k.m.act(0)],['Check the other detector',k=>{if(!k.m.said&&k.m.i<CASES.length)k.m.peek=true}]],
  live:k=>[['Picture',Math.min(k.m.i+1,CASES.length)+' of '+CASES.length],['Right',k.m.ok+''],['Without checking',k.m.solo+'']],
  start(k){
    const m=k.m,fresh=()=>{m.i=0;m.ok=0;m.solo=0;m.said='';m.peek=false;m.raven=false};fresh();
    const names=()=>{const end=m.i>=CASES.length;k.press(0,end?'Play again':m.said?'Next':'A real wave');for(const i of[1,2]){const b=document.querySelector(`[data-b="${i}"]`);if(b)b.hidden=end||!!m.said}};
    m.act=a=>{if(m.i>=CASES.length)fresh();else if(m.said){if(a===1){m.i++;m.said='';m.peek=false}}else{const c=CASES[m.i],ok=c[1]===2||c[1]===a;m.ok+=ok;m.solo+=ok&&!m.peek;m.good=ok;m.said=(ok?'Right. ':'No. ')+c[5];if(m.i===1)m.raven=true}names()};
  },
  draw(k){
    const{g,w,h}=fit(k.cv),m=k.m,c=CASES[Math.min(m.i,CASES.length-1)],pad=Math.max(16,w*.03),small=w<620,show=m.peek||m.said;g.fillStyle=k.ground;g.fillRect(0,0,w,h);
    if(m.i>=CASES.length){word(g,m.ok+' of '+CASES.length,w/2,h*.4,{align:'center',size:Math.min(w*.16,h*.3),face:LOUD,weight:400});word(g,m.ok===9?'LIGO should hire you.':m.ok>6?'Good eyes.':'The ravens win this time.',w/2,h*.65,{align:'center',size:small?17:24});return}
    const gapx=small?10:30,W=(w-2*pad-gapx)/2,y=h*.13,H=h*(small?.56:.68),box=(x,e,s,n)=>{slab(g,x+W/2,y+H/2,W,H,'#fff');g.save();g.beginPath();g.rect(x,y,W,H);g.clip();grain(g,x,y,W,H,e,s);g.restore();g.strokeStyle=INK;g.lineWidth=4;g.strokeRect(x,y,W,H);word(g,n,x+W/2,y-15,{align:'center',size:small?12:15})};
    box(pad,c[3],m.i,small?'here':'this detector');
    if(show)box(pad+W+gapx,c[4]||null,m.i+20,small?'the other one':'the other one, at the same moment');else{const x=pad+W+gapx;g.strokeStyle=INK;g.lineWidth=4;g.setLineDash([10,8]);g.strokeRect(x,y,W,H);g.setLineDash([]);word(g,'?',x+W/2,y+H/2,{align:'center',size:H*.45,face:LOUD,weight:400})}
    word(g,m.said?c[0]+', '+c[2]:'lasts '+c[2],pad,h-(small?26:24),{size:small?14:19});
  },
  say:k=>k.m.i>=CASES.length?'The trick is always the same: a real wave shows up in both detectors, less than 10 thousandths of a second apart. A raven can only be in one place.':k.m.said||(k.m.peek?'Is the same shape there too?':'Look for a shape that sweeps up in pitch and then stops. If you aren’t sure, check the other detector.'),
  goals:[
    ['Get all nine right in one go',k=>k.m.i>=CASES.length&&k.m.ok===CASES.length],
    ['Get five right without checking the other detector',k=>k.m.solo>=5],
    ['Meet the ravens',k=>k.m.raven]
  ],
  how:[
    ['Two are better than one','Noise is everywhere, but the same noise at the same instant 3,000 km away isn’t. That’s why LIGO was built as two detectors from the start, and why one alone rarely gets believed.'],
    ['Listening to everything else','Thousands of extra sensors watch the ground, the wind, the mains, the sound in the room and radio waves. If a microphone hears it too, it isn’t a black hole. Volunteers also sort real pictures like these on a site called Gravity Spy.'],
    ['About the pictures','They’re drawn to look like the real ones, but they’re drawings. The stories are true.']
  ],
  art(g,w,h){grain(g,0,h*.3,w,h*.7,(t,f)=>chirpUp(t,f,.8,.06,.11,.07),3)}
});

/* ---------- Gold ---------- */
const DAY=86400,WAKE=[['Gravity',-9,-.3],['Gamma rays',.24,.57],['Visible light',4.594,6.2],['Infrared',4.62,6.45],['X-rays',5.891,9],['Radio waves',6.141,9]];
const awake=(q,u)=>u>=q[1]&&u<=q[2];
const GLOW=[[4.4,[150,190,255]],[4.94,[214,228,255]],[5.15,[255,244,214]],[5.4,[255,190,110]],[5.7,[240,96,50]],[6.1,[150,40,24]],[6.6,[60,24,18]]];
const glow=u=>{let i=0;while(i<GLOW.length-2&&u>GLOW[i+1][0])i++;const[a,b]=[GLOW[i],GLOW[i+1]],f=clamp((u-a[0])/(b[0]-a[0]),0,1);return'rgb('+a[1].map((v,j)=>Math.round(v+(b[1][j]-v)*f)).join()+')'};
chapter({
  id:'gold',part:2,spot:'up',name:'Gold',ground:'#f6cf3a',ask:'What can you do with a gravitational wave?',
  lead:'On 17 August 2017 two neutron stars crashed and the whole world looked. One wave showed how gold is made, how fast gravity travels and how quickly the universe grows.',
  alt:'The glowing cloud after two neutron stars crash',stripAlt:'What could be seen at each moment',
  picks:[['after','After the crash'],['size','Measure the universe']],
  sliders:{
    u:{label:'Time since the crash',min:-.5,max:7.5,step:.005,val:-.5,fmt:v=>v<-.1?'seconds before':v<.05?'the crash':time(10**v),on:['after']},
    d:{label:'Distance, from its loudness',min:15,max:80,step:.1,val:65,fmt:v=>big(v*3.2616,3)+' million ly',on:['size']},
    s:{label:'Speed, from its colour',min:1000,max:6000,step:1,val:4500,fmt:v=>big(v,3)+' km/s',on:['size']}
  },
  live:k=>k.pick==='after'?[['You can catch it with',WAKE.filter(q=>awake(q,k.v.u)).length+' of 6 senses'],['Cloud is',k.v.u<2?'tiny':len(2*.22*CC*10**k.v.u)+' wide']]:[['Universe grows at',k.m.H.toFixed(1)],['Rough age',(977.8/k.m.H).toFixed(1)+' billion years']],
  start(k){k.m.H=70},
  draw(k){
    const{g,w,h}=fit(k.cv),u=k.v.u,small=w<620;g.fillStyle=k.ground;g.fillRect(0,0,w,h);k.m.H=k.v.s/k.v.d;
    if(k.pick==='after'){
      const cx=w*(small?.5:.5),cy=h*(small?.47:.42),R=h*(.035+(small?.2:.27)*clamp((u-2)/4.4,0,1)),wv=clamp(1-(u+.5)/2.5,0,1);
      engrave(g,w,h,{gap:h/36,weight:1.6,holes:[{x:cx,y:cy,r:R*.6}],push:.6,wave:wv>.01?(x,y)=>wv*Math.cos(Math.hypot(x-cx,y-cy)/h*30-k.t*7):null});
      if(u<-.1){const a=k.t*9;for(const s of[-1,1]){disc(g,cx+s*Math.cos(a)*h*.045,cy+s*Math.sin(a)*h*.045,h*.045,k.ground);disc(g,cx+s*Math.cos(a)*h*.045,cy+s*Math.sin(a)*h*.045,h*.036)}}
      else{
        const jet=clamp((u-.05)/.2,0,1)*(1-clamp((u-1.2)/3,0,1));if(jet>0){g.fillStyle=RED;for(const s of[-1,1]){g.beginPath();g.moveTo(cx,cy);g.lineTo(cx-h*.07,cy+s*h*.7*jet);g.lineTo(cx+h*.07,cy+s*h*.7*jet);g.fill()}}
        const n=22;g.fillStyle=INK;g.beginPath();for(let i=0;i<n*2;i++){const a=i/n*Math.PI,r=(R+8)*(i%2?1:1.13+.05*Math.sin(i*7));g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}g.fill();disc(g,cx,cy,R,u<4.4?'#fff':glow(u));
        if(u>4.3)for(let i=0;i<70;i++){const b=BLOBS[i],r=Math.sqrt(b[0])*R*.9,a=b[1]*TAU;disc(g,cx+Math.cos(a)*r,cy+Math.sin(a)*r,h*.006,u>5.35?'#ffd84a':INK)}
        disc(g,cx,cy,h*.014);
      }
      const cols=small?3:6,cw=(w-32)/cols;WAKE.forEach((q,i)=>{const x=16+(i%cols+.5)*cw,y=h*(small?.8:.9)+(small?Math.floor(i/3)*h*.1:0),on=awake(q,u);slab(g,x,y,cw-8,small?26:34,on?INK:k.ground);g.strokeStyle=INK;g.lineWidth=2.5;g.strokeRect(x-(cw-8)/2,y-(small?13:17),cw-8,small?26:34);word(g,q[0],x,y,{align:'center',size:small?12:15,c:on?k.ground:INK})});
    }else{
      const q=(k.t*.12*k.m.H/70)%1,s=h*.15*(1+q),cx=w*.4,cy=h*.5;for(let i=-9;i<=9;i++)for(let j=-5;j<=5;j++)for(const z of[1,2]){if(z===2&&!(i%2===0&&j%2===0)){}const x=cx+i*s*(z===1?1:.5),y=cy+j*s*(z===1?1:.5);if(z===2&&i%2===0&&j%2===0)continue;disc(g,x,y,(z===1?h*.013:h*.013*q),INK)}
      const x=cx+w*(small?.3:.27)*clamp(k.v.d/45,.35,1.6);beam(g,cx,cy,x,cy,3);disc(g,cx,cy,h*.045,k.ground);disc(g,cx,cy,h*.034);word(g,'us',cx,cy+h*.09,{align:'center',bg:k.ground,size:16});
      g.save();g.translate(x,cy);g.rotate(-.5);g.fillStyle=k.ground;g.beginPath();g.ellipse(0,0,h*.12,h*.075,0,0,TAU);g.fill();g.fillStyle=RED;g.beginPath();g.ellipse(0,0,h*.1,h*.055,0,0,TAU);g.fill();g.restore();disc(g,x,cy,h*.02,'#fff');word(g,'NGC 4993',x,cy+h*.15,{align:'center',bg:k.ground,size:16});
    }
  },
  strip(k){
    if(k.pick==='after'){const b=(p,a,z,t0)=>x=>x<t0?NaN:bump(x-p,x<p?a:z);plot(k.ch,{x0:-.5,x1:7.5,y0:-.03,y1:1.15,at:k.v.u,curves:[{f:b(.42,.15,.16,.1),c:col.red},{f:b(4.95,.28,.33,4.4),w:3},{f:b(5.35,.35,.45,4.4),dash:[8,5]},{f:b(7.11,.75,.5,5.89),c:col.soft,dash:[2,4],w:3}],xs:[[.24,'1.7 s'],[1.78,'a minute'],[3.556,'an hour'],[4.937,'a day'],[6.413,'a month'],[7.5,'a year']],ys:[]})}
    else plot(k.ch,{x0:0,x1:80,y0:0,y1:6200,curves:[{f:x=>67.4*x,dash:[6,5],c:col.soft},{f:x=>73*x,dash:[6,5],c:col.soft},{f:x=>k.m.H*x,w:3}],dots:[[k.v.d,k.v.s,col.red]],xs:[20,40,60,80].map(x=>[x,Math.round(x*3.2616)+' million ly']),ys:[[3017,'speed of NGC 4993']]});
  },
  say(k){
    if(k.pick==='size'){const H=k.m.H;return`${H.toFixed(0)} km/s for every megaparsec. ${Math.abs(H-70)<3?'That’s what the 2017 crash gave: 70, give or take 10.':Math.abs(H-70)>15?'That’s far from anything anyone has measured. Real answers land between 60 and 80.':'Two older methods say 67 and 73, the dashed lines, and nobody knows why they disagree. A wave gives a third opinion that owes nothing to either.'}`}
    const u=k.v.u;return u<-.1?'The last orbits. Both LIGOs hear a chirp that lasted about 100 seconds.':u<.2?'They have touched. Nothing to see yet.':u<.6?'1.7 seconds later a flash of gamma rays hits the Fermi satellite. After 130 million years of travel, gravity and light arrived almost together.':u<4.59?'Quiet. All over the world, astronomers are swinging their telescopes at a patch of sky about 140 full Moons in size.':u<5.1?'10.9 hours: a telescope in Chile finds a new blue dot in the galaxy NGC 4993. It’s hot, fast and full of fresh atoms.':u<5.89?'The blue fades and turns red. Heavy elements are soaking up the blue light: gold, platinum, strontium and more.':u<6.14?'Day 9: X-rays arrive, as the jet ploughs into the gas around it.':'Day 16 and after: radio waves too. The glow keeps rising until about day 150, then slowly fades.';
  },
  goals:[
    ['Catch the flash of gamma rays',k=>k.pick==='after'&&k.v.u>.24&&k.v.u<.57],
    ['Find the moment telescopes first saw it',k=>k.pick==='after'&&Math.abs(k.v.u-4.594)<.03],
    ['Use the real distance and speed to get the growth of the universe',k=>k.pick==='size'&&k.v.d>37&&k.v.d<46.5&&Math.abs(k.v.s-3017)<120&&Math.abs(k.m.H-70)<4]
  ],
  how:[
    ['Your ring','Most of the gold on Earth was probably forged in crashes like this. This one made roughly ten Earths’ weight of gold and platinum, thrown out at up to a third of the speed of light.'],
    ['speed = growth × distance','The wave tells you the distance, because you know how loud such a crash is and hear how faint it got. The galaxy’s light tells you the speed. Divide them and you have how fast the universe grows, with no other yardstick needed.',1],
    ['Gravity travels at the speed of light','Light and gravity raced for 130 million years and finished 1.7 seconds apart, and the crash itself probably explains that gap. So the two speeds agree to about one part in a thousand trillion. That one measurement ended a whole shelf of rival theories of gravity.'],
    ['What’s drawn','The times are the real ones. The brightness curves and the colours of the cloud are sketches of how it changed.']
  ],
  art(g,w,h){const x=w/2,y=h*.63,R=Math.min(w,h)*.2,n=18;g.fillStyle=INK;g.beginPath();for(let i=0;i<n*2;i++){const a=i/n*Math.PI,r=i%2?R*1.05:R*(1.5+.18*Math.sin(i*5));g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.fill();disc(g,x,y,R,'#ffef9c');for(let i=0;i<60;i++){const b=BLOBS[i],r=Math.sqrt(b[0])*R*.92,a=b[1]*TAU;disc(g,x+Math.cos(a)*r,y+Math.sin(a)*r,R*.045,i%3?RED:INK)}}
});

/* ---------- Bigger ears ---------- */
const lisaS=f=>{const L=2.5e9,x=f/.01909,a=(1.5e-11)**2*(1+(2e-3/f)**4),b=(3e-15)**2*(1+(4e-4/f)**2)*(1+(f/8e-3)**4);return Math.sqrt(10/(3*L*L)*(a+2*(1+Math.cos(x)**2)*b/(TAU*f)**4)*(1+.6*x*x))};
const rig=i=>{const v=RIGS[i][1];return{L:10**v.L,P:10**v.P,sq:v.sq,m:10**v.m,wall:10**v.wall,t:10**v.t}},Q0=rig(0),Q2=rig(2);
const EARS=[
  ['Pulsars',2e-9,3e-7,f=>1.2e-15*(f/3e-9)*Math.sqrt(1+(3e-9/f)**5),1],
  ['LISA',2e-5,.7,f=>Math.sqrt(f)*lisaS(f),1],
  ['LIGO',10,4000,f=>Math.sqrt(f)*allNoise(f,Q0),2.26],
  ['Cosmic Explorer',4,4000,f=>Math.sqrt(f)*allNoise(f,Q2),2.26]
];
const shiftAt=(()=>{const T=[[0,0]];let x=0;for(let z=0;z<20;z+=.02){x+=.02/Math.sqrt(.31*(1+z+.01)**3+.69);T.push([x*(1+z+.02)*13.97,z+.02])}return D=>{let i=1;while(i<T.length-1&&T[i][0]<D)i++;const[a,b]=[T[i-1],T[i]];return a[1]+(b[1]-a[1])*clamp((D-a[0])/(b[0]-a[0]),0,1)}})();   // distance in billion ly to redshift
function song(M,D){                                          // two equal holes, M suns together, D billion light-years
  const z=shiftAt(D),m=M*(1+z)*4.92549e-6,mc=m*.25**.6,A=Math.sqrt(5/24)*Math.PI**(-2/3)*mc**(5/6)/(D*1e9*LY/CC);
  return{z,f0:(5/(256*4*YEAR))**.375*mc**-.625/Math.PI,f1:.085/m,h:f=>2*A*f**(-1/6)};
}
function loud(s,e){const a=Math.log(Math.max(s.f0,e[1])),b=Math.log(Math.min(s.f1,e[2]));if(b<=a)return 0;let q=0;const n=80;for(let i=0;i<n;i++){const f=Math.exp(a+(i+.5)/n*(b-a));q+=(s.h(f)/e[3](f)/e[4])**2*(b-a)/n}return Math.sqrt(q)}
chapter({
  id:'future',part:2,spot:'left',name:'Bigger ears',ground:'#b9adf7',ask:'What are we still deaf to?',
  lead:'Heavy holes sing low, and the Earth is too shaky for low notes. The next detectors are longer, deeper, or in space. Each white shape is what one of them can hear. Change the holes and see who catches the red line.',
  alt:'The range of each detector drawn as a white shape, with the path of a crash in red',
  sliders:{
    M:{label:'Both holes together',min:.45,max:10,step:.01,val:1.85,fmt:v=>sunsOf(10**v),hole:1},
    D:{label:'Distance',min:-2,max:2.3,step:.01,val:.11,fmt:v=>big(10**(v+9))+' ly'}
  },
  live:k=>[['Lowest note, 4 years before',big(k.m.s.f0)+' Hz'],['Last note',big(k.m.s.f1)+' Hz'],['Heard by',k.m.who.join(' and ')||'nobody']],
  draw(k){
    const s=k.m.s=song(10**k.v.M,10**k.v.D),{g,w,h}=fit(k.cv),small=w<620,X=f=>w*(.02+.96*(Math.log10(f)+9)/13),Y=a=>h*(.04+.86*(-14-Math.log10(a))/10.2);
    k.m.r=EARS.map(e=>loud(s,e));k.m.pta=10**k.v.M>=2e8&&10**k.v.D<20;k.m.who=EARS.map((e,i)=>i?(k.m.r[i]>=8?e[0]:''):'').filter(Boolean);
    g.fillStyle=k.ground;g.fillRect(0,0,w,h);engrave(g,w,h,{gap:h/36,weight:1});
    for(const i of[0,1,3,2]){const e=EARS[i];g.beginPath();const a=Math.log(e[1]),b=Math.log(e[2]);g.moveTo(X(e[1]),-9);for(let j=0;j<=90;j++){const f=Math.exp(a+j/90*(b-a));g.lineTo(X(f),clamp(Y(e[3](f)),-9,h+9))}g.lineTo(X(e[2]),-9);g.fillStyle=k.m.r[i]>=8&&i||(!i&&k.m.pta)?'#fff':i===2?'#d9d0ff':'#cbc1fb';g.fill();g.strokeStyle=INK;g.lineWidth=i===3?2.5:4;g.setLineDash(i===2?[]:[9,5]);g.stroke();g.setLineDash([])}
    const lab=(t,f,y,al='center')=>word(g,t,X(f),y,{align:al,size:small?11:15});word(g,'Pulsar timing',X(2.6e-8),h*.19,{align:'center',size:small?11:15,bg:k.ground});lab('LISA, in space',4e-3,h*.09);lab(small?'LIGO':'LIGO, today',200,h*.09);word(g,small?'Explorer':'Cosmic Explorer',X(120),h*.88,{align:'center',size:small?11:15,bg:k.ground});
    const a=Math.log(s.f0),b=Math.log(s.f1),p=u=>{const f=Math.exp(a+u*(b-a));return[X(f),Y(s.h(f))]};
    for(const[c,W]of[['#fff',13],[RED,7]]){g.strokeStyle=c;g.lineWidth=W;g.lineCap='round';g.beginPath();for(let i=0;i<=40;i++)g.lineTo(...p(i/40));g.stroke()}g.lineCap='butt';
    const u=1-(1-(k.t*.22%1))**.5,q=p(u);disc(g,...q,13);disc(g,...q,8,'#fff');const e=p(1);disc(g,...e,8,RED);
    for(const[f,t]of[[1e-8,'one wave a few years'],[1e-3,'one in 17 minutes'],[100,'100 a second']])if(!small||f!==1e-8)word(g,t,X(f),h-13,{align:'center',size:small?11:14,bg:k.ground});
  },
  say(k){const n=k.m.who,M=10**k.v.M;
    if(k.m.pta&&!n.length)return'So heavy that one wave takes months or years. Arrays of pulsars, dead stars that tick like clocks, already hear a background hum that’s probably made by pairs like this, long before they crash.';
    if(!n.length)return'Nobody hears this one. Bring it closer or change the weight.';
    if(n.includes('LISA')&&n.length>1)return'LISA would hear them circling first. Then they slide up out of its range, and later the detectors on the ground catch the crash. You could book your telescope in advance.';
    if(n.includes('LISA'))return`Only LISA. The last note is ${big(k.m.s.f1)} Hz, far too low for anything on the ground.${M>1e5?' Holes this heavy sit in the middles of galaxies.':''}`;
    return n.includes('LIGO')?'LIGO can hear this today. Cosmic Explorer would hear it loud and clear.':'Too faint for LIGO, but the next generation on the ground would catch it.';
  },
  goals:[
    ['Find a crash that only LISA can hear',k=>k.m.who.length===1&&k.m.who[0]==='LISA'],
    ['Find one that LISA hears first and the ground hears later',k=>k.m.who.includes('LISA')&&k.m.who.length>1],
    ['Find a pair of 60 suns or so that LIGO misses but Cosmic Explorer catches',k=>k.v.M>1.7&&k.v.M<1.86&&k.m.who.length===1&&k.m.who[0]==='Cosmic Explorer']
  ],
  how:[
    ['f<sub>last</sub> ∝ 1 / M','Ten times the mass, ten times lower. Sixty suns end near 290 Hz. A million suns end at about a sixtieth of a hertz, one wave a minute.',1],
    ['LISA','Three spacecraft in a triangle 2.5 million km wide, following the Earth around the Sun and shining lasers at each other. It’s being built by ESA, with launch planned for about 2035.'],
    ['Longer and deeper','Cosmic Explorer, proposed in the United States, would have arms of 40 km. Europe’s Einstein Telescope would go underground and freeze its mirrors, both ideas KAGRA is trying first. Neither is under construction yet.'],
    ['And sooner','LIGO and Virgo start listening again on 13 January 2027, with KAGRA joining later in the run. The one after that’s planned for 2028.'],
    ['What’s simplified','The lines use the simplest formula for two equal, non-spinning holes, over their last four years. The LISA curve is a published approximation, Cosmic Explorer’s comes from the Build one poster, and the pulsar shape is a sketch.']
  ],
  art(g,w,h){const v=(a,b,y,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(w*a,h*.3);g.quadraticCurveTo(w*(a+.04),h*y,w*(a+b)/2,h*y);g.quadraticCurveTo(w*(b-.04),h*y,w*b,h*.3);g.fill();g.strokeStyle=INK;g.lineWidth=w*.014;g.stroke()};v(.03,.27,.5,'#fff');v(.33,.65,.74,'#fff');v(.7,.97,.9,'#fff');g.lineCap='round';g.strokeStyle=RED;g.lineWidth=w*.03;g.beginPath();g.moveTo(w*.42,h*.46);g.lineTo(w*.9,h*.6);g.stroke();disc(g,w*.9,h*.6,w*.04);g.lineCap='butt'}
});
