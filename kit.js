/* Shared toolkit: storage, number words, drawing helpers, and run(), which turns a chapter object into a page. */
const $=id=>document.getElementById(id), INK='#15130f';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), TAU=2*Math.PI;
const G=6.674e-11, CC=299792458, MSUN=1.989e30, RS_KM=2.9532, YEAR=3.156e7, LY=9.461e15;
const CALM=matchMedia('(prefers-reduced-motion: reduce)').matches;

let store={v:{},pick:{},done:{},best:0};
try{Object.assign(store,JSON.parse(localStorage.getItem('chirp-wall'))||{})}catch(e){}
function keep(){try{localStorage.setItem('chirp-wall',JSON.stringify(store))}catch(e){}}

const CHAPTERS=[];
const chapter=c=>CHAPTERS.push(c);

/* ---------- numbers as people say them ---------- */
const sup=n=>String(n).replace(/./g,c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]||'⁻');
const sig=(x,n=2)=>(+x.toPrecision(n)).toLocaleString('en',{maximumFractionDigits:12});
function big(x,n=2){
  const a=Math.abs(x);
  if(a===0)return'0';
  if(a>=1e15||a<1e-3){let e=Math.floor(Math.log10(a)),m=+(x/10**e).toPrecision(n);if(m>=10){m/=10;e++}return m+' × 10'+sup(e)}
  for(const[v,w]of[[1e12,'trillion'],[1e9,'billion'],[1e6,'million']])if(a>=v)return sig(x/v,Math.max(n,2))+' '+w;
  return sig(x,a>=1000?Math.max(n,3):n);
}
const sunsOf=x=>{const s=big(x);return s+(s==='1'?' sun':' suns')};
const unit=(n,w)=>n+' '+(n==='1'&&w.length>2?w.replace(/s$/,''):w);
const pickUnit=(x,list)=>{for(const[v,w]of list)if(x*1.005>=v)return unit(big(x/v),w);const[v,w]=list[list.length-1];return unit(big(x/v),w)};
const time=s=>s===0?'0 s':pickUnit(s,[[YEAR,'years'],[86400,'days'],[3600,'hours'],[60,'minutes'],[1,'s'],[1e-3,'ms'],[1e-6,'µs'],[1e-9,'ns']]);
/* a planet's year: whole days while it is short, so ours reads 365 days */
const yearOf=y=>y*365.25>=99.5&&y<1.95?Math.round(y*365.25)+' days':time(y*YEAR);
const len=m=>pickUnit(m,[[LY,'light-years'],[1e3,'km'],[1,'m'],[1e-2,'cm'],[1e-3,'mm'],[1e-6,'µm'],[1e-9,'nm'],[1e-12,'pm'],[1e-15,'fm']]);

/* ---------- graph colours: the same as in style.css, but fixed here so no browser setting can turn a graph dark on dark ---------- */
const col={text:'#f6f1e4',soft:'#c0baae',rule:'#474643',red:'#ff6247',paper:'#262625'};

