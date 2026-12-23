/* Five toys: making a hole, sizes, time, tides, and Hawking radiation. */

/* ---------- Squeeze ---------- */
const THINGS={earth:['the Earth',5.972e24,6.371e6],sun:['the Sun',1.989e30,6.957e8],moon:['the Moon',7.35e22,1.737e6],jupiter:['Jupiter',1.898e27,6.991e7],you:['you',65,.25]};
const rsOf=m=>2*G*m/CC**2;
function speedWord(v){return v>=.01*CC?sig(v/CC*100,3)+'% of light':v>=1000?sig(v/1000,3)+' km/s':big(v)+' m/s'}
chapter({
  id:'squeeze',name:'Squeeze',ground:'#ff8f3a',ask:'How do you make a black hole out of anything?',
  lead:'Keep the mass, shrink the size. Gravity at the surface grows until nothing gets off it, not even light.',
  alt:'A ball being squeezed while pebbles are thrown off its surface',stripAlt:'Escape speed against size',
  picks:[['earth','Earth'],['sun','Sun'],['moon','Moon'],['jupiter','Jupiter'],['you','You']],
  sliders:{
    q:{label:'Squeeze',min:0,max:1,step:.0005,val:.35,fmt:(v,k)=>len(2*k.m.size(v))+' wide'},
    v:{label:'Throw pebbles at',min:0,max:8.4768,step:.002,val:5.75,fmt:v=>v>8.476?'the speed of light':speedWord(10**v)}
  },
  live:k=>{const R=k.m.R,M=k.m.M;return[['Escape speed',R<=rsOf(M)*1.0005?'none':speedWord(Math.sqrt(2*G*M/R))],['One teaspoon weighs',big(Math.min(M,M/(4/3*Math.PI*R**3)*5e-6))+' kg'],['Hole at',len(2*rsOf(M))+' wide']]},
  start(k){k.m.size=q=>{const[,m,r]=THINGS[k.pick],a=Math.log(r),b=Math.log(rsOf(m)*.85);return Math.exp(a+(b-a)*q)};k.m.peb=[];k.m.next=0},
  change(k,n){if(!n)k.m.peb=[]},
  draw(k){
    const{g,w,h}=fit(k.cv),[,M]=THINGS[k.pick],R=k.m.R=k.m.size(k.v.q);k.m.M=M;
    const rs=rsOf(M),made=k.m.made=R<=rs*1.0005,cx=w/2,cy=h/2,px=h*(.36-.24*k.v.q),q=(2*G*M/R)/10**(2*k.v.v);
    g.fillStyle=k.ground;g.fillRect(0,0,w,h);
    engrave(g,w,h,{gap:h/36,weight:1.3+k.v.q*.9,holes:[{x:cx,y:cy,r:px*(.15+k.v.q*1.1)}]});
    k.m.next-=k.dt;if(k.m.next<0&&k.m.peb.length<70){k.m.next=.05;const a=Math.random()*TAU;k.m.peb.push({a,r:1,u:1,ok:q<1})}
    disc(g,cx,cy,px+Math.max(5,px*.06),k.ground);
    /* pebbles: Newton's law scaled so the throw is speed 1 and the surface radius 1 */
    for(const p of k.m.peb){p.u-=.5*q/p.r**2*k.dt*2.2;p.r+=p.u*k.dt*2.2;const f=p.r<1?0:1;if(f&&!made){disc(g,cx+p.r*px*Math.cos(p.a),cy-p.r*px*Math.sin(p.a),6.5,k.ground);disc(g,cx+p.r*px*Math.cos(p.a),cy-p.r*px*Math.sin(p.a),4.2,q<1?'#fff':INK)}}
    k.m.peb=k.m.peb.filter(p=>p.r>=1&&p.r*px<w);
    if(made)disc(g,cx,cy,px);
    else{
      g.save();g.beginPath();g.arc(cx,cy,px,0,TAU);g.clip();g.fillStyle=k.ground;g.fillRect(cx-px,cy-px,2*px,2*px);
      const n=9+Math.round(k.v.q*30);for(let i=0;i<n;i++){const y=cy-px+(i+.5)/n*2*px;g.fillStyle=INK;g.fillRect(cx-px,y-px/n*(.35+.55*k.v.q),2*px,2*px/n*(.35+.55*k.v.q))}
      g.restore();ring(g,cx,cy,px,3);
    }
  },
  strip(k){
    const[,M,r0]=THINGS[k.pick],rs=rsOf(M),a=Math.log10(r0),b=Math.log10(rs*.85),f=x=>.5*Math.log10(2*G*M/10**(a+(b-a)*x)),n=5,y0=Math.min(f(0),k.v.v)-.6;
    plot(k.ch,{x0:0,x1:1,y0,y1:9,at:k.v.q,curves:[{f:x=>f(x)>Math.log10(CC)?NaN:f(x)}],dots:[[k.v.q,Math.min(f(k.v.q),Math.log10(CC))]],xs:Array.from({length:n},(_,i)=>[i/(n-1)*.98,len(2*10**(a+(b-a)*i/(n-1)*.98))]),ys:[[Math.log10(CC),'speed of light',col.red],[k.v.v,'your pebbles']]});
  },
  say(k){
    const[n]=THINGS[k.pick],v2=2*G*k.m.M/k.m.R;
    if(k.m.made)return`That’s it. Squeezed to ${len(2*rsOf(k.m.M))} across, ${n} would be a black hole. The mass hasn’t changed, so anything far away would feel no difference at all.`;
    return v2<10**(2*k.v.v)?'The white pebbles are fast enough to leave for good.':'Every pebble falls back. Throw harder, or squeeze less.';
  },
  goals:[
    ['Turn the Earth into a black hole',k=>k.pick==='earth'&&k.m.made],
    ['Turn yourself into one',k=>k.pick==='you'&&k.m.made],
    ['Squeeze the Sun to the size of a neutron star, 20 to 28 km wide, and still get a pebble off it',k=>k.pick==='sun'&&2*k.m.size(k.s.q)>2e4&&2*k.m.size(k.s.q)<2.8e4&&10**(2*k.s.v)>2*G*THINGS.sun[1]/k.m.size(k.s.q)]
  ],
  how:[
    ['r<sub>s</sub> = 2GM / c<sup>2</sup>','Set the escape speed equal to the speed of light and this drops out. John Michell did it in 1783 with Newton’s laws and called the results dark stars. Einstein’s theory gives the same size, by a very different route.',1],
    ['Who does the squeezing?','A dying star. While it burns, heat holds it up. When the fuel runs out, the middle collapses. Small stars stop at a white dwarf the size of the Earth, bigger ones at a neutron star the size of a city. The heaviest have nothing left to stop them.'],
    ['The Sun won’t do it','It’s too light. And if it did turn into a black hole tonight, the Earth would carry on round it in the same orbit, just in the dark. Black holes pull no harder than anything else of the same mass.']
  ],
  art(g,w,h){const x=w/2,y=h*.6,R=Math.min(w,h)*.3;for(let i=0;i<7;i++){const r=R*(1-i*.125);ring(g,x,y,r,Math.max(1.5,R*(.02+i*.012)))}disc(g,x,y,R*.2);g.fillStyle=INK;for(let i=0;i<8;i++){const a=i/8*TAU+.39;g.save();g.translate(x+Math.cos(a)*R*1.28,y+Math.sin(a)*R*1.28);g.rotate(a);g.beginPath();g.moveTo(-R*.17,0);g.lineTo(R*.12,-R*.13);g.lineTo(R*.12,R*.13);g.fill();g.restore()}}
});

