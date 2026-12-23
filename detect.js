/* The detectors, part one: splitting light, what a wave does, how small it is, bouncing, and empty pipes. */
const RED='#e2331d';
function beam(g,x0,y0,x1,y1,w,al=1){g.globalAlpha=al;g.strokeStyle=RED;g.lineWidth=w;g.lineCap='butt';g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.globalAlpha=1}
/* a sine running along a straight line */
function ripple(g,x0,y0,x1,y1,amp,lam,ph,w=2.5,c=INK){
  const L=Math.hypot(x1-x0,y1-y0),ux=(x1-x0)/L,uy=(y1-y0)/L;g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.beginPath();
  for(let s=0;s<=L;s+=2){const a=amp*Math.sin(s/lam*TAU-ph);g.lineTo(x0+ux*s-uy*a,y0+uy*s+ux*a)}g.stroke();
}
const slab=(g,x,y,w,h,c=INK)=>{g.fillStyle=c;g.fillRect(x-w/2,y-h/2,w,h)};
const logAxis=(a,b,s)=>Array.from({length:b-a+1},(_,i)=>[a+i,s(10**(a+i))]);

/* ---------- Split light ---------- */
const NIR=1064;
const bright=d=>Math.sin(TAU*d/NIR)**2;
chapter({
  id:'split',part:2,name:'Split light',ground:'#86dcb4',ask:'How do you measure with light?',
  lead:'Cut a laser beam in two, send the halves down two arms, and put them back together. If the arms match perfectly, the halves cancel and the detector stays dark.',
  alt:'A laser beam split into two arms and joined again, with the two returning waves drawn beside it',stripAlt:'Brightness at the detector against the difference between the arms',
  buttons:[['Let a wave pass',k=>{k.m.g=7}]],
  sliders:{
    x:{label:'Move the right mirror',min:-800,max:800,step:1,val:130,fmt:v=>Math.round(v)+' nm'},
    y:{label:'Move the top mirror',min:-800,max:800,step:1,val:0,fmt:v=>Math.round(v)+' nm'}
  },
  live:k=>[['Arms differ by',Math.abs(k.m.d).toFixed(0)+' nm'],['Light coming out',(100*k.m.I).toFixed(k.m.I<.01?1:0)+'%']],
  start(k){k.m.g=0},
  draw(k){
    const{g,w,h}=fit(k.cv),small=w<620;g.fillStyle=k.ground;g.fillRect(0,0,w,h);
    if(k.m.g>0)k.m.g-=k.dt;const q=k.m.g>0?120*Math.sin(k.t*3)*Math.min(1,k.m.g):0;
    const x=k.v.x+q,y=k.v.y-q,d=k.m.d=x-y,I=k.m.I=bright(d);
    const S=Math.min(h*.4,w*(small?.27:.2)),cx=w*(small?.19:.2),cy=h*.62,mx=cx+S+x/800*S*.13,my=cy-S-y/800*S*.13,t=k.t*7,lam=S/5.2;
    const lx=cx-Math.min(S*.62,cx-8),dy=cy+Math.min(S*.55,h-cy-26);
    beam(g,lx,cy,cx,cy,15);beam(g,cx,cy,mx,cy,12);beam(g,cx,cy,cx,my,12);if(I>.004)beam(g,cx,cy,cx,dy,14,I);
    ripple(g,cx,cy,mx,cy,4,lam,t);ripple(g,cx,cy,cx,my,4,lam,t);
    slab(g,lx,cy,S*.34,S*.2);word(g,'laser',Math.max(16,lx-S*.17),cy-S*.17,{size:small?12:14,bg:k.ground});
    g.save();g.translate(cx,cy);g.rotate(-Math.PI/4);slab(g,0,0,S*.36,7,'#fff');g.strokeStyle=INK;g.lineWidth=2.5;g.strokeRect(-S*.18,-3.5,S*.36,7);g.restore();
    slab(g,mx+5,cy,10,S*.34);slab(g,cx,my-5,S*.34,10);
    disc(g,cx,dy,17);disc(g,cx,dy,13,`color-mix(in srgb,#fff ${Math.round(I*100)}%,${INK})`);word(g,'detector',cx+24,dy,{size:small?12:14,bg:k.ground});
    /* the two halves as they arrive */
    const a=w*(small?.56:.5),b=w-Math.max(16,w*.03),A=h*.062,ph=k.t*5,L2=(b-a)/4.2,pa=2*TAU*x/NIR,pb=2*TAU*y/NIR+Math.PI,fs=small?12:15;
    word(g,'back from the right',a,h*.07,{size:fs});ripple(g,a,h*.19,b,h*.19,A,L2,ph-pa,3);
    word(g,'back from the top',a,h*.32,{size:fs});ripple(g,a,h*.44,b,h*.44,A,L2,ph-pb,3);
    word(g,'added together',a,h*.57,{size:fs});
    g.strokeStyle=RED;g.lineWidth=5;g.beginPath();for(let s=0;s<=b-a;s+=2){const z=s/L2*TAU-ph;g.lineTo(a+s,h*(small?.69:.71)+A*(small?.85:1.15)*(Math.sin(z+pa)+Math.sin(z+pb)))}g.stroke();
  },
  strip(k){plot(k.ch,{x0:-1600,x1:1600,y0:0,y1:1.08,at:k.m.d,curves:[{f:bright}],dots:[[k.m.d,k.m.I]],xs:[-1600,-1064,-532,0,532,1064,1600].map(x=>[x,x?Math.abs(x)+' nm':'arms equal']),ys:[[1,'all the light comes out']]})},
  say(k){
    if(k.m.g>0)return'A passing wave stretches one arm while it squashes the other, so the light flickers. This is drawn about a hundred billion times too strong.';
    const I=k.m.I;return I<.01?'Dark. Every crest from one arm meets a dip from the other. The light isn’t lost: it all goes back towards the laser.':I>.985?'Bright. Crest meets crest. Going from dark to bright takes a quarter of a wavelength, 266 millionths of a millimetre.':'Somewhere in between. On this slope the smallest nudge of a mirror changes the brightness.';
  },
  goals:[
    ['Make it completely dark with the mirrors in two different places',k=>Math.abs(k.s.x-k.s.y)>100&&bright(k.s.x-k.s.y)<.002&&k.m.g<=0],
    ['Get all of the light out',k=>k.m.I>.997],
    ['Stop where a tiny nudge changes the brightness the most',k=>k.m.g<=0&&k.m.I>.47&&k.m.I<.53&&Math.abs(k.v.x-k.s.x)+Math.abs(k.v.y-k.s.y)<1]
  ],
  how:[
    ['P = P<sub>0</sub> sin²(2πΔL/λ)','The light goes out and back, so moving a mirror by ΔL changes the path by twice that. LIGO’s laser is infrared with a wavelength λ of 1,064 nm. Moving one arm by half of that takes you from dark to bright and back to dark.',1],
    ['So is the light bent?','No, and LIGO works hard to avoid that. Light bends, or refracts, when it goes from one material into another, like a straw in water. Here it’s only split and reflected. What gives the wave away is timing: did the two halves come back in step? The Nothing poster shows what happens if air does bend the light.'],
    ['An old trick','Albert Michelson built this in the 1880s to look for the stuff light was supposed to travel through. He found nothing, which helped make room for Einstein. His light travelled 11 metres. In LIGO each arm is 4 km, and mirrors make it act like more than 1,000 km.'],
    ['Why sit in the dark?','LIGO is parked just beside perfect darkness. A small change is far easier to notice against black than against a bright beam, the way you can see a match at night but not at noon.']
  ],
  art(g,w,h,t=.6){
    const m=Math.min(w,h),cx=w*.4,cy=h*.7,S=m*.42,W=m*.035;g.save();
    engrave(g,w,h,{gap:Math.max(8,h/40),weight:Math.max(1.1,h/330),wave:(x,y)=>.8*Math.cos(Math.hypot(x-w*1.1,y+h*.1)/m*26-t*2)});
    for(const[a,b,c,d]of[[-9,cy,cx,cy],[cx,cy,cx+S,cy],[cx,cy,cx,cy-S],[cx,cy,cx,cy+S*.42]]){g.strokeStyle='#86dcb4';g.lineWidth=W*2.6;g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()}
    beam(g,0,cy,cx,cy,W);beam(g,cx,cy,cx+S*(1+.03*Math.sin(t*2)),cy,W);beam(g,cx,cy,cx,cy-S*(1-.03*Math.sin(t*2)),W);beam(g,cx,cy,cx,cy+S*.4,W,.25+.25*Math.sin(t*2)**2);
    const mx=cx+S*(1+.03*Math.sin(t*2)),my=cy-S*(1-.03*Math.sin(t*2));
    slab(g,mx+m*.02,cy,m*.075,m*.24,'#86dcb4');slab(g,mx+m*.02,cy,m*.045,m*.2);slab(g,cx,my-m*.02,m*.24,m*.075,'#86dcb4');slab(g,cx,my-m*.02,m*.2,m*.045);
    g.translate(cx,cy);g.rotate(-Math.PI/4);slab(g,0,0,m*.24,m*.045);slab(g,0,0,m*.21,m*.02,'#fff');g.restore();disc(g,cx,cy+S*.45,m*.055);disc(g,cx,cy+S*.45,m*.035,'#fff');
  }
});

