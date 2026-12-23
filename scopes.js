/* The telescopes wall: big mirrors, star barcodes, winking stars, thumbs, and light you can't see. */

/* ---------- Big eye ---------- */
/* how bright each target is at (x,y), in arcseconds from its middle */
const SKY={
  sat:{name:'Saturn',w:58,h:30,at(x,y){const c=Math.cos(.45),s=Math.sin(.45),X=x*c+y*s,Y=-x*s+y*c,e=Math.hypot(X,Y/.42),b=Math.hypot(X,Y/.91);let v=0;const front=Y>0;if(e>12.3&&e<22.7)v=e<15.2?.45:e<19.4?1:e<20.1?.03:.78;if(b<9.7&&!(front&&v>0&&e>12.3))v=.78+.16*Math.sin(Y*1.9)-.35*(b/9.7)**4;return v}},
  jup:{name:'Jupiter',w:64,h:52,at(x,y){const b=Math.hypot(x,y/.935);if(b<22){let v=.88-.3*(b/22)**4;const Y=y/22;v-=.42*(Math.abs(Y+.24)<.09)+.42*(Math.abs(Y-.23)<.1)+.18*(Math.abs(Y-.52)<.05)+.18*(Math.abs(Y+.55)<.05)+.1*Math.sin(x*.9+y*3)*(Math.abs(Y)<.4);if(((x-8)/5)**2+((y-8.4)/2.7)**2<1)v=.22;return Math.max(.05,v)}for(const[X,Y]of[[-28,2],[29,-3]])if(Math.hypot(x-X,y-Y)<.62)return 1;return 0}},
  mars:{name:'Mars',w:26,h:26,at(x,y){const b=Math.hypot(x,y);if(b>9)return 0;let v=.8-.25*(b/9)**4;if(Math.hypot(x*.9+y*.2,y+7.9)<2.1)return 1;v-=.5*(Math.hypot((x+1.5)/2,(y-.6)/4)<1)+.35*(Math.hypot((x-4)/3.4,(y-2.4)/1.3)<1)+.3*(Math.hypot((x+4)/3.6,(y-4)/1.2)<1);return Math.max(.12,v)}}
};
const SCOPES=[[.007,'your eye'],[.038,'Galileo’s, 1610'],[.2,'a good garden telescope'],[1.2,'a small professional one'],[2.4,'Hubble’s mirror'],[6.5,'Webb’s mirror'],[10,'the biggest of the 1990s'],[39,'the ELT, being built in Chile']];
const scopeName=d=>SCOPES.find(s=>Math.abs(Math.log(s[0]/d))<.17)?.[1];   // nothing if no famous one is close
const sharp=(D,air)=>Math.hypot(.1384/D*(1+2*Math.exp(-(D-.007)/.006)),air);   // arcseconds, 550 nm light; a bare eye is about three times worse than its width allows
chapter({
  id:'mirror',part:4,name:'Big eye',ground:'#ff9d8a',ask:'Why are telescopes so big?',
  lead:'A telescope is a bucket for light. The wider the bucket, the more it catches and the finer the detail. Start with your own eye and make it bigger.',
  alt:'A planet drawn in dots that get finer as the telescope grows',
  picks:[['sat','Saturn'],['jup','Jupiter'],['mars','Mars']],
  sliders:{
    D:{label:'Width of the mirror',min:-2.155,max:1.592,step:.005,val:-2.155,fmt:v=>[len(10**v),scopeName(10**v)].filter(Boolean).join(', ')},
    A:{label:'Wobbly air above you',min:0,max:3,step:.05,val:1.2,fmt:v=>v<.03?'none, you’re in space':v<.5?'very calm mountain':v<1.4?'a clear night':'a bad night'}
  },
  live:k=>{const D=10**k.v.D,q=sharp(D,k.v.A);return[['Light caught','× '+big((D/.007)**2)],['Finest detail',q<1?q.toFixed(3)+'″':q.toFixed(1)+'″']]},
  start(k){k.m={key:''}},
  draw(k){
    const{g,w,h}=fit(k.cv),D=10**k.v.D,q=k.m.q=sharp(D,k.v.A),S=SKY[k.pick],s=Math.min(w*.9/S.w,h*.92/S.h),gap=clamp(q*s*.62,w<620?4:5.2,h*1.2),key=[w,h,k.pick,gap.toFixed(2),q.toFixed(3)].join();
    if(key!==k.m.key){k.m.key=key;const c=k.m.pic||=document.createElement('canvas'),d=Math.min(devicePixelRatio||1,2);c.width=w*d;c.height=h*d;const p=c.getContext('2d');p.setTransform(d,0,0,d,0,0);p.fillStyle=INK;p.fillRect(0,0,w,h);p.fillStyle=k.ground;
      const n=gap>30?9:gap>12?5:3,row=gap*.866,sp=Math.max(gap/s,q*.9);const J=Math.ceil(h/2/row)+1,I=Math.ceil(w/2/gap)+1;for(let j=-J;j<=J;j++)for(let i=-I;i<=I;i++){if(q>30&&(i||j))continue;const X=w/2+(i+(j&1?.5:0))*gap,Y=h/2+j*row,x=(X-w/2)/s,y=(Y-h/2)/s;if(Math.abs(x)>S.w*.5+sp||Math.abs(y)>S.h*.5+sp)continue;let v=0;for(let a=0;a<n;a++)for(let b=0;b<n;b++)v+=S.at(x+((a+.5)/n-.5)*sp,y+((b+.5)/n-.5)*sp);v/=n*n;if(v>.015){p.beginPath();p.arc(X,Y,Math.min(gap*.58*Math.sqrt(v),q>30?h*.05:1e3),0,TAU);p.fill()}}}
    g.drawImage(k.m.pic,0,0,w,h);
    /* the mirror itself, to scale with a person once it's big enough */
    const R=clamp(Math.sqrt(D)*h*.045,3,h*.15),x=Math.max(w*.08,R+16),y=h-R-18;disc(g,x,y,R+5,INK);disc(g,x,y,R,'#fff');ring(g,x,y,R+3,2.5,RED);
  },
  say(k){const q=k.m.q,D=10**k.s.D;return k.s.A>.9&&.1384/D<.35?'Your mirror is big enough, but the air is spoiling it. Stars twinkle for the same reason. Go up a mountain, or into space.':q>14?'To your eye it’s only a bright dot. For most of history that’s all anyone knew.':q>3?(k.pick==='sat'?'This is about what Galileo saw. He thought Saturn had ears.':'A little disc! In 1610 that was enough to change everything.'):q>.8?(k.pick==='sat'?'Rings! You can see this from a garden.':'Now it’s a world. You can see this from a garden.'):q>.12?'Fine detail. '+(k.pick==='sat'?'The dark gap in Saturn’s rings is wide enough to drop the Moon into.':k.pick==='jup'?'That dark oval is the Great Red Spot, a storm wider than the whole Earth.':'The bright patch at the top is ice.'):'This is as sharp as it gets here. A bigger telescope would now show you single storms and craters.'},
  goals:[
    ['Find out that Saturn has rings',k=>k.pick==='sat'&&k.m.q<2.2,'A mirror as wide as a dinner plate is plenty.'],
    ['See the dark gap inside the rings',k=>k.pick==='sat'&&k.m.q<.7,'You need a big mirror and calm air.'],
    ['See ten times sharper than the air allows on a clear night',k=>k.m.q<.1,'No mirror on the ground can do it here. Get rid of the air.']
  ],
  how:[
    ['θ ≈ 1.22 λ / D','The finest detail θ depends on the colour of the light λ and the width of the mirror D. Double the mirror and you see twice as sharp and catch four times as much light.',1],
    ['What ″ means','It’s an arcsecond. Hold up a one yen coin 4 km away and it looks about one arcsecond wide. The full Moon is 1,800 of them.'],
    ['Beating the air from the ground','Big telescopes shine a laser into the sky to make a fake star, watch how it wobbles, and bend a thin mirror hundreds of times a second to cancel the wobble. That’s left out here.'],
    ['What’s simplified','The planets are drawings, at their true size in the sky when they’re close to us. A bare eye is about three times worse than its width would allow, and that’s included.']
  ],
  artInk:'#ff9d8a',
  art(g,w,h,t=0){const S=SKY.sat,s=w*.92/S.w,gap=w*(.021+.012*(1+Math.cos(t*.9))),row=gap*.866;g.fillStyle='#ff9d8a';for(let j=0;j*row<h;j++)for(let i=0;i*gap<w+gap;i++){const X=(i+(j&1?.5:0))*gap,Y=j*row,x=(X-w*.5)/s,y=(Y-h*.6)/s;if(Math.abs(x)>26||Math.abs(y)>16)continue;const e=gap/s*.25,v=(S.at(x-e,y-e)+S.at(x+e,y-e)+S.at(x-e,y+e)+S.at(x+e,y+e))/4;if(v>.02){g.beginPath();g.arc(X,Y,gap*.56*Math.sqrt(v),0,TAU);g.fill()}}}
});