/* ---------- drawing ---------- */
const FACE='Marks,"Zen Kaku Gothic New",sans-serif', LOUD='"Dela Gothic One",sans-serif';
function fit(cv){
  const d=Math.min(devicePixelRatio||1,2),w=cv.clientWidth,h=cv.clientHeight,g=cv.getContext('2d');
  if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}
  g.setTransform(d,0,0,d,0,0);return{g,w,h};
}
function disc(g,x,y,r,fill=INK){g.fillStyle=fill;g.beginPath();g.arc(x,y,Math.max(0,r),0,TAU);g.fill()}
function ring(g,x,y,r,w=2,c=INK,dash=[]){g.strokeStyle=c;g.lineWidth=w;g.setLineDash(dash);g.beginPath();g.arc(x,y,Math.max(0,r),0,TAU);g.stroke();g.setLineDash([])}
function word(g,s,x,y,{size=14,bg,c=INK,align='left',face=FACE,weight=700}={}){
  g.font=`${weight} ${size}px ${face}`;g.textAlign=align;g.textBaseline='middle';
  if(bg){const w=g.measureText(s).width+12,l=align==='center'?x-w/2:align==='right'?x-w+6:x-6;g.fillStyle=bg;g.fillRect(l,y-size*.78,w,size*1.55)}
  g.fillStyle=c;g.fillText(s,x,y);g.textBaseline='alphabetic';
}
/* engraved lines, pushed aside by holes [{x,y,r}] and swollen by wave(x,y) in -1..1 */
function engrave(g,w,h,{gap=11,holes=[],wave,weight=2.4,c=INK,push=2.1,step=7}={}){
  g.fillStyle=c;
  for(let y=gap/2-gap*3;y<h+gap*3;y+=gap){
    const up=[],dn=[];
    for(let x=-step;x<=w+step;x+=step){
      let yy=y;for(const q of holes){const dx=x-q.x,dy=y-q.y||.01,d2=dx*dx+dy*dy;yy+=dy*q.r*q.r*push/(d2+q.r*q.r*.6)}
      const m=wave?wave(x,y):0,t=Math.max(.5,weight*(1+m*1.5))/2;
      yy-=m*gap*.45;up.push([x,yy-t]);dn.push([x,yy+t]);
    }
    g.beginPath();up.forEach(p=>g.lineTo(p[0],p[1]));for(let i=dn.length;i--;)g.lineTo(dn[i][0],dn[i][1]);g.fill();
  }
}
function hole(g,x,y,r,ground,halo=Math.max(4,r*.12)){disc(g,x,y,r+halo,ground);disc(g,x,y,r)}
/* a small astronaut, feet down, standing 100 units tall around the origin */
function astronaut(g,x,y,size,{stretch=1,c=INK,vis,rot=0}={}){
  g.save();g.translate(x,y);g.rotate(rot);g.scale(size/100/Math.sqrt(stretch),size/100*stretch);g.fillStyle=g.strokeStyle=c;g.lineCap='round';g.lineJoin='round';
  g.lineWidth=11;g.beginPath();g.moveTo(-9,12);g.lineTo(-13,45);g.moveTo(9,12);g.lineTo(13,45);g.moveTo(-14,-14);g.lineTo(-31,6);g.moveTo(14,-14);g.lineTo(31,-34);g.stroke();
  g.beginPath();g.roundRect(-18,-24,36,42,10);g.fill();
  g.beginPath();g.arc(0,-36,17,0,TAU);g.fill();
  g.fillStyle=vis||'#fff';g.beginPath();g.roundRect(-10,-43,22,14,7);g.fill();g.restore();
}
/* strip chart; x and y already in plotting units */
function plot(cv,{x0,x1,y0,y1,curves=[],xs=[],ys=[],at,dots=[]}){
  const{g,w,h}=fit(cv);g.clearRect(0,0,w,h);if(!w)return;
  const P=Math.max(innerWidth*.03,16),X=x=>P+(x-x0)/(x1-x0)*(w-2*P),Y=y=>(h-24)-(y-y0)/(y1-y0)*(h-34);
  g.lineWidth=1;let end=-1e9;
  for(const[x,s]of xs){
    if(x<x0||x>x1)continue;g.strokeStyle=col.rule;g.beginPath();g.moveTo(X(x),0);g.lineTo(X(x),h-21);g.stroke();
    g.font=`500 13px ${FACE}`;const tw=g.measureText(s).width,l=clamp(X(x)-tw/2,P,w-P-tw);
    if(l>end+10){g.fillStyle=col.soft;g.textAlign='left';g.fillText(s,l,h-6);end=l+tw}
  }
  g.save();g.beginPath();g.rect(0,0,w,h-21);g.clip();
  for(const[y,s,c]of ys){g.strokeStyle=c||col.rule;g.lineWidth=c?2:1;g.beginPath();g.moveTo(0,Y(y));g.lineTo(w,Y(y));g.stroke()}
  for(const{f,c=col.text,w:lw=2.4,dash=[]}of curves){
    g.strokeStyle=c;g.lineWidth=lw;g.lineJoin='round';g.setLineDash(dash);g.beginPath();let on=false;
    for(let i=0;i<=w-2*P;i+=1.5){const v=f(x0+i/(w-2*P)*(x1-x0));if(!isFinite(v)){on=false;continue}const y=clamp(Y(v),-50,h+50);on?g.lineTo(P+i,y):g.moveTo(P+i,y);on=true}
    g.stroke();g.setLineDash([]);
  }
  for(const[y,s,c]of ys)if(s)word(g,s,w-P,Y(y)-11<8?Y(y)+12:Y(y)-11,{size:13,bg:col.paper,c:c||col.soft,align:'right'});
  if(at!=null){const x=X(at);g.strokeStyle=col.text;g.lineWidth=1.5;g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}
  for(const[x,y,c]of dots)disc(g,X(x),clamp(Y(y),7,h-28),7,c||col.text);
  g.restore();return{X,Y};
}
/* one full-screen fragment shader */
function shader(cv,src,names){
  const gl=cv.getContext('webgl2',{antialias:false,alpha:false});if(!gl)return null;
  const p=gl.createProgram();
  for(const[t,s]of[[gl.VERTEX_SHADER,'#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0,1);}'],[gl.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;precision highp sampler2D;out vec4 o;uniform vec2 res;\n'+src]]){
    const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS)&&!gl.isContextLost())console.error(gl.getShaderInfoLog(x));gl.attachShader(p,x)}
  gl.linkProgram(p);gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.bindAttribLocation(p,0,'p');const l=gl.getAttribLocation(p,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
  const u={};for(const n of['res',...names])u[n]=gl.getUniformLocation(p,n);
  return{gl,u,paint(){const d=Math.min(devicePixelRatio||1,2),W=Math.round(cv.clientWidth*d),H=Math.round(cv.clientHeight*d);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}gl.viewport(0,0,W,H);gl.uniform2f(u.res,W,H);gl.drawArrays(gl.TRIANGLES,0,3)}};
}
function noGL(cv,ground){const{g,w,h}=fit(cv);g.fillStyle=ground;g.fillRect(0,0,w,h);word(g,'This one needs WebGL, which this browser has switched off.',w/2,h/2,{align:'center'})}

