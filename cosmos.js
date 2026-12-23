/* The galaxies wall: zooming out, looking back, growing, missing matter, the first minutes, and crashing galaxies. */
const LIL='#cdb8ff';
/* a two-armed spiral of dots, unit size; built once */
const SPIRAL=(()=>{const a=[];for(let i=0;i<880;i++){const b=BLOBS[i%900],r=.1+.9*b[0]**.62,arm=i%2*Math.PI,loose=i%4===3,sp=loose?b[1]*TAU:arm+Math.log(r*7)*2.5+b[2]*.62;a.push([Math.cos(sp)*r,Math.sin(sp)*r,(loose?.45:.6)+BLOBS[(i*3+7)%900][0]*.8])}for(let i=0;i<110;i++){const b=BLOBS[(i*5+2)%900],r=.17*Math.sqrt(b[0]);a.push([Math.cos(b[1]*TAU)*r,Math.sin(b[1]*TAU)*r,1])}return a})();
function spiral(g,x,y,R,rot,squash,c,dot=1){const C=Math.cos(rot),S=Math.sin(rot);g.fillStyle=c;for(const p of SPIRAL){const u=p[0]*C-p[1]*S,v=(p[0]*S+p[1]*C)*squash,d=clamp(R*.0075*p[2]*dot,.5,4.5);if(d<1.8)g.fillRect(x+u*R-d,y+v*R-d,d*2,d*2);else{g.beginPath();g.arc(x+u*R,y+v*R,d*1.1,0,TAU);g.fill()}}}