/* ---------- Star barcode ---------- */
const LINES={H:[656.3,486.1,434,410.2],He:[667.8,587.6,501.6,447.1],Na:[589.3],Ca:[422.7,396.8,393.4],Fe:[527,495.8,466.8,438.4,430.8]};
const STARS={A:{T:5800,v:0,e:['H','Na','Ca','Fe'],n:'the Sun'},B:{T:9600,v:0,e:['H'],n:'Vega, a hot young star'},C:{T:4600,v:12000,e:['Na','Ca','Fe'],n:'a galaxy full of old stars, running away from us'}};
const ELS=[['H','Hydrogen'],['He','Helium'],['Na','Sodium'],['Ca','Calcium'],['Fe','Iron']];
function hueOf(n){let r=0,g=0,b=0;if(n<440){r=(440-n)/60;b=1}else if(n<490){g=(n-440)/50;b=1}else if(n<510){g=1;b=(510-n)/20}else if(n<580){r=(n-510)/70;g=1}else if(n<645){r=1;g=(645-n)/65}else r=1;const f=n<420?.35+.65*(n-385)/35:n>690?.35+.65*(720-n)/30:1;return[r,g,b].map(q=>Math.round(255*Math.min(1,(.1+.88*Math.max(0,q))*clamp(f,.25,1))))}
const planck=(n,T)=>{const x=1.4388e7/(n*T);return(500/n)**5/(Math.exp(x)-1)};
const starLight=(q,n)=>{const z=1+q.v/299792,m=n/z;let v=planck(n,q.T)/Math.max(planck(400,q.T),planck(500,q.T),planck(700,q.T));for(const e of q.e)for(const l of LINES[e])v*=1-.86*Math.exp(-(((m-l)/(e==='H'?2.6:1.9))**2));return v};
const likeness=(a,b)=>{const A=new Set(a.e),B=new Set(b.e),all=new Set([...A,...B]);let same=0;all.forEach(e=>same+=A.has(e)&&B.has(e));return Math.max(0,(all.size?same/all.size:0)*.6+.2*clamp(1-Math.abs(Math.log(a.T/b.T))/.35,0,1)+.2*clamp(1-Math.abs(a.v-b.v)/6000,0,1))};
chapter({
  id:'rainbow',part:4,name:'Star barcode',ground:'#c9e265',ask:'How do we know what stars are made of?',
  lead:'Spread starlight into a rainbow and you’ll find thin dark gaps in it. Every kind of atom leaves its own pattern, like a barcode. Copy the top one by building a star underneath.',
  alt:'Two rainbows with dark lines, a mystery star above and yours below',stripAlt:'How bright each colour is, mystery star solid, yours dashed',
  picks:[['A','Star A'],['B','Star B'],['C','Star C']],
  sliders:{
    T:{label:'How hot',min:3000,max:12000,step:50,val:7500,fmt:v=>Math.round(v).toLocaleString('en')+' K'},
    v:{label:'Running away from us at',min:0,max:20000,step:100,val:0,fmt:v=>v<50?'standing still':Math.round(v).toLocaleString('en')+' km/s'}
  },
  buttons:ELS.map(([e,n],i)=>[n,k=>{k.m.on.has(e)?k.m.on.delete(e):k.m.on.add(e);k.m.dress()}]),
  live:k=>[['Match',Math.round(k.m.fit*100)+'%']],
  start(k){k.m={on:new Set(),fit:0,won:{}};k.m.dress=()=>{ELS.forEach(([e],i)=>{const b=document.querySelector(`[data-b="${i}"]`);if(b){b.classList.toggle('quiet',!k.m.on.has(e));b.setAttribute('aria-pressed',k.m.on.has(e))}})};setTimeout(k.m.dress)},
  draw(k){
    const{g,w,h}=fit(k.cv),q=STARS[k.pick],me={T:k.v.T,v:k.v.v,e:[...k.m.on]};k.m.fit=likeness(q,{...me,T:k.s.T,v:k.s.v});if(k.m.fit>.93)k.m.won[k.pick]=1;
    g.fillStyle=k.ground;g.fillRect(0,0,w,h);const P=Math.max(16,w*.03),n0=385,n1=720,bar=(q,y,H)=>{for(let x=P;x<w-P;x+=2){const n=n0+(x-P)/(w-2*P)*(n1-n0),[r,G,b]=hueOf(n),v=clamp(starLight(q,n),0,1)**.62;g.fillStyle=`rgb(${r*v|0},${G*v|0},${b*v|0})`;g.fillRect(x,y,2.2,H)}g.strokeStyle=INK;g.lineWidth=3;g.strokeRect(P,y,w-2*P,H)};
    const H=h*.29;word(g,k.m.won[k.pick]?q.n:'mystery star '+k.pick,P+6,h*.09,{size:16,bg:k.ground});bar(q,h*.15,H);bar(me,h*.52,H);word(g,'your star',P+6,h*.9,{size:16,bg:k.ground});
    const z=1+k.v.v/299792;if(w>=620)for(const[e,name]of ELS)if(k.m.on.has(e)){const x=P+(LINES[e][0]*z-n0)/(n1-n0)*(w-2*P);if(x<w-P-10)word(g,name,x,h*.48,{align:'center',size:13,bg:k.ground})}
  },
  strip(k){const q=STARS[k.pick],me={T:k.v.T,v:k.v.v,e:[...k.m.on]};plot(k.ch,{x0:385,x1:720,y0:-.03,y1:1.12,curves:[{f:x=>starLight(q,x),w:3},{f:x=>starLight(me,x),dash:[5,4],c:col.red}],xs:[[400,'violet'],[470,'blue'],[530,'green'],[580,'yellow'],[620,'orange'],[680,'red']]})},
  say(k){const f=k.m.fit;if(f>.93)return k.pick==='A'?'It’s the Sun! And there’s iron in it, which had to come from older stars that blew up before it was born.':k.pick==='B'?'It’s Vega, the bright blue-white star you can see overhead on summer nights.':'It’s a whole galaxy, and all its lines are pushed towards red. That push told us the universe is growing.';
    const q=STARS[k.pick],on=k.m.on,extra=[...on].some(e=>!q.e.includes(e)),miss=q.e.some(e=>!on.has(e));return extra?'One of your atoms makes a line that isn’t in the top barcode. Take it out.':miss?'Add atoms with the buttons. Look for dark lines on top that yours doesn’t have yet.':Math.abs(Math.log(k.s.T/q.T))>.08?'The atoms are right! Now the heat. Hot stars are bright at the blue end, cool ones at the red end.':'So close. The lines are slightly out of place. Is it moving?'},
  goals:[
    ['Work out star A',k=>!!k.m.won.A,'Four kinds of atom. Every line in yours should sit under a line in the top one. It’s about as hot as 5,800 K.'],
    ['Work out star B',k=>!!k.m.won.B,'Only one kind of atom shows, and it’s a very hot star.'],
    ['Work out star C',k=>!!k.m.won.C,'Get the atoms right first. Then slide the speed until the lines line up.']
  ],
  how:[
    ['Why atoms make lines','An atom can only soak up light of certain exact colours, set by how its electrons are arranged. So the missing colours name the atom, from any distance.'],
    ['Found in the Sun first','In 1868 astronomers saw a yellow line in sunlight that matched nothing on Earth. They named the new stuff helium, after the Greek word for the Sun. It took 27 years before anyone found it down here.'],
    ['z = Δλ / λ','When something runs away from you its light stretches and every line slides towards red, just like an ambulance sounds lower once it has passed. The size of the slide gives you the speed.',1],
    ['What’s simplified','Real stars have tens of thousands of lines, and helium barely shows in most of them. How dark a line is depends on heat as well as amount. Here every atom leaves lines of one fixed darkness.']
  ],
  art(g,w,h){const y=h*.42,H=h*.36,n=60;for(let i=0;i<n;i++){const m=390+i/n*320,[r,G,b]=hueOf(m);g.fillStyle=`rgb(${r},${G},${b})`;g.fillRect(i/n*w,y,w/n+1,H)}g.fillStyle=INK;for(const l of[410,434,486,527,589,656])g.fillRect((l-390)/320*w,y,w*(l===656||l===486?.018:.01),H);g.fillRect(0,y,w,h*.012);g.fillRect(0,y+H,w,h*.012)}
});