/* ---------- Sizes ---------- */
/* name, radius in m, black hole?, note */
const ZOO=[
  ['A marble',.008,0,'About 1.6 cm across.'],
  ['The Earth as a black hole',.00887,1,'All six thousand billion billion tonnes of it, 1.8 cm across.'],
  ['A football',.11,0,'22 cm across.'],
  ['Jupiter as a black hole',2.82,1,'It would fit in a living room. The living room wouldn’t survive.'],
  ['Mount Fuji',3776/2,0,'Its height, 3,776 m, is drawn as the width.'],
  ['The Sun as a black hole',2953,1,'Six kilometres across. You could cycle round it in an hour.'],
  ['Gaia BH1',9.3*2953,1,'The nearest one known, 1,560 light-years away. About 9.3 suns, quietly circled by a star like ours.'],
  ['Cygnus X-1',21.2*2953,1,'21 suns, 7,200 light-years away. The first object widely accepted as a black hole.'],
  ['What GW150914 left behind',63*2953,1,'About 63 suns. The hole behind the first gravitational wave ever caught.'],
  ['Osaka to Tokyo',2e5,0,'400 km in a straight line.'],
  ['What GW231123 left behind',225*2953,1,'About 225 suns, from holes of roughly 100 and 140. Announced in July 2025.'],
  ['The Earth',6.371e6,0,'12,700 km across.'],
  ['The Sun',6.957e8,0,'1.4 million km across.'],
  ['Sagittarius A*',4.3e6*2953,1,'4.3 million suns, in the middle of our own galaxy, 27,000 light-years away.'],
  ['Mercury’s orbit',5.79e10,0,'The Sun’s closest planet stays about 58 million km from it.'],
  ['Neptune’s orbit',4.5e12,0,'The edge of the planets.'],
  ['M87*',6.5e9*2953,1,'6.5 billion suns. The first black hole ever photographed, in 2019.'],
  ['TON 618',4.07e10*2953,1,'About 41 billion suns, one of the heaviest known. Older estimates said 66 billion. Light needs over nine days to cross it.']
];
{let x=0,p=0;for(const z of ZOO){x+=(p+z[1])*1.16;z.x=x;p=z[1]}}
const zooAt=lr=>{const q=ZOO.map(z=>Math.log(z[1]));let i=0;while(i<q.length-2&&lr>q[i+1])i++;const f=clamp((lr-q[i])/(q[i+1]-q[i]),0,1);return{x:Math.exp(Math.log(ZOO[i].x)*(1-f)+Math.log(ZOO[i+1].x)*f),i:f<.5?i:i+1}};
chapter({
  id:'sizes',name:'Sizes',ground:'#d9e24a',ask:'How big is a black hole?',
  lead:'Anything from a marble to something that swallows the whole solar system. Slide out and watch everything you know turn into a dot.',
  alt:'Black holes and familiar things side by side at the same scale',
  buttons:[['Fly out',k=>{k.m.fly=k.m.fly?0:1;k.press(0,k.m.fly?'Stop':'Fly out');if(k.m.fly&&k.s.z>.97)k.set('z',0)}],['Smaller',k=>k.m.hop(-1)],['Bigger',k=>k.m.hop(1)]],
  sliders:{z:{label:'Zoom',min:0,max:1,step:.0005,val:.489,fmt:(v,k)=>'view is '+len(3.2*Math.exp(k.m.lr(v)))+' tall'}},
  live:k=>{const z=ZOO[k.m.i];return[['Across',len(2*z[1])],['Light crosses in',time(2*z[1]/CC)]]},
  start(k){const a=Math.log(.008),b=Math.log(ZOO[ZOO.length-1][1]*1.05);k.m.lr=v=>a+(b-a)*v;k.m.i=0;k.m.hop=d=>{k.m.fly=0;k.press(0,'Fly out');const i=clamp(k.m.i+d,0,ZOO.length-1);k.set('z',(Math.log(ZOO[i][1])-a)/(b-a))}},
  draw(k){
    if(k.m.fly){k.set('z',k.s.z+k.dt*.035);if(k.s.z>=1){k.m.fly=0;k.press(0,'Fly out')}}
    const{g,w,h}=fit(k.cv),lr=k.m.lr(k.v.z),S=Math.exp(lr),q=zooAt(lr),s=h*.31/S;k.m.i=q.i;
    g.fillStyle=k.ground;g.fillRect(0,0,w,h);const X=x=>w/2+(x-q.x)*s,cy=h*.5;
    const near=ZOO.filter(z=>{const r=z[1]*s;return r>1&&X(z.x)+r>-w&&X(z.x)-r<2*w});
    engrave(g,w,h,{gap:h/36,weight:1.2,holes:near.filter(z=>z[2]).map(z=>({x:X(z.x),y:cy,r:z[1]*s*.8}))});
    for(const z of near){
      const x=X(z.x),r=z[1]*s;if(r>w*30)continue;
      if(z[2])hole(g,x,cy,r,k.ground);
      else{disc(g,x,cy,r,k.ground);g.save();g.beginPath();g.arc(x,cy,r,0,TAU);g.clip();g.strokeStyle=INK;g.lineWidth=1.2;const st=Math.max(7,r/9);for(let d=-2*h;d<w+2*h;d+=st){g.beginPath();g.moveTo(d,0);g.lineTo(d+h,h);g.stroke()}g.restore();ring(g,x,cy,r,3)}
    }
    const used=[];for(const z of [...near].reverse()){const r=z[1]*s,ly=cy+(r>h*.36?0:r+20),x=X(z.x);g.font=`700 17px ${FACE}`;const tw=g.measureText(z[0]).width/2+8;if(used.some(u=>Math.abs(u[0]-x)<u[1]+tw&&Math.abs(u[2]-ly)<24))continue;if(r>14&&r<h*.8&&x>10&&x<w-10&&used.push([x,tw,ly]))word(g,z[0],X(z.x),cy+(r>h*.36?0:r+20),{align:'center',bg:r>h*.36&&z[2]?null:k.ground,c:r>h*.36&&z[2]?k.ground:INK,size:r>h*.2?17:14})}
  },
  say(k){const z=ZOO[k.m.i];return z[0]+'. '+z[3]},
  goals:[
    ['Find the giant in the middle of our own galaxy',k=>ZOO[k.m.i][0]==='Sagittarius A*'],
    ['Find the hole nearest to Earth',k=>ZOO[k.m.i][0]==='Gaia BH1'],
    ['Go all the way out to the biggest',k=>ZOO[k.m.i][0]==='TON 618'&&k.v.z>.97]
  ],
  how:[
    ['Twice the mass, twice the width','Ordinary things don’t work like that. Put two balls of clay together and the new ball is only a quarter wider. For black holes the width grows in step with the mass, so the big ones get enormous.'],
    ['The big ones are thin','Divide the mass of TON 618 by the space inside its edge and you get something lighter than air. You don’t need crushing density to make a black hole, only enough stuff in one place.'],
    ['How the sizes are worked out','Each hole is drawn as if it doesn’t spin, 5.9 km of width for every sun of mass. A fast spinner would be up to half as wide. The masses come from orbits, gravitational waves and gas speeds, and most are known to about 10%. TON 618 is much less certain.']
  ],
  art(g,w,h){const b=h*.93,r=[.04,.075,.14,.27,.52].map(q=>q*Math.min(w,h));let x=w*.06;for(const q of r){x+=q;disc(g,x,b-q,q);x+=q*1.12}}
});

