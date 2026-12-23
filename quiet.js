/* The detectors, part two: hanging mirrors, freezing them, quantum noise, and building your own. */

/* ---------- Hold still ---------- */
/* n equal weights on equal wires, shaken from the top at f hertz: complex motion of each (top moves by 1) */
const WIRE=.4, HANG=Math.sqrt(9.81/WIRE)/TAU;
function chain(n,f){
  if(!n)return[[1,0]];
  const w2=(f/HANG)**2,k=i=>n-i+1,D=.07,c=[],d=[];        // tension above weight i, in units of one weight
  const mul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]],div=(a,b)=>{const q=b[0]**2+b[1]**2;return[(a[0]*b[0]+a[1]*b[1])/q,(a[1]*b[0]-a[0]*b[1])/q]};
  const K=i=>i>n?[0,0]:[k(i),k(i)*D*Math.min(1,f/HANG)*Math.min(1,HANG/f*3)];
  for(let i=1;i<=n;i++){
    const a=K(i),b=K(i+1);let m=[a[0]+b[0]-w2,a[1]+b[1]],r=i===1?a:[0,0];
    if(i>1){m=[m[0]-mul(a,c[i-2])[0],m[1]-mul(a,c[i-2])[1]];const q=mul(a,d[i-2]);r=[r[0]+q[0],r[1]+q[1]]}
    c.push(div(b,m));d.push(div(r,m));
  }
  const x=[];for(let i=n-1;i>=0;i--){if(i===n-1)x[i]=d[i];else{const q=mul(c[i],x[i+1]);x[i]=[d[i][0]+q[0],d[i][1]+q[1]]}}
  return x;
}
const swing=(n,f)=>{const q=chain(n,f);return Math.hypot(...q[q.length-1])};
/* metres of ground motion per root hertz: a rule of thumb, flat below 1 Hz */
const groundAt=(f,deep)=>(deep?1e-9:1e-7)/Math.max(1,f)**2;
chapter({
  id:'quiet',part:2,name:'Hold still',ground:'#dba95f',ask:'How do you stop the Earth from shaking a mirror?',
  lead:'Waves on a beach far away move the ground more than any black hole does. The answer is old and simple: hang the mirror from a pendulum. Then hang that from another one.',
  alt:'Weights hanging in a chain from a shaking frame, with a mirror at the bottom',stripAlt:'How much of the shaking reaches the mirror for each pitch',
  picks:[['top','On the surface, like LIGO'],['deep','Under a mountain, like KAGRA']],
  sliders:{
    f:{label:'How fast the ground shakes',min:-1,max:1.5,step:.005,val:-.35,fmt:v=>Math.abs(v)<.004?'once a second':sig(10**v,2)+' times a second'},
    n:{label:'Pendulums in a chain',min:0,max:4,step:1,val:1,fmt:v=>['none','one','two','three','four'][Math.round(v)]}
  },
  live:k=>[['Ground moves',len(k.m.g)],['Mirror moves',k.m.x<1e-15?big(k.m.x)+' m':len(k.m.x)],Math.abs(k.m.T-1)<.02?['Difference','none']:[k.m.T>1?'Worse by':'Quieter by',big(k.m.T>1?k.m.T:1/k.m.T)+' ×']],
  start(k){k.m.ph=0},
  draw(k){
    const{g,w,h}=fit(k.cv),f=10**k.v.f,n=Math.round(k.s.n),deep=k.pick==='deep',q=chain(n,f);k.m.T=Math.hypot(...q[q.length-1]);k.m.g=groundAt(f,deep);k.m.x=k.m.g*k.m.T;
    k.m.ph+=k.dt*TAU*clamp(.62*f**.45,.25,2.6);const A=h*(deep?.018:.045),at=z=>A*(z[0]*Math.cos(k.m.ph)-z[1]*Math.sin(k.m.ph)),X=at([1,0]);
    g.fillStyle=k.ground;g.fillRect(0,0,w,h);const base=h*.9,cx=w*(w<620?.42:.5),top=h*(deep?.2:.09),W=h*.42;
    const rock=(y0,y1,gap)=>{for(let y=y0;y<y1;y+=gap){g.beginPath();for(let x=-20;x<=w+20;x+=8)g.lineTo(x+X,y+Math.sin(x*.02+y)*3);g.strokeStyle=INK;g.lineWidth=gap*.42;g.stroke()}};
    rock(base,h+12,h*.022);if(deep)rock(-4,h*.13,h*.022);
    g.strokeStyle=INK;g.lineWidth=h*.022;g.beginPath();g.moveTo(cx-W+X,base);g.lineTo(cx-W+X,top);g.lineTo(cx+W+X,top);g.lineTo(cx+W+X,base);g.stroke();
    const room=base-top-h*.16,step=n?room/n:0;let px=cx+X,py=top;
    if(!n){slab(g,cx+X,base-h*.13,h*.2,h*.17);slab(g,cx+X,base-h*.025,h*.05,h*.05);px=cx+X;py=base-h*.13}
    for(let i=0;i<n;i++){const x=cx+clamp(at(q[i]),-W*.72,W*.72),y=top+(i+1)*step,last=i===n-1,sz=last?h*.17:Math.min(h*.1,step*.42);
      g.strokeStyle=INK;g.lineWidth=2.5;for(const s of[-1,1]){g.beginPath();g.moveTo(px+s*h*.045,py);g.lineTo(x+s*h*.045,y);g.stroke()}
      if(!last)slab(g,x,y,sz*1.9,sz);px=x;py=y}
    beam(g,0,py,px-h*.05,py,8);slab(g,px,py,h*.1,h*.19);slab(g,px,py,h*.07,h*.16,'#fff');
  },
  strip(k){
    const n=Math.round(k.s.n),y=f=>Math.log10(swing(n,10**f));
    plot(k.ch,{x0:-1,x1:1.5,y0:-9,y1:1.4,at:k.v.f,curves:[...[1,2,3,4].filter(i=>i!==n&&n).map(i=>({f:x=>Math.log10(swing(i,10**x)),c:col.rule,w:1.8})),{f:y}],dots:[[k.v.f,y(k.v.f)]],xs:[[-1,'one shake in 10 s'],[0,'1 a second'],[1,'10 a second']],ys:[[0,'as bad as the ground',col.red],[-3,'1,000 × quieter'],[-6,'a million × quieter']]});
  },
  say(k){const T=k.m.T,n=Math.round(k.s.n);return!n?'Bolted to the ground, the mirror does everything the ground does.':T>3?'You found a note the pendulum loves. Now it swings more than the ground does. LIGO has to damp these swings with magnets.':T>.7?'Move your hand slowly and a hanging weight just follows it. Slow shaking goes straight through.':'Shake the top quickly and the weight hardly notices. By the time it starts to move, the push has turned round.'},
  goals:[
    ['Make things at least five times worse than no pendulum at all',k=>k.s.n>0&&k.m.T>=5],
    ['Quieten the shaking more than a million times',k=>k.m.T<1e-6],
    ['Under the mountain at 10 shakes a second, get the mirror 1,000 times stiller than a proton is wide',k=>k.pick==='deep'&&k.v.f>.99&&k.v.f<1.01&&k.m.x<1.68e-18]
  ],
  how:[
    ['(f<sub>0</sub> / f)² per pendulum','Above its own rhythm f<sub>0</sub>, each pendulum passes on less and less. Four in a row multiply. LIGO’s mirrors weigh 40 kg and hang at the end of a chain of four, on glass threads 0.4 mm thick.',1],
    ['Pushing back','Under the chain sit platforms that feel the ground and push the other way, like noise-cancelling headphones. They’re left out here. Together with the pendulums they beat the ground’s shaking so well that the warmth in the mirror’s own atoms matters more.'],
    ['Why KAGRA lives under a mountain','KAGRA’s tunnels are more than 200 m below ground at Kamioka in Japan, inside hard rock. No wind, no trucks, steady temperature. The factor of a hundred used here is a rule of thumb, and it changes with pitch and weather.'],
    ['It still felt the big one','On 1 January 2024 the Noto earthquake struck about 120 km away. It damaged 9 of KAGRA’s 20 mirror suspensions. The team repaired them and was listening again in June 2025.']
  ],
  art(g,w,h){const cx=w*.5,b=h*.9;for(let y=b;y<h+9;y+=h*.03){g.strokeStyle=INK;g.lineWidth=h*.012;g.beginPath();for(let x=0;x<=w;x+=4)g.lineTo(x,y+Math.sin(x/w*30+y)*h*.008);g.stroke()}let x=cx,y=h*.36;slab(g,cx,y,w*.62,h*.035);for(const[X,Y,s]of[[cx+w*.055,h*.49,.1],[cx+w*.03,h*.61,.1],[cx-w*.035,h*.78,.15]]){g.lineWidth=w*.01;for(const q of[-1,1]){g.beginPath();g.moveTo(x+q*w*.05,y);g.lineTo(X+q*w*.05,Y);g.stroke()}x=X;y=Y;s<.12?slab(g,X,Y,w*.24,h*.055):(beam(g,0,Y,X,Y,h*.022),slab(g,X,Y,w*.12,h*.17),slab(g,X,Y,w*.08,h*.135,'#fff'))}}
});