/* ---------- Stretch ---------- */
/* how a wave from direction (th,ph), twisted by ps, pulls on things lying flat on the ground */
function pull(th,ph,ps){
  const a=th*Math.PI/180,b=ph*Math.PI/180,c=ps*Math.PI/90,e1=[Math.cos(a)*Math.cos(b),Math.cos(a)*Math.sin(b)],e2=[-Math.sin(b),Math.cos(b)],P=Math.cos(c),X=Math.sin(c);
  const f=(i,j)=>P*(e1[i]*e1[j]-e2[i]*e2[j])+X*(e1[i]*e2[j]+e2[i]*e1[j]);
  return{xx:f(0,0),yy:f(1,1),xy:f(0,1),F:(f(0,0)-f(1,1))/2};
}
chapter({
  id:'stretch',part:2,name:'Stretch',ground:'#ffb199',ask:'What does a gravitational wave do to you?',
  lead:'It makes you taller and thinner, then shorter and wider, over and over. The L in the middle is a detector. Turn the wave until it can’t be missed, then until it can’t be felt.',
  alt:'A field of dots being stretched and squashed by a passing wave, with an L-shaped detector in the middle',stripAlt:'How strongly the detector feels the wave for each direction',
  sliders:{
    th:{label:'Wave comes from',min:0,max:90,step:1,val:25,fmt:v=>v<1?'straight above':v>89?'the horizon':Math.round(v)+'° off vertical'},
    ph:{label:'Compass direction',min:0,max:180,step:1,val:15,fmt:v=>Math.round(v)+'°'},
    ps:{label:'Twist of the wave',min:0,max:90,step:1,val:10,fmt:v=>Math.round(v)+'°'}
  },
  live:k=>[['Felt by the L',(100*Math.abs(k.m.p.F)).toFixed(0)+'%'],['Real size',big(Math.abs(k.m.p.F)*4e-18)+' m']],
  draw(k){
    const{g,w,h}=fit(k.cv),p=k.m.p=pull(k.v.th,k.v.ph,k.v.ps),cx=w/2,cy=h*.5,A=.34*Math.cos(k.t*2.6)/2,R=h*.36;
    const at=(x,y)=>[cx+x+A*(p.xx*x+p.xy*y),cy-(y+A*(p.xy*x+p.yy*y))];
    g.fillStyle=k.ground;g.fillRect(0,0,w,h);const s=Math.max(20,h/15);
    for(let i=-Math.ceil(w/s*.75);i<=w/s*.75;i++)for(let j=-11;j<=11;j++){const[x,y]=at(i*s,j*s);if(Math.hypot(i*s,j*s)>R*1.08)disc(g,x,y,s*.12)}
    g.beginPath();for(let i=0;i<=72;i++){const a=i/72*TAU,[x,y]=at(R*Math.cos(a),R*Math.sin(a));g.lineTo(x,y)}g.fillStyle='#fff';g.fill();g.strokeStyle=INK;g.lineWidth=4;g.stroke();
    const o=at(-R*.42,-R*.42),x=at(R*.62,-R*.42),y=at(-R*.42,R*.62);
    beam(g,...o,...x,9);beam(g,...o,...y,9);disc(g,...o,R*.085);slab(g,x[0],x[1],R*.07,R*.24);slab(g,y[0],y[1],R*.24,R*.07);
  },
  strip(k){const f=x=>Math.abs(pull(k.v.th,x,k.v.ps).F);plot(k.ch,{x0:0,x1:180,y0:-.03,y1:1.1,at:k.v.ph,curves:[{f}],dots:[[k.v.ph,f(k.v.ph)]],xs:[0,45,90,135,180].map(x=>[x,x+'°']),ys:[[1,'feels all of it'],[0,'feels nothing']]})},
  say(k){const F=Math.abs(k.m.p.F);return F>.97?'A perfect hit. One arm grows exactly when the other shrinks, which is what the L is built to notice.':F<.04?'The L feels nothing at all. Both arms change together, or neither does, so the light comes back in step.':'The arms change by different amounts, so the L notices part of the wave. The motion is drawn about 10²⁰ times too big.'},
  goals:[
    ['Line up the wave so the L feels nearly all of it',k=>Math.abs(k.m.p.F)>.985],
    ['Hide a wave coming along the horizon in a blind spot',k=>k.v.th>89&&Math.abs(k.m.p.F)<.01],
    ['Come from the horizon and still be felt at half strength',k=>k.v.th>89&&Math.abs(k.m.p.F)>.49]
  ],
  how:[
    ['ΔL = h × L','h is the strength of the wave. When GW150914 arrived it was about 10⁻²¹, so an arm of 4 km changed by about 4 × 10⁻¹⁸ m. Longer arms change by more, which is why the detectors are huge.',1],
    ['Doesn’t the light get stretched too?','A good question that physicists argued over for years. Yes, light already in the arm is stretched. But fresh light keeps arriving from the laser with its normal wavelength, and the arm it has to cross is now longer. It comes back late, and lateness is what the detector measures.'],
    ['A blind spot that helped','In August 2017 a wave rang both LIGO detectors loudly, yet barely showed in Virgo in Italy. So it had to come from one of Virgo’s blind spots. That told astronomers where to point, and they found the crash the same day.']
  ],
  art(g,w,h){const m=Math.min(w,h),cx=w/2,cy=h*.62,R=m*.25;for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++){const x=i*m*.075*1.13,y=j*m*.075*.87;if(Math.hypot(x/1.13,y/.87)>R*1.2)disc(g,cx+x,cy+y,m*.011)}g.lineWidth=m*.022;g.strokeStyle=INK;g.fillStyle='#fff';g.beginPath();g.ellipse(cx,cy,R*1.25,R*.8,0,0,TAU);g.fill();g.stroke();g.setLineDash([m*.02,m*.02]);g.lineWidth=m*.012;g.strokeStyle=RED;g.beginPath();g.ellipse(cx,cy,R*.8,R*1.2,0,0,TAU);g.stroke();g.setLineDash([])}
});