/* ---------- Time ---------- */
function clock(g,x,y,r,turn,label,sub,bg){
  disc(g,x,y,r+6,bg);disc(g,x,y,r);disc(g,x,y,r*.9,'#fff');
  for(let i=0;i<12;i++){const a=i/12*TAU;g.strokeStyle=INK;g.lineWidth=i%3?2:5;g.beginPath();g.moveTo(x+Math.cos(a)*r*.76,y+Math.sin(a)*r*.76);g.lineTo(x+Math.cos(a)*r*.86,y+Math.sin(a)*r*.86);g.stroke()}
  g.lineCap='round';for(const[t,l,q]of[[turn/12,.45,7],[turn,.7,4]]){const a=t*TAU-Math.PI/2;g.strokeStyle=INK;g.lineWidth=q*r/70;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*r*l,y+Math.sin(a)*r*l);g.stroke()}
  disc(g,x,y,r*.07,'#e2331d');
  word(g,label,x,y+r+23,{align:'center',bg,size:16});if(sub)word(g,sub,x,y+r+47,{align:'center',bg,size:20});
}
const X0=2.8, freeFall=x=>2/3*x**1.5;
/* when light sent from x = r/rs reaches the friend: time of the fall minus the head start of being further out */
const arrive=x=>{const d=x-1,s=Math.sqrt(x);return -(2/3*x*s+2*s+Math.log(d)-2*Math.log(s+1))-(x+Math.log(d))};
function seenAt(e){let lo=1e-13,hi=X0-1;for(let i=0;i<70;i++){const m=Math.sqrt(lo*hi);arrive(1+m)-arrive(X0)>e?lo=m:hi=m}return 1+Math.sqrt(lo*hi)}
chapter({
  id:'time',mid:true,name:'Slow time',ground:'#3fc1b0',ask:'Can gravity slow down a clock?',
  lead:'Yes, and near a black hole it slows down a lot. Hover close to the edge, then go home and see how much you missed.',
  alt:'Two clocks, one near a black hole and one far away',stripAlt:'How time slows with distance',
  picks:[['hover','Hover close'],['fall','Let go']],
  sliders:{
    d:{label:'Height above the edge',min:-10,max:1,step:.005,val:-1,fmt:(v,k)=>len(10**v*k.m.rs())+' up',on:['hover']},
    m:{label:'Mass of the hole',min:.7,max:10,step:.01,val:6.63,fmt:v=>sunsOf(10**v),hole:1},
    e:{label:'Time since you let go',min:0,max:9,step:.01,val:1.2,fmt:(v,k)=>time(v*k.m.rs()/CC),on:['fall']}
  },
  live:k=>k.pick==='hover'?[]:[['You’re at',k.m.x<=0?'the centre':(k.m.x).toFixed(2)+' radii'],['Friend sees you at',k.m.y<1.0005?'1.000… radii':k.m.y.toFixed(3)+' radii'],['Your light is dimmed to',k.m.dim<1e-3?'nothing':(k.m.dim*100).toFixed(1)+'%']],
  start(k){k.m.rs=()=>10**k.s.m*RS_KM*1e3;k.m.a=0;k.m.b=0},
  draw(k){
    const{g,w,h}=fit(k.cv),v=k.v;g.fillStyle=k.ground;g.fillRect(0,0,w,h);const small=w<620;
    if(k.pick==='hover'){
      const d=10**v.d,f=k.m.f=Math.sqrt((1+d)/d);
      const R=h*(small?.19:.42),cx=small?w*.14:w*.12,cy=h*(small?.21:.5),far=clamp((v.d+10)/11,0,1),px=cx+R+14+far**2.2*(small?w*.3:w*.2);
      engrave(g,w,h,{gap:h/36,weight:1.5,holes:[{x:cx,y:cy,r:R}],push:1.2});hole(g,cx,cy,R,k.ground);
      astronaut(g,px+h*.05,cy,h*.15);
      k.m.b+=k.dt*.55;k.m.a+=k.dt*.55/f;
      const r=small?Math.min(w*.155,h*.155):Math.min(h*.24,w*.1),y=small?h*.62:h*.42;
      clock(g,small?w*.27:w*.57,y,r,k.m.a,'You',big(1)+' hour',k.ground);
      clock(g,small?w*.73:w*.82,y,r,k.m.b,'Everyone at home',time(3600*f),k.ground);
    }else{
      const T=v.e,left=freeFall(X0)-T,x=k.m.x=left>0?(1.5*left)**(2/3):0,y=k.m.y=seenAt(T);k.m.dim=clamp((1-1/Math.sqrt(y))/(1-1/Math.sqrt(X0)),0,1)**4;
      const R=h*.29,cy=h*.97;
      engrave(g,w,h,{gap:h/36,weight:1.4,holes:[{x:w*.27,y:cy,r:R},{x:w*.73,y:cy,r:R}],push:1.2});
      [[.27,x,'What happens to you',1],[.73,y,'What your friend sees',k.m.dim]].forEach(([c,q,s,al],i)=>{
        const X=w*c;hole(g,X,cy,R,k.ground);const Y=cy-q*R,ins=q<1;
        if(q>0.02){g.globalAlpha=Math.max(.0,Math.min(1,al**.5));if(!ins)disc(g,X,Y,h*.062,k.ground);astronaut(g,X,Y,h*.12,{c:ins?k.ground:INK,vis:ins?INK:'#fff'});g.globalAlpha=1}
        word(g,s,X,24,{align:'center',bg:k.ground,size:small?14:17});
        if(!i&&q<=.02)word(g,'the end',X,cy-R*.4,{align:'center',c:k.ground,size:18});
      });
    }
  },
  strip(k){
    if(k.pick==='hover'){const f=x=>Math.log10(Math.sqrt((1+10**x)/10**x)),rs=k.m.rs();
      plot(k.ch,{x0:-10,x1:1,y0:0,y1:5.4,at:k.v.d,curves:[{f}],dots:[[k.v.d,f(k.v.d)]],xs:[-10,-8,-6,-4,-2,0].map(x=>[x,len(10**x*rs)]),ys:[[1,'10 × slower'],[3,'1,000 × slower'],[Math.log10(61362),'1 hour = 7 years',col.red]]});
    }else{const T=freeFall(X0),u=k.m.rs()/CC;
      plot(k.ch,{x0:0,x1:9,y0:0,y1:X0+.1,at:k.v.e,curves:[{f:t=>seenAt(t),dash:[6,5]},{f:t=>t<=T?(1.5*(T-t))**(2/3):NaN,w:3}],dots:[[k.v.e,k.m.y],[Math.min(k.v.e,T),k.m.x]],xs:[0,2,4,6,8].map(t=>[t,time(t*u)]),ys:[[1,'edge of the hole',col.red]]});
    }
  },
  say(k){
    if(k.pick==='hover')return`Hover here for one hour and ${time(3600*k.m.f)} go by at home. You wouldn’t feel time slow down. Your watch ticks normally to you, and everyone else seems to be in a hurry.`;
    if(k.m.x<=0)return'You have reached the centre, where the theory stops working. Your friend still sees you outside the edge, falling ever slower and fading away.';
    return k.m.x<1?'You crossed the edge and felt nothing special. Your friend never sees it happen: your picture slows, fades and stops at the edge.':'You’re both still in touch, but your friend already sees you slightly behind and a little dimmer.';
  },
  goals:[
    ['Make one hour cost seven years, like the water planet in Interstellar',k=>k.pick==='hover'&&k.m.f>52000&&k.m.f<71000],
    ['Make one day cost one year',k=>k.pick==='hover'&&k.m.f>350&&k.m.f<380],
    ['Let go and cross the edge while your friend still sees you outside',k=>k.pick==='fall'&&k.m.x<1]
  ],
  how:[
    ['t<sub>home</sub> = t<sub>you</sub> / √(1 − r<sub>s</sub>/r)','This is for hovering still. It gets as big as you like close to the edge, but so does the engine you need to stay there. In the film the planet orbits a hole at almost perfect spin instead, which does the job without a rocket.',1],
    ['Your phone knows about this','Clocks on GPS satellites run about 38 millionths of a second a day faster than clocks on the ground. Their speed slows them by 7, weaker gravity speeds them up by 45. Without the correction your map would drift by kilometres a day.'],
    ['Nothing marks the edge','Crossing it, you would see no wall and feel no bump. But every path from there leads inwards, the same way every path you take leads to tomorrow. Falling into Sagittarius A* you would have about half a minute.']
  ],
  art(g,w,h){const x=w/2,y=h*.6,R=Math.min(w,h)*.27;engrave(g,w,h,{gap:h/19,weight:1.4,holes:[{x,y,r:R*.8}]});disc(g,x,y,R*1.12,'#3fc1b0');disc(g,x,y,R);disc(g,x,y,R*.88,'#fff');g.strokeStyle=INK;g.lineCap='round';for(let i=0;i<12;i++){const a=i/12*TAU;g.lineWidth=R*(i%3?.03:.07);g.beginPath();g.moveTo(x+Math.cos(a)*R*.7,y+Math.sin(a)*R*.7);g.lineTo(x+Math.cos(a)*R*.79,y+Math.sin(a)*R*.79);g.stroke()}g.lineWidth=R*.09;g.beginPath();g.moveTo(x,y);g.lineTo(x-R*.34,y-R*.25);g.stroke();g.lineWidth=R*.055;g.beginPath();g.moveTo(x,y);g.lineTo(x+R*.2,y-R*.58);g.stroke();disc(g,x,y,R*.08,'#e2331d')}
});

