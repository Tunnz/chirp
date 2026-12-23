/* Two toys about light: gravitational lensing, and what a hole with a disk looks like. */

/* ---------- Einstein's lens ----------
   thin lens: beta = theta - thetaE² theta/|theta|², angles in arcseconds, flat space */
const LENS_SPAN=5e9;                                   // light-years to the galaxy behind
const ringSize=(suns,at)=>Math.sqrt(4*suns*RS_KM/2*1e3/(LENS_SPAN*LY)*(1-at)/at)*206265;
const LENS_VIEW=4.3;                                   // half height of the picture, arcsec
function lensPicture(kind,text){
  const n=1024,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');
  g.fillStyle='#fff';g.fillRect(0,0,n,n);g.translate(n/2,n/2);
  if(kind==='galaxy'){
    let seed=7;const r=()=>(seed=seed*16807%2147483647)/2147483647;
    g.fillStyle='#000';
    for(let i=0;i<5200;i++){const q=Math.pow(r(),.7),arm=i%2*Math.PI,a=arm+q*6.6+(r()-.5)*(.95-q*.35),d=20+q*330;g.beginPath();g.arc(Math.cos(a)*d,Math.sin(a)*d*.72,2.2+r()*5.5*(1.1-q),0,TAU);g.fill()}
    g.beginPath();g.ellipse(0,0,62,50,0,0,TAU);g.fill();
  }else if(kind==='cat'){
    g.fillStyle='#000';g.beginPath();g.moveTo(-190,-60);g.lineTo(-205,-270);g.lineTo(-70,-175);g.quadraticCurveTo(0,-192,70,-175);g.lineTo(205,-270);g.lineTo(190,-60);g.bezierCurveTo(250,120,120,215,0,215);g.bezierCurveTo(-120,215,-250,120,-190,-60);g.fill();
    g.fillStyle='#fff';for(const s of[-1,1]){g.beginPath();g.ellipse(s*88,-15,40,47,0,0,TAU);g.fill()}
    g.fillStyle='#000';for(const s of[-1,1]){g.beginPath();g.ellipse(s*84,-12,15,40,0,0,TAU);g.fill()}
    g.fillStyle='#fff';g.beginPath();g.moveTo(-24,70);g.lineTo(24,70);g.lineTo(0,95);g.fill();
    g.strokeStyle='#fff';g.lineWidth=9;g.lineCap='round';g.beginPath();g.moveTo(0,95);g.quadraticCurveTo(-8,135,-52,126);g.moveTo(0,95);g.quadraticCurveTo(8,135,52,126);g.stroke();
    for(const s of[-1,1])for(const d of[-18,10,38]){g.beginPath();g.moveTo(s*90,85+d*.4);g.lineTo(s*182,72+d);g.stroke()}
  }else{
    const t=(text||'HELLO').toUpperCase();let z=300;g.font=`400 ${z}px ${LOUD}`;z=Math.min(300,z*820/Math.max(1,g.measureText(t).width));
    g.font=`400 ${z}px ${LOUD}`;g.fillStyle='#000';g.textAlign='center';g.textBaseline='middle';g.fillText(t,0,0);
  }
  return c;
}
/* brightness of a soft round source, by sending rays back from the picture */
const BLOB=.25;
function lensRays(partner){
  const n=170,R=3.4,out=new Float32Array(n*n*2);let j=0;
  for(let a=0;a<n;a++)for(let b=0;b<n;b++){
    const x=(a+.5)/n*2*R-R,y=(b+.5)/n*2*R-R,d=x*x+y*y+1e-9,px=x-1.15,p=partner/(px*px+y*y+1e-9);
    out[j++]=x-x/d-px*p;out[j++]=y-y/d-y*p;
  }
  out.cell=(2*R/n)**2;return out;
}
function brightness(rays,x,y){
  let s=0;const q=1/BLOB**2;
  for(let i=0;i<rays.length;i+=2){const a=rays[i]-x,b=rays[i+1]-y,d=1-(a*a+b*b)*q;if(d>0)s+=d}
  return s*rays.cell/(Math.PI*BLOB*BLOB/2);
}
chapter({
  id:'lens',name:'Einstein’s lens',ground:'#6f9bff',ask:'How can gravity work like a magnifying glass?',
  lead:'Something heavy sits between you and a far galaxy. Its gravity bends the light on the way. Drag the picture to line them up.',
  alt:'A background galaxy bent into arcs and rings by a heavy lens',stripAlt:'Brightness as the background galaxy slides past',
  picks:[['galaxy','A galaxy'],['cat','A cat'],['word','Your word']],
  extra:'<input id="lens-word" type="text" maxlength="12" value="" placeholder="Type a word" aria-label="Word to bend" hidden>',
  sliders:{
    mass:{label:'Mass',min:10,max:12.7,step:.01,val:11.9,fmt:v=>sunsOf(10**v),hole:1},
    at:{label:'Position',min:.1,max:.9,step:.01,val:.5,fmt:v=>Math.round(v*100)+'% of the way'},
    x:{label:'Left, right',min:-6,max:6,step:.02,val:-1.5,fmt:v=>v.toFixed(2)+'″'},
    y:{label:'Up, down',min:-3,max:3,step:.02,val:.5,fmt:v=>v.toFixed(2)+'″'},
    pal:{label:'Second lens',min:0,max:1,step:.01,val:0,fmt:v=>v?Math.round(v*100)+'% as heavy':'none'}
  },
  live:k=>[['Ring radius',k.m.E.toFixed(2)+'″'],['Off centre',k.m.off.toFixed(2)+'″'],['Brightness',k.m.A.toFixed(1)+'×']],
  start(k){
    k.sh=shader(k.cv,`uniform vec2 s;uniform float E,pal,view;uniform sampler2D tex;
const vec3 GR=vec3(.435,.608,1.),INK=vec3(.082,.075,.059);
void main(){vec2 p=(gl_FragCoord.xy-.5*res)/res.y*2.*view;vec2 q=p-vec2(1.15*E,0.);
vec2 b=p-E*E*p/(dot(p,p)+1e-5)-pal*E*E*q/(dot(q,q)+1e-5);
vec2 uv=(b-s)/5.+.5;vec2 dx=dFdx(uv),dy=dFdy(uv);float t=1.;
t=1.-textureGrad(tex,vec2(uv.x,1.-uv.y),dx,dy).r;
if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)t=0.;
float gap=view/24.;float v=b.y/gap;float a=max(fwidth(v),1e-4);float d=abs(fract(v)-.5);
float l=(1.-smoothstep(.055-a*.7,.055+a*.7,d))*(1.-smoothstep(.3,.8,a));l=mix(l,.11,smoothstep(.3,.8,a));
float ink=max(l,smoothstep(.35,.65,t));
float px=2.*view/res.y;float h=min(length(p)-.1*E,mix(9.,length(q)-.1*E*sqrt(pal),step(.004,pal)));
ink=mix(ink,0.,1.-smoothstep(0.,px*2.,h-px*5.));ink=max(ink,1.-smoothstep(-px,px,h));
o=vec4(mix(GR,INK,ink),1.);}`,['s','E','pal','view','tex']);
    k.m.load=()=>{
      if(!k.sh)return;const{gl}=k.sh;k.m.tex||=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,k.m.tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,lensPicture(k.pick,k.m.text));
      gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);
      const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,8);
    };
    const w=$('lens-word');k.m.text=store.word||'HELLO';w.value=store.word||'';w.hidden=k.pick!=='word';
    w.addEventListener('input',()=>{k.m.text=store.word=w.value;k.m.load();keep()});
    k.m.load();document.fonts?.ready.then(()=>{if(k.pick==='word')k.m.load()});
  },
  change(k,n){if(!n){$('lens-word').hidden=k.pick!=='word';k.m.load()}},
  drag(k,x,y,w,h){k.set('x',(x-w/2)/h*2*LENS_VIEW);k.set('y',-(y-h/2)/h*2*LENS_VIEW)},
  draw(k){
    const v=k.v,E=ringSize(10**v.mass,v.at);k.m.E=E;k.m.off=Math.hypot(v.x,v.y);
    const key=v.pal.toFixed(3);if(k.m.key!==key){k.m.key=key;k.m.rays=lensRays(v.pal);k.m.curve=null}
    const pos=[v.x/E,v.y/E,key].map(q=>(+q).toFixed(3)).join();
    if(k.m.pos!==pos){k.m.pos=pos;k.m.A=Math.hypot(v.x,v.y)/E>3?1:Math.max(1,brightness(k.m.rays,v.x/E,v.y/E))}
    if(!k.sh)return noGL(k.cv,k.ground);
    const{gl,u}=k.sh;gl.uniform2f(u.s,v.x,v.y);gl.uniform1f(u.E,E);gl.uniform1f(u.pal,v.pal);gl.uniform1f(u.view,LENS_VIEW);k.sh.paint();
  },
  strip(k){
    const v=k.v,E=k.m.E,key=[k.m.key,(v.y/E).toFixed(2),E.toFixed(2)].join();
    if(k.m.ck!==key){k.m.ck=key;k.m.curve=Array.from({length:97},(_,i)=>{const x=-6+i/8;return Math.abs(x/E)>3?1:Math.max(1,brightness(k.m.rays,x/E,v.y/E))})}
    const f=x=>{const i=clamp((x+6)*8,0,95.999),j=Math.floor(i);return k.m.curve[j]+(k.m.curve[j+1]-k.m.curve[j])*(i-j)};
    const top=Math.max(3,...k.m.curve)*1.15;
    plot(k.ch,{x0:-6,x1:6,y0:0,y1:top,at:clamp(v.x,-6,6),curves:[{f}],dots:[[clamp(v.x,-6,6),f(v.x)]],xs:[-6,-4,-2,0,2,4,6].map(x=>[x,x?String(x).replace('-','−')+'″':'lined up']),ys:[[1,'normal brightness']]});
  },
  say(k){
    const u=k.m.off/k.m.E;
    if(k.s.pal>.02)return'Two lenses fold the light in corners. A single source can split into three or five pictures, and the brightness spikes as it crosses a fold.';
    if(u<.07)return'Lined up. Light reaches you from every side at once, so one galaxy becomes a whole circle: an Einstein ring.';
    if(u<1)return`Two pictures of the same thing: a big one on its own side, and a small flipped one on the other side of the lens.`;
    return'Too far off to do much. Slide it closer to the middle.';
  },
  goals:[
    ['Make a full Einstein ring',k=>k.s.pal<.02&&k.m.off/k.m.E<.06],
    ['Match the ring Euclid found around NGC 6505: 2.5″ in radius, lined up',k=>k.s.pal<.02&&Math.abs(k.m.E-2.5)<.06&&k.m.off<.2],
    ['Make the galaxy at least 6 times brighter',k=>k.m.A>=6]
  ],
  how:[
    ['θ<sub>E</sub> = √( 4GM/c<sup>2</sup> · D<sub>LS</sub> / (D<sub>L</sub> D<sub>S</sub>) )','This is the radius of the ring. More mass makes it bigger. So does moving the lens closer to you. Turn it around and you can weigh a galaxy, dark matter included, just by measuring a circle.',1],
    ['It has really been seen','In 1919 Arthur Eddington’s teams photographed stars beside the eclipsed Sun. The light was bent by about 1.75″, as Einstein predicted. In 2025 the Euclid telescope showed a complete ring, 2.5″ in radius, around the galaxy NGC 6505.|Lensing also found a lone black hole. OGLE-2011-BLG-0462 has no partner star and gives off nothing. It gave itself away in 2011 by brightening a star behind it.'],
    ['What is simplified','The lens is squeezed to a point and the galaxy behind is 5 billion light-years away in flat space, with no cosmic expansion. A real galaxy is spread out, so its middle image is different. The brightness curve is for a round blob, not for the cat.']
  ],
  art(g,w,h,t){const x=w*.5,y=h*.56,R=Math.min(w,h)*.27;engrave(g,w,h,{gap:h/19,weight:1.6,holes:[{x,y,r:R*.7}]});ring(g,x,y,R,R*.42,'#6f9bff');ring(g,x,y,R,R*.24);disc(g,x+R*1.02,y-R*.1,R*.2);disc(g,x-R*.98,y+R*.16,R*.17);hole(g,x,y,R*.2,'#6f9bff')}
});