/* ---------- Tiny ---------- */
const THINGS2=[['a proton',1.68e-15,'The core of a hydrogen atom.'],['an atom',1.06e-10,'Hydrogen, the smallest one.'],['a virus',1e-7,'About a ten-thousandth of a millimetre.'],['one wave of LIGO’s laser',1.064e-6,'Infrared, just beyond red.'],['a hair',8e-5,'Thickness of one on your head.'],['a grain of rice',6e-3,'6 mm long.'],['a person',1.7,'']];
const SPANS=[[1.7,'a person'],[4e3,'a LIGO arm'],[1.27e7,'the Earth, side to side'],[3.84e8,'all the way to the Moon'],[1.496e11,'all the way to the Sun'],[4.5e12,'all the way to Neptune'],[4.02e16,'all the way to the nearest star']];
const near=(x,list,tol=.12)=>list.find(q=>Math.abs(Math.log10(x/q[0]))<tol);
chapter({
  id:'tiny',part:2,name:'Tiny',ground:'#ffd84a',ask:'How small is the change they measure?',
  lead:'The black dot is something you know. The red dot is how much a gravitational wave stretches the thing you picked. Try to make them the same size.',
  alt:'A red dot showing the size of the stretch next to a familiar small object',stripAlt:'Size of the stretch against the length being stretched',
  sliders:{
    L:{label:'Stretch something this long',min:0,max:17,step:.01,val:3.6,fmt:v=>(near(10**v,SPANS)||[,len(10**v)])[1]},
    h:{label:'Strength of the wave',min:-23,max:-17,step:.02,val:-21,fmt:v=>big(10**v)}
  },
  live:k=>[['Length',len(10**k.v.L)],['Changes by',k.m.d<1e-15?big(k.m.d)+' m':len(k.m.d)]],
  start(k){k.m.d=4e-18;k.m.z=null},
  draw(k){
    const{g,w,h}=fit(k.cv),d=k.m.d=10**(k.v.L+k.v.h);g.fillStyle=k.ground;g.fillRect(0,0,w,h);
    const i=Math.max(0,THINGS2.findIndex(q=>q[1]>=d*.55)),q=THINGS2[i],want=Math.log(Math.max(q[1],d));k.m.q=q;
    k.m.z=k.m.z==null?want:k.m.z+(want-k.m.z)*(1-Math.exp(-k.dt*7));
    const s=h*.74/Math.exp(k.m.z),cy=h*.5,cx=w*(w<620?.36:.4);
    engrave(g,w,h,{gap:h/34,weight:1.2,holes:[{x:cx,y:cy,r:h*.3}],push:.9});
    for(const[n,a]of THINGS2){const r=a*s/2;if(r>h*2||r<3)continue;const x=n===q[0]?cx:cx-h*.52-r*3;hole(g,x,cy,r,k.ground,7);if(n===q[0]){word(g,n,x,cy,{align:'center',c:k.ground,size:w<620?17:24})}else word(g,n,x,cy+r+16,{align:'center',bg:k.ground,size:13})}
    const r=d*s/2,x=cx+h*.37+Math.max(26,r+16);if(r>1.2){disc(g,x,cy,r+6,k.ground);disc(g,x,cy,r,RED)}else{disc(g,x,cy,18,k.ground);disc(g,x,cy,1.3,RED);ring(g,x,cy,15,3,RED)}
    const t=r>1.2?'the stretch':'in here, too small to draw',y=cy-Math.max(18,r)-16;word(g,t,Math.min(x-14,w-(r>1.2?84:w<620?172:206)),y,{bg:k.ground,size:w<620?13:16,c:'#a81c0a'});
  },
  strip(k){plot(k.ch,{x0:0,x1:17,y0:-22,y1:-2,at:k.v.L,curves:[{f:x=>x+k.v.h}],dots:[[k.v.L,k.v.L+k.v.h,RED]],xs:[[0,'1 m'],[3.6,'arm'],[7.1,'Earth'],[11.17,'to the Sun'],[16.6,'nearest star']],ys:[[Math.log10(1.68e-15),'a proton'],[-9.97,'an atom'],[-4.1,'a hair']]})},
  say(k){
    const d=k.m.d,q=k.m.q,r=q[1]/d,n=near(10**k.v.L,SPANS);
    return`${n?n[1][0].toUpperCase()+n[1].slice(1):'A length of '+len(10**k.v.L)} changes by ${r>=10?'1/'+big(r)+' of '+q[0]:r>1.4?'about '+Math.round(100/r)+'% of '+q[0]:r>.7?'about '+q[0]:big(1/r)+' times '+q[0]}. ${r>100?'And yet it has been measured.':q[2]}`.trim();
  },
  goals:[
    ['With a wave of 10⁻²¹, find the length that changes by one atom',k=>Math.abs(k.s.h+21)<.05&&Math.abs(Math.log10(k.m.d/1.06e-10))<.2],
    ['With the same wave, find what changes by about half a hair',k=>Math.abs(k.s.h+21)<.05&&Math.abs(Math.log10(k.m.d/4e-5))<.12],
    ['Make a LIGO arm change by a whole proton',k=>Math.abs(k.s.L-3.602)<.03&&Math.abs(Math.log10(k.m.d/1.68e-15))<.05]
  ],
  how:[
    ['10⁻²¹','One part in a thousand billion billion. Stretch the whole distance from here to the Sun by that much and it changes by about one atom. The first wave ever caught was this strong.'],
    ['Smaller than the thing that measures it','A mirror is made of atoms, and each atom is a hundred million times bigger than the change. It works because the beam is wide and touches huge numbers of atoms at once. Their jitters average out, and what is left is where the surface is.'],
    ['How small can they go?','LIGO’s own figure is one ten-thousandth of the width of a proton. That’s like noticing the distance to the nearest star change by the width of a hair.']
  ],
  art(g,w,h){const m=Math.min(w,h),x=w*.44,y=h*.64,R=m*.27;engrave(g,w,h,{gap:h/19,weight:1.3,holes:[{x,y,r:R*.8}],push:.9});disc(g,x,y,R*1.12,'#ffd84a');disc(g,x,y,R);disc(g,w*.84,y,m*.055,'#ffd84a');disc(g,w*.84,y,m*.012,RED)}
});

