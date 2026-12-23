/* The planets wall: jumping, distances, the Moon, seasons, a place to live, and falling rocks. */
const CREAM='#f6f1e4';
/* halve a disc into a lit and a dark side; the light comes from the left */
function halfLit(g,x,y,r,lit='#fff',dark=INK,turn=0){g.save();g.translate(x,y);g.rotate(turn);disc(g,0,0,r,lit);g.fillStyle=dark;g.beginPath();g.arc(0,0,r,-Math.PI/2,Math.PI/2);g.fill();g.strokeStyle=INK;g.lineWidth=Math.max(1.5,r*.05);g.beginPath();g.arc(0,0,r,0,TAU);g.stroke();g.restore()}
function sunburst(g,x,y,R,n=20,c=RED,t=0){g.fillStyle=c;g.beginPath();for(let i=0;i<n*2;i++){const a=i/n*Math.PI+t,r=i%2?R*1.12:R*1.42;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.fill()}

/* ---------- Jump ---------- */
const WORLDS={
  moon:['the Moon',1.62,2380,'No air, so nothing slows you. The Apollo astronauts found that hopping was easier than walking.'],
  mars:['Mars',3.71,5030,'Three times the jump you get at home. A basketball hoop here would need to be a lot higher.'],
  earth:['Earth',9.81,11186,'Home. A good jump gets you about as high as a kitchen chair.'],
  jupiter:['Jupiter',24.8,59500,'There’s no ground to stand on, just cloud. If there were, you’d barely leave it.'],
  pluto:['Pluto',.62,1210,'So small that you could jump over a house and have time to look around.'],
  comet:['a comet',.00017,.9,'Comet 67P is 4 km across. The lander Philae bounced off it and floated for almost two hours before it came down again.']
};
chapter({
  id:'jump',part:3,name:'Jump',ground:'#ffa98f',ask:'How high could you jump on the Moon?',
  lead:'Your legs stay the same. The ground under you doesn’t. Pick a world, set how hard you push off, and jump.',
  alt:'An astronaut jumping next to a height ruler',stripAlt:'Height against time for the jump, with the same jump on Earth dashed',
  picks:[['moon','Moon'],['mars','Mars'],['earth','Earth'],['jupiter','Jupiter'],['pluto','Pluto'],['comet','A comet']],
  sliders:{v:{label:'How hard you push off',min:.3,max:4.2,step:.05,val:2.7,fmt:v=>v<1?'a little hop':v<2.3?'a small jump':v<3?'a good jump':v<3.8?'a great jump':'a world record'}},
  buttons:[['Jump',k=>{k.m.t=0;k.m.on=true;k.m.v=k.s.v}]],
  live:k=>{const w=WORLDS[k.pick],v=k.m.on||k.m.t?k.m.v:k.s.v,off=v>w[2],T=2*v/w[1];return[['Highest',off?'no limit':len(v*v/2/w[1])],['In the air',off?'for ever':time(T)],['Scales would show',(q=>q<1?sig(q*1e3,2)+' g':big(q)+' kg')(40*w[1]/9.81)]]},
  start(k){k.m={t:0,on:false,v:2.7,H:6.4,best:0,air:0,away:false}},
  change(k){k.m.t=0;k.m.on=false},
  draw(k){
    const{g,w,h}=fit(k.cv),W=WORLDS[k.pick],m=k.m,v=m.on||m.t?m.v:k.s.v,off=v>W[2],T=2*v/W[1],peak=off?60:v*v/2/W[1],rate=off?8:Math.max(1,T/7);
    if(m.on){m.t+=k.dt*rate;if(!off&&m.t>=T){m.on=false;m.t=T;m.best=Math.max(m.best,peak);m.air=Math.max(m.air,T)}if(off&&m.t>40){m.on=false;m.away=true}}
    const y=off?v*m.t:Math.max(0,v*m.t-W[1]*m.t*m.t/2),want=clamp(Math.max(6.4,peak*1.35+1.6),3,off?80:9e4);m.H+=(want-m.H)*(1-Math.exp(-k.dt*4));
    const base=h*.86,s=base*.96/m.H,cx=w*.44;g.fillStyle=k.ground;g.fillRect(0,0,w,h);
    /* ground */
    g.fillStyle=INK;const R=W[2]<2?h*1.1:k.pick==='moon'||k.pick==='pluto'?h*4:h*12;g.beginPath();g.arc(cx,base+R,R,0,TAU);g.fill();
    g.save();g.clip();g.strokeStyle=k.ground;g.lineWidth=1.6;for(let i=1;i<9;i++){g.beginPath();g.arc(cx,base+R+i*h*.022*(1+i*.12),R,0,TAU);g.stroke()}g.restore();
    /* ruler */
    const step=[.5,1,2,5,10,20,50,100,1e3,5e3,1e4,2e4].find(q=>q*s>h*.1)||5e4;for(let q=0;q<m.H*.92;q+=step){const yy=base-q*s;g.fillStyle=INK;g.fillRect(w*.06,yy-1,q?24:40,2);if(q)word(g,len(q),w*.06+32,yy,{size:14})}g.fillRect(w*.06,base-m.H*.92*s,3,m.H*.92*s);
    /* a door and a house for scale */
    const hx=cx+Math.max(w*.17,s*3.2),hs=s;if(s>2.2){g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.moveTo(hx-2.6*hs,base);g.lineTo(hx-2.6*hs,base-2.8*hs);g.lineTo(hx,base-5*hs);g.lineTo(hx+2.6*hs,base-2.8*hs);g.lineTo(hx+2.6*hs,base);g.closePath();g.fill();g.stroke();g.fillStyle=RED;g.fillRect(hx-.45*hs,base-2*hs,.9*hs,2*hs);if(s*5<h*.9)word(g,'a house',hx,base-5*hs-14,{align:'center',size:14,bg:k.ground})}
    if(!off){const yy=base-peak*s;g.setLineDash([7,6]);g.strokeStyle=RED;g.lineWidth=3;g.beginPath();g.moveTo(cx-60,yy);g.lineTo(cx+60,yy);g.stroke();g.setLineDash([])}
    const size=Math.max(26,1.5*s),fy=base-y*s-size*.46;astronaut(g,cx,m.on?fy:fy+(Math.sin(k.t*2)*.5+.5)*1.5,size,{vis:k.ground});
    if(rate>1.05&&m.on)word(g,'shown '+Math.round(rate)+' times faster',cx,h*.94,{align:'center',size:14,c:k.ground});
  },
  strip(k){const W=WORLDS[k.pick],m=k.m,v=m.on||m.t?m.v:k.s.v,off=v>W[2],T=off?40:2*v/W[1],p=off?v*40:v*v/2/W[1],hh=g=>x=>{const y=v*x-g*x*x/2;return y<-.001?NaN:y};
    plot(k.ch,{x0:0,x1:T,y0:0,y1:p*1.18,at:m.t||m.on?Math.min(m.t,T):null,curves:[{f:hh(9.81),dash:[6,5],c:col.soft},{f:hh(off?0:W[1]),w:3}],xs:[0,.25,.5,.75,1].map(q=>[q*T,q?time(q*T):'jump']),ys:[[p,off?'':len(p)]]})},
  say(k){const W=WORLDS[k.pick],v=k.s.v;if(v>W[2])return'Goodbye! On a comet this small, a jump beats gravity and you never come back down.';return W[3]},
  goals:[
    ['Jump over a house, 5 metres or more',k=>k.m.best>=5,'Pick somewhere with weak gravity, push harder than usual, then press Jump and wait until you land.'],
    ['Stay in the air for more than 10 seconds',k=>k.m.air>=10,'Pluto pulls 16 times more gently than the Earth.'],
    ['Jump off a world and never come back',k=>k.m.away,'You need a very small world. Which one on the list is only 4 km wide?']
  ],
  how:[
    ['height = v² / 2g','v is how fast you leave the ground and g is how hard the world pulls. Your legs give you about the same v everywhere, so halve the gravity and you go twice as high.',1],
    ['Why worlds pull differently','Gravity at the surface depends on how much stuff a world has and how far you are from its middle. Saturn has 95 times the mass of the Earth, yet at the top of its clouds you’d weigh about the same, because it’s so puffed up.'],
    ['What’s simplified','No spacesuit. A real one can weigh more than you do, which is why the Apollo jumps were small. The comet’s gravity is an average: 67P is shaped like a rubber duck, so it changes as you walk around.']
  ],
  art(g,w,h,t=0){const b=h*.9,u=w*.5,y=Math.abs(Math.sin(t*1.1))*h*.34;g.fillStyle=INK;g.beginPath();g.arc(u,b+w*1.5,w*1.5,0,TAU);g.fill();g.save();g.clip();g.strokeStyle='#ffa98f';g.lineWidth=w*.006;for(let i=1;i<7;i++){g.beginPath();g.arc(u,b+w*1.5+i*w*.02,w*1.5,0,TAU);g.stroke()}g.restore();
    g.strokeStyle=RED;g.lineWidth=w*.012;g.setLineDash([w*.03,w*.025]);g.beginPath();g.moveTo(u-w*.2,b-h*.52);g.lineTo(u+w*.2,b-h*.52);g.stroke();g.setLineDash([]);astronaut(g,u,b-y-w*.085,w*.2,{vis:'#ffa98f'})}
});

/* ---------- Far apart ---------- */
const SOLAR=[['the Sun',0,1,0],['Mercury',41.6,.0035,3.2],['Venus',77.7,.0087,6],['the Earth',107.5,.00917,8.3],['Mars',163.7,.00488,12.7],['Jupiter',559,.1005,43.2],['Saturn',1025,.0837,79.3],['Uranus',2061,.0365,159],['Neptune',3231,.0354,250]];   // distance and width in Suns, light travel in minutes
const BALL=[[.012,'a marble'],[.043,'a golf ball'],[.068,'a tennis ball'],[.08,'an orange'],[.24,'a basketball'],[.65,'a gym ball'],[1.2,'a small car'],[2.2,'a tall door']];
const bit=m=>m<.01?sig(m*1e3,2)+' mm':len(m);
const ballName=d=>BALL.filter(b=>Math.abs(Math.log(b[0]/d))<.2).sort((a,b)=>Math.abs(Math.log(a[0]/d))-Math.abs(Math.log(b[0]/d)))[0]?.[1];   // nothing if no ball is close
chapter({
  id:'far',part:3,name:'Far apart',ground:'#8fd0ff',ask:'How empty is the solar system?',
  lead:'Books squash the planets together so they fit on the page. Here nothing is squashed. Shrink the Sun until you can hold it, then walk to the planets.',
  alt:'A straight road through a scale model of the solar system',stripAlt:'All the planets on one line at their true distances, with your position',
  sliders:{
    d:{label:'Make the Sun as big as',min:-2,max:.36,step:.005,val:-1.097,fmt:v=>[ballName(10**v),len(10**v)].filter(Boolean).join(', ')},
    x:{label:'Walk away from it',min:0,max:1,step:.0005,val:0,fmt:(v,k)=>v<.0005?'you’re at the Sun':len(3231*v*v*(k?10**k.s.d:.08))}
  },
  buttons:[['Next planet',k=>{const at=3231*k.s.x**2,n=SOLAR.find(p=>p[1]>at+1.5)||SOLAR[0];k.m.go=Math.sqrt(n[1]/3231)}]],
  live:k=>{const S=10**k.v.d,q=3231*k.v.x**2,at=q<.01?0:q,n=SOLAR.find(p=>p[1]>at+.5);return[['You’ve walked',at?len(at*S):'0 m'],[n?'To '+n[0]:'Next star',n?len((n[1]-at)*S):len(2.88e7*S)],['Light gets here in',time(at/107.5*499)]]},
  start(k){k.m={go:null,seen:new Set()}},
  change(k,n){if(n==='x'&&!k.m.auto)k.m.go=null},
  drag(k,x,y,w){const n=performance.now();if(k.m.last&&n-k.m.last[1]<120){const at=3231*k.s.x**2-(x-k.m.last[0])/w*30;k.set('x',Math.sqrt(clamp(at,0,3231)/3231))}k.m.last=[x,n]},
  draw(k){
    if(k.m.go!=null){const d=k.m.go-k.s.x;k.m.auto=true;if(Math.abs(d)<.0006){k.s.x=k.v.x=k.m.go;k.set('x',k.m.go);k.s.x=k.m.go;k.m.go=null}else k.set('x',k.s.x+Math.sign(d)*Math.max(.0005,Math.min(.006,Math.abs(d)*.12)));k.m.auto=false}
    const{g,w,h}=fit(k.cv),at=3231*k.v.x**2,S=10**k.v.d,s=Math.min(w/Math.max(3,1.2+w/420),h*.48),view=w/s,cx=w*.5,cy=h*.5;   // s: the Sun's width in pixels; view: how many Suns wide the window is
    g.fillStyle=k.ground;g.fillRect(0,0,w,h);const off=-((at*s)%(s*.5));
    engrave(g,w,h,{gap:h/22,weight:1.5});g.fillStyle=k.ground;g.fillRect(0,cy-h*.27,w,h*.54);
    g.fillStyle=INK;g.fillRect(0,cy+h*.27,w,3);for(let i=-1;i<view*2+2;i++)g.fillRect(off+i*s*.5,cy+h*.27,2,12);
    let near=null;for(const p of SOLAR){const X=cx+(p[1]-at)*s,r=p[2]*s/2;if(Math.abs(p[1]-at)<.6)near=p;if(X<-r-200||X>w+r+200)continue;
      if(p[0]==='the Sun'){sunburst(g,X,cy,r,22,RED,k.t*.05);disc(g,X,cy,r,'#ffd84a')}
      else{disc(g,X,cy,Math.max(1.4,r));if(r<16){ring(g,X,cy,26,2.5,RED);g.strokeStyle=RED;g.lineWidth=2.5;g.beginPath();g.moveTo(X,cy-26);g.lineTo(X,cy-h*.17);g.stroke()}if(p[0]==='Saturn'){g.strokeStyle=INK;g.lineWidth=Math.max(1,r*.18);g.beginPath();g.ellipse(X,cy,r*2,r*.6,-.3,0,TAU);g.stroke()}
        word(g,p[0]+', '+bit(p[2]*S),X,cy-h*.2,{align:'center',size:17,bg:k.ground})}}
    if(near)k.m.seen.add(near[0]);k.m.near=near;
    if(!near){const n=SOLAR.find(p=>p[1]>at+.5);word(g,'nothing here',cx,cy-6,{align:'center',size:clamp(w*.06,26,60),face:LOUD,weight:400});if(n)word(g,n[0]+' is that way',cx,cy+h*.15,{align:'center',size:16});g.fillStyle=RED;g.beginPath();g.moveTo(w-34,cy-12);g.lineTo(w-12,cy);g.lineTo(w-34,cy+12);g.fill()}
    else word(g,'you are here',cx,cy+h*.2,{align:'center',size:14});
  },
  strip(k){plot(k.ch,{x0:0,x1:3300,y0:-1,y1:1,at:3231*k.v.x**2,curves:[{f:()=>0,w:2}],dots:SOLAR.map(p=>[p[1],0,p[1]?col.text:col.red]),xs:[[0,'Sun'],[559,'Jupiter'],[1025,'Saturn'],[2061,'Uranus'],[3231,'Neptune']]})},
  say(k){const S=10**k.s.d,n=k.m.near;if(n&&n[1])return n[0]==='the Earth'?`Everyone you’ve ever met lives on a dot ${bit(S*.00917)} wide.`:n[0]==='Neptune'?`The last planet. The next star is another ${len(2.88e7*S)} away, and there’s almost nothing on the road.`:`There’s ${n[0]}. At this scale it’s ${bit(n[2]*S)} across.`;
    return k.s.x<.02?`If the Sun were ${ballName(S)||len(S)+' wide'}, the whole Earth would be ${bit(S*.00917)} wide, and ${len(107.5*S)} away.`:'Keep walking. This is what space is mostly made of: nothing at all.'},
  goals:[
    ['Walk to the Earth and stop there',k=>k.m.near?.[0]==='the Earth','Press Next planet a few times, or creep along with the walking slider.'],
    ['Make the Earth as big as a marble',k=>Math.abs(10**k.s.d*.00917-.016)<.0022,'The Sun is 109 times wider than the Earth, so it has to be taller than you.'],
    ['Walk all the way to Neptune',k=>k.m.near?.[0]==='Neptune','Push the walking slider to the far end.']
  ],
  how:[
    ['1 : 109 : 11,700','If the Earth were 1 wide, the Sun would be 109 wide and 11,700 away. Those two numbers are enough to build a model of your own with a ball and a tape measure.',1],
    ['You can really walk it','Many towns have built this as a trail. Sweden’s is the biggest: the Sun is an arena in Stockholm, and Pluto is 300 km away.'],
    ['What’s simplified','The planets are lined up here. In reality they’re spread all around the Sun and hardly ever fall in a row. The distances are averages, because the orbits aren’t perfect circles.']
  ],
  art(g,w,h){g.fillStyle=INK;g.fillRect(0,h*.78,w,w*.006);sunburst(g,w*.13,h*.6,h*.13,20);disc(g,w*.13,h*.6,h*.13,'#ffd84a');[[.36,.012],[.45,.017],[.55,.018],[.63,.013],[.8,.06],[.94,.05]].forEach(([x,r])=>disc(g,w*x,h*.6,Math.max(1.5,h*r)))}
});

/* ---------- The Moon ---------- */
const PHASES=['New Moon','Waxing crescent','First quarter','Waxing gibbous','Full Moon','Waning gibbous','Last quarter','Waning crescent'];
/* eclipses: how far apart the two discs are, in radii. The picture and the words both use these numbers.
   Sideways the Moon is slowed down a lot, or an eclipse would be over between two steps of the slider. */
const moonState=(d,z)=>{
  const e=d/29.53*360,de=e>180?e-360:e,fu=e-180,sx=-de*.3,sy=-z*2.1,sun=Math.hypot(sx,sy),lx=fu/2.2,ly=z/.26,shade=Math.hypot(lx,ly);
  return{e,sx,sy,sun,lx,ly,shade,solar:sun<.2?1:sun<2.1?.31+.6*(1-sun/2.1):0,lunar:shade<1.6?1:shade<3.6?.31+.6*(1-(shade-1.6)/2):0,name:PHASES[Math.abs(e-Math.round(e/90)*90)<8?Math.round(e/90)%4*2:Math.floor(e/90)*2+1]};
};
function moonFace(g,x,y,r,e,red,paper=CREAM){
  const a=e*Math.PI/180,c=Math.cos(a);disc(g,x,y,r,'#3a372f');g.save();g.beginPath();g.arc(x,y,r,0,TAU);g.clip();
  g.fillStyle=red>.02?`rgb(${246-20*red},${241-150*red},${228-170*red})`:paper;g.beginPath();const s=e<180?1:-1;g.arc(x,y,r,-Math.PI/2,Math.PI/2,s<0);g.ellipse(x,y,Math.abs(c)*r,r,0,Math.PI/2,-Math.PI/2,s*c>0);g.fill();
  g.globalAlpha=.24;for(const[u,v,q]of[[-.3,-.35,.26],[.18,-.28,.2],[.42,-.02,.15],[-.42,.12,.22],[-.08,.5,.12],[.3,.42,.09],[.05,.06,.12]])disc(g,x+u*r,y+v*r,q*r);g.globalAlpha=1;g.restore();
}
chapter({
  id:'moon',part:3,name:'Moon',ground:CREAM,ask:'Why does the Moon change shape?',
  lead:'It doesn’t. Half of it is always lit by the Sun, and as it goes round us we see that half from different sides. Drag the Moon around and watch the sky.',
  alt:'The Moon going round the Earth on the left, and how it looks in the sky on the right',
  sliders:{
    d:{label:'Days since new Moon',min:0,max:29.5,step:.05,val:5,fmt:v=>v.toFixed(1)},
    z:{label:'How far the Moon strays from the line to the Sun',min:-5,max:5,step:.05,val:3,fmt:v=>Math.abs(v)<.03?'exactly in line':Math.abs(v).toFixed(2)+'° '+(v>0?'above':'below')}
  },
  buttons:[['Let it move',k=>{k.m.run=!k.m.run;k.press(0,k.m.run?'Stop':'Let it move')}]],
  live:k=>[['Tonight',k.m.q.lunar>.3?'Lunar eclipse':k.m.q.solar>.3?'Solar eclipse':k.m.q.name],['Lit up',k.m.q.lunar===1?'only by sunsets':Math.round((1-Math.cos(k.m.q.e*Math.PI/180))*50)+'%']],
  start(k){k.m={run:false,q:moonState(k.s.d,k.s.z)}},
  drag(k,x,y,w,h){const c=k.m.c;if(!c)return;const a=Math.atan2(y-c[1],x-c[0]);k.set('d',((Math.PI-a)/TAU*29.53+29.53)%29.53)},
  draw(k){
    if(k.m.run)k.set('d',(k.s.d+k.dt*2.2)%29.5);
    const jump=Math.abs(k.v.d-k.s.d)>15;if(jump)k.v.d=k.s.d;const{g,w,h}=fit(k.cv),small=w<620,q=k.m.q=moonState(k.v.d,k.v.z),R=Math.min(h*.33,w*(small?.2:.17)),cx=w*(small?.29:.27),cy=h*(small?.4:.5);k.m.c=[cx,cy];
    g.fillStyle=INK;g.fillRect(0,0,w,h);for(let i=0;i<90;i++){const b=BLOBS[i];disc(g,b[0]*w,b[1]*h,.6+1.1*BLOBS[i+90][0],CREAM)}
    /* sunlight */
    for(let i=-4;i<=4;i++){const y=cy+i*R*.3,off=(k.t*40)%26;g.strokeStyle='#ffd84a';g.lineWidth=3;g.setLineDash([14,12]);g.lineDashOffset=-off;g.beginPath();g.moveTo(0,y);g.lineTo(cx-R*1.42,y);g.stroke();g.setLineDash([])}
    word(g,'sunlight',12,cy-R*1.42,{size:14,c:'#ffd84a',bg:INK});
    ring(g,cx,cy,R,2,CREAM,[4,7]);halfLit(g,cx,cy,R*.3,'#7ecbf0','#23435a');word(g,'Earth',cx,cy+R*.45,{align:'center',size:14,c:CREAM});
    const a=Math.PI-q.e*Math.PI/180,mx=cx+Math.cos(a)*R,my=cy+Math.sin(a)*R;disc(g,mx,my,R*.17,INK);halfLit(g,mx,my,R*.13,CREAM,'#5c574c');ring(g,mx,my,R*.2,2.5,RED);
    /* the view */
    const X=w*(small?.73:.68),Y=h*(small?.4:.47),r=Math.min(h*.33,w*.19);
    if(q.sun<3){
      const n=q.sun<.2?0:(q.sun-.2)/1.9*2.1/q.sun,mx2=X+q.sx*n*r,my2=Y+q.sy*n*r;disc(g,X,Y,r,'#ffd84a');
      if(q.solar===1)for(let i=0;i<40;i++){const b=i/40*TAU,L=r*(1.25+.3*Math.sin(i*5.1+k.t));g.strokeStyle=CREAM;g.lineWidth=2;g.beginPath();g.moveTo(X+Math.cos(b)*r*1.05,Y+Math.sin(b)*r*1.05);g.lineTo(X+Math.cos(b)*L,Y+Math.sin(b)*L);g.stroke()}
      disc(g,mx2,my2,r*1.03,'#26241f');
    }else{
      moonFace(g,X,Y,r,q.e,q.lunar===1?1:0);
      /* the Earth's shadow, 2.6 times as wide as the Moon, sliding across it */
      if(q.lunar){g.save();g.beginPath();g.arc(X,Y,r+1,0,TAU);g.clip();g.globalAlpha=.93*clamp((q.shade-1.1)/.5,0,1);disc(g,X+q.lx*r,Y+q.ly*r,r*2.6,'#3d1c14');g.restore()}
    }
    word(g,small?'your sky':'what you see',X,Y-r-22<14?14:Y-r-22,{align:'center',size:15,c:CREAM,bg:INK});
  },
  say(k){const q=k.m.q;return q.solar===1?'Total eclipse of the Sun! The Moon covers it exactly, day turns to night for a few minutes, and you can see the Sun’s glowing outer air.':q.solar>.3?'A bite out of the Sun. Never look at this without eclipse glasses.':q.lunar>.95?'The Moon is in the Earth’s shadow, and it’s red. That’s the light of every sunrise and sunset on Earth, bent round the edge.':q.lunar>.3?'The Earth’s shadow is taking a bite out of the Moon.':q.name==='New Moon'?'The lit half faces away from us, so there’s nothing to see. If the Moon were right on the line, it would cover the Sun.':q.name==='Full Moon'?'We’re looking at the whole lit half. It rises just as the Sun sets.':q.name.endsWith('quarter')?'A half Moon. Look at the left picture: the light comes from one side and we stand off to the other.':'The Sun lights half the Moon all the time. We only see part of that half tonight.'},
  goals:[
    ['Make a full Moon',k=>k.m.q.name==='Full Moon'&&Math.abs(k.m.q.e-180)<7&&k.m.q.lunar<.1,'Put the Moon on the far side of the Earth from the Sun, and keep it away from the line.'],
    ['Turn the Moon red',k=>k.m.q.lunar>.95,'Start from a full Moon, then slide the Moon exactly into line.'],
    ['Cover the Sun completely',k=>k.m.q.solar>.95,'Put the Moon between the Earth and the Sun, exactly in line.']
  ],
  how:[
    ['Not the Earth’s shadow','Many people think the Moon’s shapes are our shadow falling on it. That only happens in an eclipse, a couple of times a year. The rest of the time the shapes are just the angle.'],
    ['Why eclipses are rare','The Moon’s path is tilted by 5 degrees, about ten Moon widths in the sky. So most months it passes above or below the line and nobody notices.'],
    ['29.53 days','The Moon goes round the Earth in 27.3 days, but by then the Earth has moved on round the Sun, so it needs two extra days to line up again.',1],
    ['What’s simplified','The Earth and Moon are drawn far too big and close. In reality thirty Earths would fit between them. The view is from the northern half of the Earth. From the south the Moon looks upside down.']
  ],
  artInk:CREAM,
  art(g,w,h){[40,90,135,180,225,270,320].forEach((e,i)=>moonFace(g,w*(.13+i*.123),h*.62,w*.05,e,e===180?1:0));for(let i=0;i<40;i++){const b=BLOBS[i+200];disc(g,b[0]*w,h*(.35+.65*b[1]),w*.002,CREAM)}}
});

/* ---------- Seasons ---------- */
const DAYS=['1 Jan','20 Mar','21 Jun','22 Sep','21 Dec'],MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
const dateOf=v=>{const d=new Date(2027,0,1+Math.round(v));return d.getDate()+' '+MON[d.getMonth()]};
const sunLat=(t,d)=>Math.asin(Math.sin(t*Math.PI/180)*Math.sin(TAU*(d-79)/365.25));
const dayLen=(la,dec)=>{const x=-Math.tan(clamp(la,-89.9,89.9)*Math.PI/180)*Math.tan(clamp(dec,-1.55,1.55));return x<=-1?24:x>=1?0:Math.acos(x)*24/Math.PI};
chapter({
  id:'seasons',part:3,name:'Seasons',ground:'#7fd6a4',ask:'Why is summer warm?',
  lead:'Not because we’re closer to the Sun. In fact the Earth is closest in early January. It’s because the Earth leans. Change the lean and see what happens where you live.',
  alt:'The Earth leaning towards or away from sunlight coming from the left',stripAlt:'Hours of daylight through the year at your place',
  sliders:{
    d:{label:'Day of the year',min:0,max:364,step:1,val:171,fmt:dateOf},
    t:{label:'How much the Earth leans',min:0,max:90,step:.1,val:23.4,fmt:v=>v.toFixed(1)+'°'},
    la:{label:'Where you live',min:-90,max:90,step:.5,val:35,fmt:v=>Math.abs(v)<.3?'the equator':v>89?'North Pole':v<-89?'South Pole':Math.abs(v).toFixed(0)+'° '+(v>0?'north':'south')}
  },
  buttons:[['Play the year',k=>{k.m.run=!k.m.run;k.press(0,k.m.run?'Stop':'Play the year')}]],
  live:k=>{const L=k.m.L,H=Math.floor(L),M=Math.round((L-H)*60);return[['Daylight',L>=24?'all day':L<=0?'none':(M===60?H+1:H)+' h '+(M===60?0:M)+' min'],['Sun at noon',k.m.up<0?'below the ground':Math.round(k.m.up)+'° up']]},
  start(k){k.m={run:false,L:12,up:0}},
  draw(k){
    if(k.m.run){k.set('d',(k.s.d+k.dt*40)%364)}if(Math.abs(k.v.d-k.s.d)>180)k.v.d=k.s.d;
    const{g,w,h}=fit(k.cv),dec=sunLat(k.v.t,k.v.d),la=k.v.la*Math.PI/180,R=h*.38,cx=w*(w<620?.6:.52),cy=h*.5;k.m.dec=dec;k.m.L=dayLen(k.v.la,dec);k.m.up=90-Math.abs(k.v.la-dec*180/Math.PI);
    g.fillStyle=k.ground;g.fillRect(0,0,w,h);
    for(let i=-7;i<=7;i++){const y=cy+i*R*.24,off=(k.t*46)%34,edge=Math.abs(y-cy)<R?cx-Math.sqrt(R*R-(y-cy)**2)-6:w+20;g.strokeStyle='#ffe98a';g.lineWidth=5;g.setLineDash([20,14]);g.lineDashOffset=-off;g.beginPath();g.moveTo(0,y);g.lineTo(edge,y);g.stroke();g.setLineDash([])}
    /* globe: axis leans towards the sun by dec, which is to the left */
    disc(g,cx,cy,R,'#fff');g.save();g.beginPath();g.arc(cx,cy,R,0,TAU);g.clip();g.fillStyle=INK;g.fillRect(cx,cy-R,R,2*R);
    const row=(l,W,c1,c2)=>{const y=-Math.sin(l)*R,x=Math.cos(l)*R,c=Math.cos(-dec),s=Math.sin(-dec),P=u=>[cx+u*c-y*s,cy+u*s+y*c],a=P(-x),b=P(x);for(const[left,cc]of[[1,c1],[0,c2]]){g.save();g.beginPath();g.rect(left?cx-R:cx,cy-R,R,2*R);g.clip();g.strokeStyle=cc;g.lineWidth=W;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();g.restore()}return[a,b]};
    for(let l=-80;l<=80;l+=10)row(l*Math.PI/180,l?1.6:4,INK,'#fff');const me=row(la,9,RED,RED);g.restore();ring(g,cx,cy,R,4);
    /* axis */
    const ax=-Math.sin(dec),ay=-Math.cos(dec);g.strokeStyle=INK;g.lineWidth=6;for(const s of[1,-1]){g.beginPath();g.moveTo(cx+ax*R*s,cy+ay*R*s);g.lineTo(cx+ax*R*1.16*s,cy+ay*R*1.16*s);g.stroke()}word(g,'N',cx+ax*R*1.26,cy+ay*R*1.26,{align:'center',size:18,bg:k.ground});
    /* you, going round with the day */
    const ph=k.t*.9,[a,b]=me,u=(Math.sin(ph)+1)/2,front=Math.cos(ph)>-.2;const px=a[0]+(b[0]-a[0])*u,py=a[1]+(b[1]-a[1])*u;disc(g,px,py,front?11:7,RED);ring(g,px,py,front?11:7,2.5,'#fff');
    if(w>=760){const X=w*.85,Y=h*.6,Q=Math.min(h*.36,w*.115),u=clamp(k.m.up,-20,90)*Math.PI/180,sx=X-Math.cos(u)*Q,sy=Y-Math.sin(u)*Q;disc(g,X,Y,Q*1.3,k.ground);g.save();g.beginPath();g.rect(X-Q*1.4,Y-Q*1.5,Q*2.8,Q*1.5);g.clip();g.strokeStyle='#ffe98a';g.lineWidth=Q*.22;g.beginPath();g.moveTo(sx,sy);g.lineTo(X,Y);g.stroke();g.restore();ring(g,X,Y,Q,2,INK,[3,6]);g.fillStyle=k.ground;g.fillRect(X-Q*1.5,Y+2,Q*3,Q*1.4);if(k.m.up>-12){g.save();g.beginPath();g.rect(X-Q*2,0,Q*4,Y);g.clip();sunburst(g,sx,sy,Q*.13,14);disc(g,sx,sy,Q*.13,'#fff');g.restore()}g.fillStyle=INK;g.fillRect(X-Q*1.35,Y,Q*2.7,5);astronaut(g,X,Y-Q*.17,Q*.36,{vis:k.ground});word(g,'noon where you live',X,Y+24,{align:'center',size:14})}
    word(g,'day',cx-R*.72,cy+R+20,{align:'center',size:15,bg:k.ground});word(g,'night',cx+R*.72,cy+R+20,{align:'center',size:15,bg:k.ground});
  },
  strip(k){plot(k.ch,{x0:0,x1:364,y0:-1,y1:25.5,at:k.v.d,curves:[{f:x=>dayLen(-k.v.la,sunLat(k.v.t,x)),dash:[6,5],c:col.soft},{f:x=>dayLen(k.v.la,sunLat(k.v.t,x)),w:3}],xs:[[0,'January'],[79,'March'],[171,'June'],[264,'September'],[354,'December']],ys:[[12,'12 hours'],[24,'24 hours']]})},
  say(k){const L=k.m.L,t=k.s.t,d=k.m.dec*180/Math.PI,la=k.s.la;return t<.5?'No lean, no seasons. Every day is 12 hours long, everywhere, for ever.':L>=24?'The Sun never sets today. It just goes round and round above you.':L<=0?'The Sun doesn’t come up at all today.':t>60?'The Earth is lying on its side, like Uranus does. Summers are endless light and winters are endless dark.':Math.abs(d)<1.5?'The Earth leans neither towards nor away from the Sun today, so day and night are equal for everyone.':Math.abs(la)<13&&t<35?'So close to the equator there’s hardly any summer or winter. Days are about 12 hours long all year, and the Sun always gets high at noon.':Math.sign(d)===Math.sign(la)?'Your half leans towards the Sun. The days are long and the light comes from high up, so it’s summer.':'Your half leans away from the Sun. The days are short and the light comes in low and spread out, so it’s winter.'},
  goals:[
    ['Switch the seasons off',k=>k.s.t<.5,'What makes the seasons? Take it away.'],
    ['Find a place where the Sun doesn’t set today',k=>k.m.L>=24&&k.s.t>5&&k.s.t<30,'Go to June and head north, or December and head south.'],
    ['Find a day when everyone on Earth gets 12 hours',k=>k.s.t>10&&Math.abs(k.m.dec)<.012,'It happens twice a year, once in spring and once in autumn.']
  ],
  how:[
    ['cos H = −tan φ · tan δ','The length of the day comes from where you live, φ, and where the Sun stands straight overhead, δ. H is half the day, as an angle.',1],
    ['Why low light is cold','Hold a torch straight at a table and you get a small bright circle. Tilt it and the same light spreads into a long dim one. Winter sunlight is the tilted torch.'],
    ['How the lean got there','Probably a huge crash. Early on, something about the size of Mars hit the young Earth. The splash became the Moon, and the Earth was left leaning.'],
    ['What’s simplified','The picture always shows the Sun on the left, so the axis seems to nod. Really it keeps pointing the same way while the Earth goes round the Sun. Real sunrise is a few minutes earlier too, because air bends sunlight.']
  ],
  art(g,w,h){const x=w*.6,y=h*.62,R=Math.min(w,h)*.27,s=.41;disc(g,x,y,R,'#fff');g.save();g.beginPath();g.arc(x,y,R,0,TAU);g.clip();g.fillStyle=INK;g.fillRect(x,y-R,R,2*R);g.translate(x,y);g.rotate(-s);for(let i=-7;i<=7;i++){g.fillStyle=i===3?RED:INK;g.fillRect(-R,-i*R*.13,R*2,i===3?R*.05:R*.015)}g.restore();ring(g,x,y,R,w*.012);for(let i=-3;i<=3;i++){g.fillStyle='#ffe98a';g.fillRect(0,y+i*R*.3-R*.03,x-Math.sqrt(R*R-(i*R*.3)**2)-w*.03,R*.06)}g.strokeStyle=INK;g.lineWidth=w*.02;for(const q of[1,-1]){g.beginPath();g.moveTo(x-Math.sin(s)*R*q,y-Math.cos(s)*R*q);g.lineTo(x-Math.sin(s)*R*1.2*q,y-Math.cos(s)*R*1.2*q);g.stroke()}}
});

/* ---------- A place to live ---------- */
const starL=M=>M<.43?.23*M**2.3:M**4,warmth=(M,d,tau)=>278.5*.7**.25*(starL(M))**.25/Math.sqrt(d)*(1+.75*tau)**.25;
const airName=v=>{const t=10**v;return t<.03?'none':t<.3?'thin, like Mars':t<2?'like Earth’s':t<15?'thick':'crushing, like Venus'};
const starName=M=>M<.5?'a small red star':M<.85?'an orange star':M<1.15?'like the Sun':'a hot white star';
const starCol=M=>M<.5?RED:M<.85?'#ff9a3d':M<1.15?'#ffd84a':'#ffffff';
chapter({
  id:'livable',part:3,name:'Somewhere to live',ground:'#ffd27a',ask:'What makes a planet good for life?',
  lead:'You need water that stays wet. Too close to the star and it boils away. Too far and it freezes. Build a star, place a planet, and wrap it in air.',
  alt:'A star, a planet and the band where water stays liquid',stripAlt:'Temperature against distance from the star',
  sliders:{
    M:{label:'The star',min:.1,max:1.8,step:.01,val:1,fmt:v=>starName(v),hole:1},
    d:{label:'Distance from it',min:-2,max:1,step:.005,val:-.35,fmt:v=>{const x=10**v;return x<.095?big(x*149.6)+' million km':sig(x,2)+' × ours'}},
    a:{label:'Blanket of air',min:-2,max:2,step:.02,val:-.08,fmt:airName}
  },
  live:k=>[['Ground is at',Math.round(k.m.T-273.15).toLocaleString('en').replace('-','−')+' °C'],['A year lasts',yearOf(Math.sqrt(10**(3*k.v.d)/k.v.M))]],
  start(k){k.m={T:288}},
  draw(k){
    const{g,w,h}=fit(k.cv),M=k.v.M,d=10**k.v.d,tau=10**k.v.a,T=k.m.T=warmth(M,d,tau),small=w<620;g.fillStyle=k.ground;g.fillRect(0,0,w,h);
    const X=v=>w*(.2+.74*(v+2)/3),y=h*.42,edge=t=>2*Math.log10(warmth(M,1,tau)/t),a=clamp(edge(373),-2.4,1.2),b=clamp(edge(273),-2.4,1.2);
    /* the band */
    if(b>a){g.fillStyle='#7ecbf0';g.fillRect(X(a),0,X(b)-X(a),h);g.save();g.beginPath();g.rect(X(a),0,X(b)-X(a),h);g.clip();engrave(g,w,h,{gap:h/20,weight:2,wave:(x,yy)=>.6*Math.sin(x*.045+yy*.03-k.t*1.4),c:'#2a6f97'});g.restore();word(g,'water stays wet',(X(a)+X(b))/2,h*.93,{align:'center',size:15,bg:k.ground})}
    const sr=h*(.1+.17*M);sunburst(g,0,y,sr,26,M<.5?INK:RED,k.t*.06);disc(g,0,y,sr,starCol(M));
    g.strokeStyle=INK;g.lineWidth=2;g.setLineDash([5,7]);g.beginPath();g.moveTo(sr*1.45,y);g.lineTo(X(k.v.d),y);g.stroke();g.setLineDash([]);
    /* the planet */
    const px=X(k.v.d),R=h*(small?.12:.165);if(tau>.03){const n=clamp(Math.round(2+k.v.a*3+5),1,11);for(let i=n;i>0;i--)ring(g,px,y,R+4+i*4.2,1.6)}
    disc(g,px,y,R+4,k.ground);const wet=T>=273&&T<=373,hot=T>373;disc(g,px,y,R,wet?'#2f8fc4':hot?RED:'#fff');g.save();g.beginPath();g.arc(px,y,R,0,TAU);g.clip();
    if(wet){for(let i=0;i<9;i++){g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();for(let u=-1;u<=1;u+=.06)g.lineTo(px+u*R,y+(-.8+i*.2)*R+Math.sin(u*9+i*2+k.t*2)*R*.03);g.stroke()}g.fillStyle='#4aa35a';for(const[u,v,q]of[[-.35,-.25,.34],[-.1,-.05,.22],[.42,.25,.3],[.15,.6,.2]])disc(g,px+u*R,y+v*R,q*R,'#4aa35a')}
    else if(hot){for(let i=0;i<30;i++){const q=BLOBS[i],r=R*.12*(1+q[0]*1.3);disc(g,px+q[2]*R*.95,y+q[3]*R*.95,r*(.8+.2*Math.sin(k.t*4+i)),i%3?INK:'#ffd84a')}}
    else{g.strokeStyle=INK;g.lineWidth=2;for(let i=0;i<13;i++){const q=BLOBS[i+40],x0=px+q[2]*R,y0=y+q[3]*R;g.beginPath();g.moveTo(x0,y0);for(let j=1;j<5;j++)g.lineTo(x0+j*R*.17*Math.cos(q[1]*9+j*.8),y0+j*R*.17*Math.sin(q[1]*9+j*.8));g.stroke()}}g.restore();ring(g,px,y,R,3);
    for(const[n,x]of[['Mercury',.387],['Venus',.723],['Earth',1],['Mars',1.52],['Jupiter',5.2]]){const xx=X(Math.log10(x));g.fillStyle=INK;g.fillRect(xx-1,h*.77,2,10);if(!small||n==='Earth'||n==='Jupiter'||n==='Mercury')word(g,n,xx+(small?0:n==='Venus'?-14:n==='Earth'?2:0),h*(small?.82:n==='Venus'||n==='Mars'?.735:.82),{align:'center',size:small?11:13,bg:k.ground})}
  },
  strip(k){const M=k.v.M,tau=10**k.v.a;plot(k.ch,{x0:-2,x1:1,y0:0,y1:800,at:k.v.d,curves:[{f:x=>warmth(M,10**x,tau),w:3},{f:x=>warmth(M,10**x,.0001),dash:[6,5],c:col.soft}],dots:[[k.v.d,k.m.T,col.red]],ys:[[273,'water freezes'],[373,'water boils',col.red]],xs:[[-2,'1.5 million km'],[-1,'15 million'],[0,'150 million'],[.9,'1.2 billion']]})},
  say(k){const T=k.m.T-273.15,M=k.s.M;return T>450?'Hot enough to melt lead. This is Venus: a thick blanket of carbon dioxide that never lets the heat out.':T>100?'The oceans have boiled away.':T<-120?'Frozen solid. Even some of the air would fall as snow.':T<0?'Ice everywhere. More air would trap more heat, like an extra blanket.':M<.5?'Water! Around a small red star you have to huddle close, so a year here is only days or weeks long.':Math.abs(T-15)<6&&Math.abs(k.s.d)<.03?'This is home, near enough. Without its air the Earth would average 18 degrees below zero.':'Water stays wet here. That doesn’t mean anyone lives there, but it’s where we’d look first.'},
  goals:[
    ['Make a wet planet around a small red star',k=>k.s.M<.45&&k.m.T>273&&k.m.T<373,'Red stars are feeble. Move the planet in close, much closer than Mercury is to our Sun.'],
    ['Thaw a planet that’s twice as far out as we are, using only air',k=>k.s.d>.29&&k.s.M>.9&&k.s.M<1.1&&k.m.T>273&&k.m.T<373,'Keep the star like the Sun, set the distance to 2, and pile on the air.'],
    ['Make a planet hotter than an oven: 450 °C',k=>k.m.T>723,'Copy Venus. Move in a little and give it crushing air.']
  ],
  how:[
    ['T ∝ L<sup>¼</sup> / √d','Go four times further out and the temperature halves. The star’s brightness L matters less than you’d think: sixteen times the light only doubles the temperature.',1],
    ['More than 6,000 and counting','NASA’s list of planets around other stars passed 6,000 in September 2025. A few dozen are small and at the right distance. Nobody has seen water on the ground of any of them yet.'],
    ['The trouble with red stars','They live for ages, which is good. But they throw out violent flares, and planets that close always keep one face to the star, so it’s for ever day on one side and for ever night on the other.'],
    ['What’s simplified','One temperature for the whole planet, and every planet reflects the same share of light, 30%. The air is one simple blanket. Real worlds have clouds, oceans and weather, which change a lot.']
  ],
  art(g,w,h){const y=h*.6;g.fillStyle='#7ecbf0';g.fillRect(w*.42,0,w*.3,h);sunburst(g,0,y,h*.24,24);disc(g,0,y,h*.24,'#ffd84a');[[.32,RED],[.57,'#2f8fc4'],[.86,'#fff']].forEach(([x,c],i)=>{disc(g,w*x,y,h*.15,c);if(i===1){disc(g,w*x-h*.04,y-h*.04,h*.055,'#4aa35a');disc(g,w*x+h*.06,y+h*.05,h*.05,'#4aa35a')}ring(g,w*x,y,h*.15,h*.018)})}
});

/* ---------- Space rock ---------- */
function impact(L,v,rho){                                   // metres, m/s, kg/m3; 45 degrees; after Collins, Melosh and Marcus (2005)
  const H=8000,Cd=2,s=Math.SQRT1_2,rt=2500,E=Math.PI/12*rho*L**3*v*v,Mt=E/4.184e15,Y=10**(2.107+.0624*Math.sqrt(rho)),I=4.07*Cd*H*Y/(rho*L*v*v*s);
  let burst=0;if(I<1){const z=-H*(Math.log(Y/v/v)+1.308-.314*I-1.303*Math.sqrt(1-I)),l=L*s*Math.sqrt(rho/(Cd*Math.exp(-z/H)));burst=Math.max(0,z-2*H*Math.log(1+l/2/H*Math.sqrt(48)))}
  if(L<1.5)burst=Math.max(burst,(51-17*Math.log10(L))*1e3);
  const slow=v*Math.exp(-3*Cd*H/(4*rho*L*s)),D=1.161*(rho/rt)**(1/3)*L**.78*slow**.44*9.81**-.22*s**(1/3),crater=burst>0?0:1.25*D<3200?1.25*D:1.17*D**1.13/3200**.13;
  return{E,Mt,burst,crater,every:109*Mt**.78};
}
const DENS={stone:3000,iron:7800};
chapter({
  id:'rock',part:3,spot:'up',name:'Space rock',ground:'#f0a04b',ask:'What if a rock from space hit us?',
  lead:'It happens all the time. Most are smaller than a pea and burn up as shooting stars. Pick a size and a speed, then let go.',
  alt:'A rock falling through the air towards the ground',
  picks:[['stone','Stone'],['iron','Iron']],
  sliders:{
    L:{label:'How wide',min:-2,max:4.5,step:.01,val:1.3,fmt:v=>len(10**v),hole:1},
    v:{label:'How fast',min:11.2,max:70,step:.1,val:19,fmt:v=>v.toFixed(1)+' km/s'}
  },
  buttons:[['Let go',k=>{k.m.p=0;k.m.on=true;k.m.q=impact(10**k.s.L,k.s.v*1e3,DENS[k.pick]);k.m.shot=[10**k.s.L,k.s.v]}]],
  live:k=>{const q=k.m.now;return[['As much as',q.Mt>=1e-6?big(q.Mt*1e6)+' tonnes of TNT':big(q.Mt*1e9)+' kg of TNT'],[q.burst?(10**k.s.L<1.5?'Burns up':'Blows up'):'Crater',q.burst?len(q.burst)+' up':len(q.crater)+' wide'],['About one every',q.every<.02?'few hours or less':time(q.every*YEAR)]]},
  start(k){k.m={p:0,on:false,now:impact(20,19e3,3000),hit:null}},
  change(k){k.m.on=false;k.m.p=0;k.m.now=impact(10**k.s.L,k.s.v*1e3,DENS[k.pick])},
  draw(k){
    const{g,w,h}=fit(k.cv),m=k.m,q=m.now,base=h*.8;g.fillStyle=k.ground;g.fillRect(0,0,w,h);
    if(m.on){m.p=Math.min(1.6,m.p+k.dt*(m.p<1?.75:.5));if(m.p>=1&&!m.hit)m.hit=q;if(m.p>=1.6){m.on=false}}else if(!m.p)m.hit=null;
    /* the view is as tall as the sky it needs: 40 km, or up to where the rock burns, or two craters */
    const tall=Math.max(4e4,(q.burst||0)*1.35,q.crater*2.2),s=base/tall,Y=z=>base-z*s,big1=q.crater*s>6;
    for(let i=0;i<16;i++){const z=i*2500*(tall/4e4);g.fillStyle=INK;g.globalAlpha=.9;g.fillRect(0,Y(z),w,Math.max(.6,5*Math.exp(-z/8000)));g.globalAlpha=1}
    const cx=w*.5,end=q.burst||0,ex=cx,ey=Y(end),p=Math.min(1,m.p),sx=cx-(base-0)*.8-w*.05,start=[ex-(ey+40)*.85,-40],px=start[0]+(ex-start[0])*p,py=start[1]+(ey-start[1])*p,r=Math.max(5,Math.min(h*.2,10**k.v.L*s/2));
    const after=clamp((m.p-1)/.5,0,1);
    /* ground */
    g.fillStyle=INK;g.fillRect(0,base,w,h-base);
    if(m.p>=1&&!q.burst){const W=Math.max(5,q.crater*s)*Math.min(1,after*3),D=Math.min(h*.13,W*.18);g.fillStyle=k.ground;g.beginPath();g.moveTo(cx-W/2,base-1);g.quadraticCurveTo(cx,base+D*2,cx+W/2,base-1);g.fill();g.fillStyle=INK;for(const e of[-1,1]){g.beginPath();g.moveTo(cx+e*W*.44,base+1);g.lineTo(cx+e*W*.53,base-Math.max(3,D*.35));g.lineTo(cx+e*W*.68,base+1);g.fill()}
      for(let i=0;i<70;i++){const b=BLOBS[i],R=(W*.4+h*.1)*(after*(1+b[0]*2)),a=-Math.PI/2+b[2]*1.1;if(after<1)disc(g,cx+Math.cos(a)*R,base+Math.sin(a)*R+after*after*h*.3*b[1],3+b[1]*3,i%3?INK:RED)}}
    if(m.p>=1&&q.burst){const R=h*(.05+.14*clamp((Math.log10(q.Mt)+9)/12,0,1))*(.5+after*.8);if(after<1){sunburst(g,ex,ey,R,16,RED,.2);disc(g,ex,ey,R,'#ffd84a');ring(g,ex,ey,R*(1.4+after*2.4),4*(1-after)+.5)}else{word(g,'burst at '+len(q.burst),ex,ey,{align:'center',size:17,bg:k.ground})}}
    if(m.p<1){if(m.p>0){g.strokeStyle=RED;g.lineWidth=r*1.4;g.lineCap='round';g.beginPath();g.moveTo(px-(px-start[0])*.35,py-(py-start[1])*.35);g.lineTo(px,py);g.stroke();g.lineCap='butt'}
      const X=m.p?px:w*.5-h*.35,YY=m.p?py:h*.22;disc(g,X,YY,r+5,k.ground);disc(g,X,YY,r);for(let i=0;i<5;i++)disc(g,X+BLOBS[i][2]*r*.6,YY+BLOBS[i][3]*r*.6,r*.13,k.ground)}
    /* things for scale */
    const sc=w*.8,mark=(z,t,x)=>{const H=z*s;if(H<7||H>h*.7)return;g.fillStyle=INK;g.beginPath();g.moveTo(x-H*1.1,base+1);g.lineTo(x-H*.15,base-H);g.lineTo(x+H*.1,base-H*.8);g.lineTo(x+H*1.2,base+1);g.fill();word(g,t,x,base-H-14,{align:'center',size:13,bg:k.ground})};mark(8849,'Everest',w*.82);
    if(q.crater>3e4)word(g,'view is '+len(tall*w/base)+' wide',14,h-14,{size:13,c:k.ground});word(g,'planes fly here',14,Y(1.05e4)-9<8?-99:Y(1.05e4)-9,{size:13,bg:k.ground});
  },
  say(k){const L=10**k.s.L,q=k.m.now;return L<.3?'A shooting star. It glows for a second and is gone, far above the clouds.':q.burst?(q.Mt<.001?'It breaks up high in the sky. People below might hear a boom.':q.Mt<2?'The air stops it, with a flash and a shock wave. In 2013 one like this over Chelyabinsk in Russia broke thousands of windows.':'A burst this strong flattens forests. One did in Siberia in 1908, near the Tunguska river.'):q.crater<3e3?'It reaches the ground and digs a bowl in seconds.':q.crater<6e4?L<1e3?'This would ruin a whole country. Astronomers are still hunting for rocks this size.':'This would change the weather everywhere for years. We know where nearly all rocks this big are, and none is on its way.':q.crater<3e5?'About the size that ended the dinosaurs, 66 million years ago.':'Bigger than any crater ever found on Earth. Let’s not.'},
  goals:[
    ['Copy Chelyabinsk, 2013: a stone about 19 m wide that bursts in the air',k=>k.m.hit&&k.pick==='stone'&&k.m.shot[0]>16.5&&k.m.shot[0]<21.5&&k.m.shot[1]>17&&k.m.shot[1]<21&&k.m.hit.burst>0,'Set 19 m and 19 km/s, pick Stone, then press Let go.'],
    ['Copy Meteor Crater in Arizona: a hole 1.2 km wide, dug by iron',k=>k.m.hit&&k.pick==='iron'&&Math.abs(k.m.hit.crater-1200)<110,'Pick Iron. It was 40 to 50 m wide and fairly slow, under 14 km/s. Watch the crater number, then let go.'],
    ['Copy the one that ended the dinosaurs: a crater 180 km wide',k=>k.m.hit&&Math.abs(k.m.hit.crater-1.8e5)<1.2e4,'You need a rock wider than Everest is high.']
  ],
  how:[
    ['E = ½ m v²','Twice as wide means eight times as heavy. Twice as fast means four times the energy. At these speeds a rock carries more energy than its own weight in explosives, a hundred times over.',1],
    ['Somebody’s watching','Telescopes have found nearly all the rocks over 1 km wide that come near us. In 2022 NASA flew the DART spacecraft into a small asteroid on purpose and changed its path. So we have a way to fight back.'],
    ['What’s simplified','The formulas come from a public calculator made by crater scientists, with every rock falling at 45 degrees. Compared with four real events, it gets the sizes right to within about a third. How often they fall is a rough average.']
  ],
  art(g,w,h){const b=h*.86;for(let i=0;i<9;i++){g.fillStyle=INK;g.fillRect(0,b-i*h*.07,w,Math.max(.8,h*.012*Math.exp(-i*.45)))}g.fillStyle=INK;g.fillRect(0,b,w,h);g.strokeStyle=RED;g.lineWidth=w*.13;g.lineCap='round';g.beginPath();g.moveTo(-w*.1,h*.12);g.lineTo(w*.56,h*.6);g.stroke();g.lineCap='butt';const x=w*.6,y=h*.63,r=w*.12;disc(g,x,y,r+w*.02,'#f0a04b');disc(g,x,y,r);[[-.3,-.3,.2],[.35,.1,.26],[-.1,.45,.16],[.2,-.5,.12]].forEach(q=>disc(g,x+q[0]*r,y+q[1]*r,q[2]*r,'#f0a04b'))}
});