/* ---------- Winking star ---------- */
chapter({
  id:'shade',part:4,spot:'up',name:'Winking star',ground:'#ffd24d',ask:'How do you find a planet you can’t see?',
  lead:'Watch its star. If a planet crosses in front, the star gets a tiny bit dimmer, over and over, like a slow wink. Most of the planets we know were found this way.',
  alt:'A planet crossing the face of a star',stripAlt:'The brightness of the star against time',
  sliders:{
    p:{label:'Size of the planet',min:-.4,max:1.2,step:.005,val:.7,fmt:v=>{const r=10**v;return r<.7?'like Mars':r<1.3?'like Earth':r<2.6?'a super-Earth':r<6?'like Neptune':r<13?'like Jupiter':'bigger than Jupiter'},hole:1},
    d:{label:'How far from its star',min:-1.7,max:.7,step:.005,val:-1,fmt:v=>{const q=10**v;return q<.095?big(q*149.6)+' million km':sig(q,2)+' × ours'}},
    i:{label:'Tilt of its path',min:0,max:4,step:.01,val:0,fmt:v=>v<.005?'edge on':v.toFixed(2)+'°'}
  },
  live:k=>[['Star dims by',k.m.dip?(k.m.dip*100<.1?(k.m.dip*100).toFixed(4):(k.m.dip*100).toFixed(2))+'%':'nothing'],['Winks every',yearOf(k.m.year)],['Each wink lasts',k.m.dip?time(k.m.dur):'–']],
  start(k){k.m={dip:0,year:1,dur:1,ph:-.5}},
  draw(k){
    const{g,w,h}=fit(k.cv),rp=10**k.v.p/109.1,a=10**k.v.d*215,b=a*Math.sin(k.v.i*Math.PI/180),R=h*.36,cx=w*.5,cy=h*.5,m=k.m;m.b=b;m.year=Math.sqrt(10**(3*k.v.d));const hit=b<1+rp;m.dip=hit?rp*rp*clamp((1+rp-b)/(2*rp),0,1):0;m.dur=hit?m.year*YEAR/(Math.PI*a)*Math.sqrt(Math.max(.0004,(1+rp)**2-b*b)):0;
    m.ph+=k.dt*.34;if(m.ph>1.9)m.ph=-1.9;g.fillStyle=k.ground;g.fillRect(0,0,w,h);engrave(g,w,h,{gap:h/28,weight:1.3});
    const near=Math.min(R*2.4,cy-20),by=clamp(b,0,near/R)*R,x=cx+m.ph*R*1.5,y=cy+by;m.x=(x-cx)/R;
    sunburst(g,cx,cy,R*1.02,34,RED,k.t*.02);disc(g,cx,cy,R*1.04,k.ground);disc(g,cx,cy,R,'#fff');ring(g,cx,cy,R,4);
    g.strokeStyle=INK;g.lineWidth=2;g.setLineDash([4,8]);g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();g.setLineDash([]);const r=Math.max(2.2,rp*R);disc(g,x,y,r+3,Math.hypot(x-cx,y-cy)<R?'#fff':k.ground);disc(g,x,y,r);if(r<9)ring(g,x,y,18,2.5,RED);
    if(!hit)word(g,b*R>near?'it passes far below, out of the picture':'it misses',cx,h-20,{align:'center',size:16,bg:k.ground});
  },
  strip(k){const m=k.m,rp=10**k.v.p/109.1,top=Math.max(m.dip,8.4e-5)*1.6,W=Math.sqrt(Math.max(.02,(1+rp)**2-m.b*m.b)),noise=x=>{const v=Math.sin(x*127.1+7)*43758.5;return(v-Math.floor(v)-.5)*5e-5},f=x=>{const d=Math.hypot(x,m.b),q=d>1+rp?0:d<1-rp?rp*rp:rp*rp*(1+rp-d)/(2*rp);return 1-q};
    plot(k.ch,{x0:-2.85,x1:2.85,y0:1-top,y1:1+top*.25,at:clamp(m.x,-2.85,2.85),curves:[{f:x=>f(x)+noise(Math.round(x*40)),c:col.soft,w:1.5},{f,w:3}],ys:[[1,'full brightness']],xs:[[0,'planet in front']]})},
  say(k){const d=k.m.dip,r=10**k.s.p;return!d?'It never crosses the star from where we’re standing, so we’d never know. That’s true for most planets out there.':d>.008?'A dip of about one percent, or more. You can catch a giant like this with a telescope in a garden.':d<1e-4?'Less than one part in ten thousand. It’s like watching a flea crawl across a car’s headlight. The Kepler telescope went to space to do this.':'Clear enough from space. Watch for three winks, evenly spaced, and you’ve found a planet.'},
  goals:[
    ['Find a giant: dim the star by at least 1%',k=>k.m.dip>=.01,'How big is Jupiter next to the Sun? About a tenth as wide.'],
    ['Find a twin of the Earth, with a year of about 365 days',k=>k.m.dip>0&&Math.abs(10**k.s.p-1)<.12&&Math.abs(k.m.year-1)<.05,'Size 1, distance 1, and hardly any tilt.'],
    ['Tilt a planet as far out as ours by less than half a degree and still lose it',k=>k.s.i<.5&&k.m.dip===0&&k.s.d>-.05&&k.s.d<.05,'At our distance the Sun is only half a degree wide.']
  ],
  how:[
    ['dip = (r / R)²','The star loses as much light as the area the planet covers. Jupiter is a tenth as wide as the Sun, so it blocks a hundredth of the light.',1],
    ['Lots of eyes on lots of stars','From far away, the chance of the Earth lining up with the Sun is about 1 in 200. So Kepler stared at 150,000 stars at once for four years and found more than 2,700 planets.'],
    ['Smelling the air','During a wink, a little starlight shines through the planet’s air on its way to us. Its barcode shows what’s in there. The Webb telescope has found carbon dioxide and water this way.'],
    ['What’s simplified','The star is a copy of the Sun and evenly bright. Real stars are dimmer at the edge and have spots, which make fake winks.']
  ],
  art(g,w,h){const x=w*.5,y=h*.62,R=Math.min(w,h)*.25;sunburst(g,x,y,R,26);disc(g,x,y,R,'#fff');ring(g,x,y,R,w*.012);[-.55,-.1,.35].forEach((q,i)=>disc(g,x+q*R,y+R*.18,R*(i===2?.17:.15),i===2?INK:'#c9c3b4'));}
});