/* ---------- Bounce ---------- */
const LOSS=1e-4, gainOf=T=>4*T/(T+LOSS)**2, poleOf=T=>CC*(T+LOSS)/(8*Math.PI*4000);
chapter({
  id:'bounce',part:2,name:'Bounce',ground:'#c3d2ff',ask:'How do you make 4 km act like 1,000?',
  lead:'Trap the light. A second mirror in each arm lets in a trickle and keeps it bouncing. The better the mirror, the longer light stays, up to a point.',
  alt:'Light bouncing between two mirrors',stripAlt:'How well the arm answers to waves of different pitch',
  sliders:{
    T:{label:'Light the first mirror lets in',min:-3,max:-.52,step:.005,val:-1,fmt:v=>sig(100*10**v,2)+'%'},
    P:{label:'Laser',min:1,max:125,step:1,val:20,fmt:v=>Math.round(v)+' W'},
    f:{label:'Pitch of the wave',min:1,max:3.6,step:.01,val:2,fmt:v=>big(10**v)+' Hz'}
  },
  live:k=>[['Arm acts like',big(4*k.m.G,3)+' km'],['Light in the arm',big(k.m.kw,3)+' kW'],['Push on the mirror',sig(2*k.m.kw*1e3/CC/9.81*1000,2)+' g']],
  draw(k){
    const{g,w,h}=fit(k.cv),T=10**k.v.T,G2=k.m.G=gainOf(T),f=10**k.v.f;k.m.kw=k.v.P*20*G2/1000;k.m.keep=1/Math.sqrt(1+(f/poleOf(T))**2);
    g.fillStyle=k.ground;g.fillRect(0,0,w,h);engrave(g,w,h,{gap:h/34,weight:1.1});
    const a=w*.16,b=w*.86,y0=h*.16,y1=h*.76,n=clamp(Math.round(2.2*G2**.5),3,64),dy=(y1-y0)/n;
    g.fillStyle=k.ground;g.fillRect(a,y0-16,b-a,y1-y0+32);
    beam(g,0,y0,a,y0,3+k.v.P/7);
    for(let i=0;i<n;i++){const al=.18+.82*Math.exp(-i/n*2.2);beam(g,a,y0+i*dy,b,y0+(i+.5)*dy,Math.max(1.5,Math.min(7,dy*.42)),al);beam(g,b,y0+(i+.5)*dy,a,y0+(i+1)*dy,Math.max(1.5,Math.min(7,dy*.42)),al)}
    const u=(k.t*.35%1)*n;for(let j=0;j<3;j++){const v=(u+j*n/3)%n,i=Math.floor(v),r=v-i,x=r<.5?a+(b-a)*r*2:b-(b-a)*(r-.5)*2;disc(g,x,y0+v*dy,6)}
    slab(g,a-7,(y0+y1)/2,18,y1-y0+52,'#fff');g.strokeStyle=INK;g.lineWidth=4;g.strokeRect(a-16,y0-26,18,y1-y0+52);slab(g,b+11+Math.min(7,k.m.kw/200)*Math.sin(k.t*2)**2,(y0+y1)/2,24,y1-y0+52);
    word(g,'lets in '+sig(100*T,2)+'%',a-10,y1+38,{align:'center',size:14,bg:k.ground});
  },
  strip(k){const T=10**k.v.T,G2=gainOf(T),fp=poleOf(T),f=x=>Math.log10(G2/Math.sqrt(1+(10**x/fp)**2));plot(k.ch,{x0:1,x1:3.6,y0:-.2,y1:3.7,at:k.v.f,curves:[{f:x=>0,dash:[6,5]},{f}],dots:[[k.v.f,f(k.v.f)]],xs:[[1,'10 Hz'],[2,'100 Hz'],[3,'1,000 Hz']],ys:[[0,'no bouncing'],[2,'100 × better'],[3,'1,000 × better']]})},
  say(k){const s=k.m.keep;return s>.8?'The light stays '+time(1/(4*Math.PI*poleOf(10**k.v.T)))+' on average. This wave is slow enough for all of it to build up.':s>.45?'This wave wiggles nearly as fast as the light comes and goes. Part of the effect is starting to cancel.':'Too many bounces for a wave this quick. While the light is trapped, the arm is stretched and squashed again, and most of the effect cancels.'},
  goals:[
    ['Make 4 km act like something between 1,100 and 1,300 km, as LIGO does',k=>4*k.m.G>1100&&4*k.m.G<1300],
    ['Fill the arm with 350 kW or more from a laser of 60 W or less',k=>k.v.P<=60.4&&k.m.kw>=350],
    ['Keep a 1,000 Hz wave at half strength or better',k=>k.v.f>=2.995&&k.m.keep>=.5]
  ],
  how:[
    ['gain ≈ 4 / T','T is the share of light the first mirror lets through. LIGO’s lets in about 1.4%, so each arm counts for about 280 passes, over 1,100 km. Another mirror near the laser sends unused light back in as well.',1],
    ['Which is better, long or quick?','Trapping light longer makes slow waves clearer and fast waves blurrier. You can’t have both with two mirrors. LIGO adds one more at the exit, which pulls the signal out early and leaves the light inside. That one is left out here.'],
    ['Mirrors like no other','They swallow about one photon in 3.3 million. During the fourth run the arms held 280 to 370 kW of light. That pushes on a mirror about as hard as the weight of a paperclip, and the mirror weighs 40 kg.']
  ],
  art(g,w,h){const a=w*.2,b=w*.82,y0=h*.42,n=8,d=h*.45/n;for(let i=0;i<n;i++){beam(g,a,y0+i*d,b,y0+(i+.5)*d,h*.012,1-i*.09);beam(g,b,y0+(i+.5)*d,a,y0+(i+1)*d,h*.012,1-i*.09)}beam(g,0,y0,a,y0,h*.03);slab(g,a,h*.65,w*.045,h*.54);slab(g,a,h*.65,w*.02,h*.51,'#fff');slab(g,b+w*.02,h*.65,w*.07,h*.54)}
});