/* ---------- Tides ---------- */
const TALL=1.8, tide=(suns,x)=>{const rs=rsOf(suns*MSUN);return 2*G*suns*MSUN*TALL/(x*rs)**3/9.81};
chapter({
  id:'tides',name:'Spaghetti',ground:'#f477a8',ask:'What would a black hole do to your body?',
  lead:'Your feet are closer than your head, so they get pulled harder. Far away you never notice. Close to a small hole, you turn into a noodle.',
  alt:'An astronaut being stretched near a black hole',stripAlt:'Stretching force against distance',
  sliders:{
    m:{label:'Mass of the hole',min:.5,max:10.6,step:.01,val:1,fmt:v=>sunsOf(10**v),hole:1},
    x:{label:'Distance from the centre',min:0,max:4,step:.005,val:2.6,fmt:(v,k)=>v<.003?'at the edge':len(10**v*rsOf(10**k.s.m*MSUN))}
  },
  live:k=>[['Feet pulled harder by',big(k.m.a)+' g'],['Edge of the hole',len(rsOf(10**k.v.m*MSUN))],['Stretching you',k.m.a<1?'you feel nothing':k.m.a<8?'uncomfortable':k.m.a<60?'injured':k.m.a<3000?'dead':'spaghetti']],
  draw(k){
    const{g,w,h}=fit(k.cv),a=k.m.a=tide(10**k.v.m,10**k.v.x);g.fillStyle=k.ground;g.fillRect(0,0,w,h);
    const near=1-k.v.x/4,R=h*(.35+near*2.2),cx=w/2,cy=h*1.02+R-h*(.05+near*.09);
    engrave(g,w,h,{gap:h/36,weight:1.5,holes:[{x:cx,y:cy,r:R}],push:.8*(1-near)**1.5+.03});disc(g,cx,cy,R+6,k.ground);
    const p=clamp(Math.log10(Math.max(a,.1))+1,0,9),st=1+Math.max(0,p-1.6)**1.7*.42,size=Math.min(h*.3,130),top=h*.44;
    const shake=a>8&&!CALM?Math.sin(k.t*50)*Math.min(3,p*.5):0;
    if(a>3000){
      const n=clamp((Math.log10(a)-3.4)/3,0,1),L=h*.82,wd=Math.max(3,17-n*12);
      for(const[c,l]of[[k.ground,wd+12],[INK,wd]]){g.strokeStyle=c;g.lineWidth=l;g.lineCap='round';g.beginPath();for(let i=0;i<=60;i++){const q=i/60;g.lineTo(cx+Math.sin(q*13-k.t*3)*(1-q)*12*(1-n*.5),24+q*L)}g.stroke()}
      disc(g,cx+Math.sin(-k.t*3)*12,30,wd*.9+5);disc(g,cx,cy,R);
    }else{
      disc(g,cx,cy,R);
      const s=Math.min(st,h*.8/size);g.save();g.lineJoin='round';astronaut(g,cx+shake,top,size,{stretch:s});g.restore();
      const ar=clamp(p*8,6,54),H=size*.5*s;g.strokeStyle=g.fillStyle='#fff';g.lineWidth=5;g.lineCap='round';
      for(const[y,d]of[[top-H-8,-1],[top+H+8,1]]){g.beginPath();g.moveTo(cx,y);g.lineTo(cx,y+d*ar);g.stroke();g.beginPath();g.moveTo(cx-9,y+d*ar);g.lineTo(cx+9,y+d*ar);g.lineTo(cx,y+d*(ar+13));g.fill()}
    }
  },
  strip(k){
    const m=10**k.v.m,f=x=>Math.log10(tide(m,10**x)),rs=rsOf(m*MSUN),y0=Math.min(-3,f(0)-2),y1=Math.max(4,f(0)+1);
    plot(k.ch,{x0:0,x1:4,y0,y1,at:k.v.x,curves:[{f}],dots:[[k.v.x,f(k.v.x)]],xs:[0,1,2,3,4].map(x=>[x,x?len(10**x*rs):'edge']),ys:[[1,'10 g: more than you can take',col.red]]});
  },
  say(k){
    const e=tide(10**k.s.m,1);
    return e<10?`With a hole this big you would cross the edge in one piece, feeling only ${big(e)} g of stretch. The trouble comes later, inside.`:`At the edge of this hole the stretch would be ${big(e)} g. ${e<60?'That would hurt you badly before you even crossed.':`It would kill you about ${len(rsOf(10**k.s.m*MSUN)*Math.cbrt(e/60))} from the centre, ${e>1e4?'long ':''}before you got there.`}`;
  },
  goals:[
    ['Become spaghetti outside the edge of a hole of about 10 suns',k=>k.s.m>.9&&k.s.m<1.1&&k.m.a>3000&&k.s.x>0],
    ['Reach the edge alive, at under 1 g of stretch',k=>k.s.x<.004&&k.v.x<.01&&k.m.a<1],
    ['Find the smallest hole you could survive entering: 9 to 11 g at the edge',k=>{const e=tide(10**k.s.m,1);return k.s.x<.004&&e>9&&e<11}]
  ],
  how:[
    ['Δg = 2GMh / r<sup>3</sup>','The difference between the pull on your head and your feet. It falls off with the cube of distance. A bigger hole has its edge so much further out that the stretch there’s gentler, not stronger.',1],
    ['You already know this force','The Moon pulls harder on the near side of the Earth than on the far side. That stretches the oceans and gives us two tides a day. Spaghettification is a high tide that doesn’t stop.'],
    ['It happens to stars','When a star wanders too close to a giant hole it gets pulled into a stream of gas. Half falls in and flares brighter than a whole galaxy. Astronomers have caught dozens of these, and call them tidal disruption events.|The limits for injury here are rough guesses. Nobody has tested them.']
  ],
  art(g,w,h){const x=w/2;disc(g,x,h*1.24,h*.42);g.strokeStyle=INK;g.lineCap='round';g.lineWidth=Math.max(4,h*.022);for(const d of[-1,1]){g.beginPath();g.moveTo(x+d*h*.035,h*.52);g.bezierCurveTo(x+d*h*.07,h*.62,x-d*h*.035,h*.7,x+d*h*.012,h*.86);g.stroke()}astronaut(g,x,h*.46,h*.27,{stretch:1.35})}
});