/* ---------- Cold ---------- */
/* heat carried by a sapphire thread at T kelvin (W/m/K): KAGRA's fit when cold, falling like bulk sapphire above 35 K */
const carry=T=>T<35?5800*(T/20)**2.2:19850*(35/T)**2.9;
const HEATS={
  sap:P=>P*1e3*(2*50e-6*15*.001+.5e-6)+.05,              // KAGRA: heat soaked up inside and on the coating, plus stray warmth
  glass:P=>P*1e3/3.3e6+.05
};
function mirrorTemp(kind,P,Tc){
  const Q=HEATS[kind](P);if(kind==='glass')return(Tc**4+Q/(5.67e-8*.9*.4))**.25;
  const c=4*Math.PI*(.8e-3)**2/.35;let T=Tc,q=0;while(q<Q&&T<600){const d=Math.max(.02,T*.004);q+=(carry(T)*c+4*5.67e-8*.22*T**3)*d;T+=d}return T;   // threads, plus its own glow
}
/* sketch of how loud a mirror hums, LIGO's warm glass = 1 */
const GLOSS=[[0,1e4],[1,3e4],[1.6,1e5],[2,3e4],[2.18,3e3],[2.3,300],[2.4,30],[2.477,1],[2.8,1]];
const hum=(kind,T)=>{const l=Math.log10(T);if(kind==='sap')return Math.sqrt(T/300+2.5*(T/300)**5);let i=0;while(i<GLOSS.length-2&&l>GLOSS[i+1][0])i++;const[a,b]=[GLOSS[i],GLOSS[i+1]],u=clamp((l-a[0])/(b[0]-a[0]),0,1);return Math.sqrt(T/300*10**(Math.log10(a[1])*(1-u)+Math.log10(b[1])*u))};
chapter({
  id:'cold',part:2,name:'Cold',ground:'#bfe8f7',ask:'Why does Japan freeze its mirrors?',
  lead:'Everything warm trembles. In a mirror at room temperature the atoms shiver enough to hide a gravitational wave. KAGRA’s answer is to cool sapphire mirrors to about 20 degrees above absolute zero, while a laser tries to warm them up.',
  alt:'Atoms in a mirror trembling as the temperature changes',stripAlt:'How loud the mirror hums against temperature',
  picks:[['sap','Sapphire, like KAGRA'],['glass','Glass, like LIGO']],
  sliders:{
    c:{label:'Refrigerator',min:4,max:300,step:1,val:300,fmt:v=>Math.round(v)+' K ('+Math.round(v-273.15).toString().replace('-','−')+' °C)'},
    P:{label:'Laser light in the arm',min:0,max:3,step:.01,val:2.3,fmt:v=>big(10**v)+' kW'}
  },
  live:k=>[['Mirror is at',sig(k.m.T,3)+' K'],['It soaks up',sig(k.m.Q,2)+' W'],['Its hum',k.m.h>1.05?'about '+sig(k.m.h,2)+' × LIGO’s':k.m.h>.95?'like LIGO’s':'about 1/'+sig(1/k.m.h,2)+' of LIGO’s']],
  draw(k){
    const{g,w,h}=fit(k.cv),P=10**k.v.P,T=k.m.T=mirrorTemp(k.pick,P,k.v.c);k.m.Q=HEATS[k.pick](P);k.m.h=hum(k.pick,T);
    g.fillStyle=k.ground;g.fillRect(0,0,w,h);const s=h/(w<620?14:11.5),cx=w*(w<620?.54:.45),cols=Math.round(Math.min(w*.62,h*1.5)/s),rows=9,x0=cx-(cols-1)*s/2,y0=h*(w<620?.4:.5)-(rows-1)*s/2,J=s*.34*Math.sqrt(T/300);
    const my=y0+(rows-1)*s/2;beam(g,0,my,x0-s*.9,my,6+16*P/1000+3,1);g.fillStyle='#fff';g.fillRect(x0-s*.9,y0-s*.75,(cols-1)*s+s*1.8,(rows-1)*s+s*1.5);g.strokeStyle=INK;g.lineWidth=5;g.strokeRect(x0-s*.9,y0-s*.75,(cols-1)*s+s*1.8,(rows-1)*s+s*1.5);
    const pos=(i,j)=>{const a=i*12.9+j*7.7,gl=k.pick==='glass'?s*.26:0;return[x0+i*s+Math.sin(a*3.1)*gl+J*(Math.sin(k.t*13+a)+Math.sin(k.t*21+a*2.3))*.6,y0+j*s+Math.cos(a*5.3)*gl+J*(Math.cos(k.t*15+a*1.7)+Math.sin(k.t*19+a*3.1))*.6]};
    g.strokeStyle=INK;g.lineWidth=1.5;for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const p=pos(i,j);if(i<cols-1){g.beginPath();g.moveTo(...p);g.lineTo(...pos(i+1,j));g.stroke()}if(j<rows-1){g.beginPath();g.moveTo(...p);g.lineTo(...pos(i,j+1));g.stroke()}}
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const p=pos(i,j);disc(g,p[0],p[1],s*.2,(i+j)%2&&k.pick==='sap'?RED:INK)}
    const fr=clamp((90-T)/70,0,1);if(fr>0)for(let i=0;i<70*fr;i++){const b=BLOBS[i],e=i%2,L=x0-s*.9,W=(cols-1)*s+s*1.8,y=e?y0-s*.75:y0+(rows-1)*s+s*.75,x=L+b[0]*W,r=s*(.12+.2*b[1]);g.strokeStyle=INK;g.lineWidth=2;for(let a=0;a<3;a++){const c=a*Math.PI/3+b[2];g.beginPath();g.moveTo(x-Math.cos(c)*r,y-Math.sin(c)*r);g.lineTo(x+Math.cos(c)*r,y+Math.sin(c)*r);g.stroke()}}
  },
  strip(k){const l=Math.log10(k.m.T),f=q=>x=>Math.log10(hum(q,10**x)),o=k.pick==='sap'?'glass':'sap';plot(k.ch,{x0:.6,x1:2.6,y0:-1.1,y1:2.4,at:Math.min(l,2.6),curves:[{f:f(o),dash:[6,5],c:col.soft},{f:f(k.pick)}],dots:[[Math.min(l,2.6),Math.log10(k.m.h)]],xs:[[.6,'4 K'],[1.301,'20 K'],[1.886,'liquid nitrogen'],[2.477,'your room']],ys:[[0,'LIGO’s glass mirror',col.red],[2,'100 × louder']]})},
  say(k){
    const T=k.m.T;if(k.pick==='glass')return T>250?'At room temperature this pure glass is wonderfully quiet, which is why LIGO uses it warm.':T>50?'Colder should be calmer, but glass is a jumble inside. As it cools, its atoms start to flip between places and it gets louder, not quieter.':'Glass is at its worst around here. It also can’t get rid of heat once cold, so it never reaches the temperature of the refrigerator.';
    return T<24?'This is where KAGRA wants to be. The atoms are almost still, and heat runs up the sapphire threads as fast as the laser brings it.':T-k.v.c>4?'The laser is warming the mirror faster than its four threads can carry the heat away.':'Sapphire is a crystal, every atom in its place. Keep cooling: below about 40 K it calms down and carries heat very well.';
  },
  goals:[
    ['Hold sapphire below 23 K with 340 kW of light on it',k=>k.pick==='sap'&&k.v.P>=2.527&&k.m.T<23],
    ['Cool a glass mirror and make it a hundred times worse',k=>k.pick==='glass'&&k.m.h>=100],
    ['Make a mirror four times quieter than LIGO’s',k=>k.m.h<=.25]
  ],
  how:[
    ['shaking ∝ √T','Halve the temperature and the jitter drops by a third. Going from 300 K to 20 K makes it about four times smaller, if the material plays along.',1],
    ['The trouble with a cold laser target','To see better you want more light. More light means more heat, and it can only leave through four sapphire threads 1.6 mm thick, because inside a vacuum there’s no air to help. This model uses KAGRA’s published threads and mirror, and lands on 22 K at 340 kW, the same as the design.'],
    ['Where KAGRA is now','It’s the first large detector built both underground and for the cold. In 2019 its mirrors reached about 20 K, then frost formed on them and cooling was paused. Getting cold and staying clean is what the team is working on. Its best reach in 2025 was about 7 to 8 megaparsecs, against about 160 for LIGO, so it’s young, not finished.'],
    ['What’s simplified','The temperatures come from a real heat balance. The two humming curves are sketches that show the direction, not measurements. In a real detector the thin coating on the mirror hums loudest.']
  ],
  art(g,w,h){const s=w*.1;for(let i=0;i<8;i++)for(let j=0;j<6;j++){const x=w*.15+i*s,y=h*.42+j*s;g.strokeStyle=INK;g.lineWidth=w*.008;if(i<7){g.beginPath();g.moveTo(x,y);g.lineTo(x+s,y);g.stroke()}if(j<5){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+s);g.stroke()}}for(let i=0;i<8;i++)for(let j=0;j<6;j++){const x=w*.15+i*s,y=h*.42+j*s,q=Math.max(0,1-i/4)*s*.3;for(let a=0;a<(q>2?3:1);a++)disc(g,x+q*Math.sin(a*2.1+i+j*3),y+q*Math.cos(a*2.1+j),s*.2,(i+j)%2?RED:INK)}}
});

