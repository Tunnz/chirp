/* ---------- physics: times in seconds, masses in suns ---------- */
const SUN_S=4.92549e-6, C=299792.458, MPC_KM=3.0857e19, SQUEEZE=8;

function binary(m1,m2,D){
  const M=m1+m2, m=M*SUN_S, eta=m1*m2/M**2;
  const spin=3.4641*eta-3.5171*eta**2+2.5763*eta**3;
  const kept=1+(Math.sqrt(8/9)-1)*eta-.4333*eta**2-.4392*eta**3;
  const w=(1.5251-1.1568*(1-spin)**.1292)/kept;       // final ringing frequency, units of 1/m
  const Q=.7+1.4187*(1-spin)**-.499;
  const la=(2/w)**(2/3);                               // separation (units GM/c²) where orbit reaches that note
  const ta=5/256*la**4/eta*m, phA=-(la**2.5)/(16*eta), td=2*Q/w*m;
  const size=4*eta*M*SUN_S*C/(D*MPC_KM);
  const xs=x=>x/(1+.708*(x/.427)**4);                  // tames Newton near the end; peak agrees with relativity
  const b={m1,m2,M,m,eta,D,la,ta,td,size,
    km:m*C, lost:M*(1-kept), chirp:M*eta**.6,
    rf:(1+Math.sqrt(1-spin**2))*kept,
    peak:0};
  b.at=t=>{                                            // t = 0 is the moment of collision
    const T=-t;
    if(T>ta){
      const l=(256/5*eta*T/m)**.25;
      return{l,ph:-(l**2.5)/(16*eta),a:xs(1/l),om:l**-1.5/m,fuse:0};
    }
    const s=ta-T;
    return{l:la*Math.exp(-s/(3.2*m)),ph:phA+w/m*s,a:xs(1/la)*Math.exp(-s/td),om:w/m/2,fuse:1-Math.exp(-s/(3.2*m))};
  };
  b.h=(t,off=0)=>{const q=b.at(t);return size*q.a*Math.cos(q.ph+off)};
  b.peak=size*.25;
  return b;
}
/* the olympiad's part B.5 and B.6: two half-waves in, masses out */
function olympiad(ab,cd,gap){
  const f1=1/(2*ab), f2=1/(2*cd), A=(f1/f2)**(-8/3), left=gap/(A-1);
  const mc=(5/((8*Math.PI)**(8/3))*f2**(-8/3)/left)**.6/SUN_S;
  const M=4**.6*mc, om=Math.PI*f2, L=(M*SUN_S/om**2)**(1/3)*C;
  return{f1,f2,left,mc,M,L,v:L*om/2/C};
}

/* published source masses (suns) and distances (Mpc), GWTC-1 catalogue */
const SIGNALS=[
  {id:'GW150914',m1:35.6,m2:30.6,D:440,note:'14 September 2015. The first one ever caught, and the one in the olympiad problem.'},
  {id:'GW170814',m1:30.6,m2:25.2,D:600,note:'14 August 2017. The first seen by three detectors, so they could tell where it came from.'},
  {id:'GW170104',m1:30.8,m2:20.0,D:990,note:'4 January 2017. More than twice as far away as the first.'},
  {id:'GW151226',m1:13.7,m2:7.7,D:450,lead:.08,need:.9,note:'26 December 2015. The Boxing Day event: light holes, so a long, high chirp.'},
  {id:'GW170729',m1:50.2,m2:34.0,D:2840,note:'29 July 2017. Huge, but about 9 billion light-years away, so it barely clears the noise.'}
];