/* ---------- Zoom out ---------- */
const NEST=[
  [1.6,'you','Hello. Everything starts from here.',(g,x,y,r)=>astronaut(g,x,y,r*1.9)],
  [105,'a football pitch','You could run across it in about 15 seconds.',(g,x,y,r)=>{g.strokeStyle=INK;g.lineWidth=Math.max(1.5,r*.02);g.fillStyle='#8ed17f';g.fillRect(x-r,y-r*.65,r*2,r*1.3);g.strokeRect(x-r,y-r*.65,r*2,r*1.3);g.beginPath();g.moveTo(x,y-r*.65);g.lineTo(x,y+r*.65);g.stroke();ring(g,x,y,r*.18,Math.max(1.5,r*.02))}],
  [3e4,'a big city','A few million people fit in here.',(g,x,y,r)=>{disc(g,x,y,r,'#fff');g.save();g.beginPath();g.arc(x,y,r,0,TAU);g.clip();g.strokeStyle=INK;g.lineWidth=Math.max(1,r*.012);for(let i=-9;i<=9;i++){g.beginPath();g.moveTo(x+i*r*.1,y-r);g.lineTo(x+i*r*.1+r*.12,y+r);g.moveTo(x-r,y+i*r*.1);g.lineTo(x+r,y+i*r*.1-r*.08);g.stroke()}g.strokeStyle='#5aa9d6';g.lineWidth=r*.09;g.beginPath();g.moveTo(x-r,y-r*.4);g.quadraticCurveTo(x,y+r*.5,x+r,y+r*.1);g.stroke();g.restore();ring(g,x,y,r,Math.max(1.5,r*.02))}],
  [1.274e7,'the Earth','Every person who ever lived, lived here.',(g,x,y,r)=>{disc(g,x,y,r,'#5aa9d6');g.save();g.beginPath();g.arc(x,y,r,0,TAU);g.clip();for(const[u,v,q]of[[-.4,-.4,.36],[-.2,-.16,.22],[-.15,.42,.28],[-.08,.7,.14],[.55,-.35,.34],[.5,.1,.24],[.85,.4,.16]])disc(g,x+u*r,y+v*r,q*r,'#4aa35a');g.restore();ring(g,x,y,r,Math.max(1.5,r*.03))}],
  [7.69e8,'the Moon’s path','The furthest anyone has ever travelled. It took the Apollo crews three days.',(g,x,y,r,t)=>{ring(g,x,y,r,Math.max(1.5,r*.01),INK,[6,8]);halfLit(g,x+Math.cos(t*.3)*r,y+Math.sin(t*.3)*r,Math.max(3,r*.05),CREAM,INK)}],
  [2.99e11,'the Earth’s path round the Sun','It takes a year to go round once, at 30 km every second.',(g,x,y,r,t)=>{ring(g,x,y,r,Math.max(1.5,r*.01),INK,[6,8]);sunburst(g,x,y,r*.09,16);disc(g,x,y,r*.09,'#ffd84a');disc(g,x-r,y,Math.max(3,r*.03),'#2f7fb0')},1],
  [9e12,'the last planet, Neptune','Light needs four hours to get here from the Sun.',(g,x,y,r)=>{for(const q of[1,.638,.32,.173])ring(g,x,y,r*q,Math.max(1.5,r*.008));disc(g,x+r*.7,y-r*.714,Math.max(3,r*.035),'#3d6fd6');disc(g,x,y,Math.max(3,r*.03),RED)}],
  [8.04e16,'the nearest star','There’s nothing in between but cold and dark. A plane would take five million years.',(g,x,y,r)=>{ring(g,x,y,r,Math.max(1,r*.006),INK,[3,9]);star5(g,x+r*.7,y-r*.714,Math.max(6,r*.09),RED);disc(g,x,y,Math.max(3,r*.02),RED)}],
  [9.5e20,'our galaxy, the Milky Way','At least a hundred billion suns. We’re about halfway out.',(g,x,y,r,t)=>{spiral(g,x+r*.42,y+r*.1,r,.4-t*.01,.75,INK)}],
  [5e22,'our galaxy’s neighbour, Andromeda','The furthest thing you can see without a telescope. It’s a faint smudge.',(g,x,y,r,t)=>{const R=Math.max(8,r*.07);spiral(g,x+r*.72,y-r*.5,R*1.4,1,.4,INK,2);g.setLineDash([4,8]);g.strokeStyle=INK;g.lineWidth=1.5;g.beginPath();g.moveTo(x,y);g.lineTo(x+r*.62,y-r*.43);g.stroke();g.setLineDash([])}],
  [5e24,'our home supercluster, Laniakea','A hundred thousand galaxies, pulling on each other.',(g,x,y,r)=>{for(let i=0;i<420;i++){const b=BLOBS[i],arm=Math.floor(b[1]*7)/7*TAU+.3,q=b[0]**.8,w=b[2]*.13*(1+q);disc(g,x+(Math.cos(arm)*q+Math.sin(arm)*w)*r,y+(Math.sin(arm)*q-Math.cos(arm)*w)*r*.8,Math.max(.8,r*.006*(1+BLOBS[(i+50)%900][0])))}}],
  [8.8e26,'everything we can see','Light from the edge set off 13.8 billion years ago. What’s beyond it? Nobody knows.',(g,x,y,r)=>{disc(g,x,y,r,'#fff');g.save();g.beginPath();g.arc(x,y,r,0,TAU);g.clip();for(let i=0;i<900;i++){const b=BLOBS[i],c=Math.floor(b[0]*26),d=Math.floor(b[1]*26),k=BLOBS[(c*31+d*17)%900];disc(g,x+(((c+k[0])/26*2-1)+b[2]*.05)*r,y+(((d+k[1])/26*2-1)+b[3]*.05)*r,Math.max(.7,r*.007))}g.restore();ring(g,x,y,r,Math.max(2,r*.02))}]
];
chapter({
  id:'zoom',part:5,spot:'up',name:'Zoom out',ground:'#8edcf5',ask:'How big is everything?',
  lead:'Start with yourself. Then keep stepping back until the whole universe fits on the screen. Every step on the slider makes the view ten times wider.',
  alt:'Things nested inside each other, from a person to the whole universe',
  sliders:{u:{label:'Step back',min:.3,max:27.4,step:.005,val:.62,fmt:v=>10**v<.1*LY?'view '+len(10**v)+' wide':'view '+big(10**v/LY)+' light-years wide'}},
  buttons:[['Fly out',k=>{k.m.fly=k.m.fly===1?0:1;k.m.names()}],['Fly home',k=>{k.m.fly=k.m.fly===-1?0:-1;k.m.names()}]],
  live:k=>[['Light crosses it in',10**k.v.u/CC<1e-9?'no time':time(10**k.v.u/CC)]],
  start(k){k.m={fly:0,now:NEST[0]};k.m.names=()=>{k.press(0,k.m.fly===1?'Stop':'Fly out');k.press(1,k.m.fly===-1?'Stop':'Fly home')}},
  draw(k){
    if(k.m.fly){const n=k.s.u+k.m.fly*k.dt*1.15;if(n>=27.35||n<=.62){k.m.fly=0;k.m.names()}k.set('u',clamp(n,.62,27.35))}
    const{g,w,h}=fit(k.cv),W=10**k.v.u,s=Math.max(w,h*1.5)/W,cx=w*.5,cy=h*.52;g.fillStyle=k.ground;g.fillRect(0,0,w,h);
    engrave(g,w,h,{gap:h/30,weight:.9,holes:[]});let best=null,bd=9;
    /* the stars around us: each layer reaches ten times further than the last */
    if(k.v.u>17.3&&k.v.u<20.9)for(let n=16;n<21;n++){const R=6*10**n*s,al=clamp((R/h-.25)*3,0,1)*clamp((k.v.u-17.3)*4,0,1)*clamp((20.9-k.v.u)*2,0,1);if(al>0)for(let i=0;i<170;i++){const b=BLOBS[(i+n*170)%900],X=cx+b[2]*R*1.5,Y=cy+b[3]*R;if(X>-5&&X<w+5&&Y>-5&&Y<h+5){g.globalAlpha=al;disc(g,X,Y,1.6+2.2*b[0])}}g.globalAlpha=1}
    for(let i=NEST.length;i--;){const q=NEST[i],r=q[0]/2*s;if(r<2.2||r>w*7)continue;const far=Math.abs(Math.log10(r/(h*.38)));if(far<bd){bd=far;best=q}
      g.save();g.globalAlpha=clamp((r-7)/20,0,1)*clamp((w*6-r)/(w*3),0,1);const ox=q[4]?r*clamp(r/(h*.45)-1,0,1):0;if(i>7||i<4||i===6)disc(g,cx+ox,cy,Math.min(r*(i===8?1.2:1.0)+5,w*3),k.ground);q[3](g,cx+ox,cy,r,k.t);g.restore();
      if(r>h*.1&&r<h*.62)word(g,q[1],cx+(i===8?r*.42:0),Math.min(h-20,cy+Math.min(r*(i===1||i===10?.75:i===8?.9:1),h*.4)+18),{align:'center',size:16,bg:k.ground})}
    if(best)k.m.now=best;k.m.near=bd;if(W>3e13&&W<3e19){disc(g,cx,cy,4,RED);word(g,'us',cx+16,cy-10,{size:14,bg:k.ground})}
  },
  say(k){const W=10**k.v.u;return k.m.near<.45?k.m.now[2]:W>1e13&&W<4e16?'Empty. This is the gap between the stars.':W>3e17&&W<2e20?'Now there are other stars all around, millions of them, each a few light-years from the next.':'Keep going.'},
  goals:[
    ['Fit the whole Earth on the screen',k=>k.m.near<.3&&k.m.now[1]==='the Earth','Seven steps out from a person, more or less.'],
    ['Find our own galaxy',k=>k.m.near<.3&&k.m.now[1].startsWith('our galaxy, '),'It’s about 100,000 light-years wide.'],
    ['Go all the way to the edge',k=>k.s.u>=26.9&&k.v.u>26.7,'Press Fly out and enjoy the ride.']
  ],
  how:[
    ['Times ten, 27 times','From you to everything we can see is only about 27 steps, each ten times bigger than the last. Going the other way, an atom is just ten steps down.'],
    ['How can the edge be 46 billion light-years away?','Light from there has travelled for 13.8 billion years. But space kept growing behind it, so the place it left is now much further off than 13.8 billion light-years.'],
    ['What’s simplified','All the sizes are right, but you can’t draw real galaxies with dots. The pattern in the last picture is made up. Real galaxies do form threads and gaps like that.']
  ],
  art(g,w,h,t=0){const x=w*.5,y=h*.6,z=(t*.35)%3,C=[INK,'#fff','#8edcf5'];for(let i=-3;i<=7;i++){const r=Math.min(w,h)*.42*1.75**(-(i+z));if(r<w*.008||r>w*2)continue;disc(g,x,y,r,C[(i+6)%3]);ring(g,x,y,r,Math.max(1,r*.025))}disc(g,x,y,w*.012,RED)}
});