/* ---------- Hawking ---------- */
const HK={T:m=>1.2269e23/m,life:m=>8.4109e-17*m**3,P:m=>3.5626e32/m**2,wave:m=>2.8978e-3/(1.2269e23/m)};
const AGE=13.8e9*YEAR;
chapter({
  id:'hawking',name:'Evaporate',ground:'#f0553c',ask:'Do black holes live for ever?',
  lead:'Stephen Hawking worked out that they glow, very faintly, and lose weight doing it. The smaller they get, the hotter they burn.',
  alt:'A black hole leaking radiation and shrinking',stripAlt:'Life left against mass',
  sliders:{m:{label:'Mass',min:4,max:40,step:.02,val:11.6,fmt:v=>v>=29.3?sunsOf(10**v/MSUN):big(10**v)+' kg',hole:1}},
  buttons:[['Let it evaporate',k=>{k.m.run=k.m.run==null?0:null;k.press(0,k.m.run==null?'Let it evaporate':'Stop')}]],
  live:k=>{const m=k.m.M;return k.m.part===0?[['Temperature','gone'],['Life left','none'],['Width','nothing'],['Power','all spent']]:[['Temperature',big(HK.T(m))+' K'],['Life left',time(HK.life(m))],['Width',len(2*rsOf(m))],['Power',big(HK.P(m))+' W']]},
  start(k){k.m.run=null;k.m.bits=[];k.m.n=0;k.m.flash=0},
  change(k){k.m.run=null;k.press(0,'Let it evaporate')},
  draw(k){
    const{g,w,h}=fit(k.cv),cx=w/2,cy=h*.47;let part=1;
    if(k.m.run!=null){k.m.run+=k.dt/9;part=Math.cbrt(Math.max(0,1-k.m.run));if(k.m.run>=1){if(k.m.run<1.02&&!k.m.flash)k.m.flash=1;part=0;if(k.m.run>1.35){k.m.run=null;k.m.gone=true;k.press(0,'Let it evaporate')}}}
    const m0=10**k.v.m,m=k.m.M=Math.max(1e-3,m0*part);k.m.part=part;k.m.flash*=1-k.dt*1.6;if(k.m.flash<.02)k.m.flash=0;
    g.fillStyle=k.ground;g.fillRect(0,0,w,h);
    const R=(h*.05+h*.27*(k.v.m-4)/36)*part,hot=clamp((Math.log10(HK.T(m))+17)/36,0,1);
    engrave(g,w,h,{gap:h/36,weight:1.4,holes:R>1?[{x:cx,y:cy,r:R}]:[]});
    /* particles in pairs: one leaves, one falls back */
    k.m.n-=k.dt;const rate=.16-hot*.15;
    if(k.m.n<0&&part>0&&k.m.bits.length<260){k.m.n=Math.max(.006,rate);for(let i=0;i<(hot>.7?3:1);i++){const a=Math.random()*TAU;k.m.bits.push({a,r:R+10,v:60+hot*380,s:5.2-hot*2.4,b:R+10})}}
    if(k.m.flash>.95&&k.m.bits.length<400)for(let i=0;i<200;i++)k.m.bits.push({a:Math.random()*TAU,r:4,v:200+Math.random()*700,s:2+Math.random()*5,b:0});
    if(R>0)disc(g,cx,cy,R+7,k.ground);
    for(const b of k.m.bits){b.r+=b.v*k.dt;b.b-=40*k.dt;disc(g,cx+b.r*Math.cos(b.a),cy+b.r*Math.sin(b.a),b.s+2.5,k.ground);disc(g,cx+b.r*Math.cos(b.a),cy+b.r*Math.sin(b.a),b.s,'#fff');if(b.b>R*.9)disc(g,cx+b.b*Math.cos(b.a),cy+b.b*Math.sin(b.a),b.s*.8,INK)}
    k.m.bits=k.m.bits.filter(b=>b.r<Math.hypot(w,h)/2);
    if(part>0)disc(g,cx,cy,R);
    if(k.m.flash){g.globalAlpha=Math.min(1,k.m.flash);g.fillStyle='#fff';g.beginPath();for(let i=0;i<48;i++){const a=i/48*TAU,r=(i%2?.18:.62)*h*(1.5-k.m.flash*.5);g.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}g.fill();g.globalAlpha=1}
  },
  strip(k){
    const f=x=>Math.log10(HK.life(10**x)),x=Math.log10(k.m.M);
    plot(k.ch,{x0:4,x1:40,y0:f(4)-3,y1:f(40),at:clamp(x,4,40),curves:[{f}],dots:[[clamp(x,4,40),f(clamp(x,4,40))]],xs:[[5,'100 tonnes'],[15,'a mountain'],[22.87,'the Moon'],[30.3,'the Sun'],[36.93,'Sgr A*']],ys:[[Math.log10(AGE),'age of the universe',col.red]]});
  },
  say(k){
    if(k.m.run!=null)return k.m.run>=1?'Gone. In its last second it would have released more energy than millions of large hydrogen bombs.':'Time is hugely sped up. Notice how slowly it goes at first, and how quickly at the end.';
    const m=10**k.s.m,T=HK.T(m),L=HK.life(m);
    if(T<2.7255)return`At ${big(T)} K this hole is colder than empty space, which sits at 2.7 K. It soaks up more heat than it gives off, so for now it’s growing. Its own clock would run for ${time(L)}.`;
    return`This one glows at ${big(T)} K and has ${time(L)} left${L<AGE?', less than the age of the universe':''}. It’s ${len(2*rsOf(m))} wide.`;
  },
  goals:[
    ['Find a hole that would live exactly as long as the universe has so far',k=>Math.abs(HK.life(10**k.s.m)/AGE-1)<.2],
    ['Find the balance point: exactly as cold as space, 2.7 K',k=>Math.abs(HK.T(10**k.s.m)/2.7255-1)<.06],
    ['Watch one evaporate to the very end',k=>k.m.gone]
  ],
  how:[
    ['T = ħc<sup>3</sup> / 8πGMk','One line with quantum physics, gravity and heat all in it. It’s on Hawking’s gravestone in Westminster Abbey. Small mass, high temperature.',1],
    ['Nobody has seen it','A hole of one sun would glow at 62 billionths of a degree. That’s hopeless to detect. If tiny holes were made in the Big Bang, some could be going off about now as bursts of gamma rays. People are looking.'],
    ['What’s simplified','The life times count light only. Hot holes also give off electrons, quarks and everything else, so the real ones die faster: a hole finishing today would have started near 5 × 10¹¹ kg, not 1.7 × 10¹¹.|The pairs of dots are a popular cartoon, not the real calculation. Hawking said so himself.']
  ],
  art(g,w,h){const x=w/2,y=h*.6,R=Math.min(w,h)*.17;let s=5;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<150;i++){const a=r()*TAU,d=R*(1.25+r()**1.6*3.2);disc(g,x+Math.cos(a)*d,y+Math.sin(a)*d,R*(.09-.018*d/R)+.6,i%3?INK:'#fff')}disc(g,x,y,R)}
});