/* The original Chirp: inspiral, merger and ringdown, with three modes. */
const WAVES_HTML=`<div id="stage">
  <canvas id="space" role="img" aria-label="Two black holes orbiting each other, seen from above, sending out spiral gravitational waves"></canvas>
  <div class="tag" id="bar"><i></i>Osaka to Tokyo, 400 km</div>
  <dl class="tag" id="live">
    <dt>Gap</dt><dd id="gap"></dd>
    <dt>Lighter hole’s speed</dt><dd id="speed"></dd>
    <dt>Wave pitch</dt><dd id="pitch"></dd>
  </dl>
</div>
<div id="desk">
<div id="strip"><canvas id="chart" role="img" aria-label="Gravitational wave strain against time. Drag to scrub."></canvas></div>

<main>
  <div id="modes" aria-label="Mode"><button data-mode="free">Free play</button><button data-mode="match">Match a signal</button><button data-mode="exam">IPhO 2018</button></div>
  <div id="levels" hidden></div>
  <div id="row">
    <button id="play">Pause</button>
    <button id="hear" class="quiet">Hear it</button>
    <button id="shuffle" class="quiet">Shuffle</button>
    <button id="next" hidden>Next signal</button>
    <p id="say" aria-live="polite"></p>
  </div>
  <div id="sliders"></div>
  <dl id="exam" hidden></dl>
</main>
</div>

<footer>@easy<details class="deep"><summary>Go deeper</summary>
  <section>
    <div>
      <p class="eq math">P = (32/5) Gμ<sup>2</sup>L<sup>4</sup>Ω<sup>6</sup> / c<sup>5</sup></p>
      <p>Two masses circling each other leak energy as gravitational waves. They can only pay for it by falling closer, so they orbit faster, and leak even more. That runaway is the chirp.</p>
    </div>
    <div>
      <p class="eq math">f<sup> −8/3</sup> = (1/5) (8π)<sup>8/3</sup> (GM<sub>c</sub>/c<sup>3</sup>)<sup>5/3</sup> (t<sub>0</sub> − t)</p>
      <p>The pitch depends on the masses only through one number, the chirp mass M<sub>c</sub> = (μ<sup>3</sup>M<sup>2</sup>)<sup>1/5</sup>. So 30 + 30 suns and 45 + 21 suns sound nearly the same until the very end, when the total mass sets the final note.</p>
    </div>
    <div>
      <p class="eq">What’s real, what is drawn</p>
      <p>The spiral is the olympiad’s Newtonian orbit plus wave losses. The last few milliseconds use standard fits to full relativity simulations. No spin, no cosmic redshift.</p>
      <p>Holes and orbit are to scale. The ripples are packed 8 times tighter than in reality so you can see them, and their height and the bending of the lines are for looks.</p>
      <p>Signals to match are computed from LIGO’s published masses and distances, with made-up noise on top. They aren’t the raw recordings. Wave heights assume a detector lined up perfectly with the source.</p>
      <p><a href="https://ipho.physics.bme.hu/pdfs/ipho_probs/2018/T1_solution.pdf">Official IPhO 2018 solution (PDF)</a></p>
    </div>
  </section></details>
</footer>`;
function wavesPage(c,root){
root.innerHTML=WAVES_HTML.replace('@easy',easyHTML(c));

/* ---------- sliders ---------- */
const suns=v=>v.toFixed(v%1?1:0)+' suns', ms=v=>v.toFixed(1)+' ms';
const DEF={
  m1:{label:'First hole',min:5,max:80,step:.1,fmt:suns,hole:1},
  m2:{label:'Second hole',min:5,max:80,step:.1,fmt:suns,hole:1},
  dist:{label:'Distance',min:2,max:3.5,step:.005,fmt:v=>(10**v*.0032616).toFixed(2)+' billion ly'},
  lead:{label:'Time to crash',min:.1,max:1,step:.01,fmt:v=>v.toFixed(2)+' s'},
  slow:{label:'Slow motion',min:1,max:2.3,step:.01,fmt:v=>Math.round(10**v)+'×'},
  ab:{label:'Half-wave A–B',min:7,max:14,step:.1,fmt:ms},
  cd:{label:'Half-wave C–D',min:3,max:6.8,step:.1,fmt:ms},
  sep:{label:'Between them',min:20,max:50,step:.5,fmt:ms}
};
const SHOW={free:['m1','m2','dist','lead','slow'],match:['m1','m2','dist','slow'],exam:['ab','cd','sep','slow']};
const S={mode:'free',level:0,won:[],free:{m1:36,m2:29,dist:2.64,lead:.3},match:{m1:15,m2:50,dist:2.9},exam:{ab:9,cd:6,sep:32.5},slow:1.5};
const val=k=>k==='slow'?S.slow:S[S.mode][k];
const cur={m1:36,m2:29,D:440,lead:.3};                 // what is on screen; glides towards the sliders
let bin=binary(36,29,440), off=0, t=-.3, running=true, fade=0, scrub=false, target=null, noise=null, score=0, view=900, yMax=2e-21;

function buildSliders(){
  $('sliders').innerHTML=SHOW[S.mode].map(k=>{const d=DEF[k];
    return`<label for="s-${k}"><span>${d.label}<b id="v-${k}"></b></span><input type="range" id="s-${k}" class="${d.hole?'':'bar'}" min="${d.min}" max="${d.max}" step="${d.step}"></label>`}).join('');
  for(const k of SHOW[S.mode]){
    const e=$('s-'+k); e.value=val(k);
    e.addEventListener('input',()=>{if(k==='slow')S.slow=+e.value;else S[S.mode][k]=+e.value;paint(k);changed()});
    paint(k);
  }
}
function paint(k){
  const e=$('s-'+k),d=DEF[k],v=val(k),s=d.fmt(v);
  $('v-'+k).textContent=s; e.setAttribute('aria-valuetext',s);
  if(d.hole)e.style.setProperty('--s',(14+v*.36)+'px');
}
function goal(){
  const p=S[S.mode];
  if(S.mode==='exam'){const o=olympiad(p.ab/1e3,p.cd/1e3,p.sep/1e3);return{m1:o.M/2,m2:o.M/2,D:440,lead:o.left+p.sep/1e3+p.ab/1e3+.02}}
  return{m1:p.m1,m2:p.m2,D:10**p.dist,lead:S.mode==='free'?p.lead:SIGNALS[S.level].lead||.2};
}
const AFTER=.035;                                       // seconds of chart after the crash

/* ---------- words ---------- */
function changed(){
  const g=goal(), b=binary(g.m1,g.m2,g.D);
  let s='';
  if(S.mode==='free'){
    const part=Math.round(1.7e-15/(b.peak*4000));
    s=`This crash turns ${b.lost.toFixed(1)} suns of mass into waves. When they reach Earth, LIGO’s 4 km arms change length by ${part>1?'1/'+(+part.toPrecision(2)).toLocaleString('en')+' of a proton':'about a proton'}.`;
  }else if(S.mode==='match'){
    score=overlap(b,target); const q=SIGNALS[S.level], won=score>=(q.need||.95);
    if(won&&!S.won.includes(q.id)){S.won.push(q.id);store.done.waves=S.won;keep();tally()}
    levels();
    const pct=Math.floor(Math.max(0,score)*100);
    s=won?`${pct}% overlap. You caught ${q.id}. ${q.note} LIGO’s answer: ${q.m1} and ${q.m2} suns, chirp mass ${target.chirp.toFixed(1)}. Yours: ${suns(g.m1)} and ${suns(g.m2)}, chirp mass ${b.chirp.toFixed(1)}.`
      :`${pct}% overlap. Move the sliders until your thin wave sits on the thick red one. You need ${(q.need||.95)*100}%.`;
    $('next').hidden=!won||S.won.length===SIGNALS.length;
  }else{
    const p=S.exam,o=olympiad(p.ab/1e3,p.cd/1e3,p.sep/1e3);
    s='Problem 1 gives you four points on LIGO’s trace. Two half-waves are enough to weigh the black holes, assuming they’re equal. The sliders start at the exam’s values, and the curve is the wave your numbers imply.';
    $('exam').innerHTML=[['B.5 Pitch, early to late',`${o.f1.toFixed(0)} → ${o.f2.toFixed(0)} Hz`],['B.5 Chirp mass',o.mc.toFixed(0)+' suns'],['B.5 Total mass',o.M.toFixed(0)+' suns'],['B.6 Gap at C–D',Math.round(o.L/10)*10+' km'],['B.6 Speed at C–D',(o.v*100).toFixed(0)+'% of light']].map(x=>`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('');
  }
  if($('say').textContent!==s)$('say').textContent=s;
  save();
}
function overlap(a,b,lead=SIGNALS[S.level].lead||.2){
  let d=0,n=0;
  for(let i=0;i<1400;i++){const x=-lead+i/1400*(lead+.025),p=a.h(x),q=b.h(x);d+=(p-q)**2;n+=p*p+q*q}
  return 1-d/n;
}
function levels(){
  $('levels').innerHTML=SIGNALS.map((q,i)=>{const w=S.won.includes(q.id);return`<button data-i="${i}" class="${w?'won':''}" aria-pressed="${i===S.level}">${w?q.id:'Signal '+'ABCDE'[i]}</button>`}).join('');
}
function pick(i){
  S.level=i; const q=SIGNALS[i]; target=binary(q.m1,q.m2,q.D);
  let seed=i*7919+17; const r=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const tones=Array.from({length:42},()=>[2*Math.PI*(35+r()*260),r()*6.283]);
  noise=x=>tones.reduce((s,[f,p])=>s+Math.sin(f*x+p),0)/4.6*.075e-21;
}
function setMode(m){
  S.mode=m;
  root.querySelectorAll('#modes button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===m));
  $('levels').hidden=m!=='match'; $('exam').hidden=m!=='exam'; $('shuffle').hidden=m!=='free'; $('next').hidden=true;
  if(m==='match')pick(S.level); else target=null;
  buildSliders(); changed(); restart();
}
function restart(){t=-goal().lead; fade=0}
function setRun(v){running=v;$('play').textContent=v?'Pause':'Play'}

/* ---------- the stage ---------- */
const cv=$('space'), gl=cv.getContext('webgl2',{antialias:false,alpha:false});
const N=96; let U={}, two=null;
if(gl){
  const vs=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0,1);}`;
  const fs=`#version 300 es
precision highp float;
uniform vec2 res;uniform float px,fade,rmax,near,K;uniform vec3 A,B;uniform vec2 w[${N}];
out vec4 o;
const vec3 SUN=vec3(1.,.812,.141),INK=vec3(.082,.075,.059);
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*res)*px;           // km
  float r=length(p),i=clamp(r/rmax,0.,.9999)*float(${N-1});int j=int(i);
  vec2 q=mix(w[j],w[j+1],fract(i));              // retarded amplitude and phase
  float h=q.x*cos(2.*atan(p.y,p.x)-q.y)*smoothstep(near*.35,near*1.5,r)*(rmax*.62/(r+rmax*.3))*fade;
  vec2 a=p-A.xy,b=p-B.xy;
  vec2 u=p-a*A.z*A.z*2.1/(dot(a,a)+A.z*A.z*.2)-b*B.z*B.z*2.1/(dot(b,b)+B.z*B.z*.2);
  float gap=res.y/44.*px; gap=max(gap,9.*px);
  float v=u.y/gap+h*.55;
  float aa=max(fwidth(v),1e-4);
  float d=abs(fract(v)-.5);
  float width=clamp(.115+.27*h,.018,.43);
  float line=1.-smoothstep(width-aa*.75,width+aa*.75,d);
  line=mix(line,width*2.,smoothstep(.45,1.1,aa));
  float s=smin(length(a)-A.z,length(b)-B.z,K);
  float rim=max(4.5*px,.13*max(A.z,B.z));
  line*=smoothstep(rim-px,rim+px,s);
  line=max(line,1.-smoothstep(-px,px,s));
  o=vec4(mix(SUN,INK,line),1);
}`;
  const pr=gl.createProgram();
  for(const[ty,src]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const s=gl.createShader(ty);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(s));gl.attachShader(pr,s)}
  gl.linkProgram(pr);gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const l=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
  for(const n of['res','px','fade','rmax','near','K','A','B','w'])U[n]=gl.getUniformLocation(pr,n);
}else two=cv.getContext('2d');

const wave=new Float32Array(N*2);
function drawStage(q){
  const dpr=Math.min(devicePixelRatio||1,2),W=Math.round(cv.clientWidth*dpr),H=Math.round(cv.clientHeight*dpr);
  if(!W||!H)return;
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  const px=2*view/H, km=bin.km, L=q.l*km, ang=(q.ph+off)/2, grow=1-(1-fade)**3;
  const K=km*(.02+1.1*Math.max(0,1-(q.l-1)/4));
  const rad=m=>(2*m/bin.M*(1-q.fuse)+(bin.rf-.28)*q.fuse)*km*grow;
  const r1=bin.m2/bin.M*L,r2=bin.m1/bin.M*L,c=Math.cos(ang),s=Math.sin(ang);
  const A=[r1*c,r1*s,rad(bin.m1)],B=[-r2*c,-r2*s,rad(bin.m2)];
  $('bar').firstElementChild.style.width=Math.min(400/px/dpr,cv.clientWidth*.6)+'px';
  if(two){
    two.fillStyle='#ffcf24';two.fillRect(0,0,W,H);two.fillStyle='#15130f';
    for(const o of[A,B]){two.beginPath();two.arc(W/2+o[0]/px,H/2-o[1]/px,Math.max(0,o[2]/px),0,7);two.fill()}
    return;
  }
  const rmax=Math.hypot(W,H)/2*px, base=Math.floor(q.ph/(2*Math.PI))*2*Math.PI;
  for(let i=0;i<N;i++){const z=bin.at(t-rmax*i/(N-1)*SQUEEZE/C);wave[2*i]=Math.sqrt(z.a*4*bin.eta/.25);wave[2*i+1]=z.ph-base+off}
  gl.viewport(0,0,W,H);
  gl.uniform2f(U.res,W,H);gl.uniform1f(U.px,px);gl.uniform1f(U.fade,grow);gl.uniform1f(U.rmax,rmax);
  gl.uniform1f(U.near,Math.max(L*.5,bin.rf*km)+rad(Math.max(bin.m1,bin.m2)));gl.uniform1f(U.K,K);
  gl.uniform3f(U.A,...A);gl.uniform3f(U.B,...B);gl.uniform2fv(U.w,wave);
  gl.drawArrays(gl.TRIANGLES,0,3);
}

/* ---------- the strip chart ---------- */
const ch=$('chart'),cx=ch.getContext('2d');
const pad=()=>Math.max(innerWidth*.03,16);
function drawChart(){
  const dpr=Math.min(devicePixelRatio||1,2),W=ch.clientWidth,H=ch.clientHeight;
  if(!W||!H)return;
  if(ch.width!==Math.round(W*dpr)||ch.height!==Math.round(H*dpr)){ch.width=Math.round(W*dpr);ch.height=Math.round(H*dpr)}
  cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);
  const P=pad(),X=x=>P+(x+cur.lead)/(cur.lead+AFTER)*(W-2*P),mid=(H-22)/2+2,amp=(H-40)/2,Y=h=>mid-h/yMax*amp;
  cx.font='500 13px "Zen Kaku Gothic New",sans-serif';cx.lineWidth=1;cx.textAlign='center';
  const want=(cur.lead+AFTER)/(W/110),st=[.01,.02,.05,.1,.2,.5].find(s=>s>=want)||.5;
  for(let x=0;x>-cur.lead;x-=st){
    cx.strokeStyle=col.rule;cx.beginPath();cx.moveTo(X(x),0);cx.lineTo(X(x),H-20);cx.stroke();
    if(X(x)>P+20){cx.fillStyle=col.soft;cx.fillText(x===0?'crash':(x.toFixed(2)+' s').replace('-','−'),X(x),H-6)}
  }
  cx.strokeStyle=col.rule;cx.beginPath();cx.moveTo(0,mid);cx.lineTo(W,mid);cx.stroke();
  const trace=(f,c,w)=>{cx.strokeStyle=c;cx.lineWidth=w;cx.lineJoin='round';cx.beginPath();const n=(W-2*P)*2;for(let i=0;i<=n;i++){const x=-cur.lead+i/n*(cur.lead+AFTER);cx.lineTo(P+i/2,Y(f(x)))}cx.stroke()};
  if(target)trace(x=>target.h(x)+noise(x),col.red,4.5);
  trace(x=>bin.h(x,off),col.text,2.2);
  if(S.mode==='exam'){
    const p=S.exam,o=olympiad(p.ab/1e3,p.cd/1e3,p.sep/1e3),c=-o.left,a=c-p.sep/1e3;
    cx.strokeStyle=cx.fillStyle=col.red;cx.lineWidth=3;cx.font='700 15px "Zen Kaku Gothic New",sans-serif';
    for(const[m,d,n]of[[a,p.ab,'AB'],[c,p.cd,'CD']]){
      const x0=X(m-d/2e3),x1=X(m+d/2e3);
      cx.beginPath();cx.moveTo(x0,mid);cx.lineTo(x1,mid);cx.stroke();
      [x0,x1].forEach((x,i)=>{cx.beginPath();cx.arc(x,mid,4.5,0,7);cx.fill();cx.fillText(n[i],x+(i?9:-9),mid+19)});
    }
  }
  if(target){
    const n=Math.floor(Math.max(0,score)*100)+'%';cx.textAlign='left';cx.font='400 30px "Dela Gothic One",sans-serif';
    const bw=cx.measureText(n).width+20;cx.fillStyle=score>=(SIGNALS[S.level].need||.95)?'#ffcf24':col.text;cx.fillRect(P,8,bw,42);
    cx.fillStyle=score>=(SIGNALS[S.level].need||.95)?'#15130f':col.paper;cx.fillText(n,P+10,40);
  }
  const tx=Math.min(t,AFTER),hx=X(tx),hy=Y(bin.h(tx,off));
  cx.strokeStyle=col.text;cx.lineWidth=1.5;cx.beginPath();cx.moveTo(hx,0);cx.lineTo(hx,H-20);cx.stroke();
  cx.fillStyle=col.text;cx.beginPath();cx.arc(hx,hy,7,0,7);cx.fill();
}
const toTime=e=>{const r=ch.getBoundingClientRect(),P=pad();return Math.min(AFTER,Math.max(-cur.lead,-cur.lead+(e.clientX-r.left-P)/(r.width-2*P)*(cur.lead+AFTER)))};
ch.addEventListener('pointerdown',e=>{scrub=true;fade=1;ch.setPointerCapture(e.pointerId);t=toTime(e)});
ch.addEventListener('pointermove',e=>{if(scrub)t=toTime(e)});
for(const n of['pointerup','pointercancel'])ch.addEventListener(n,()=>scrub=false);

/* ---------- loop ---------- */
let last=performance.now(),tick=0;
let alive=true;
function frame(now){
  if(!alive)return;
  const dt=clamp((now-last)/1000,0,.05);last=now;
  const g=goal(),e=1-Math.exp(-dt*11),oldLead=cur.lead;
  for(const k in cur)cur[k]+=(g[k]-cur[k])*e;
  if(t<0&&Math.abs(cur.lead-oldLead)>1e-6)t*=cur.lead/oldLead;       // keep our place while the window stretches
  bin=binary(cur.m1,cur.m2,cur.D);
  off=0;
  if(S.mode==='exam'){const p=S.exam;off=-bin.at(-olympiad(p.ab/1e3,p.cd/1e3,p.sep/1e3).left).ph}
  const start=bin.at(-cur.lead).l*bin.km;
  view+=(start*.6+bin.km*2.4-view)*e;
  yMax+=((target?Math.max(target.peak+.12e-21,Math.min(bin.peak,target.peak*2.5)):bin.peak)*1.08-yMax)*e;
  if(running&&!scrub){
    t+=dt/10**S.slow;fade=Math.min(1,fade+dt*1.6);
    if(t>AFTER+.02+2*view*SQUEEZE/C)restart();
  }
  const q=bin.at(t);
  drawStage(q);drawChart();
  if(tick++%5===0){
    const one=q.fuse>0;
    $('gap').textContent=one?'none':Math.round(q.l*bin.km).toLocaleString('en')+' km';
    $('speed').textContent=one?'merged':Math.round(Math.max(bin.m1,bin.m2)/bin.M/Math.sqrt(q.l)*100)+'% of light';
    $('pitch').textContent=q.a<.004?'silent':Math.round(q.om/Math.PI)+' Hz';
  }
  requestAnimationFrame(frame);
}

/* ---------- sound ---------- */
let ac,src;
$('hear').addEventListener('click',()=>{
  try{
    ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume();
    src?.stop();
    const g=goal(),b=binary(g.m1,g.m2,440),lead=Math.max(g.lead,.6),n=Math.ceil((lead+.25)*ac.sampleRate),buf=ac.createBuffer(1,n,ac.sampleRate),d=buf.getChannelData(0);
    for(let i=0;i<n;i++){const x=i/ac.sampleRate,q=b.at(x-lead);d[i]=.75*q.a/.27*Math.sin(3*q.ph)*Math.min(1,x/.08)*Math.min(1,(n-i)/2000)}
    src=ac.createBufferSource();src.buffer=buf;src.connect(ac.destination);src.start();
  }catch(e){$('say').textContent='This browser wouldn’t play the sound.'}
});

/* ---------- buttons ---------- */
$('play').addEventListener('click',()=>setRun(!running));
$('shuffle').addEventListener('click',()=>{const r=(a,b)=>a+Math.random()*(b-a);S.free={m1:Math.round(r(8,80)),m2:Math.round(r(8,80)),dist:+r(2.1,3.4).toFixed(2),lead:S.free.lead};SHOW.free.forEach(k=>{$('s-'+k).value=val(k);paint(k)});changed();restart()});
$('levels').addEventListener('click',e=>{const b=e.target.closest('button');if(b){pick(+b.dataset.i);changed();restart();$('levels').children[S.level].focus()}});
$('next').addEventListener('click',()=>{let i=S.level;do i=(i+1)%SIGNALS.length;while(S.won.includes(SIGNALS[i].id));pick(i);changed();restart()});
root.querySelectorAll('#modes button').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));
const onKey=e=>{if(e.code==='Space'&&!e.target.closest('button,a')){e.preventDefault();setRun(!running)}};
addEventListener('keydown',onKey);

/* ---------- remember, then go ---------- */
function save(){store.waves=S;try{localStorage.setItem('chirp',JSON.stringify(S))}catch(e){}}
{
  let q;try{q=JSON.parse(localStorage.getItem('chirp'))}catch(e){}
  q||=store.waves;
  if(q&&SHOW[q.mode])for(const x in S)if(x in q)S[x]=q[x];
  store.done.waves=S.won;
  setMode(S.mode);Object.assign(cur,goal());
  if(CALM){setRun(false);fade=1;t=-.05}
  requestAnimationFrame(frame);
}
return()=>{alive=false;src?.stop?.();removeEventListener('keydown',onKey);gl?.getExtension('WEBGL_lose_context')?.loseContext()};
}