/* ---------- Looking back ---------- */
const ago=y=>(y>1e10?big(y,3)+' years':time(y*YEAR))+' ago';
const BACK=[[4.06e-8,'the Moon','You blinked.'],[1.58e-5,'the Sun','You were tying your shoes. If the Sun went out now, you’d have eight more minutes of sunshine.'],[4.6e-4,'Neptune','You were eating breakfast, or thinking about lunch.'],[4.25,'Proxima, the nearest star','You were about four years younger. Think what you looked like.'],[25,'the star Vega','Your parents were a lot younger. Perhaps they hadn’t met.'],[430,'the North Star','Shakespeare was writing plays. Nobody had pointed a telescope at the sky yet.'],[6500,'the Crab Nebula','People were farming and living in small towns. Nobody had built a pyramid yet.'],[26700,'the middle of our galaxy','It was the Ice Age. People painted animals on cave walls.'],[2.5e6,'the Andromeda galaxy','No humans like us. Our ancestors were chipping the first stone tools.'],[5.4e7,'the galaxy M87','The dinosaurs had been gone for 12 million years, and the ancestors of whales were still walking.'],[1.3e9,'the first black hole crash we ever felt','Life was tiny blobs in the sea. No plants on land, no animals anywhere.'],[1.35e10,'MoM-z14, the furthest galaxy yet','There was no Earth and no Sun. The universe was only 280 million years old.']];
chapter({
  id:'past',part:5,name:'Looking back',ground:'#ffc24a',ask:'Can you see the past?',
  lead:'Yes, every time you look up. Light takes time to travel, so you see things as they were when the light set off. The further away, the older the picture.',
  alt:'A beam of light on its way from something far away to an eye on Earth',
  sliders:{y:{label:'Look at something further away',min:0,max:BACK.length-1,step:.01,val:0,fmt:v=>ago(BACK[Math.round(v)][0])}},
  buttons:[['Nearer',k=>k.set('y',Math.round(k.s.y)-1)],['Further',k=>k.set('y',Math.round(k.s.y)+1)]],
  start(k){k.m={seen:new Set()}},
  draw(k){
    const{g,w,h}=fit(k.cv),i=Math.round(k.s.y),q=BACK[i],small=w<620;k.m.seen.add(i);g.fillStyle=k.ground;g.fillRect(0,0,w,h);const y=h*.63,x0=w*.12,x1=w*.86;
    for(let j=0;j<BACK.length;j++){const R=(x1-x0)*(j+1)/BACK.length*1.0;g.strokeStyle=INK;g.lineWidth=j===i?3:1;g.setLineDash(j===i?[]:[2,6]);g.beginPath();g.arc(x0,y,R,-.62,.62);g.stroke();g.setLineDash([]);if(j!==i)disc(g,x0+R,y,3)}
    const X=x0+(x1-x0)*(i+1)/BACK.length;g.fillStyle=k.ground;g.fillRect(x0+h*.06,y-9,Math.max(0,X-x0-h*.06),18);const lam=26;ripple(g,X-h*.05,y,x0+h*.07,y,6,lam,k.t*9,3.5,RED);
    const r=h*.055;disc(g,X,y,r+7,k.ground);if(i===0)moonFace(g,X,y,r,150,0);else if(i===2)disc(g,X,y,r,'#3d6fd6');else if(i<6){sunburst(g,X,y,r*.7,16,INK,k.t*.05);disc(g,X,y,r*.7,i===1?'#ffd84a':i===3?RED:'#fff')}else if(i===6)for(let j=0;j<70;j++){const b=BLOBS[j];disc(g,X+b[2]*r*1.3,y+b[3]*r,1.6+b[0],j%3?INK:RED)}else if(i===10){disc(g,X-r*.45,y,r*.42);disc(g,X+r*.5,y,r*.36);ring(g,X,y,r*1.15,2)}else spiral(g,X,y,r*1.5,k.t*.1,.6,INK,2.4);
    /* the eye */
    g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=4;g.beginPath();g.moveTo(x0-h*.09,y);g.quadraticCurveTo(x0,y-h*.11,x0+h*.07,y);g.quadraticCurveTo(x0,y+h*.11,x0-h*.09,y);g.fill();g.stroke();disc(g,x0+h*.012,y,h*.036);disc(g,x0+h*.025,y-h*.012,h*.01,'#fff');word(g,'you',x0,y+h*.14,{align:'center',size:15,bg:k.ground});
    const t=ago(q[0]),z=clamp(w*.075,26,76);g.font=`400 ${z}px ${LOUD}`;const tw=g.measureText(t).width;word(g,t,Math.max(16,w*.03),h*.12+z*.2,{size:Math.min(z,z*(w-40)/tw),face:LOUD,weight:400,bg:k.ground});word(g,'light left '+q[1],Math.max(18,w*.03+3),h*.12+z*1.02+6,{size:small?14:18,bg:k.ground});
  },
  say:k=>'Back then: '+BACK[Math.round(k.s.y)][2],
  goals:[
    ['See the Sun as it was eight minutes ago',k=>Math.round(k.s.y)===1&&k.touched,'It’s the second thing on the slider.'],
    ['Look further back than the first humans',k=>BACK[Math.round(k.s.y)][0]>=2.4e6,'You have to leave our galaxy.'],
    ['Visit everything on the slider',k=>k.m.seen.size===BACK.length,'Press Further until you run out, then check you didn’t skip any.']
  ],
  how:[
    ['300,000 km every second','That’s light. It could circle the Earth seven times while you say “one”. Nothing goes faster, and space is so big that it still feels slow.'],
    ['Someone could be watching the dinosaurs','If anyone lives 66 million light-years away and has an impossibly good telescope, they’d see the last dinosaurs right now.'],
    ['How far back can we go?','To 380,000 years after the start. Before that the universe was a glowing fog and light couldn’t get through. That last glow still reaches us from every direction. It’s part of the hiss on an old television.'],
    ['What’s simplified','The steps aren’t to scale. Some distances are uncertain: the North Star’s by a few light-years, the Crab’s by about a thousand.']
  ],
  art(g,w,h){const x=w*.12,y=h*.64;for(let i=1;i<10;i++){g.strokeStyle=i===9?RED:INK;g.lineWidth=w*.004*(1+i*.35);g.beginPath();g.arc(x,y,i*w*.092,-.55,.55);g.stroke()}g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=w*.008;const s=h*.2;g.beginPath();g.moveTo(x-s*.62,y);g.quadraticCurveTo(x,y-s*.8,x+s*.55,y);g.quadraticCurveTo(x,y+s*.8,x-s*.62,y);g.fill();g.stroke();disc(g,x+s*.06,y,s*.24)}
});