/* ---------- Grainy light ---------- */
/* quantum noise of a broadband detector (per root hertz). L metres, P watts in the arm, m kg */
const HBAR=1.0546e-34, W0=TAU*CC/1.064e-6;
function kick(f,{L=4000,P=3.6e5,m=40,fp=450}={}){const O=TAU*f,y=TAU*fp;return 16*W0*P*y/(m*L*CC*O*O*(y*y+O*O))}
const sql=(f,{L=4000,m=40}={})=>Math.sqrt(8*HBAR/(m*(TAU*f)**2*L*L));
const LOST=.2;                                             // share of the squeezing that leaks away
const mix=(r,a)=>(1-LOST)*(Math.exp(-2*r)*Math.cos(a)**2+Math.exp(2*r)*Math.sin(a)**2)+LOST;
/* change in noise from squeezing by dB at angle a; a=null follows the best angle at every pitch */
const squeezeBy=(f,dB,a,d)=>{const r=dB*Math.LN10/20;return Math.sqrt(mix(r,a==null?0:a-Math.atan(kick(f,d))))};
const quantum=(f,d,dB=0,a=null)=>{const K=kick(f,d);return sql(f,d)*Math.sqrt((1/K+K)/2)*(dB?squeezeBy(f,dB,a,d):1)};
const CLOUD=Array.from({length:420},(_,i)=>{const b=BLOBS[i],r=Math.sqrt(-2*Math.log(Math.max(1e-4,b[0]))),a=b[1]*TAU;return[r*Math.cos(a),r*Math.sin(a)]});
chapter({
  id:'quantum',part:2,name:'Grainy light',ground:'#f29bd0',ask:'What if light itself is too noisy?',
  lead:'Light comes in grains, and they arrive at random, like rain. Quantum physics won’t let you make them perfectly even. But it does let you choose where the mess goes.',
  alt:'Grains of light raining on a mirror, and a cloud showing how uncertain they are',stripAlt:'Quantum noise against pitch, with and without squeezing',
  picks:[['fixed','Squeeze it one way'],['pipe','Add the 300 m pipe']],
  sliders:{
    P:{label:'Light in the arm',min:1,max:3.2,step:.01,val:2.55,fmt:v=>big(10**v)+' kW'},
    q:{label:'Squeeze',min:0,max:15,step:.1,val:0,fmt:v=>v<.05?'not at all':sig(10**(v/20),2)+' times thinner'},
    a:{label:'Which way',min:0,max:90,step:1,val:45,fmt:v=>v<3?'tidy arrivals':v>87?'gentle pushes':Math.round(v)+'°',on:['fixed']}
  },
  live:k=>{const s=x=>{const q=100*(x-1);return Math.abs(q)<.5?'no change':(q>0?'+':'−')+Math.abs(q).toFixed(0)+'%'};return[['Deep notes, 20 Hz',s(k.m.lo)],['High notes, 1,000 Hz',s(k.m.hi)]]},
  start(k){k.m.d={}},
  draw(k){
    const{g,w,h}=fit(k.cv),d=k.m.d={P:10**k.v.P*1e3},pipe=k.pick==='pipe',a=pipe?null:k.v.a*Math.PI/180,r=k.v.q*Math.LN10/20,small=w<620;
    k.m.lo=squeezeBy(20,k.v.q,a,d);k.m.hi=squeezeBy(1000,k.v.q,a,d);
    g.fillStyle=k.ground;g.fillRect(0,0,w,h);
    const cx=w*(small?.25:.24),cy=h*.44,u=Math.min(h*.13,w*(small?.062:.075)),t=pipe?(Math.sin(k.t*.7)*.5+.5)*Math.PI/2:a,c=Math.cos(t),s=Math.sin(t);
    g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.moveTo(cx-u*3,cy);g.lineTo(cx+u*3,cy);g.moveTo(cx,cy-u*2.9);g.lineTo(cx,cy+u*2.9);g.stroke();
    for(const p of CLOUD){const A=p[0]*Math.exp(-r)*.8,B=p[1]*Math.min(3,Math.exp(r))*.8;const X=A*c-B*s,Y=A*s+B*c;if(Math.hypot(X,Y)<3.15)disc(g,cx+X*u,cy+Y*u,small?2:2.8)}
    word(g,'arrival time',cx,h*.92,{align:'center',size:small?12:15,bg:k.ground});g.save();g.translate(cx-u*3-(small?9:18),cy);g.rotate(-Math.PI/2);word(g,'push',0,0,{align:'center',size:small?12:15});g.restore();
    /* rain */
    const jt=Math.sqrt(Math.exp(-2*r)*c*c+Math.exp(2*r)*s*s),jp=Math.sqrt(Math.exp(-2*r)*s*s+Math.exp(2*r)*c*c),x0=w*(small?.5:.48),x1=w*.965,n=small?9:16,gap=h*.075,my=h*.8,dn=clamp(10**k.v.P/360,.25,2.4),sp=gap/dn**.4,mv=(Math.sin(k.t*5.1)+Math.sin(k.t*8.3)*.7)*Math.min(h*.045,h*.007*jp*Math.sqrt(dn)*2);
    for(let i=0;i<n;i++){const x=x0+(i+.5)*(x1-x0)/n;for(let j=0;j<h/sp+2;j++){const id=(j-Math.floor(k.t*3))*31+i*17,b=BLOBS[((id%900)+900)%900],y=(j+(k.t*3)%1-1)*sp+b[2]*sp*.55*Math.min(2.6,jt);if(y<my+mv-8&&y>-9)disc(g,x,y,small?3:4.2,RED)}}
    slab(g,(x0+x1)/2,my+mv+h*.03,x1-x0,h*.06);
  },
  strip(k){
    const d=k.m.d,a=k.pick==='pipe'?null:k.v.a*Math.PI/180;
    plot(k.ch,{x0:1,x1:3.6,y0:-24.3,y1:-21.8,curves:[{f:x=>Math.log10(quantum(10**x,d)),dash:[6,5],c:col.soft},{f:x=>Math.log10(quantum(10**x,d,k.v.q,a)),w:3}],xs:[[1.301,'20 Hz'],[2,'100 Hz'],[3,'1,000 Hz']],ys:[[-23,'10⁻²³'],[-22.05,'']]})},
  say(k){
    if(k.v.q<.3)return'Plain light. More of it makes the arrivals average out better, so high notes get clearer. But every grain also kicks the mirror, so low notes get worse.';
    if(k.pick==='pipe')return'The pipe turns the squeeze as the pitch changes: gentle pushes for deep notes, tidy arrivals for high ones. This is what LIGO does now.';
    return k.m.hi<.9&&k.m.lo>1.1?'The arrivals are tidy, so high notes are clearer. The mess went into the pushes, so the deep notes got worse.':k.m.lo<.95&&k.m.hi>1.1?'The pushes are gentle, so deep notes are clearer. The mess went into the arrivals, so high notes got worse.':'The cloud always covers at least the same area. Squash it one way and it bulges out the other.';
  },
  goals:[
    ['Make the noise at high notes 40% smaller',k=>k.m.hi<=.6],
    ['Make the deep notes quieter instead',k=>k.m.lo<=.8&&k.m.hi>1],
    ['Get both at least 40% quieter at once',k=>k.m.lo<=.6&&k.m.hi<=.6]
  ],
  how:[
    ['Δ(arrival) × Δ(push) ≥ a fixed amount','Heisenberg’s rule. You can never know both perfectly. A special crystal makes pairs of matched grains, which shapes the cloud into a cigar.',1],
    ['A tunnel for almost nothing','Since 2023 each LIGO detector sends its squeezed light through an extra 300 m pipe with a mirror at each end. It delays deep notes a little more than high ones, which turns the cigar. In the fourth run this cut the noise near 1,000 Hz by 4 to 5.8 decibels, up to almost half.'],
    ['Why not squeeze harder?','Every lost grain is replaced by a random one, and the mess leaks back in. Here one in five gets lost, so however hard you squeeze, it never gets much better than half. The push on the mirror is real too: LIGO has measured quantum kicks moving a 40 kg mirror.']
  ],
  art(g,w,h){g.save();g.translate(w*.5,h*.66);g.strokeStyle=INK;g.lineWidth=w*.01;g.beginPath();g.moveTo(-w*.4,0);g.lineTo(w*.4,0);g.moveTo(0,-h*.27);g.lineTo(0,h*.27);g.stroke();g.rotate(.9);for(const p of CLOUD)disc(g,clamp(p[0],-2.6,2.6)*w*.028,clamp(p[1],-2.4,2.4)*w*.14,w*.011,INK);g.restore()}
});