/* ---------- Thumb ---------- */
chapter({
  id:'thumb',part:4,name:'Thumb',ground:'#9fdcd2',ask:'How do you measure how far a star is?',
  lead:'Hold up your thumb, shut one eye, then the other. It jumps. The nearer it is, the bigger the jump. Astronomers do the same with stars, using both sides of the Earth’s path as their two eyes.',
  alt:'Two viewpoints looking at one near object against a far background',stripAlt:'Size of the jump against distance',
  picks:[['eye','Your thumb'],['star','A star']],
  sliders:{
    a:{label:'Distance to your thumb',min:-1,max:1,step:.005,val:-.5,fmt:v=>len(10**v),on:['eye']},
    b:{label:'Distance to the star',min:.6,max:6,step:.005,val:1.4,fmt:v=>big(10**v)+' light-years',on:['star']}
  },
  buttons:[['Hold still',k=>{k.m.hold=!k.m.hold;k.press(0,k.m.hold?'Blink':'Hold still')}]],
  live:k=>[['It jumps by',k.pick==='eye'?sig(k.m.j*57.3,2)+'°':k.m.j*206265>=.1?(k.m.j*206265).toFixed(2)+'″':big(k.m.j*206265)+'″'],['Your eyes are',k.pick==='eye'?'6.5 cm apart':'300 million km apart']],
  start(k){k.m={j:.1,c:0,hold:false}},
  draw(k){
    const{g,w,h}=fit(k.cv),eye=k.pick==='eye',small=w<620,dist=eye?10**k.v.a:10**k.v.b,j=k.m.j=eye?2*Math.atan(.0325/dist):2/(63241*dist),m=k.m;if(!m.hold)m.c+=k.dt;const side=eye?(Math.floor(m.c/.8)%2?1:-1):Math.sin(m.c*2);
    g.fillStyle=k.ground;g.fillRect(0,0,w,h);const cut=w*(small?.42:.4);
    /* from above */
    const u=eye?clamp((k.v.a+1)/2,0,1):clamp((k.v.b-.6)/5.4,0,1),x=cut*.5,y0=h*.86,ty=y0-h*(.2+.46*u),B=cut*.24;g.strokeStyle=INK;
    for(const s of[-1,1]){const on=eye?s===side:s===Math.sign(side);g.lineWidth=on?4:1.5;g.strokeStyle=on?RED:INK;const X=x+s*B,k2=(8-ty)/(ty-y0);g.beginPath();g.moveTo(X,y0);g.lineTo(x+(x-X)*k2*1,8);g.stroke()}
    if(eye){for(const s of[-1,1]){disc(g,x+s*B,y0,15,k.ground);g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.ellipse(x+s*B,y0,17,11,0,0,TAU);g.fill();g.stroke();s===side?disc(g,x+s*B,y0-3,6):(g.fillStyle=INK,g.fillRect(x+s*B-16,y0-1.5,32,3))}thumb(g,x,ty,26)}
    else{sunburst(g,x,y0,10,12);disc(g,x,y0,10,'#ffd84a');g.setLineDash([4,6]);g.lineWidth=2;g.strokeStyle=INK;g.beginPath();g.ellipse(x,y0,B,h*.055,0,0,TAU);g.stroke();g.setLineDash([]);disc(g,x+side*B,y0+Math.cos(m.c*2)*h*.055,8);star5(g,x,ty,17,RED)}
    word(g,'from above',10,16,{size:13,bg:k.ground});word(g,eye?'you':'us, going round the Sun',x,h-13,{align:'center',size:13,bg:k.ground});
    /* what you see */
    g.save();g.beginPath();g.rect(cut,0,w-cut,h);g.clip();g.fillStyle=eye?'#fff':INK;g.fillRect(cut,0,w-cut,h);const vx=cut+(w-cut)/2,W=w-cut;
    if(eye){for(let i=0;i<14;i++){const X=cut+i*W/13,H=h*(.2+.32*BLOBS[i][0]);g.fillStyle=INK;g.fillRect(X-W/30,h*.72-H,W/17,H);g.fillStyle='#ffd84a';for(let q=0;q<5;q++)if(BLOBS[i*5+q][1]>.4)g.fillRect(X-W/60+(q%2)*W/40-W/120,h*.72-H+12+q*H/6,W/90,H/12)}g.fillStyle=INK;g.fillRect(cut,h*.72,W,3);const px=vx+side*-Math.tan(Math.min(j,1.1)/2)*W*.75;thumb(g,px,h*.66,clamp(h*.16/dist*.5,16,h*.34))}
    else{for(let i=0;i<110;i++){const b=BLOBS[i+60];disc(g,cut+b[0]*W,b[1]*h,.7+1.6*BLOBS[i][0]**3,CREAM)}const amp=Math.min(W*.4,j*206265*W*.24),px=vx-side*amp;if(amp>3){g.strokeStyle=CREAM;g.setLineDash([3,6]);g.lineWidth=1.5;g.beginPath();g.moveTo(vx-amp,h*.5);g.lineTo(vx+amp,h*.5);g.stroke();g.setLineDash([])}star5(g,px,h*.5,16,RED)}
    g.restore();g.fillStyle=INK;g.fillRect(cut,0,3,h);word(g,'what you see',cut+14,16,{size:13,bg:eye?'#fff':INK,c:eye?INK:CREAM});
  },
  strip(k){if(k.pick==='eye')plot(k.ch,{x0:-1,x1:1,y0:0,y1:38,at:k.v.a,curves:[{f:x=>2*Math.atan(.0325/10**x)*57.3,w:3}],xs:[[-1,'10 cm'],[-.52,'30 cm'],[0,'1 m'],[.48,'3 m'],[1,'10 m']],ys:[[10,'your fist is 10° wide']]});
    else plot(k.ch,{x0:.6,x1:6,y0:-6,y1:.6,at:k.v.b,curves:[{f:x=>Math.log10(2/63241*206265)-x,w:3}],xs:[[.628,'nearest star'],[2,'100 ly'],[3,'1,000 ly'],[4,'10,000 ly'],[5,'100,000 ly'],[6,'a million ly']],ys:[[0,'1″: a coin 4 km away'],[-3,'0.001″: a person on the Moon'],[-4.4,'the best we can do',col.red]]})},
  say(k){const j=k.m.j*206265;if(k.pick==='eye')return 10**k.s.a>.55&&10**k.s.a<.75?'Arm’s length. It jumps by about six degrees, twelve times the width of the Moon. Try it for real!':10**k.s.a<.25?'Up close it leaps. Your brain uses this all the time to judge how far things are.':'Further away the jump gets smaller. That’s the whole trick: measure the jump and you know the distance.';
    return j>1.4?'Proxima, the nearest star after the Sun, and even that jumps less than the width of a coin seen from 2 km away. No wonder people used to say the stars don’t move.':j>.002?'Too small to notice, but telescopes in space can measure it without trouble.':j>8e-5?'The Gaia spacecraft measured tiny jumps like this for well over a billion stars. That gave us our first real map of the galaxy.':'Too far. The jump is lost, even for Gaia. For anything this distant we need other tricks.'},
  goals:[
    ['Hold your thumb at arm’s length',k=>k.pick==='eye'&&10**k.s.a>.55&&10**k.s.a<.75,'That’s about 60 to 70 cm.'],
    ['Find the nearest star, 4.2 light-years away',k=>k.pick==='star'&&Math.abs(10**k.s.b-4.25)<.2,'Pick A star, then slide it in as close as it goes, nearly.'],
    ['Put a star so far away that nobody can measure its jump',k=>k.pick==='star'&&k.m.j*206265<4e-5,'Watch for the red line on the chart.']
  ],
  how:[
    ['distance = gap / jump','Works for any small angle, if you measure it in radians. Astronomers named a unit after it: a parsec is how far away a star is when it shifts by one arcsecond either side. That’s 3.26 light-years.',1],
    ['It took 2,000 years','The ancient Greeks looked for the jump and couldn’t find it. Some said that proved the Earth stands still. Friedrich Bessel finally measured one in 1838. The Greeks’ reasoning was fine. The stars were just much further away than anyone dared to think.'],
    ['What’s simplified','The jumps of stars are drawn thousands of times too big. The far background is treated as fixed, though those stars jump a tiny bit too.']
  ],
  art(g,w,h){const x=w*.5,y=h*.95;g.lineWidth=w*.014;for(const s of[-1,1]){g.strokeStyle=s<0?RED:INK;g.beginPath();g.moveTo(x+s*w*.24,y);g.lineTo(x-s*w*.2,h*.36);g.stroke()}thumb(g,x,h*.74,w*.17);for(const s of[-1,1]){g.globalAlpha=.9;ring(g,x+s*w*.24,h*.9,w*.05,w*.014);disc(g,x+s*w*.24,h*.9,w*.02);g.globalAlpha=1}}
});
function thumb(g,x,y,s){g.fillStyle=INK;g.beginPath();g.roundRect(x-s*.42,y-s,s*.84,s*2.1,s*.42);g.fill();g.fillStyle='#ffc9a3';g.beginPath();g.roundRect(x-s*.42+3,y-s+3,s*.84-6,s*2.1-6,s*.38);g.fill();g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=Math.max(1.5,s*.05);g.beginPath();g.roundRect(x-s*.24,y-s*.84,s*.48,s*.62,s*.22);g.fill();g.stroke()}
function star5(g,x,y,r,c=INK){g.fillStyle=c;g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.42:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.fill()}