/* ---------- Growing space ---------- */
/* size of space against time; today is size 1 at time 0, time in billions of years, Hubble rate 68 */
function cosmos(m,L){const H=.0692,k=1-m-L,f=a=>m/a+L*a*a+k,out=[];let a=1,t=0;for(let i=0;i<4000&&a>.003;i++){const v=f(a);if(v<=0)break;const dt=Math.min(.02,a*.02)/(H*Math.sqrt(v))*.6;a-=dt*H*Math.sqrt(v);t-=dt;out.push([t,Math.max(a,0)])}out.reverse();out.push([0,1]);a=1;t=0;let dir=1,turn=null;for(let i=0;i<9000&&t<60&&a>.003&&a<30;i++){const v=f(a),dt=.02;if(dir>0&&v<=1e-5){dir=-1;turn=t}a+=dir*dt*H*Math.sqrt(Math.max(v,1e-5));t+=dt;out.push([t,Math.max(a,0)])}return{pts:out,birth:out[0][0],end:dir<0&&a<.01?t:null,at(t){const p=out;if(t<=p[0][0])return 0;if(t>=p[p.length-1][0])return p[p.length-1][1];let l=0,r=p.length-1;while(r-l>1){const c=l+r>>1;p[c][0]<t?l=c:r=c}return p[l][1]+(p[r][1]-p[l][1])*(t-p[l][0])/(p[r][0]-p[l][0])}}}
const GALS=(()=>{const a=[];for(let j=-9;j<=9;j++)for(let i=-14;i<=14;i++){const b=BLOBS[((j+9)*29+i+14)%900];a.push([i+(j&1?.5:0)+b[2]*.3,j*.88+b[3]*.3,b[0]])}return a})();
chapter({
  id:'grow',part:5,name:'Growing space',ground:'#ff8fb3',ask:'Is the universe getting bigger?',
  lead:'Yes. Galaxies aren’t flying through space. Space itself is growing between them, like dots on a balloon you’re blowing up. Tap any galaxy to stand on it.',
  alt:'Galaxies moving apart as space grows',stripAlt:'The size of space against time, with today marked',
  sliders:{
    t:{label:'Time',min:-15,max:60,step:.05,val:0,fmt:v=>Math.abs(v)<.03?'today':big(Math.abs(v)*1e9,3)+' years '+(v<0?'ago':'from now')},
    m:{label:'Stuff, which pulls inwards',min:0,max:4,step:.01,val:.31,fmt:v=>Math.abs(v-.31)<.03?'like ours':v<.03?'none':sig(v/.31,2)+' × ours'},
    L:{label:'Dark energy, which pushes outwards',min:0,max:1.2,step:.01,val:.69,fmt:v=>Math.abs(v-.69)<.03?'like ours':v<.02?'none':sig(v/.69,2)+' × ours'}
  },
  buttons:[['Play',k=>{const c=k.m.c;if(!k.m.run&&k.s.t>=Math.min(59.9,(c.end||60)-.1))k.set('t',Math.max(-15,c.birth));k.m.run=!k.m.run;k.press(0,k.m.run?'Stop':'Play')}],['Our universe',k=>{k.set('m',.31);k.set('L',.69);k.set('t',0)}]],
  live:k=>[['Space is',k.m.a<.004?'a single point':k.m.a>.995&&k.m.a<1.005?'its size today':(k.m.a<1?'1/'+sig(1/k.m.a,2):sig(k.m.a,3)+' ×')+' its size today'],['Began',big(-k.m.c.birth*1e9,3)+' years ago']],
  start(k){k.m={key:'',c:cosmos(.31,.69),run:false,me:[0,0],hop:0,a:1}},
  drag(k,x,y,w,h){const s=k.m.s,cx=w/2,cy=h/2;let b=null,bd=1e9;for(const p of GALS){const d=Math.hypot(cx+(p[0]-k.m.me[0])*s-x,cy+(p[1]-k.m.me[1])*s-y);if(d<bd){bd=d;b=p}}if(b&&(b[0]!==k.m.me[0]||b[1]!==k.m.me[1])){k.m.me=b;k.m.hop++;k.touched=true}},
  draw(k){
    const m=k.m,key=k.s.m+','+k.s.L;if(key!==m.key){m.key=key;m.c=cosmos(k.s.m,k.s.L)}
    if(m.run){k.set('t',k.s.t+k.dt*5);if(k.s.t>=59.95||(m.c.end&&k.s.t>m.c.end)){m.run=false;k.press(0,'Play')}}
    const{g,w,h}=fit(k.cv),t=k.v.t,a=m.a=Math.max(.002,m.c.end&&t>m.c.end?0:m.c.at(t)),z=Math.max(1,(a/3.2)**.8),s=m.s=h*.155*a/z,cx=w/2,cy=h/2,rate=(m.c.at(t+.05)-m.c.at(t-.05))/.1/Math.max(a,.01);
    g.fillStyle=k.ground;g.fillRect(0,0,w,h);
    if(a<.03){sunburst(g,cx,cy,h*.1*(1+.1*Math.sin(k.t*20)),24,INK,k.t);disc(g,cx,cy,h*.1,'#fff')}
    else for(const p of GALS){const X=cx+(p[0]-m.me[0])*s,Y=cy+(p[1]-m.me[1])*s;if(X<-30||X>w+30||Y<-30||Y>h+30)continue;const me=p===m.me||(Math.abs(p[0]-m.me[0])<.31&&Math.abs(p[1]-m.me[1])<.31&&m.hop===0&&Math.hypot(p[0],p[1])<.45),r=Math.max(1.5,Math.min(h*.016,s*.24)*(.7+.6*p[2])/Math.sqrt(z));
      const L=clamp(rate*9,-.5,.6)*Math.min(1,s/(h*.09));if(!me&&Math.abs(L)>.02&&s>16){g.strokeStyle='#fff';g.lineWidth=2.5;g.beginPath();g.moveTo(X,Y);g.lineTo(X+(X-cx)*L*.55,Y+(Y-cy)*L*.55);g.stroke()}
      if(me){m.me0=p;disc(g,X,Y,r+7,k.ground);ring(g,X,Y,r+7,3,RED);disc(g,X,Y,r+1,RED);word(g,'you',X,Y+r+22,{align:'center',size:15,bg:k.ground})}else{g.fillStyle=INK;g.beginPath();g.ellipse(X,Y,r*1.35,r*.7,p[2]*6,0,TAU);g.fill()}}
  },
  strip(k){const c=k.m.c;plot(k.ch,{x0:-15,x1:60,y0:0,y1:5,at:k.v.t,curves:[{f:t=>t<c.birth||(c.end&&t>c.end)?NaN:c.at(t),w:3}],dots:[[k.v.t,clamp(k.m.a,0,5),col.red]],xs:[[-13.8,'the start'],[0,'today'],[20,'in 20 billion years'],[40,'40 billion'],[58,'60 billion']],ys:[[1,'today’s size']]})},
  say(k){const c=k.m.c,t=k.s.t,a=k.m.a;if(c.end&&t>c.end-.2)return'Everything fell back together. This is called the Big Crunch. Our universe doesn’t look as if it’ll do this.';if(a<.03)return'The start. Everything there is, squeezed closer together than you can imagine. We call it the Big Bang, but nothing exploded into a room. The room itself began.';if(c.end)return'Too much stuff. Gravity will win in the end and pull it all back.';if(k.m.hop)return'You’ve moved to another galaxy, and it still looks as if everyone is running away from you. There’s no middle.';return t>5?'Dark energy keeps pushing, faster and faster. In the far future the other galaxies will be too far away to see at all.':'The white tails show where each galaxy came from as space grew. The further away, the faster it goes.'},
  goals:[
    ['Go back to the moment everything was together',k=>k.m.a<.03&&k.s.t<0,'Slide the time to the left, to 13.8 billion years ago.'],
    ['Stand on another galaxy',k=>k.m.hop>0,'Tap any dot in the picture. Does the view look different?'],
    ['Make a universe that falls back in on itself',k=>k.m.c.end!==null&&k.s.t>k.m.c.end-.5,'Lots of stuff, no dark energy, then press Play.']
  ],
  how:[
    ['v = H₀ × d','Twice as far, twice as fast. Edwin Hubble showed it in 1929 using distances measured by Henrietta Leavitt’s method. H₀ is about 70 km/s for every 3.26 million light-years.',1],
    ['Dark energy','In 1998 two teams found that the growth is speeding up. Something is pushing. It makes up about 68% of everything and nobody knows what it is. New measurements hint that it may be getting weaker, which would change the ending.'],
    ['Why don’t we grow too?','Atoms hold you together far more strongly than space pulls. The same goes for the Earth, the solar system and the whole galaxy. Only the big gaps grow.'],
    ['What’s simplified','The size of space comes from Einstein’s equations with matter and a steady dark energy. The heat of the first few thousand years is left out. Where the galaxies sit is made up.']
  ],
  art(g,w,h,t=0){const x=w*.5,y=h*.63;for(let i=0;i<9;i++)for(let j=0;j<4;j++){const a=i/9*TAU+j*.35,r=Math.min(w,h)*(.07+.1*j),l=r*.32;g.strokeStyle='#fff';g.lineWidth=w*.008;g.beginPath();g.moveTo(x+Math.cos(a)*(r-l),y+Math.sin(a)*(r-l));g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);g.stroke();disc(g,x+Math.cos(a)*r,y+Math.sin(a)*r,w*(.006+.004*j))}disc(g,x,y,w*.02,RED)}
});

