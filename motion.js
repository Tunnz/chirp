/* Two toys about falling and flying: orbits around a still hole, and what changes when it spins. Units GM/c² = 1. */

/* ---------- Orbits ---------- */
function geodesic(r0,v,deg,light){
  const a=deg*Math.PI/180,f=1-2/r0,vt=light?Math.sin(a):v*Math.sin(a),vr=light?Math.cos(a):v*Math.cos(a),ga=light?1:1/Math.sqrt(1-v*v);
  const L=light?r0*vt/Math.sqrt(f):r0*ga*vt,E=light?1:ga*Math.sqrt(f);
  let r=r0,p=light?vr:ga*vr*Math.sqrt(f),ph=0,t=0;
  const acc=light?x=>L*L/x**3-3*L*L/x**4:x=>-1/x**2+L*L/x**3-3*L*L/x**4,pts=[[r,0,0]],peri=[],apo=[];let end='orbit',lo=r,hi=r;
  for(let i=0;i<9000;i++){
    const h=light?.03*r:.035*r**1.5*(r<4?.5:1),p1=acc(r),a2=p+h/2*p1,p2=acc(r+h/2*p),a3=p+h/2*p2,p3=acc(r+h/2*a2),a4=p+h*p3,p4=acc(r+h*a3),rn=r+h/6*(p+2*a2+2*a3+a4),pn=p+h/6*(p1+2*p2+2*p3+p4);
    if(p<0&&pn>=0)peri.push(ph+L/(r*r)*h*(-p/(pn-p)));if(p>0&&pn<=0)apo.push(ph);
    ph+=h*L/((r+rn)/2)**2;t+=h;r=rn;p=pn;lo=Math.min(lo,r);hi=Math.max(hi,r);pts.push([r,ph,t]);
    if(r<=2.01||!(r>0)){end='fell';lo=2;break}
    if(r>Math.max(90,r0*2.5)&&p>0&&(light||E>=1)){end='left';break}
    if(r>400){end='far';break}
    if(ph>TAU*9)break;
  }
  const turn=peri.length>1?(peri[1]-peri[0]-TAU)*180/Math.PI:0;
  return{pts,L,E,end,lo,hi,peri,turn,loops:ph/TAU,sweep:ph};
}
function newton(r0,v,deg){
  const a=deg*Math.PI/180,vt=v*Math.sin(a);let r=r0,p=v*Math.cos(a),ph=0;const L=r0*vt,out=[[r,0]];
  for(let i=0;i<5000&&ph<TAU*1.02&&r<200&&r>.05;i++){const h=.03*r**1.5,k=x=>-1/x**2+L*L/x**3,p1=k(r),a2=p+h/2*p1,p2=k(r+h/2*p),a3=p+h/2*p2,p3=k(r+h/2*a2),a4=p+h*p3,p4=k(r+h*a3),rn=r+h/6*(p+2*a2+2*a3+a4);p+=h/6*(p1+2*p2+2*p3+p4);ph+=h*L/((r+rn)/2)**2;r=rn;out.push([r,ph])}
  return out;
}
chapter({
  id:'orbits',name:'Orbits',ground:'#7ecbf0',ask:'Can you circle a black hole without falling in?',
  lead:'Holes don’t suck things in. You can orbit one for ever, if you’re careful. Pull an arrow out from the planet to throw it.',
  alt:'A path looping around a black hole, seen from above',stripAlt:'The energy hill the planet has to climb',
  picks:[['planet','Throw a planet'],['light','Shine a light']],
  sliders:{
    r:{label:'Start distance',min:2.5,max:20,step:.05,val:10,fmt:v=>v.toFixed(1)+' hole radii'},
    v:{label:'Throwing speed',min:0,max:.95,step:.002,val:.2,fmt:v=>(v*100).toFixed(1)+'% of light',on:['planet']},
    a:{label:'Direction',min:0,max:180,step:.1,val:90,fmt:v=>v<1?'straight out':v>179?'straight in':Math.abs(v-90)<.05?'sideways':v.toFixed(1)+'°'},
    aL:{label:'Direction of light',min:90,max:180,step:.1,val:157,fmt:v=>(180-v).toFixed(1)+'° from the hole',on:['light']}
  },
  buttons:[['Throw again',k=>{k.m.i=0;k.m.wait=0}]],
  live:k=>{const g=k.m.g;return[['Closest',g.end==='fell'?'inside':(g.lo/2).toFixed(2)+' radii'],['Loops',g.end==='orbit'?'keeps going':g.loops.toFixed(1)],['Turns per loop',g.peri.length>1?g.turn.toFixed(0)+'° extra':'–']]},
  start(k){k.m.i=0;k.m.wait=0;k.m.view=22},
  change(k,n){if(!n)k.m.key='';},
  drag(k,x,y,w,h){
    const px=2*k.m.view/h,sx=w*k.m.cx+k.s.r*2/px,dx=x-sx,dy=y-h/2;
    const a=clamp(Math.atan2(Math.abs(dy),dx)*180/Math.PI,0,180);
    if(k.pick==='light')k.set('aL',Math.max(90,a));else{k.set('v',Math.min(.95,Math.hypot(dx,dy)/(h*.55)));k.set('a',a)}
  },
  draw(k){
    const light=k.pick==='light',v=k.v,dir=light?v.aL:v.a,key=[v.r.toFixed(3),v.v.toFixed(4),dir.toFixed(3),light].join();
    if(key!==k.m.key){k.m.key=key;k.m.g=geodesic(v.r*2,v.v,dir,light);k.m.n=light?null:newton(v.r*2,v.v,dir);k.m.i=0;k.m.wait=0}
    const{g,w,h}=fit(k.cv),q=k.m.g,want=clamp(Math.max(v.r*2*1.2,Math.min(q.hi,46)*1.08,9),9,52);
    k.m.view+=(want-k.m.view)*(1-Math.exp(-k.dt*5));k.m.cx=.5;
    const s=h/2/k.m.view,cx=w*.5,cy=h/2,at=([r,a])=>[cx+r*s*Math.cos(a),cy-r*s*Math.sin(a)];
    g.fillStyle=k.ground;g.fillRect(0,0,w,h);
    engrave(g,w,h,{gap:h/34,weight:1.1,holes:[{x:cx,y:cy,r:2.3*s}]});
    disc(g,cx,cy,6*s,k.ground);
    ring(g,cx,cy,6*s,2,INK);ring(g,cx,cy,3*s,2,INK,[3,5]);
    if(k.m.n){g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();k.m.n.forEach(p=>g.lineTo(...at(p)));g.stroke()}
    const trail=(n,c,lw)=>{g.strokeStyle=c;g.lineWidth=lw;g.lineJoin='round';g.beginPath();for(let i=0;i<=n;i++)g.lineTo(...at(q.pts[i]));g.stroke()};
    trail(q.pts.length-1,k.ground,6);trail(q.pts.length-1,light?'#e2331d':INK,2.4);
    disc(g,cx,cy,2*s);
    /* move along the path at the traveller's own pace */
    const pace=light?v.r*2*2.2:TAU*(v.r*2)**1.5/5;
    k.m.clock=k.m.i?k.m.clock+pace*k.dt:0;
    while(k.m.i<q.pts.length-1&&q.pts[k.m.i][2]<k.m.clock)k.m.i++;
    if(!k.m.i)k.m.i=1;
    if(k.m.i>=q.pts.length-1){k.m.wait+=k.dt;if(k.m.wait>1.2){k.m.i=0;k.m.wait=0}}
    const me=at(q.pts[Math.min(k.m.i,q.pts.length-1)]);disc(g,...me,12,k.ground);disc(g,...me,9,'#e2331d');
    const p0=at([v.r*2,0]),a=dir*Math.PI/180,L=(light?.5:v.v)*h*.55,e=[p0[0]+Math.cos(a)*L,p0[1]-Math.sin(a)*L];
    if(L>8){g.strokeStyle=g.fillStyle='#e2331d';g.lineWidth=4;g.beginPath();g.moveTo(...p0);g.lineTo(...e);g.stroke();g.beginPath();for(const d of[0,2.6,-2.6])g.lineTo(e[0]+Math.cos(a+d)*11,e[1]-Math.sin(a+d)*11);g.fill()}
    word(g,'last safe circle',cx,cy+6*s,{align:'center',bg:k.ground,size:13});if(s>9)word(g,'light can circle here',cx,cy-3*s,{align:'center',bg:k.ground,size:13});
  },
  strip(k){
    const q=k.m.g,light=k.pick==='light',L=q.L,x1=Math.log(Math.max(k.v.r*2*1.6,24)),V=light?x=>{const r=Math.exp(x);return(1-2/r)*L*L/r/r}:x=>{const r=Math.exp(x);return(1-2/r)*(1+L*L/r/r)},E=q.E**2;
    let top=0;for(let i=0;i<60;i++)top=Math.max(top,V(Math.log(2.05)+i/60*(x1-Math.log(2.05))));
    const lo=light?0:Math.min(.86,E-.05),hi=clamp(Math.max(top,E)*1.05,light?.1:1.02,light?3:E+.7),now=q.pts[Math.min(k.m.i,q.pts.length-1)][0];
    plot(k.ch,{x0:Math.log(2),x1,y0:lo,y1:hi,curves:[{f:V}],xs:[[2,'edge'],[3,''],[6,'3 radii'],[12,'6'],[20,'10'],[40,'20']].map(([r,s])=>[Math.log(r),s]),ys:[[E,light?'the light’s energy':'the planet’s energy',col.red]],dots:[[Math.log(clamp(now,2,99)),E,col.red]]});
  },
  say(k){
    const g=k.m.g,light=k.pick==='light';
    if(light)return g.end==='fell'?'Aimed too close. The light went in and isn’t coming back.':`The light is bent by ${Math.max(0,(g.sweep-(Math.PI-(180-k.s.aL)*Math.PI/180))*180/Math.PI).toFixed(0)}° and escapes. Aim a little closer and it will swing round further.`;
    if(g.end==='fell')return'It fell in. Not enough sideways speed: the red line on the chart passes over the top of the hill, and there’s nothing to stop it.';
    if(g.end==='far'&&g.E<.99999)return'Almost fast enough to escape, but not quite. It’ll drift a very long way out, turn round and come back.';
    if(g.end==='left'||g.end==='far')return'Too fast. It escapes and never comes back.';
    if(g.hi/g.lo<1.06)return'A near-perfect circle. You could stay here for ever.';
    return`Newton’s orbit (white) closes on itself. Einstein’s doesn’t: each loop swings the whole orbit round by ${g.turn.toFixed(0)}°, which draws a flower.`;
  },
  goals:[
    ['Put the planet on a near-perfect circle',k=>k.pick==='planet'&&k.m.g.end==='orbit'&&k.m.g.hi/k.m.g.lo<1.05],
    ['Draw a wild flower: more than 220° extra per loop, without falling in',k=>k.pick==='planet'&&k.m.g.end==='orbit'&&k.m.g.turn>220],
    ['Bend light by more than 180°, so it comes back towards you',k=>k.pick==='light'&&k.m.g.end==='left'&&k.m.g.sweep-(Math.PI-(180-k.s.aL)*Math.PI/180)>Math.PI]
  ],
  how:[
    ['V = (1 − r<sub>s</sub>/r)(1 + L<sup>2</sup>/r<sup>2</sup>)','Newton’s hill goes up for ever as you get close, so sideways speed always saves you. Einstein’s hill has a top. Carry too much energy over it and you fall in, however fast you circle.',1],
    ['Three circles to know','The edge of the hole is at 1 radius. At 1.5 radii light itself can circle, though never for long. At 3 radii is the last orbit that’s stable. Gas spirals down to there, then drops.'],
    ['We can watch this happen','The star S2 loops round the black hole in the middle of our galaxy every 16 years. In 2018 it swept past at about 7,700 km/s. Its orbit turns by about 12 arcminutes each time, just as Einstein says. Mercury does it too, by 43 arcseconds a century.']
  ],
  art(g,w,h){const x=w/2,y=h*.58,R=Math.min(w,h)*.3;engrave(g,w,h,{gap:h/19,weight:1.2,holes:[{x,y,r:R*.3}]});disc(g,x,y,R*1.12,'#7ecbf0');g.strokeStyle=INK;g.lineWidth=Math.max(1.6,R*.035);g.beginPath();for(let a=0;a<TAU*7;a+=.03){const r=R*.62/(1+.55*Math.cos(a*.715));g.lineTo(x+r*.72*Math.cos(a),y+r*.72*Math.sin(a))}g.stroke();disc(g,x,y,R*.16);disc(g,x+R*.72*.62/(1-.55*.2),y-R*.5,R*.09,'#e2331d')}
});