/* ---------- Hidden light ---------- */
const BANDS=[[-9.3,'X-rays','Chandra, in space',0],[-7.7,'Ultraviolet','Hubble, in space',0],[-6.25,'Light you can see','your own eyes',1],[-5.5,'Near infrared','Webb, in space',.5],[-4,'Far infrared','Herschel, in space',0],[-2.7,'Millimetre waves','ALMA, on a high desert',.6],[-.7,'Radio','big dishes on the ground',1]];
const bandOf=u=>u<-8?BANDS[0]:u<-6.42?BANDS[1]:u<-6.13?BANDS[2]:u<-4.7?BANDS[3]:u<-3.4?BANDS[4]:u<-2?BANDS[5]:BANDS[6];
const hump=(u,c,w)=>Math.exp(-(((u-c)/w)**2)),step=(u,a,b)=>{const t=clamp((u-a)/(b-a),0,1);return t*t*(3-2*t)};
const airLets=u=>clamp(step(u,-6.55,-6.42)*(1-step(u,-5.95,-5.6))+.55*hump(u,-5.65,.09)+.45*hump(u,-5.42,.07)+.6*hump(u,-4.98,.1)+step(u,-3.3,-2.2)*(1-step(u,1.2,1.6)),0,1);
chapter({
  id:'hidden',part:4,name:'Hidden light',ground:'#f3b6d3',ask:'What can’t your eyes see?',
  lead:'Your eyes catch only a sliver of all the light there is. Here’s one patch of sky. Change the kind of light you look with, and different things come out of hiding.',
  alt:'The same patch of sky seen in different kinds of light',stripAlt:'How much of each kind of light gets through the air to the ground',
  sliders:{u:{label:'Kind of light',min:-10,max:0,step:.01,val:-6.27,fmt:v=>bandOf(v)[1]}},
  buttons:[['Your eyes',k=>k.set('u',-6.27)],['Webb',k=>k.set('u',-5.45)],['Chandra',k=>k.set('u',-9.3)]],
  live:k=>[['Each wave is',len(10**k.v.u)+' long'],['See it with',bandOf(k.v.u)[2]]],
  start(k){k.m={}},
  draw(k){
    const{g,w,h}=fit(k.cv),u=k.v.u,s=Math.min(h,w*.75),cx=w*.48,cy=h*.52,m=k.m;g.fillStyle=INK;g.fillRect(0,0,w,h);
    const star=m.star=step(u,-7.6,-6.7)*(1-step(u,-5.2,-4.4)),thick=m.thick=1-step(u,-6.1,-5.45),baby=m.baby=step(u,-5.95,-5.5)*(1-step(u,-4.7,-4.1)),glow=m.glow=step(u,-5,-4.2)*(1-step(u,-2.5,-1.6)),hole=m.hole=1-step(u,-8.6,-8),jet=m.jet=step(u,-2.4,-1.3),gas=step(u,-1.1,-.75);
    const cloud=(f,c,al)=>{if(al<.02)return;g.globalAlpha=al;for(let i=0;i<26;i++){const b=BLOBS[i+300],a=b[1]*TAU,r=s*.27*Math.sqrt(b[0]);disc(g,cx+Math.cos(a)*r*1.35,cy+Math.sin(a)*r*.8,s*(.07+.08*BLOBS[i+330][0])*f,c)}g.globalAlpha=1};
    for(let i=0;i<170;i++){const b=BLOBS[i+500];g.globalAlpha=star*(.35+.65*b[0]);disc(g,b[1]*w,BLOBS[i+20][1]*h,.8+2.1*BLOBS[i+100][0]**2,CREAM)}g.globalAlpha=1;
    if(gas>.02){g.globalAlpha=gas*.7;for(let i=0;i<16;i++){g.strokeStyle=k.ground;g.lineWidth=2.5;g.beginPath();for(let x=0;x<=w;x+=12)g.lineTo(x,h*(i+.5)/16+Math.sin(x*.012+i*.9+k.t*.4)*h*.03);g.stroke()}g.globalAlpha=1}
    cloud(1,'#2b2820',thick);
    if(glow>.02){cloud(1,RED,glow);cloud(.55,'#ffd84a',glow)}
    g.globalAlpha=baby;for(let i=0;i<24;i++){const b=BLOBS[i+640],a=b[1]*TAU,r=s*.24*Math.sqrt(b[0]),x=cx+Math.cos(a)*r*1.3,y=cy+Math.sin(a)*r*.75;star5(g,x,y,s*(.012+.02*BLOBS[i+40][0]),i%3?'#ffd84a':'#fff')}g.globalAlpha=1;
    const X=cx+s*(w<620?.4:.62),Y=h*.3;if(hole>.02){g.globalAlpha=hole;for(let i=0;i<5;i++)ring(g,X,Y,s*(.035+.02*i+.008*Math.sin(k.t*3-i)),5-i,k.ground);disc(g,X,Y,s*.028,'#fff');for(let i=0;i<14;i++){const b=BLOBS[i+700];disc(g,b[0]*w,b[1]*h,s*.007,k.ground)}g.globalAlpha=1}
    if(jet>.02){g.globalAlpha=jet;g.fillStyle=k.ground;for(const q of[1,-1]){g.beginPath();g.moveTo(X,Y);g.quadraticCurveTo(X+q*s*.06,Y+q*s*.1,X+q*s*.2,Y+q*s*.2);g.quadraticCurveTo(X+q*s*.02,Y+q*s*.18,X,Y);g.fill();disc(g,X+q*s*.17,Y+q*s*.18,s*.05,k.ground)}disc(g,X,Y,s*.012,'#fff');g.globalAlpha=1}
    const lab=(t,x,y,al)=>{if(al>.6)word(g,t,x,y,{align:'center',size:15,c:INK,bg:k.ground})};const ly=w<620?-.42:.34;lab('newborn stars',cx,cy+s*(w<620?-.36:.3),baby);lab('warm dust',cx,cy+s*ly,glow);lab('a dark cloud. What’s in it?',cx,cy+s*ly,Math.min(thick,star)*1.0);lab('hot gas falling into a black hole',X,Y+s*.17,hole);lab('jets from the same black hole',X,Y+s*.28,jet);
  },
  strip(k){plot(k.ch,{x0:-10,x1:0,y0:-.04,y1:1.3,at:k.v.u,curves:[{f:airLets,w:3}],xs:[[-9.4,'X-rays'],[-7.6,'ultraviolet'],[-6.3,'visible'],[-4.6,'infrared'],[-2.6,'millimetre'],[-.6,'radio']],ys:[[1,'reaches the ground'],[0,'stopped by the air']]})},
  say(k){const n=bandOf(k.s.u)[1];return{'X-rays':'Only the most violent things shine in X-rays. That speck is gas at millions of degrees, just before it falls into a black hole.','Ultraviolet':'Hot young stars shine here. The air blocks most of it, which is lucky, because it burns your skin.','Light you can see':'This is all you ever see. The dark patch looks like a hole in the sky, but it’s a cloud of dust in the way.','Near infrared':'The dust turns clear, and there they are: baby stars, still wrapped in the cloud they’re made of.','Far infrared':'Now the dust itself glows. It’s far below freezing, and even that’s warm enough to shine in this light.','Millimetre waves':'The coldest dust and gas. This is how you spot stars and planets before they’ve finished forming.','Radio':'Long, lazy waves that pass through everything. The black hole is shooting out two jets bigger than its whole galaxy.'}[n]},
  goals:[
    ['Find the baby stars hiding in the cloud',k=>k.m.baby>.85,'You need light that slips through dust. Try the Webb telescope’s.'],
    ['Find the black hole',k=>k.m.hole>.85,'Its gas is millions of degrees hot. Very hot things shine in very short waves.'],
    ['Make the dust itself light up',k=>k.m.glow>.95,'Cold things shine in long waves. Go past Webb’s light.']
  ],
  how:[
    ['λ<sub>max</sub> × T = 2.9 mm·K','The hotter something is, the shorter its waves. The Sun peaks in light you can see. You’re about 310 K, so you glow too, in infrared, at a hundredth of a millimetre.',1],
    ['Why go to space','The air lets through visible light, some infrared and radio, and stops the rest. So telescopes for X-rays or far infrared have to leave the Earth.'],
    ['What’s simplified','This patch of sky is made up. Everything in it is real somewhere, but not all in one place. The colours are chosen, because these kinds of light have no colour. The chart of the air is a rough sketch.']
  ],
  art(g,w,h){for(let i=0;i<5;i++){const y=h*(.42+i*.12),l=w*(.03*2.05**i);g.strokeStyle=i===1?RED:INK;g.lineWidth=w*.017;g.lineJoin='round';g.beginPath();for(let x=-4;x<=w+4;x+=2)g.lineTo(x,y+Math.sin(x/l*TAU)*h*.035);g.stroke()}}
});