/* ---------- Missing ---------- */
const KG=4.30e-6,visM=r=>6e10*(1-Math.exp(-r/3)*(1+r/3)),speedAt=(r,h)=>Math.sqrt(KG*visM(r)/r+h*57600*(1-6/r*Math.atan(r/6)));
const SEEN=[3,5,7,9,11,13,15,17,19,21,23,25].map((r,i)=>[r,speedAt(r,1)+BLOBS[i+77][2]*9]);
chapter({
  id:'dark',part:5,name:'Missing',ground:LIL,ask:'What holds a galaxy together?',
  lead:'Not the stars. They’re far too light for how fast they fly. Take the invisible stuff away and see what happens to the galaxy.',
  alt:'A turning galaxy whose stars fly off if there is too little dark matter',stripAlt:'How fast stars go at each distance from the middle, measured and calculated',
  sliders:{h:{label:'Dark matter',min:0,max:2.2,step:.01,val:0,fmt:v=>v<.01?'none':Math.abs(v-1)<.06?'as much as we think':Math.round(v*100)+'% of what we think'}},
  buttons:[['Put the stars back',k=>k.m.reset()]],
  live:k=>[['Stars lost',k.m.lost+' of '+k.m.n],['Share you can’t see',Math.round(100*k.m.share)+'%']],
  start(k){k.m={lost:0,n:420,share:0};k.m.reset=()=>{k.m.P=Array.from({length:k.m.n},(_,i)=>{const b=BLOBS[i],r=2+23*b[0]**.62,a=i%4===3?b[1]*TAU:i%2*Math.PI+Math.log(r)*2.5+b[2]*.7,v=speedAt(r,1);return[Math.cos(a)*r,Math.sin(a)*r,-Math.sin(a)*v,Math.cos(a)*v,0]})};k.m.reset()},
  change(k){if(!k.m.at||performance.now()-k.m.at>400)k.m.reset();k.m.at=performance.now()},
  draw(k){
    const{g,w,h}=fit(k.cv),m=k.m,H=k.v.h;g.fillStyle=k.ground;g.fillRect(0,0,w,h);const s=h/64,cx=w*.5,cy=h*.5,dt=k.dt*.034;m.lost=0;
    if(H>.02){const n=Math.round(clamp(H,0,2.2)*15);for(let i=n;i>0;i--)ring(g,cx,cy,i*h*.034*(2.2-.2*H),1.2,INK,[2,7])}
    for(let q=0;q<2;q++)for(const p of m.P){const r=Math.hypot(p[0],p[1])+.05,v2=speedAt(r,H)**2,a=-v2/r/r*(1.0227e0);p[2]+=a*p[0]*dt/2*1;p[3]+=a*p[1]*dt/2*1;p[0]+=p[2]*dt/2*1.0227;p[1]+=p[3]*dt/2*1.0227}
    for(const p of m.P){const r=Math.hypot(p[0],p[1]);if(r>36){m.lost++;}const X=cx+p[0]*s,Y=cy+p[1]*s*.8;if(X<-5||X>w+5||Y<-5||Y>h+5)continue;if(r>30){g.strokeStyle=RED;g.lineWidth=2;g.beginPath();g.moveTo(X,Y);g.lineTo(X-p[2]*s*.02,Y-p[3]*s*.016);g.stroke()}disc(g,X,Y,r>30?3.4:2.8,r>30?RED:INK)}
    disc(g,cx,cy,h*.045);const R=25;m.share=1-KG*visM(R)/R/speedAt(R,H)**2;
  },
  strip(k){plot(k.ch,{x0:0,x1:26,y0:0,y1:340,curves:[{f:r=>r<.6?NaN:speedAt(r,0),dash:[6,5],c:col.soft},{f:r=>r<.6?NaN:speedAt(r,k.v.h),w:3}],dots:SEEN.map(p=>[...p,col.red]),xs:[[0,'middle'],[8.2,'the Sun is here'],[16,'52,000 ly'],[25,'82,000 ly']],ys:[[220,'220 km/s']]})},
  say(k){const h=k.s.h;return h<.35?'The red dots are the speeds we really measure. With only the stars and gas we can see, there isn’t enough gravity to hold them, and the galaxy falls to pieces.':Math.abs(h-1)<.08?'Now the line runs through the dots, and nothing escapes. This is why astronomers believe in dark matter, though nobody has ever caught a piece of it.':h>1.25?'Too much. The stars get pulled in and the galaxy shrinks. That doesn’t match the dots either.':'Better, but the outer stars still wander off. Add more.'},
  goals:[
    ['Let the galaxy fall apart: lose 60 stars',k=>k.m.lost>=60,'Take all the dark matter away and wait.'],
    ['Match the speeds we really measure',k=>Math.abs(k.s.h-1)<.05,'Slide until the solid line runs through the red dots.'],
    ['Overdo it: make 88% of the galaxy invisible',k=>k.m.share>=.88,'Push the slider almost to the end and watch the stars get pulled in.']
  ],
  how:[
    ['v² = G M(r) / r','A star’s speed tells you how much mass is inside its path. Far out there are hardly any stars left, so speeds should drop. They don’t. So there’s more mass out there than you can see.',1],
    ['Vera Rubin','In the 1970s she and Kent Ford measured galaxy after galaxy and always found the same flat line. People didn’t believe it at first. Fritz Zwicky had seen a hint in 1933 and nobody listened to him either.'],
    ['So what is it?','Probably some kind of particle that ignores light completely. Detectors deep underground have been waiting for one for decades. A few scientists think it’s gravity we’ve got wrong instead. This one’s still open.'],
    ['What’s simplified','The stars, gas and dark matter are smooth, simple shapes chosen to look like the Milky Way, and the red dots are made to match its measured speeds roughly. One second here is about 35 million years.']
  ],
  art(g,w,h){const x=w*.5,y=h*.63,R=Math.min(w,h)*.3;for(let i=1;i<9;i++)ring(g,x,y,R*(.35+i*.13),w*.005,INK,[w*.006,w*.02]);disc(g,x,y,R*.98,LIL);spiral(g,x,y,R*.95,.3,.8,INK,1.7)}
});