/* ---------- page parts ---------- */
const howHTML=c=>`<footer>${easyHTML(c)}${deepHTML(`<section>${c.how.map(([e,t,m])=>`<div><p class="eq${m?' math':''}">${e}</p>${t.split('|').map(x=>`<p>${x}</p>`).join('')}</div>`).join('')}</section>`,!!c.howTitle,c.howTitle)}</footer>`;
const doneOf=id=>store.done[id]||[];

/* ---------- run a chapter ---------- */
function run(c,root){
  const sl=Object.entries(c.sliders||{}),saved=store.v[c.id]||={};
  const k={c,s:{},v:{},t:0,dt:0,touched:false,ground:c.ground,m:{},pick:store.pick[c.id]||(c.picks&&c.picks[0][0])};
  for(const[n,d]of sl)k.s[n]=k.v[n]=clamp(saved[n]??d.val,d.min,d.max);
  root.innerHTML=`<div id="toy"><div id="stage"${c.strip?'':' class="tall"'}><canvas id="space" role="img" aria-label="${c.alt}"></canvas>${c.live?`<dl class="tag${c.mid?' mid':c.spot?' '+c.spot:''}" id="live"></dl>`:''}</div>
  <div id="desk">${c.strip?`<div id="strip"><canvas id="chart" role="img" aria-label="${c.stripAlt}"></canvas></div>`:''}
  <main>${c.picks?`<div id="levels">${c.picks.map(([i,n])=>`<button data-i="${i}">${n}</button>`).join('')}${c.extra||''}</div>`:''}
  <div id="row">${(c.buttons||[]).map(([n],i)=>`<button class="${i?'quiet':''}" data-b="${i}">${n}</button>`).join('')}<p id="say" aria-live="polite"></p></div>
  <div id="sliders"${sl.length>4?' class="many"':''}></div>
  <div id="goals"><h2>Challenges</h2><ul>${c.goals.map((q,i)=>{const t=q[2]||PLAIN[c.id]?.hints?.[i];return`<li>${q[0]}${t?` <button class="hint" type="button" aria-expanded="false">Hint</button><em hidden>${t}</em>`:''}</li>`}).join('')}</ul></div></main></div></div>${howHTML(c)}`;
  const cv=$('space'),ch=$('chart');k.cv=cv;k.ch=ch;
  const paint=n=>{const d=c.sliders[n],e=$('s-'+n);if(!e)return;const s=d.fmt(k.s[n],k);e.value=k.s[n];$('v-'+n).textContent=s;e.setAttribute('aria-valuetext',s);if(d.hole)e.style.setProperty('--s',(12+30*(k.s[n]-d.min)/(d.max-d.min))+'px')};
  k.set=(n,x)=>{const d=c.sliders[n];k.s[n]=clamp(Math.round((x-d.min)/d.step)*d.step+d.min,d.min,d.max);saved[n]=k.s[n];sl.forEach(([m])=>paint(m));k.touched=true;c.change?.(k,n);keep()};
  const build=()=>{
    const vis=sl.filter(([,d])=>!d.on||d.on.includes(k.pick));
    $('sliders').innerHTML=vis.map(([n,d])=>`<label for="s-${n}"><span>${d.label}<b id="v-${n}"></b></span><input type="range" id="s-${n}" class="${d.hole?'':'bar'}" min="${d.min}" max="${d.max}" step="${d.step}"></label>`).join('');
    vis.forEach(([n])=>{$('s-'+n).value=k.s[n];$('s-'+n).addEventListener('input',e=>k.set(n,+e.target.value));paint(n)});
    root.querySelectorAll('#levels [data-i]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.i===k.pick));
  };
  k.choose=p=>{k.pick=store.pick[c.id]=p;k.touched=true;build();c.change?.(k);keep()};
  k.press=(i,s)=>{const b=root.querySelector(`[data-b="${i}"]`);if(b)b.textContent=s};
  const marks=()=>root.querySelectorAll('#goals li').forEach((e,i)=>e.classList.toggle('won',doneOf(c.id).includes(i)));
  c.start?.(k);build();marks();
  root.querySelector('#levels')?.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b)k.choose(b.dataset.i)});
  root.querySelectorAll('.hint').forEach(b=>b.addEventListener('click',()=>{const e=b.nextElementSibling;e.hidden=!e.hidden;b.setAttribute('aria-expanded',!e.hidden)}));
  root.querySelectorAll('[data-b]').forEach(b=>b.addEventListener('click',()=>{k.touched=true;c.buttons[b.dataset.b][1](k)}));
  if(c.drag){
    let on=false;cv.style.cursor='grab';cv.style.touchAction='none';const at=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top,r.width,r.height]};
    cv.addEventListener('pointerdown',e=>{on=true;try{cv.setPointerCapture(e.pointerId)}catch(_){}c.drag(k,...at(e))});
    cv.addEventListener('pointermove',e=>{if(on)c.drag(k,...at(e))});
    for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>on=false);
  }
  let alive=true,last=performance.now(),tick=0;
  const frame=now=>{
    if(!alive)return;
    k.dt=clamp((now-last)/1000,0,.05);last=now;if(!CALM||k.moving)k.t+=k.dt;
    const e=1-Math.exp(-k.dt*11);for(const n in k.s)k.v[n]+=(k.s[n]-k.v[n])*e;
    c.draw(k);if(c.strip)c.strip(k);
    if(tick++%6===0){
      const s=c.say(k);if($('say').textContent!==s)$('say').textContent=s;
      if(c.live){const h=c.live(k).map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('');if(k.last!==h)$('live').innerHTML=k.last=h}
      if(k.touched)c.goals.forEach(([,ok],i)=>{const d=store.done[c.id]||=[];if(!d.includes(i)&&ok(k)){d.push(i);keep();marks();tally()}});
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  return()=>{alive=false;k.sh?.gl.getExtension('WEBGL_lose_context')?.loseContext();c.stop?.(k)};
}