/* ---------- Build one ---------- */
const MPC=3.0857e22, MLY=9.461e21, NS_RATE=60;           // neutron star crashes per cubic gigaparsec per year, middle of a wide range
const rumble=(f,q)=>6.6e-23*(q.wall/f)**4*(4/q.L), warm=(f,q)=>4e-24*Math.sqrt(100/f)*(4/q.L)*q.t;
const quantumOf=(f,q)=>quantum(f,{L:q.L*1e3,P:q.P*1e3,m:q.m},q.sq);
const allNoise=(f,q)=>Math.hypot(rumble(f,q),warm(f,q),quantumOf(f,q));
function reach(q){                                          // average distance in Mpc for a pair of 1.4-sun neutron stars
  const Mc=1.2188*4.92549e-6,A=Math.sqrt(5/24)*Math.PI**(-2/3)*Mc**(5/6)*CC;let s=0;const n=160,a=Math.log(3),b=Math.log(1570),dl=(b-a)/n;
  for(let i=0;i<=n;i++){const f=Math.exp(a+i*dl);s+=f**(-4/3)/allNoise(f,q)**2*dl}return 2*A*Math.sqrt(s)/8/2.264/MPC;
}
const RIGS=[['LIGO now',{L:.602,P:2.5,sq:8,m:1.6,wall:1.301,t:0}],['KAGRA’s goal',{L:.477,P:2.53,sq:0,m:1.36,wall:1.2,t:-.3}],['Cosmic Explorer',{L:1.602,P:3.176,sq:14,m:2.505,wall:.95,t:-.2}]];
const FARS=[[54,'nearest big cluster'],[130,'the 2017 gold crash'],[1000,'a billion light-years'],[5000,'5 billion']];
const DUST=BLOBS.slice(0,420).map((b,i)=>({r:Math.exp(Math.log(3)+b[0]*Math.log(6e4/3)),a:b[1]*TAU,s:.6+BLOBS[(i*7+3)%900][0],t:b[2]*3}));
chapter({
  id:'build',part:2,name:'Build one',ground:'#9bd35a',ask:'Could you design a better detector?',
  lead:'You have six dials and the real noise formulas. The circle is how far away you could hear two neutron stars crash. Twice the distance means eight times as many.',
  alt:'A map of the universe around us with a circle showing how far the detector hears',stripAlt:'Noise of your detector at each pitch, with its causes',
  buttons:RIGS.map(([n,v])=>[n,k=>{for(const q in v)k.set(q,v[q])}]),
  sliders:{
    L:{label:'Arm length',min:-.3,max:1.61,step:.002,val:.301,fmt:v=>sig(10**v,2)+' km'},
    P:{label:'Light in the arm',min:0,max:3.18,step:.002,val:2,fmt:v=>big(10**v)+' kW'},
    sq:{label:'Squeeze the light',min:0,max:14,step:.1,val:0,fmt:v=>v<.05?'not at all':sig(10**(v/20),2)+' × thinner'},
    m:{label:'Weight of a mirror',min:1,max:2.51,step:.005,val:1.3,fmt:v=>Math.round(10**v)+' kg',hole:1},
    wall:{label:'Ground stays out above',min:.5,max:1.6,step:.005,val:1.45,fmt:v=>sig(10**v,2)+' Hz'},
    t:{label:'Hum of the mirrors',min:-1,max:.5,step:.005,val:.2,fmt:v=>Math.abs(v)<.02?'like LIGO':sig(10**v,2)+' × LIGO'}
  },
  live:k=>[['Hears out to',big(k.m.R*3.2616e6)+' ly'],['Crashes a year',k.m.N<.95?'one in '+big(1/k.m.N)+' years':'about '+big(k.m.N)],['Loudest problem at 100 Hz',k.m.w]],
  start(k){k.m.of=v=>({L:10**v.L,P:10**v.P,sq:v.sq,m:10**v.m,wall:10**v.wall,t:10**v.t});k.m.z=null},
  draw(k){
    const q=k.m.q=k.m.of(k.v),R=k.m.R=reach(q);k.m.N=4/3*Math.PI*(R/1000)**3*NS_RATE;const c=[[rumble(100,q),'the ground'],[warm(100,q),'warm mirrors'],[quantumOf(100,q),'grainy light']].sort((a,b)=>b[0]-a[0]);k.m.w=c[0][1];
    const{g,w,h}=fit(k.cv),cx=w*(w<620?.5:.42),cy=h*.5,ly=R*3.2616;k.m.z=k.m.z==null?Math.log(ly):k.m.z+(Math.log(ly)-k.m.z)*(1-Math.exp(-k.dt*5));
    const s=h*.4/Math.exp(k.m.z),Rp=ly*s;g.fillStyle=k.ground;g.fillRect(0,0,w,h);
    disc(g,cx,cy,Rp,'#fff');for(let i=1;i<=3;i++)ring(g,cx,cy,Rp*((k.t*.22+i/3)%1),2,INK);
    for(const d of DUST){const r=d.r*s;if(r<h*.03||r>w)continue;const x=cx+Math.cos(d.a)*r,y=cy+Math.sin(d.a)*r;if(x<-9||x>w+9||y<-9||y>h+9)continue;g.save();g.translate(x,y);g.rotate(d.t);g.beginPath();g.ellipse(0,0,7*d.s,2.6*d.s,0,0,TAU);g.fillStyle=d.r<ly?RED:INK;g.fill();g.restore()}
    ring(g,cx,cy,Rp,5);disc(g,cx,cy,9);
    let used=-99;for(const[d,n]of FARS){const r=d*s;if(r<h*.09||r>h*.95||Math.abs(r-used)<h*.09)continue;used=r;ring(g,cx,cy,r,2,INK,[3,7]);const a=-.62,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;if(y>14)word(g,n,Math.min(x,w-150),y,{size:w<620?12:14,bg:k.ground})}
  },
  strip(k){const q=k.m.q,L=f=>x=>Math.log10(f(10**x,q));plot(k.ch,{x0:.5,x1:3.5,y0:-25.2,y1:-21.4,curves:[{f:L(rumble),c:col.soft,dash:[2,5]},{f:L(warm),c:col.soft,dash:[9,6]},{f:L(quantumOf),c:col.red,w:2},{f:L(allNoise),w:3.4}],xs:[[1,'10 Hz'],[2,'100 Hz'],[3,'1,000 Hz']],ys:[[-23,'10⁻²³'],[-24,'10⁻²⁴'],[-25,'10⁻²⁵']]})},
  say(k){const R=k.m.R;return`${R<54/3.26?'It wouldn’t even reach the nearest big cluster of galaxies.':R<100?'Good enough for our neighbourhood.':R<220?'That’s in the same class as LIGO today, which reaches about 160 megaparsecs, 520 million light-years.':R<1000?'Better than anything running today.':'This would hear neutron stars across much of the universe.'} In the chart, red is grainy light, dashes are warm mirrors, dots are the ground.`},
  goals:[
    ['Hear the 2017 gold crash, 130 million light-years away, with arms of 1 km or less',k=>10**k.v.L<=1.005&&k.m.R*3.2616>=130],
    ['Reach a billion light-years without going past LIGO’s 4 km',k=>10**k.v.L<=4.02&&k.m.R*3.2616>=1000],
    ['Hear at least one neutron star crash a day',k=>k.m.N>=365]
  ],
  how:[
    ['N ∝ reach³','Hear twice as far and the space you listen to is eight times bigger. That’s why teams spend years on a 10% quieter mirror. The number of crashes a year here uses 60 per cubic gigaparsec, the middle of a wide range.',1],
    ['Three enemies','The ground wins below about 20 Hz. Warm mirrors matter in the middle. Grainy light rules the high notes. Fix one and the next takes over, which is what makes it a design problem and not a shopping list.'],
    ['What’s real here','Grainy light uses the actual formula, including the kicks on the mirror. The other two are simple curves fitted so that LIGO’s settings give LIGO’s reach. Very long reaches come out too long, because the expansion of the universe is left out.']
  ],
  art(g,w,h){const x=w*.5,y=h*.66,R=Math.min(w,h)*.28;for(let i=0;i<120;i++){const b=BLOBS[i],X=b[0]*w,Y=h*.3+b[1]*h*.7,d=Math.hypot(X-x,Y-y);if(d<R*1.1)continue;g.save();g.translate(X,Y);g.rotate(b[2]*3);g.fillStyle=INK;g.beginPath();g.ellipse(0,0,w*.02,w*.007,0,0,TAU);g.fill();g.restore()}disc(g,x,y,R,'#fff');for(let i=0;i<26;i++){const b=BLOBS[200+i],r=Math.sqrt(b[0])*R*.85,a=b[1]*TAU;g.save();g.translate(x+Math.cos(a)*r,y+Math.sin(a)*r);g.rotate(b[2]*3);g.fillStyle=RED;g.beginPath();g.ellipse(0,0,w*.02,w*.007,0,0,TAU);g.fill();g.restore()}ring(g,x,y,R,w*.02);disc(g,x,y,w*.025)}
});