/* ---------- Day one ---------- */
const heatAt=t=>t<1.2e13?Math.min(1e10/Math.sqrt(t),1e16):3000*(t/1.2e13)**(-2/3);
const AGES=[[-6,-4.6,'Soup','Too hot even for the insides of atoms. Everything is a soup of tiny particles.'],[-4.6,.8,'First building blocks','Protons and neutrons form. They’re the parts atoms are made of, and most of yours are this old.'],[.8,3.2,'A giant oven','For a few minutes the whole universe is hotter than the middle of the Sun, and a quarter of its hydrogen turns into helium.'],[3.2,12.9,'Glowing fog','Hot, bright and thick. Light can’t go far before it bumps into something.'],[12.9,13.35,'The fog clears','380,000 years in, it’s cool enough for whole atoms. Light can finally travel, and we can still see that light today.'],[13.35,15.6,'The dark ages','No stars anywhere. Just gas, slowly gathering where there was a little more of it.'],[15.6,16.4,'First stars','Gravity squeezes the gas until it lights up. The first stars are huge and don’t live long.'],[16.4,17.41,'Galaxies','Stars gather into galaxies. Big stars blow up and scatter the stuff that planets are made of.'],[17.41,17.62,'The Sun and the Earth','Around 9.2 billion years in, a cloud in one ordinary galaxy falls together. That’s us.'],[17.62,18,'Today','13.8 billion years. You’re here, asking how it all began.']];
const ageOf=u=>AGES.find(a=>u<a[1])||AGES[AGES.length-1];
chapter({
  id:'bang',part:5,name:'Day one',ground:'#ff7a5c',ask:'How did it all begin?',
  lead:'Hot, crowded and tiny. Then it grew and cooled, and everything you know came out of that. Slide from the first millionth of a second to today.',
  alt:'Particles in the young universe slowly gathering into stars and galaxies',stripAlt:'The temperature of space against time',
  sliders:{u:{label:'Time since the beginning',min:-6,max:17.64,step:.01,val:-6,fmt:v=>v>17.63?'13.8 billion years, today':time(10**v)}},
  buttons:[['Play',k=>{if(!k.m.run&&k.s.u>17.6)k.set('u',-6);k.m.run=!k.m.run;k.press(0,k.m.run?'Stop':'Play')}]],
  live:k=>{const T=heatAt(10**k.v.u);return[['Space is at',T>1e4?big(T)+' °C':Math.round(T-273.15).toLocaleString('en').replace('-','−')+' °C']]},
  start(k){k.m={run:false}},
  draw(k){
    if(k.m.run){k.set('u',k.s.u+k.dt*1.5);if(k.s.u>=17.63){k.m.run=false;k.press(0,'Play')}}
    const{g,w,h}=fit(k.cv),u=k.v.u,hot=clamp((13.2-u)/3,0,1),A=ageOf(u),mix=(a,b,t)=>a.map((q,i)=>Math.round(q+(b[i]-q)*t)),bg=u<12.7?mix([255,122,92],[255,190,92],clamp((u-3)/9,0,1)):mix([255,190,92],[21,19,15],clamp((u-12.7)/.75,0,1)),B=`rgb(${bg})`,dark=u>13.05,ink=dark?CREAM:INK;g.fillStyle=B;g.fillRect(0,0,w,h);
    const heat=clamp((14-u)/20,.02,1),n=w<620?260:520,cl=clamp((u-13.6)/2.6,0,1),pair=clamp((u+4.8)/.6,0,1),nuc=clamp((u-1.2)/1.4,0,1),atom=clamp((u-12.85)/.3,0,1);
    for(let i=0;i<n;i++){const b=BLOBS[i],id=Math.floor(i/3),q=BLOBS[(id*7+11)%900],j=i%3,ph=i*2.4,free=[b[0]*w+Math.sin(k.t*(8+b[1]*9)+ph)*h*.05*heat,b[1]*h+Math.cos(k.t*(7+b[0]*9)+ph)*h*.05*heat];
      let cx=q[0]*w+Math.sin(k.t*(3+q[1]*4)+id)*h*.06*heat,cy=q[1]*h+Math.cos(k.t*(3+q[0]*4)+id)*h*.06*heat;
      if(cl>0){const c=Math.floor(q[2]*3.99+4),N=BLOBS[(c*37+5)%900],nx=(.08+.84*N[0])*w,ny=(.12+.72*N[1])*h,a=q[1]*TAU+k.t*.1,r=h*(.03+.1*q[0]);cx+=(nx+Math.cos(a)*r*1.5-cx)*cl;cy+=(ny+Math.sin(a)*r*.8-cy)*cl}
      const x=free[0]+(cx+Math.cos(j*2.1+k.t*3)*3.4*(1-atom)-free[0])*pair,y=free[1]+(cy+Math.sin(j*2.1+k.t*3)*3.4*(1-atom)-free[1])*pair,lit=u>15.6&&id%3<clamp((u-15.4)*2,0,3)&&j===0;
      if(lit)star5(g,x,y,(u<16.4?7:4.6)*(1+.12*Math.sin(k.t*5+i)),id%4?'#ffd84a':'#fff');else disc(g,x,y,u<-4.6?2.6:j===0?3:atom>.5?.1:2.3,j===0?ink:u<13?RED:ink);if(nuc>.5&&atom<.5&&id%8===0&&j===0)ring(g,x,y,8,1.6,ink)}
    if(u>17.41){const x=w*.5,y=h*.45;disc(g,x,y,h*.13,B);sunburst(g,x,y,h*.055,18);disc(g,x,y,h*.055,'#ffd84a');ring(g,x,y,h*.12,1.5,CREAM,[3,5]);disc(g,x+Math.cos(k.t)*h*.12,y+Math.sin(k.t)*h*.12,h*.012,'#5aa9d6')}
    const z=clamp(w*.05,24,54);word(g,A[2],Math.max(16,w*.03),h*.1+z*.3,{size:z,face:LOUD,weight:400,c:ink,bg:B});
  },
  strip(k){plot(k.ch,{x0:-6,x1:17.64,y0:0,y1:14,at:k.v.u,curves:[{f:x=>Math.log10(heatAt(10**x)),w:3}],xs:[[-6,'a millionth of a second'],[0,'1 s'],[3.56,'an hour'],[7.5,'a year'],[13.08,'380,000 years'],[17.64,'today']],ys:[[7.18,'middle of the Sun',col.red],[3.76,'surface of the Sun']]})},
  say:k=>ageOf(k.v.u)[3],
  goals:[
    ['Clear the fog, so light can travel',k=>k.v.u>12.95&&k.v.u<13.4,'It happened 380,000 years after the start.'],
    ['Switch on the first stars',k=>k.v.u>15.6&&k.v.u<16.4,'Wait for the dark ages to end, a few hundred million years in.'],
    ['Find the moment the Sun was born',k=>Math.abs(10**k.v.u/YEAR-9.2e9)<4e8,'The Sun is 4.6 billion years old. Count back from 13.8.']
  ],
  how:[
    ['How can anyone know this?','Three clues. Galaxies are moving apart, so they were once together. There’s a faint glow left over from the hot fog, in every direction. And the oldest gas is a quarter helium, exactly what a few minutes of cooking should leave.'],
    ['T ≈ 10¹⁰ K / √t','For the first few hundred thousand years, with t in seconds. After one second it was ten billion degrees. After three minutes, a mere billion.',1],
    ['Found by accident','In 1964 Arno Penzias and Robert Wilson couldn’t get rid of a hiss in their radio antenna. They even cleaned out the pigeon droppings. It was the glow of the Big Bang, and it won them a Nobel Prize.'],
    ['What’s simplified','The dots stand for far too many particles to draw. The first moment of all, before our slider begins, is where physics runs out. Nobody knows what came before, or whether “before” means anything.']
  ],
  art(g,w,h){const x=0,y=h*.66;for(let i=0;i<230;i++){const b=BLOBS[i],t=b[0]**.75,X=t*w*1.02,W=h*.3*Math.sqrt(t);disc(g,X,y+b[2]*W,w*(.0035+.008*t*BLOBS[i+300][0]),t<.28?'#fff':INK)}sunburst(g,x,y,h*.13,18,INK);disc(g,x,y,h*.13,'#fff')}
});