/* ---------- What it looks like ----------
   Schwarzschild light paths, tabulated once: u = 1/r for each impact parameter b and angle phi (units GM/c²) */
const BC=Math.sqrt(27), TB=640, TP=640, BMAX=60;
const bAt=i=>{const lo=Math.asinh(-BC/.02),hi=Math.asinh((BMAX-BC)/.02);return BC+.02*Math.sinh(lo+(hi-lo)*i/(TB-1))};
function lightTable(){
  const out=new Float32Array(TB*TP*2),d=3*Math.PI/(TP-1);
  for(let i=0;i<TB;i++){
    const b=Math.max(1e-3,bAt(i));let u=0,p=1/b,state=0,end=99;
    for(let j=0;j<TP;j++){
      const o=(j*TB+i)*2;out[o]=state===1?1:state===2?-.02:u;
      if(!state){
        const n=4,h=d/n;
        for(let s=0;s<n&&!state;s++){
          const f=x=>3*x*x-x,a1=p,b1=f(u),a2=p+h/2*b1,b2=f(u+h/2*a1),a3=p+h/2*b2,b3=f(u+h/2*a2),a4=p+h*b3,b4=f(u+h*a3),old=u;
          u+=h/6*(a1+2*a2+2*a3+a4);p+=h/6*(b1+2*b2+2*b3+b4);
          if(u>.5)state=1;else if(u<=0){state=2;end=j*d+(s+old/(old-u))*h}
        }
      }
    }
    for(let j=0;j<TP;j++)out[(j*TB+i)*2+1]=end;
  }
  return out;
}
chapter({
  id:'look',name:'What it looks like',ground:'#f3efe6',ask:'If it is black, what do you see?',
  lead:'Gas spiralling in glows hot. The hole bends that light around itself, so you see the back of the disk above and below it at the same time. Drag to tilt.',
  alt:'A black hole with a glowing disk, the far side of the disk bent up over the top',
  picks:[['real','Real light'],['film','Film version']],
  sliders:{
    tilt:{label:'Your angle',min:0,max:89,step:.5,val:80,fmt:v=>v<3?'straight above':v>86?'edge on':Math.round(v)+'°'},
    zoom:{label:'Zoom',min:0,max:1,step:.01,val:.3,fmt:v=>(1+v*4).toFixed(1)+'×'},
    out:{label:'Disk size',min:8,max:40,step:.5,val:24,fmt:v=>(v/2).toFixed(1)+' hole radii'},
    expo:{label:'Exposure',min:.4,max:2.5,step:.05,val:1.3,fmt:v=>v.toFixed(2)+'×'}
  },
  live:()=>[['Dark shape','2.6 × the hole'],['Disk starts at','3 hole radii'],['Gas there moves','50% of light']],
  start(k){
    k.sh=shader(k.cv,`uniform float tilt,view,rout,expo,t,film;uniform sampler2D tab;
const vec3 PA=vec3(.953,.937,.902),INK=vec3(.082,.075,.059);const float PI=3.14159265,BC=5.19615242;
vec2 look(float b,float ph){float lo=asinh(-BC/.02),hi=asinh((${BMAX}.-BC)/.02);
 vec2 q=vec2((asinh((b-BC)/.02)-lo)/(hi-lo)*${TB-1}.,ph/(3.*PI)*${TP-1}.);q=clamp(q,vec2(0),vec2(${TB-1}.001,${TP-1}.001)-1.002);
 ivec2 i=ivec2(q);vec2 f=fract(q);
 return mix(mix(texelFetch(tab,i,0).xy,texelFetch(tab,i+ivec2(1,0),0).xy,f.x),mix(texelFetch(tab,i+ivec2(0,1),0).xy,texelFetch(tab,i+ivec2(1,1),0).xy,f.x),f.y);}
float flux(float r){float s=sqrt(r);return 1./((r-3.)*r*r*s)*(s-2.4494897+.8660254*log((s+1.7320508)*.7173/((s-1.7320508)*4.1815)));}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
 vec2 p=(gl_FragCoord.xy-.5*res)/res.y*2.*view;float b=length(p);vec2 e=p/max(b,1e-5);
 float ci=cos(tilt),si=sin(tilt);float ph=atan(ci,-e.y*si);if(ph<0.)ph+=PI;
 float ink=0.;bool hit=false;
 for(int j=0;j<3;j++){
  float a=ph+float(j)*PI;float u=look(b,min(a,3.*PI)).x;float r=u>.001?1./u:999.;
  float v=log(r)*21.;float w=max(fwidth(v),1e-4);
  if(!hit&&u<.49&&r>6.02&&r<rout&&a<3.*PI){
   hit=true;float sa=sin(a),ca=cos(a);
   float az=atan(sa*e.y*ci-ca*si,sa*e.x);
   float Om=pow(r,-1.5);float g=sqrt(1.-3./r)/(1.+Om*b*e.x*si);if(film>.5)g=1.;
   float I=flux(r)/.00137*g*g*g*g;
   float lane=floor(v);float turn=az-Om*t+hash(vec2(lane,3.))*6.283;
   float streak=.72+.42*sin(turn*(2.+floor(hash(vec2(lane,9.))*4.)))*sin(turn*3.+lane);
   float edge=smoothstep(rout,rout*.86,r);
   float wd=clamp(.62*pow(max(I,0.)*expo,.5)*streak*edge,.0,.5);
   float d=abs(fract(v)-.5);
   float l=1.-smoothstep(wd-w*.7,wd+w*.7,d);l*=step(.012,wd);
   ink=mix(l,wd*2.,smoothstep(.35,.9,w));
  }
 }
 if(!hit){
  vec2 q=look(b,0.);float end=q.y;
  if(b>BC&&end<20.){
   vec3 dir=cos(end)*vec3(0,0,1)+sin(end)*vec3(e,0.);
   vec2 s=vec2(atan(dir.x,-dir.z),asin(clamp(dir.y,-1.,1.)))*26.;vec2 c=floor(s);float hh=hash(c);
   if(hh>.86){vec2 o2=fract(s)-.5-(vec2(hash(c+3.),hash(c+7.))-.5)*.6;float z=.04+.09*hash(c+11.);float w=max(length(fwidth(s))*.5,.001);w=min(w,.2);ink=(1.-smoothstep(z-w,z+w,length(o2)))*(1.-smoothstep(.06,.16,w));}
  }
 }
 o=vec4(mix(INK,PA,ink),1.);}`,['tilt','view','rout','expo','t','film','tab']);
    if(k.sh){const{gl}=k.sh;gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RG32F,TB,TP,0,gl.RG,gl.FLOAT,lightTable());for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b)}
  },
  drag(k,x,y,w,h){k.set('tilt',clamp(y/h*105-6,0,89))},
  draw(k){
    if(!k.sh)return noGL(k.cv,'#f3efe6');
    const{gl,u}=k.sh,v=k.v,a=k.cv.clientWidth/k.cv.clientHeight,base=a<1.3?34/a*1.15:27;
    gl.uniform1f(u.tilt,Math.max(.002,v.tilt*Math.PI/180));gl.uniform1f(u.view,base/(1+v.zoom*4));gl.uniform1f(u.rout,v.out);gl.uniform1f(u.expo,v.expo);gl.uniform1f(u.t,k.t*14);gl.uniform1f(u.film,k.pick==='film'?1:0);k.sh.paint();
    k.m.view=base/(1+v.zoom*4);
  },
  say(k){
    if(k.pick==='film')return'Both sides equally bright. The makers of Interstellar toned down this effect on purpose, because a lopsided disk looked confusing. Nature does not.';
    if(k.s.tilt<12)return'From straight above there is no up or down to bend, so you just get rings. The thin inner circle is light that went round the back first.';
    return'The left side is brighter because the gas there is rushing at you at up to half the speed of light. The right side is running away, so it fades.';
  },
  goals:[
    ['Look down from straight above',k=>k.s.tilt<3&&k.v.tilt<4],
    ['Go edge on and make both sides match',k=>k.s.tilt>=84&&k.pick==='film'],
    ['Zoom in until you can see the thin ring hugging the shadow',k=>k.s.zoom>=.9&&k.v.zoom>.85]
  ],
  how:[
    ['b = √27 · GM/c<sup>2</sup>','Any light that aims closer than this gets swallowed. That is why the dark patch looks 2.6 times wider than the hole itself. You are seeing the hole’s shadow, not its surface.',1],
    ['The first picture was drawn by hand','In 1979 Jean-Pierre Luminet computed this view on an early computer, then dotted it onto paper in ink. Forty years later the Event Horizon Telescope photographed the real thing: M87*, 6.5 billion suns, with a ring about 42 millionths of an arcsecond across.'],
    ['What is real, what is drawn','The bending, the brightness and the Doppler glow are calculated for every pixel from Einstein’s equations, for a hole that does not spin and a thin flat disk. The streaks in the gas are decoration. They move at the right relative speeds, sped up.']
  ],
  art(g,w,h){g.fillStyle=INK;g.fillRect(0,0,w,h);const x=w/2,y=h*.6,R=Math.min(w*.2,h*.27),P='#f3efe6';g.lineCap='round';
    for(let i=0;i<13;i++){const q=1.18+i*.085;g.strokeStyle=P;g.lineWidth=Math.max(.8,R*.055*(1.15-i*.075));g.beginPath();g.ellipse(x,y,R*q*1.02,R*q*(1-i*.012),0,Math.PI,TAU);g.stroke()}
    for(let i=0;i<4;i++){g.lineWidth=R*.02;g.beginPath();g.arc(x,y,R*(1.1+i*.05),0,Math.PI);g.stroke()}
    for(let i=0;i<14;i++){const q=1.3+i*.13;g.lineWidth=Math.max(.8,R*.06*(1.1-i*.065));g.beginPath();g.ellipse(x,y,R*q,R*q*.13,0,0,Math.PI);g.stroke();g.beginPath();g.ellipse(x,y,R*q,R*q*.1,0,Math.PI,Math.PI*1.16);g.stroke();g.beginPath();g.ellipse(x,y,R*q,R*q*.1,0,Math.PI*1.84,TAU);g.stroke()}},
  artInk:'#f3efe6'
});