/* ---------- Spin ---------- */
const kerr={
  edge:a=>1+Math.sqrt(1-a*a),
  isco(a,s=1){const z1=1+Math.cbrt(1-a*a)*(Math.cbrt(1+a)+Math.cbrt(1-a)),z2=Math.sqrt(3*a*a+z1*z1);return 3+z2-s*Math.sqrt((3-z1)*(3+z1+2*z2))},
  photon:(a,s=1)=>2*(1+Math.cos(2/3*Math.acos(-s*a))),
  drag:(a,r)=>2*a/(r**3+a*a*r+2*a*a),
  yield(a){const r=kerr.isco(a);return 1-Math.sqrt(1-2/(3*r))},
  /* fall from far away with angular momentum L: angle as a function of r */
  fall(a,L,r0){
    const out=[[r0,0]],rp=kerr.edge(a);let r=r0,ph=0;
    const rate=r=>[((1-2/r)*L+2*a/r)/(r*r-2*r+a*a),Math.sqrt(Math.max(1e-9,2/r-L*L/r**2+2*(L-a)**2/r**3))];
    for(let i=0;i<4000&&r>rp+.004;i++){const h=Math.min(.02*r,(r-rp)*.06),[w,u]=rate(r-h/2);ph+=w/u*h;r-=h;out.push([r,ph])}
    return out;
  },
  shadow(a,deg){
    a=Math.max(a,.004);const th=clamp(deg,.5,90)*Math.PI/180,s=Math.sin(th),c=Math.cos(th),r1=kerr.photon(a,1),r2=kerr.photon(a,-1),up=[];
    for(let i=0;i<=400;i++){const r=r1+(r2-r1)*(.5-.5*Math.cos(Math.PI*i/400)),xi=(r*r*(3-r)-a*a*(r+1))/(a*(r-1)),et=r**3*(4*a*a-r*(r-3)**2)/(a*a*(r-1)**2),b2=et+a*a*c*c-xi*xi*c*c/(s*s);if(b2>=0)up.push([-xi/s,Math.sqrt(b2)])}
    return up;
  }
};
chapter({
  id:'spin',name:'Spin',ground:'#bda9f5',ask:'What if the hole itself is turning?',
  lead:'Almost every black hole spins, and a spinning one drags space round with it. Turn it up and see what gets pulled along.',
  alt:'A spinning black hole twisting the lines of space around it',stripAlt:'How the important distances change with spin',
  picks:[['top','From above'],['shadow','Its shadow']],
  sliders:{
    a:{label:'Spin',min:0,max:.998,step:.002,val:.7,fmt:v=>(v*100).toFixed(1)+'% of max'},
    L:{label:'Throw a stone',min:-3.5,max:1.8,step:.05,val:-2,fmt:v=>Math.abs(v)<.03?'straight in':v<0?'against the spin':'with the spin',on:['top']},
    see:{label:'Your angle',min:0,max:90,step:1,val:90,fmt:v=>v>85?'side on':v<5?'over the pole':Math.round(v)+'°',on:['shadow']}
  },
  live:k=>{const a=k.v.a,f=a/(2*kerr.edge(a))/(10*4.92549e-6)/TAU;return[['Edge',kerr.edge(a).toFixed(2)+' GM/c²'],['Last safe circle',kerr.isco(a).toFixed(2)+' GM/c²'],['A 10-sun hole turns',Math.round(f)+' × a second']]},
  start(k){k.m.i=0},
  draw(k){
    const{g,w,h}=fit(k.cv),v=k.v,a=v.a,cx=w/2,cy=h/2;g.fillStyle=k.ground;g.fillRect(0,0,w,h);
    if(k.pick==='shadow'){
      const s=h/2/8.2,up=kerr.shadow(a,v.see);
      engrave(g,w,h,{gap:h/38,weight:1.7,holes:[{x:cx,y:cy,r:5.2*s}],push:1.1});
      ring(g,cx,cy,BC*s+s*.45,s*.9,k.ground);
      const shape=o=>{g.beginPath();up.forEach(([x,y])=>g.lineTo(cx+x*s,cy-y*s));[...up].reverse().forEach(([x,y])=>g.lineTo(cx+x*s,cy+y*s));g.closePath();if(o){g.lineWidth=o;g.strokeStyle=k.ground;g.lineJoin='round';g.stroke()}g.fillStyle=INK;g.fill()};
      if(a>.01)shape(s*.7);else hole(g,cx,cy,BC*s,k.ground);
      ring(g,cx,cy,BC*s,3,'#fff',[7,7]);word(g,'no spin',cx+BC*s*.72,cy-BC*s*.82,{bg:k.ground,size:14});
      return;
    }
    const s=h/2/8.5,rp=kerr.edge(a),far=Math.hypot(w,h)/2/s,isc=kerr.isco(a);
    g.strokeStyle=INK;g.lineCap='butt';
    for(let i=0;i<90;i++){
      const p0=i/90*TAU;g.lineWidth=1.5;g.beginPath();
      for(let r=rp;r<far;r*=1.045){const p=p0+kerr.drag(a,r)*9;g.lineTo(cx+r*s*Math.cos(p),cy-r*s*Math.sin(p))}
      g.stroke();
    }
    /* dust with no push of its own, carried by space alone */
    k.m.dust||=Array.from({length:60},(_,i)=>[2.05+i%6*.95,i*2.399]);
    for(const d of k.m.dust){d[1]+=kerr.drag(a,Math.max(d[0],rp))*k.dt*7;if(d[0]>rp+.15)disc(g,cx+d[0]*s*Math.cos(d[1]),cy-d[0]*s*Math.sin(d[1]),4.5,'#fff')}
    disc(g,cx,cy,rp*s+3,k.ground);disc(g,cx,cy,rp*s);
    ring(g,cx,cy,2*s,2.5,INK,[2,5]);ring(g,cx,cy,isc*s,6,k.ground);ring(g,cx,cy,isc*s,3);
    const key=a.toFixed(3)+v.L.toFixed(3);if(key!==k.m.key){k.m.key=key;k.m.p=kerr.fall(a,v.L,far*1.02);const q=k.m.p,at=q.findIndex(p=>p[0]<6);k.m.rot=2.4-(q[at]||[0,0])[1];k.m.i=0}
    const at=([r,p])=>[cx+r*s*Math.cos(p+k.m.rot),cy-r*s*Math.sin(p+k.m.rot)],q=k.m.p;
    for(const[c,l]of[[k.ground,8],['#e2331d',3.5]]){g.strokeStyle=c;g.lineWidth=l;g.lineJoin='round';g.beginPath();q.forEach(p=>g.lineTo(...at(p)));g.stroke()}
    k.m.i+=k.dt*q.length/3.5;if(k.m.i>q.length*1.25)k.m.i=0;
    const me=at(q[Math.min(q.length-1,Math.floor(k.m.i))]);disc(g,...me,11,k.ground);disc(g,...me,8,'#e2331d');
    word(g,'last safe circle',cx,cy+isc*s,{align:'center',bg:k.ground,size:13});
  },
  strip(k){
    const a=k.v.a;
    plot(k.ch,{x0:0,x1:1,y0:0,y1:9.6,at:a,curves:[{f:x=>kerr.isco(Math.min(x,.99999))},{f:x=>kerr.isco(Math.min(x,.99999),-1),dash:[6,5],w:1.8},{f:x=>kerr.edge(x),c:col.red,w:4}],dots:[[a,kerr.isco(a)],[a,kerr.edge(a),col.red]],xs:[[0,'no spin'],[.25,'25%'],[.5,'50%'],[.75,'75%'],[1,'maximum']],ys:[[6,'last safe circle: dashed against the spin, solid with it']]});
  },
  say(k){
    const a=k.s.a;
    if(k.pick==='shadow')return a<.3?'A slow hole casts a round shadow, whichever way you look at it.':'Light moving with the spin can skim closer without being caught, so one side of the shadow is pushed in. From the side it turns into a D.';
    if(a<.02)return'No spin, no drag. The white dust hangs still and the stone falls the way you threw it.';
    if(k.s.L<-.1&&a<.3)return'You threw the stone against the spin. This hole turns slowly, so space only drags the stone round at the very edge. Give it more spin.';
    if(k.s.L<-.1)return'You threw the stone against the spin, but near the hole space turns so fast that the stone is swung round and carried the other way.';
    return`The white dust has no push of its own. It moves because space moves. Inside the dotted circle, nothing can stand still. Falling gas can turn ${(kerr.yield(a)*100).toFixed(0)}% of its mass into energy here. Nuclear fusion manages 0.7%.`;
  },
  goals:[
    ['Match the hole left by the first LIGO signal: 67% to 70% of maximum',k=>k.s.a>=.67&&k.s.a<=.70],
    ['Throw a stone against a fast hole, and see it turned round',k=>k.pick==='top'&&k.s.a>=.9&&k.s.L<=-2.5],
    ['Squash the shadow into a D',k=>k.pick==='shadow'&&k.s.a>=.95&&k.s.see>=75]
  ],
  how:[
    ['r<sub>+</sub> = (GM/c<sup>2</sup>) (1 + √(1 − a<sup>2</sup>))','Spin shrinks the edge. At full spin it’s half as wide as a still hole of the same mass. Roy Kerr found the exact answer in 1963, 48 years after Einstein wrote down the equations.',1],
    ['The ergosphere','Inside the dotted circle you can still escape, but you can’t stay put. Roger Penrose showed that you can even steal energy here: drop something in the right way and come out faster than you went in, while the hole slows down.'],
    ['Why it matters','A spinning hole lets gas circle much closer before it drops, so far more of its mass turns into light. That’s why some of the brightest things in the universe are black holes having dinner.']
  ],
  art(g,w,h){const x=w/2,y=h*.58,R=Math.min(w,h)*.13;g.strokeStyle=INK;for(let i=0;i<64;i++){g.lineWidth=Math.max(1.2,R*.07);g.beginPath();for(let r=1;r<9;r*=1.06){const p=i/64*TAU+3.2/(r*r*.6+.6);g.lineTo(x+r*R*Math.cos(p),y-r*R*Math.sin(p))}g.stroke()}disc(g,x,y,R*1.22,'#bda9f5');disc(g,x,y,R)}
});