/* ---------- Nothing ---------- */
/* refractivity at one atmosphere, polarisability-based noise at one atmosphere (per root hertz), and a name */
const GAS={air:['Air',2.74e-4,29],h2:['Hydrogen',1.32e-4,2.016],he:['Helium',3.5e-5,4.003]};
function gasNoise(id,p){const[,n,mu]=GAS[id],rho=p*101325/(1.381e-23*295),al=n/(TAU*2.49e25),v=Math.sqrt(2*1.381e-23*295/(mu*1.66e-27));return Math.sqrt(2*4*rho*(TAU*al)**2/v*8e4)/4000}
const NEED=3.5e-24;
const BLOBS=Array.from({length:900},(_,i)=>{const r=s=>{const x=Math.sin(i*s)*43758.5453;return x-Math.floor(x)};return[r(12.9898),r(78.233),r(39.425)*2-1,r(93.9898)*2-1]});
chapter({
  id:'air',part:2,name:'Nothing',ground:'#ffffff',ask:'Does air bend the laser beam?',
  lead:'Yes, a little, and that’s ruinous. Air slows light down and jiggles it about. So before you can measure a wave, you have to pump out 4 km of pipe until almost nothing is left.',
  alt:'A laser beam wobbling through gas in a pipe',stripAlt:'Noise from the gas against pressure',
  picks:Object.entries(GAS).map(([i,q])=>[i,q[0]]),
  sliders:{p:{label:'Pressure in the pipe',min:-13,max:0,step:.02,val:-1.5,fmt:v=>v>-.01?'normal air pressure':v>-3?sig(100*10**v,2)+'% of normal':big(10**v)+' of normal'}},
  live:k=>[['Light falls behind by',len(k.m.lag)],['Gas noise',k.m.r>=1?big(k.m.r)+' × too much':big(k.m.r*100)+'% of the limit']],
  draw(k){
    const{g,w,h}=fit(k.cv),p=10**k.v.p,q=clamp((k.v.p+13)/13,0,1),[,n]=GAS[k.pick];k.m.lag=4000*n*p;k.m.r=gasNoise(k.pick,p)/NEED;
    g.fillStyle=INK;g.fillRect(0,0,w,h);const y0=h*.12,y1=h*.76,cy=(y0+y1)/2;g.fillStyle='#fff';g.fillRect(0,y0,w,y1-y0);
    const N=Math.round(900*q**2.2);for(let i=0;i<N;i++){const b=BLOBS[i],x=((b[0]*w+b[2]*k.t*55)%w+w)%w,y=y0+8+((b[1]*(y1-y0)+b[3]*k.t*55)%(y1-y0-16)+(y1-y0-16))%(y1-y0-16);disc(g,x,y,k.pick==='air'?3.4:k.pick==='he'?2.6:2)}
    const A=h*.13*q**3*(n/2.74e-4)**.5,wob=x=>A*(x/w)*(Math.sin(x*.011+k.t*2.1)+.6*Math.sin(x*.027-k.t*3.3)+.35*Math.sin(x*.06+k.t*5));
    g.strokeStyle='#fff';g.lineWidth=22;g.beginPath();for(let x=0;x<=w;x+=5)g.lineTo(x,cy+wob(x));g.stroke();
    g.strokeStyle=RED;g.lineWidth=11;g.beginPath();for(let x=0;x<=w;x+=5)g.lineTo(x,cy+wob(x));g.stroke();
    g.setLineDash([3,9]);g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.moveTo(0,cy);g.lineTo(w,cy);g.stroke();g.setLineDash([]);
    g.fillStyle='#fff';for(let x=(w%70)/2;x<w;x+=70){g.fillRect(x,y0-14,5,9);g.fillRect(x,y1+5,5,9)}
  },
  strip(k){const f=x=>Math.log10(gasNoise(k.pick,10**x));plot(k.ch,{x0:-13,x1:0,y0:-25.8,y1:-17.6,at:k.v.p,curves:[{f}],dots:[[k.v.p,f(k.v.p)]],xs:[[-12,'a trillionth'],[-9,'a billionth'],[-6,'a millionth'],[-3,'a thousandth'],[0,'normal air']],ys:[[Math.log10(NEED),'as quiet as LIGO’s mirrors',col.red]]})},
  say(k){const r=k.m.r,l=k.m.lag/1.064e-6;return r<.35?'Quiet enough. A few stray molecules still cross the beam, but the mirrors shake more than they do.':r<3?'The gas is now about as loud as everything else in the detector. Any more and the waves start to drown.':l>1?`Over 4 km the gas holds the light back by ${big(l)} wavelength${l<1.05?'':'s'}. That would be fine if it stayed still, but gas never does.`:'The delay is less than one wavelength now, but every molecule that drifts through the beam still nudges the light.'},
  goals:[
    ['With air in the pipe, pump until it delays light by less than one wavelength',k=>k.pick==='air'&&k.m.lag<1.064e-6],
    ['Make it as empty as LIGO, a trillionth of normal',k=>k.v.p<=-11.97],
    ['Find how much hydrogen it takes to drown out a gravitational wave',k=>k.pick==='h2'&&Math.abs(Math.log10(k.m.r))<.05]
  ],
  how:[
    ['n − 1 = 0.00027','That’s how much air slows light down. It sounds like nothing, but over 4 km it adds up to about 1.1 metres. LIGO needs the light’s path to stay steady to a billionth of a billionth of a metre.',1],
    ['This is refraction','When light goes from thin air to thick air it changes speed and bends. It’s why stars twinkle and hot roads shimmer. In a pipe full of air the beam would wander and shimmer all the way down. A vacuum is the only cure.'],
    ['Emptying the pipes','LIGO’s two arms hold 10,000 cubic metres. Pumping them down took 40 days, with the steel baked at 150 to 170°C for a month to drive out gas stuck to the walls. It was done once, in 1998, and they have been kept empty since. What’s left is mostly hydrogen leaking out of the steel itself.'],
    ['Longer than flat','Over 4 km the ground curves away by about a metre. Light goes straight, so the builders had to level the pipes against the curve of the Earth. The noise here comes from the standard formula for stray gas crossing a beam. The wobble is drawn for show.']
  ],
  art(g,w,h){const y0=h*.4,y1=h*.86;g.fillStyle=INK;g.fillRect(0,y0-h*.05,w,h*.05);g.fillRect(0,y1,w,h*.05);for(let i=0;i<150;i++){const b=BLOBS[i];if(b[0]>.12+.88*(i/170))continue;disc(g,b[0]*w,y0+h*.03+b[1]*(y1-y0-h*.06),h*.011)}g.strokeStyle='#fff';g.lineWidth=h*.07;const c=(y0+y1)/2,p=()=>{g.beginPath();for(let x=0;x<=w;x+=3){const q=(1-x/w)**2;g.lineTo(x,c+h*.05*q*(Math.sin(x/w*22)+.6*Math.sin(x/w*51)))}g.stroke()};p();g.strokeStyle=RED;g.lineWidth=h*.032;p()}
});