/* ---------- Galaxy crash ---------- */
function swarm(aim,speed,M){                                 // two soft masses, each with a disc of weightless stars
  const mk=(X,Y,VX,VY,m,sp,tilt,n,o)=>{const a=[];for(let i=0;i<n;i++){const b=BLOBS[(i+o)%900],r=(.35+2.6*Math.sqrt(b[0]))*Math.sqrt(m),q=b[1]*TAU,v=Math.sqrt(m*r*r/(r*r+.16)**1.5)*sp;a.push([X+Math.cos(q)*r,Y+Math.sin(q)*r*tilt,VX-Math.sin(q)*v,VY+Math.cos(q)*v*tilt,o?1:0])}return a};
  const d=9,vx=speed*Math.sqrt(2*(1+M)/d),f=1/(1+M);
  return{t:0,A:[-d*M*f,-aim*M*f,vx*M*f,0,1],B:[d*f,aim*f,-vx*f,0,M],S:[...mk(-d*M*f,-aim*M*f,vx*M*f,0,1,1,1,430,0),...mk(d*f,aim*f,-vx*f,0,M,-1,.8,430,430)],close:99,merged:0};
}
function stirSwarm(q,dt){
  const{A,B}=q,pull=(p,o,m,e)=>{const x=o[0]-p[0],y=o[1]-p[1],r=(x*x+y*y+e)**1.5;return[m*x/r,m*y/r]};
  const a=pull(A,B,B[4],.35),b=pull(B,A,A[4],.35),r=Math.hypot(A[0]-B[0],A[1]-B[1]),drag=.13*Math.exp(-r/2.1);
  const rx=B[2]-A[2],ry=B[3]-A[3],M=B[4],T=1+M;A[2]+=(a[0]+drag*rx*M/T)*dt;A[3]+=(a[1]+drag*ry*M/T)*dt;B[2]+=(b[0]-drag*rx/T)*dt;B[3]+=(b[1]-drag*ry/T)*dt;
  for(const p of q.S){const u=pull(p,A,1,.16),v=pull(p,B,M,.16*M);p[2]+=(u[0]+v[0])*dt;p[3]+=(u[1]+v[1])*dt;p[0]+=p[2]*dt;p[1]+=p[3]*dt}
  for(const c of[A,B]){c[0]+=c[2]*dt;c[1]+=c[3]*dt}q.t+=dt;q.close=Math.min(q.close,r);q.merged=r<.7?q.merged+dt:0;
}
chapter({
  id:'merge',part:5,name:'Galaxy crash',ground:'#7fe0c0',ask:'What if our galaxy hit another one?',
  lead:'It might, one day. Two galaxies fall together, swing past, and tear long tails out of each other. The stars themselves almost never touch, because there’s so much room between them.',
  alt:'Two spiral galaxies made of dots passing through each other',
  sliders:{
    b:{label:'How well it’s aimed',min:0,max:5,step:.05,val:2,fmt:v=>v<.4?'head on':v<1.8?'close':v<3.5?'a near miss':'a wide miss'},
    s:{label:'Speed',min:.3,max:2,step:.02,val:.8,fmt:v=>v<.7?'slow':v<1.05?'just falling':v<1.5?'fast':'very fast'},
    m:{label:'The other galaxy',min:.2,max:1.6,step:.02,val:1,fmt:v=>v<.45?'much smaller':v<.85?'smaller':v<1.15?'the same size':'bigger',hole:1}
  },
  buttons:[['Start again',k=>k.m.fresh()]],
  live:k=>[['Time',big(k.m.q.t*48e6)+' years'],['Stolen stars',k.m.stolen]],
  start(k){k.m={stolen:0,tail:0};k.m.fresh=()=>{k.m.q=swarm(k.s.b,k.s.s,k.s.m);k.m.wait=0;k.m.tail=0;k.m.stolen=0;k.m.heist=0;k.m.z=0};k.m.fresh()},
  change(k){k.m.fresh()},
  draw(k){
    const m=k.m,q=m.q;if(q.t<75){const n=3,dt=k.dt*2.1/n;for(let i=0;i<n;i++)stirSwarm(q,dt)}
    const{g,w,h}=fit(k.cv),d=Math.hypot(q.A[0]-q.B[0],q.A[1]-q.B[1]),want=clamp(Math.max(11,d*1.35),11,24);m.z=m.z?m.z+(want-m.z)*(1-Math.exp(-k.dt*2)):want;const s=h/m.z,cx=w/2,cy=h/2;g.fillStyle=k.ground;g.fillRect(0,0,w,h);
    let st=0,far=0;for(const p of q.S){const X=cx+p[0]*s,Y=cy+p[1]*s,ra=Math.hypot(p[0]-q.A[0],p[1]-q.A[1]),rb=Math.hypot(p[0]-q.B[0],p[1]-q.B[1]),near=Math.min(ra,rb);if(near>6)far++;if(d>3.2&&near<2.2&&(ra<rb?0:1)!==p[4])st++;g.fillStyle=p[4]?RED:INK;g.fillRect(X-1.7,Y-1.7,3.4,3.4)}
    m.tail=far;if(q.close<6)m.stolen=st;if(q.close<6&&d>9)m.heist=Math.max(m.heist,st);for(const[c,o]of[[INK,q.A],[RED,q.B]]){disc(g,cx+o[0]*s,cy+o[1]*s,h*.02*Math.sqrt(o[4])+3,k.ground);disc(g,cx+o[0]*s,cy+o[1]*s,h*.02*Math.sqrt(o[4]),c)}
  },
  say(k){const q=k.m.q;return q.merged>4?'They’ve become one. In time this mess will settle into a round, smooth galaxy with no spiral arms.':k.m.tail>120?'Look at the tails. Hundreds of real galaxies out there look just like this right now.':q.close<4&&q.t>4?'They’ve passed through each other. Gravity is still pulling, so watch what the stars do next.':'Here they come. The black dots are us and the red ones are the visitor.'},
  goals:[
    ['Make the two galaxies become one',k=>k.m.q.merged>4,'Aim well and don’t rush. Then give it time.'],
    ['Pull out long tails: 150 stars flung far away',k=>k.m.tail>=150,'A near miss works better than a direct hit.'],
    ['Let one galaxy steal 20 stars and get away',k=>k.m.heist>=20,'Fast enough to escape, close enough to grab.']
  ],
  how:[
    ['Will it happen to us?','The big Andromeda galaxy is coming our way at 110 km/s. For years people were sure we’d crash in about 4 billion years. A study in 2025 went through the numbers again and found it’s about 50:50 over the next 10 billion.'],
    ['Would we notice?','Probably not. If the Sun were a marble one centimetre wide, the next star would be about 300 km away. Two swarms like that pass straight through each other. The gas does collide, though, and lights up in a storm of new stars.'],
    ['An old trick','In 1972 the brothers Alar and Juri Toomre did this on an early computer with a hundred or so dots, and showed that the strange tails astronomers had photographed were left by near misses. This toy uses their method.'],
    ['What’s simplified','Each galaxy pulls as one heavy point, and the dots don’t pull on each other. The braking that makes galaxies merge is added by hand. It’s flat, and the timescale is rough.']
  ],
  art(g,w,h){spiral(g,w*.37,h*.68,w*.23,.4,.8,INK,1.7);spiral(g,w*.68,h*.52,w*.19,2.2,.55,RED,1.9)}
});
