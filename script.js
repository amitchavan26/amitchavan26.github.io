'use strict';
const worlds = [
  {color:'171,121,255',slope:-.38},{color:'255,134,69',slope:.24},
  {color:'63,232,214',slope:-.22},{color:'84,181,255',slope:.50},
  {color:'255,127,182',slope:-.52},{color:'255,212,112',slope:.15}
];
// This same file runs in the page and in a dedicated drawing worker.
if (typeof document === 'undefined') {
  self.onmessage = event => createRenderer(event.data, receive => {
    self.onmessage = message => receive(message.data);
  });
} else {
  startPortfolio();
}
function startPortfolio(){
const select = selector => document.querySelector(selector);
const theme = select('#theme');
function applyTheme(light) {
  document.documentElement.classList.toggle('light', light);
  theme.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
  theme.querySelector('use').setAttribute('href', light ? '#moon' : '#sun');
}
try { applyTheme(localStorage.getItem('appearance') === 'light'); } catch {}
theme.onclick = () => {
  const light = !document.documentElement.classList.contains('light');
  applyTheme(light);
  try { localStorage.setItem('appearance', light ? 'light' : 'dark'); } catch {}
};

const menu = select('#menu');
const nav = select('#nav');
function showMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
  menu.textContent = open ? '×' : '☰';
}
menu.onclick = () => {
  showMenu(!nav.classList.contains('open'));
  if (nav.classList.contains('open')) nav.querySelector('a').focus();
};
nav.onclick = () => showMenu(false);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) showMenu(false);
});

const motion = select('#motion');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
function pauseFlow(paused) {
  select('#flow')?.classList.toggle('paused',paused); document.body.classList.toggle('still',paused);try{sessionStorage.setItem('paused',String(paused))}catch{}
  motion.textContent = paused ? '▶' : 'Ⅱ';
  motion.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation');
}
let preference;
try { preference=sessionStorage.getItem('paused') } catch {}
pauseFlow(reduced.matches || preference==='true');
reduced.addEventListener('change', () => pauseFlow(reduced.matches));
motion.onclick = () => pauseFlow(!document.body.classList.contains('still'));

document.querySelectorAll('.diagram').forEach(diagram => {
  const steps = diagram.dataset.steps.split('|');
  diagram.setAttribute('role', 'img');
  diagram.setAttribute('aria-label', 'Architecture: ' + steps.join(' to ') +
    (diagram.dataset.side ? '. Backend integration: ' + diagram.dataset.side : ''));
  steps.forEach((step, index) => {
    const node = document.createElement('div');
    node.textContent = step;
    if (index === 1 && diagram.dataset.side) {
      const integration = document.createElement('span');
      integration.textContent = '↔ ' + diagram.dataset.side;
      node.append(integration);
    }
    diagram.append(node);
  });
});

// Set file to the relative path after uploading the PDF. Use the issue date printed on it.
// Example path: 'assets/docs/codec-offer-letter.pdf'. Empty entries stay hidden.
const documents = [
  {group:'Resume', file:''}, // assets/docs/resume.pdf
  {group:'Internships', title:'Java Internship Offer Letter', issuer:'Codec Technologies', date:'', file:''}, // assets/docs/codec-offer-letter.pdf
  {group:'Internships', title:'Java Internship Completion Certificate', issuer:'Codec Technologies', date:'', file:''}, // assets/docs/codec-completion.pdf
  {group:'Internships', title:'Cloud Internship Offer Letter', issuer:'Acmegrade', date:'', file:''}, // assets/docs/acmegrade-offer-letter.pdf
  {group:'Internships', title:'Cloud Internship Completion Certificate', issuer:'Acmegrade', date:'', file:''}, // assets/docs/acmegrade-completion.pdf
  {group:'Certifications', title:'Java Certificate', issuer:'', date:'', file:''}, // assets/docs/java-certificate.pdf
  {group:'Certifications', title:'Flutter Certificate', issuer:'', date:'', file:''} // assets/docs/flutter-certificate.pdf
];

// Check just the header. Some static hosts return an HTML error page with status 200.
async function available(doc) {
  if (!doc.file || (doc.group !== 'Resume' && !(doc.title && doc.issuer && doc.date))) return false;
  try {
    const response = await fetch(doc.file, {headers:{Range:'bytes=0-4'}});
    if (!response.ok || !response.body) return false;
    const reader = response.body.getReader();
    let header = '';
    while (header.length < 5) {
      const {value, done} = await reader.read();
      if (done) break;
      header += new TextDecoder().decode(value.subarray(0, 5 - header.length));
    }
    await reader.cancel();
    return header === '%PDF-';
  } catch { return false; }
}
async function renderDocuments() {
  const checks = await Promise.all(documents.map(available));
  const visible = documents.filter((_, i) => checks[i]);
  const resume = visible.find(doc => doc.group === 'Resume');
  if (resume && select('#resume')) {
    select('#resume').href = resume.file;
    select('#resume').hidden = false;
  }
  const section = select('#documents');
  if(!section)return;
  for (const group of ['Internships','Certifications']) {
    const cards = visible.filter(doc => doc.group === group);
    if (!cards.length) continue;
    section.hidden = false;
    const heading = document.createElement('h3');
    heading.textContent = group;
    section.append(heading);
    for (const doc of cards) {
      const card = document.createElement('div');
      card.className = 'doc';
      const info = document.createElement('div');
      const name = document.createElement('h4');
      name.textContent = doc.title;
      const byline = document.createElement('p');
      byline.textContent = doc.issuer + ' · ' + doc.date;
      info.append(name, byline);
      const link = document.createElement('a');
      link.href = doc.file;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'View ↗';
      link.setAttribute('aria-label', 'View ' + doc.title + ' (PDF, new tab)');
      card.append(info, link);
      section.append(card);
    }
  }
}
if(select('#documents'))renderDocuments();

// Small, local demonstrations. No order, payment or farm data leaves the page.
if(select('#skill')){
  const skill=select('#skill');
  skill.onchange=()=>{
    const list=[['Tomato Live','tomato','Java Spring Boot PostgreSQL Redis'],['FoodieFlow','foodie','Java Spring Boot PostgreSQL'],['JalKrishi AI','jal','Java Spring Boot MongoDB React FastAPI Docker']];
    select('#matches').innerHTML=list.filter(item=>item[2].includes(skill.value)).map(item=>'<a href="'+item[1]+'.html">'+item[0]+' ↗</a>').join(' ');
  };
  skill.onchange();
}
if(select('.model'))initModels();
if(!select('#orbit'))return;
const canvas = select('#orbit'), stars = select('#stars');
const TAU = 2*Math.PI;
let world=Number(document.body.dataset.world), spin=0, drag=null, post;
const dimensions = () => ({
  width:stars.clientWidth,height:stars.clientHeight,
  resolution:Math.min(1280, Math.round(canvas.clientWidth*Math.min(1.6,devicePixelRatio)))
});
const options = {...dimensions(),startWorld:world, mobile:innerWidth<=760, running:!document.body.classList.contains('still')};
if (location.protocol !== 'file:' && canvas.transferControlToOffscreen && typeof Worker !== 'undefined') {
  const worker = new Worker(document.currentScript.src);
  const globe = canvas.transferControlToOffscreen();
  const sky = stars.transferControlToOffscreen();
  worker.postMessage({...options, canvas:globe, stars:sky},[globe,sky]);
  post = data => worker.postMessage(data);
} else {
  createRenderer({...options,canvas,stars}, receive=>post=receive);
}
function flight(){
  const hero=select('.intro'),stops=[...document.querySelectorAll('.stop')];
  const buttons=[...document.querySelectorAll('[data-stop]')];
  const home=hero.innerHTML;
  const messages=[
    '', 'Follow a delivery, replay a payment or grow crops on a floating farm.',
    'My internships at Codec Technologies and Acmegrade took me from cloud fundamentals to Java backend development.',
    'Explore the tools I use to build APIs, model data and connect services.',
    'I’m an IT student in Pune. Away from the keyboard, I like reading, chess and cricket.',
    'Have a project in mind or a question about my work? Let’s talk.'
  ];
  const titles=['Home','Projects','Experience','Skills','About me','Contact'];
  const labels=['Home','Explore projects','View experience','Explore skills','About me','Get in touch'];
  const dust=select('#dust'),g=dust.getContext('2d'),ship=select('.ship');
  const seeds=Array.from({length:720},()=>[Math.random()*TAU,Math.random(),Math.random()]);
  let index=-1,queued=false,flightPosition=null;
  const next=select('#next'),prev=select('#prev'),advance=select('#advance');
  function visit(i){
    stops[i].scrollIntoView({behavior:document.body.classList.contains('still')?'instant':'smooth'});
  }
  buttons.forEach((b,i)=>b.onclick=()=>visit(i));
  next.onclick=()=>visit(Math.min(5,index+1));
  prev.onclick=()=>visit(Math.max(0,index-1));
  advance.onclick=()=>visit((index+1)%6);
  const D=()=>document.body.classList.contains('still');
  function update(){
    queued=false;
    const target=Math.max(0,Math.min(5,scrollY/stops[0].offsetHeight));
    if(flightPosition===null||D()||Math.abs(target-flightPosition)<.003)flightPosition=target;
    else{
      flightPosition+=(target-flightPosition)*.24;
      schedule();
    }
    const pos=flightPosition;
    const k=Math.round(pos),delta=pos-k;
    const t=D()?0:Math.sign(delta)*Math.min(1,Math.max(0,(Math.abs(delta)-.09)/.41));
    const travel=Math.abs(t),f=travel*travel*(3-2*travel);
    if(index!==k){
      index=k;
      buttons.forEach((b,i)=>b.setAttribute('aria-current',String(i===k)));
      prev.disabled=k===0;next.disabled=k===5;
      advance.innerHTML=k===5?'<span>↑</span> Back home':'<span>↓</span> Scroll to fly';
      if(k!==world){
        world=k;document.body.dataset.world=k;
        post({type:'world',world});
      }
      if(k===0){hero.innerHTML=home;renderDocuments()}
      else hero.innerHTML='<div class="eyebrow"><i></i> Planet 0'+k+' / 05</div><h1>'+titles[k]+'<em>.</em></h1><p>'+messages[k]+'</p><div class="actions"><a class="btn primary" href="'+stops[k].id+'.html">'+labels[k]+' <span>↗</span></a></div>';
    }
    const desktop=innerWidth>760;
    const zoom=t>0?1+3.7*f:1-.93*f;
    canvas.style.transform='translate('+((desktop?-29:0)*f)+'%,'+((desktop?5:-22)*f)+'%) scale('+zoom+')';
    canvas.style.opacity=String(Math.min(1,(1-f)*3));
    hero.style.transform='translate3d(0,'+(-80*t)+'px,0) scale('+(1+.11*t)+')';
    hero.style.opacity=String(Math.max(0,1-1.6*f));
    stars.style.transform='scale('+(1+.35*f)+')';
    ship.style.transform='translate('+(-6*f)+'vw,'+(-9*f)+'vh) rotate('+(-24-12*t)+'deg) scale('+(1+f)+')';
    const w=dust.clientWidth,h=dust.clientHeight;
    if(dust.width!==w||dust.height!==h){dust.width=w;dust.height=h}
    g.clearRect(0,0,w,h);
    if(!D()){
      g.strokeStyle='#ddd6ff';
      for(const [angle,z,weight] of seeds){
        const r=((z+pos*.97)%1)**1.9*Math.hypot(w,h)*.74;
        const x=Math.cos(angle)*r,y=Math.sin(angle)*r;
        g.globalAlpha=(.12+f*.74)*weight;
        g.lineWidth=.6+weight*1.2;g.beginPath();g.moveTo(w*.54+x,h*.48+y);
        g.lineTo(w*.54+x*(1.004+.43*f),h*.48+y*(1.004+.43*f));g.stroke();
      }
    }
  }
  function schedule(){if(!queued){requestAnimationFrame(update);queued=true}}
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);motion.addEventListener('click',schedule);
  reduced.addEventListener('change',schedule);addEventListener('pageshow',schedule);update();
}
if(select('.journey'))flight();
function rotate(dx,dy){
  spin+=dx;
  canvas.setAttribute('aria-valuenow',String((Math.round(spin*360/TAU)%360+360)%360));
  post({type:"rotate",dx,dy});
}
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);post({type:'drag',drag:true});drag=[e.clientX,e.clientY];
};
canvas.onpointermove=e=>{
  if(!drag)return;
  rotate((drag[0]-e.clientX)*.008,(e.clientY-drag[1])*.004);
  drag=[e.clientX,e.clientY];
};
canvas.onlostpointercapture=()=>{drag=null;post({type:'drag',drag:false})};
canvas.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
  e.preventDefault();
  if(e.key==='Home'||e.key==='End')return rotate((e.key==='Home'?0:359*TAU/360)-spin,0);
  rotate(['ArrowRight','ArrowUp'].includes(e.key)?.22:-.22,0);
};

let visible=true;
const syncPlayback=()=>post({type:'play', running:visible && !document.hidden && !document.body.classList.contains('still')});
motion.addEventListener('click',syncPlayback);
reduced.addEventListener('change',syncPlayback);
document.addEventListener('visibilitychange',syncPlayback);
new IntersectionObserver(entries=>{
  visible=entries[0].isIntersecting;syncPlayback();
}).observe(canvas);
let pending;
window.addEventListener('resize',()=>{
  clearTimeout(pending);
  pending=setTimeout(()=>post({type:'resize',...dimensions()}),120);
});
}

// Cache the projected coordinates and light level of every visible surface point.
function createRenderer({canvas,stars,mobile,width,height,resolution,running:initial,startWorld},listen){
const pen=canvas.getContext('2d'),sky=stars.getContext('2d');
const makeCanvas=()=>typeof OffscreenCanvas!=='undefined'? new OffscreenCanvas(1,1):document.createElement('canvas');
const TAU = 2 * Math.PI;
const limit = x => Math.max(0, Math.min(1,x));
function randomSource(seed) {
  return () => ((seed = Math.imul(1664525,seed)+1013904223 >>> 0) / 4294967296);
}
const random = randomSource(802);
const lattice = Float32Array.from({length:65536},random);
function noise(x,y) {
  const a=Math.floor(x), b=Math.floor(y);
  let u=x-a,v=y-b;
  u*=u*(3-2*u); v*=v*(3-2*v);
  const l=(a&255),r=(a+1)&255,t=(b&255)*256,d=((b+1)&255)*256;
  return (lattice[t+l]*(1-u)+lattice[t+r]*u)*(1-v)+(lattice[d+l]*(1-u)+lattice[d+r]*u)*v;
}
function fbm(x,y,n) {
  let f=0,weight=.51;
  for(let i=0;i<n;i++){
    f+=weight*noise(x,y);
    x=x*2+41; y=y*2+53; weight*=.51;
  }
  return f;
}
let world=startWorld, spin=0, time=0, drag=null, tilt=0, last=0;
let running=initial;
const surface=makeCanvas(), ctx=surface.getContext('2d');
const size=mobile ? 380 : 640;
surface.width=surface.height=size;
const pixels=ctx.createImageData(size,size), count=size*size;
const uv=new Int32Array(count), shade=new Uint16Array(count);
const palette=new Uint8ClampedArray(256*256*4);
const texture=new Uint8ClampedArray(1024*512);
const front=makeCanvas(), back=makeCanvas();
function mapSphere(){
  for(let j=0,p=0;j<size;j++)for(let i=0;i<size;i++,p++){
    const x=(i+.5)*2/size-1,y=(j+.5)*2/size-1;
    const z2=1-x*x-y*y;
    if(z2<=0){uv[p]=-1;continue}
    const z=Math.sqrt(z2);
    const longitude=Math.atan2(x,z)/TAU+.5;
    const latitude=Math.asin(y)/Math.PI+.5;
    uv[p]=(Math.min(511,Math.floor(512*latitude))<<10)+Math.floor(longitude*1024);
    const light=-.68*x-.72*y-.24*z;
    shade[p]=Math.round(255*limit(.06+.87*light+.22*(1-z)**3))<<8;
    pixels.data[p*4+3]=255;
  }
}
const cache=new Map();
function makeTexture(){
  if(cache.has(world)){
    const saved=cache.get(world);texture.set(saved.texture);palette.set(saved.palette);return;
  }
  const rng=randomSource(230+world);
  for(let j=0,p=0;j<512;j++)for(let i=0;i<1024;i++,p++){
    const x=i/32,y=j/32;
    const warp=fbm(x*.25,y*.38,4)-.5;
    const f=fbm(x+warp*4,y+warp*5,6);
    let val;
    if(world===0||world===4){
      const band=y*6+warp*15+3*f;
      val=.34*f+.49*fbm(x*.74,band,5)+.09*Math.sin(band*1.3+f*7)+.085*rng();
    } else if(world===1){
      val=.6*fbm(x+5*f,y-3*f,6)+.4*f;
      val=.28*val+.8*Math.exp(-Math.abs(val-.49)*21)+.12*rng();
    } else {
      val=f+.09*warp+.04*(rng()-.5);if(world===3)val=.5+.22*Math.sin(48*f+y*11)+warp*.4;
    }
    texture[p]=255*val;
  }
  // Cross-fade at the longitude seam.
  for(let y=0;y<512;y++)for(let i=0;i<32;i++){
    const p=y*1024+i;
    texture[p]=texture[p]*(i/32)+texture[y*1024+1023]*(1-i/32);
  }
  for(let a=0;a<256;a++)for(let b=0;b<256;b++){
    const l=a/255,v=b/255,u=limit((v-.17)*1.7);
    let rgb;
    if(world===0){
      const k=l*(.2+1.58*u)+.07*u;
      rgb=[10+178*k**1.5,6+114*k**1.8,32+255*k];
    }else if(world===1){
      const heat=v**2.6;
      rgb=[24+l*(50+110*v)+370*heat,8+l*(25+45*v)+170*heat,12+40*l+38*heat];
    }else if(world===3){
      rgb=[6+124*l*u,14+235*l*u,44+220*l+65*u];
    }else if(world===4){
      const k=l*(.5+u);rgb=[29+255*k,5+120*k*k,34+200*k];
    }else if(world===5){
      const k=l*(.23+u*1.6)+.12*u;rgb=[35+285*k,17+185*k,8+90*k*k];
    }else{
      const land=v>.51;
      rgb=land?[7+160*l*u,27+227*l*u,32+97*l*u]:[3+17*l,12+330*l*v,33+177*l];
      if(v>.67)rgb=rgb.map(c=>c+200*l);
    }
    palette.set(rgb,4*(a*256+b));
  }
  cache.set(world,{texture:texture.slice(),palette:palette.slice()});
}
function paintSurface(){
  const offset=Math.round(spin*1024/TAU);
  const data=pixels.data;
  for(let p=0;p<count;p++){
    const coord=uv[p];
    if(coord<0)continue;
    const k=4*(shade[p]+texture[(coord&~1023)|((coord+offset)&1023)]);
    data[p*4]=palette[k];data[p*4+1]=palette[k+1];data[p*4+2]=palette[k+2];
  }
  ctx.putImageData(pixels,0,0);
}
function glow(g,x,y,r,color,alpha){
  const gradient=g.createRadialGradient(x,y,0,x,y,r);
  gradient.addColorStop(0,'rgba('+color+','+alpha+')');
  gradient.addColorStop(1,'rgba('+color+',0)');
  g.fillStyle=gradient;g.fillRect(x-r,y-r,2*r,2*r);
}
function makeSky(){
  let rng=randomSource(world+57);
  const w=stars.width=width,h=stars.height=height;
  const color=worlds[world].color;
  const cloud=makeCanvas();
  cloud.width=420;cloud.height=260;
  const g=cloud.getContext('2d'),pixels=g.createImageData(420,260),rgb=color.split(',').map(Number);
  for(let y=0,p=0;y<260;y++)for(let x=0;x<420;x++,p+=4){
    const t=fbm(x/60,y/42,5),f=fbm(x/36+t*2,y/30+t*3,6);
    const ridge=(y-328+x*.65+95*(t-.5))/54;
    pixels.data[p]=rgb[0];pixels.data[p+1]=rgb[1];pixels.data[p+2]=rgb[2];
    pixels.data[p+3]=190*limit((f-.24)*1.3)**2*Math.exp(-ridge*ridge)*limit((x-40)/180);
  }
  g.putImageData(pixels,0,0);sky.drawImage(cloud,0,0,w,h);
  for(let i=0;i<w*h/650;i++){
    const x=rng()*w,y=rng()*h,r=rng()**5*1.3+.28;
    sky.globalAlpha=(.17+rng()*.76)*(x<w*.4?.52:1);
    sky.fillStyle=i%3?'#f4edff':'rgb('+color+')';
    sky.beginPath();sky.arc(x,y,r*.72,0,TAU);sky.fill();
    if(i%83===0){
      glow(sky,x,y,12,color,.53);
      sky.fillRect(x-4,y-.4,8,.8);sky.fillRect(x-.4,y-5,.8,10);
    }
  }
  sky.globalAlpha=1;
}
function makeRings(){
  const color=worlds[world].color;
  for(const layer of [front,back]){
    layer.width=canvas.width;layer.height=canvas.height;
    const g=layer.getContext('2d'), rng=randomSource(84);
    g.translate(layer.width/2,layer.height/2);
    const R=layer.height*.337;
    g.scale(R,R);g.beginPath();g.rect(-3,layer===front?0:-2,6,2);g.clip();
    if(world===0||world===3||world===5){
      for(let i=0;i<530;i++){
        const r=1.14+i*.00164;
        const density=Math.exp(-(((r-1.52)*5)**2))+.23*Math.exp(-(((r-1.81)*16)**2));
        if((r>1.68&&r<1.71)||(r>1.38&&r<1.394))continue;
        g.beginPath();g.ellipse(0,0,r,r*.215,0,0,TAU);
        g.strokeStyle='rgba('+(i%5===0?'245,221,255':color)+','+(.014+rng()**3*density*.49)+')';
        g.lineWidth=.001+rng()*.004;g.stroke();
      }
    }
    for(const r of [1.26,1.82,2.04]){
      g.beginPath();g.ellipse(0,0,r,r*(world===2?.34:.215),0,0,TAU);
      g.strokeStyle='rgba('+color+',.53)';g.lineWidth=.003;g.stroke();
    }
    for(let i=0;i<3300;i++){
      const a=rng()*TAU,r=1.18+rng()*.86;
      g.fillStyle='rgba('+color+','+rng()*.8+')';
      g.fillRect(r*Math.cos(a),r*Math.sin(a)*(world===2?.34:.215)+.034*(rng()-.5),.008,.006);
    }
  }
}
function render(){
  const w=canvas.width,h=canvas.height,R=h*.337;
  const {color,slope}=worlds[world];
  pen.clearRect(0,0,w,h);pen.save();pen.translate(w/2,h/2);
  glow(pen,-.44*R,-.53*R,.94*R,color,.53);
  glow(pen,-.62*R,-.8*R,.66*R,color,.68);
  pen.rotate(slope+tilt);
  function orbiters(near){
    pen.drawImage(near?front:back,-w/2,-h/2);
    for(let j=0;j<5;j++){
      const a=time*.24*(1+j*.15)+j*1.31+.29;
      if((Math.sin(a)>0)!==near)continue;
      const r=[1.26,1.82,2.04][j%3]*R;
      const x=r*Math.cos(a),y=r*Math.sin(a)*(world===2?.34:.215);
      glow(pen,x,y,R*.072,color,.95);
      pen.fillStyle='white';pen.beginPath();pen.arc(x,y,R*.012,0,TAU);pen.fill();
    }
  }
  orbiters(false);
  // A cratered satellite crosses the sky behind the larger planet.
  const mx=-1.14*R,my=-1.19*R+Math.sin(time*.2)*.04*R;
  const moon=pen.createRadialGradient(mx-.055*R,my-.067*R,0,mx,my,.122*R);
  moon.addColorStop(0,'#fff8ff');moon.addColorStop(.35,'rgb('+color+')');
  moon.addColorStop(.86,'#151124');moon.addColorStop(1,'#080813');
  pen.fillStyle=moon;pen.beginPath();pen.arc(mx,my,.12*R,0,TAU);pen.fill();
  paintSurface();
  pen.save();pen.rotate(.18);
  pen.drawImage(surface,-R,-R,2*R,2*R);
  const rim=pen.createRadialGradient(0,0,0,0,0,R);
  for(const [pos,a] of [[0,0],[.78,.01],[.94,.1],[.987,.44],[1,.95]])rim.addColorStop(pos,'rgba('+color+','+a+')');
  pen.fillStyle=rim;pen.beginPath();pen.arc(0,0,R,0,TAU);pen.fill();
  const edge=pen.createLinearGradient(-R,-R,R,R);
  edge.addColorStop(0,'white');edge.addColorStop(.21,'#fffaff');edge.addColorStop(.61,'rgba('+color+',.06)');
  pen.lineWidth=R*.009;pen.strokeStyle=edge;pen.shadowColor='rgb('+color+')';pen.shadowBlur=R*.04;pen.stroke();pen.restore();
  orbiters(true);pen.restore();
}

function resizeSpace(){
  canvas.width=resolution;
  canvas.height=Math.round(resolution/1.36);
  makeSky();makeRings();render();
}
let timer;
function play(){
  clearTimeout(timer);
  if (!running || drag) return;
  timer=setTimeout(()=>{
    const now=performance.now();
    const dt=Math.min(.12,(now-last)/1000);last=now;
    time+=dt;spin+=dt*.052;render();play();
  },mobile?55:40);
}
listen(data=>{
  switch(data.type){
    case 'play':running=data.running;play();break;
    case 'world':world=data.world;tilt=0;makeTexture();resizeSpace();break;
    case 'rotate':
      spin+=data.dx;tilt=Math.max(-.32,Math.min(.32,tilt+data.dy));render();break;
    case 'drag':drag=data.drag;play();break;
    case 'resize':({width,height,resolution}=data);resizeSpace();break;
  }
});
mapSphere();makeTexture();resizeSpace();play();
}

// Project dioramas use the same orbit camera and a depth-sorted polygon painter.
function initModels(){
 const $=q=>document.querySelector(q);
 const gallery=!!$('.gates');
 let paid=false,supply=.85,delivery=0,active=false,startedAt=0;
 const reduced=()=>document.body.classList.contains('still');
 const models=Array.from(document.querySelectorAll('.model'),canvas=>({
   canvas, id:Number(canvas.dataset.model), g:canvas.getContext('2d'),angle:.66,drag:null,hover:false
 }));
 for(const m of models){
   if(gallery){
     m.canvas.parentElement.onpointerenter=()=>m.hover=true;
     m.canvas.parentElement.onpointerleave=()=>m.hover=false;
   }else{
     m.canvas.onpointerdown=e=>{m.canvas.setPointerCapture(e.pointerId);m.drag=e.clientX};
     m.canvas.onpointermove=e=>{
       if(m.drag!==null){m.angle+=(e.clientX-m.drag)*.012;m.drag=e.clientX;redraw()}
     };
     m.canvas.onlostpointercapture=()=>m.drag=null;
     $('#left').onclick=()=>{m.angle-=.42;redraw()};
     $('#right').onclick=()=>{m.angle+=.42;redraw()};
   }
 }
 let time=0,last=0;
 function redraw(){for(const model of models) draw(model)}
 if($('#dispatch')){
   $('#dispatch').onclick=()=>{
     if(reduced()){delivery=delivery>=1?.25:Math.min(1,delivery+.25);active=false}
     else {if(delivery>=1)delivery=0;active=!active;startedAt=performance.now()-delivery*8000}
     updateDispatch();redraw();
   };
   $('#reset').onclick=()=>{active=false;delivery=0;updateDispatch();redraw()};
 }
 function updateDispatch(){
   if(!$('#dispatch'))return;
   const status=delivery>=1?'Delivered to the customer.':delivery>.45?'Order picked up · En route to customer':active||delivery?'Rider assigned · Heading to pickup':'A rider is ready for a delivery.';
   if($('#status').textContent!==status)$('#status').textContent=status;
   const label=delivery>=1?'Replay route':reduced()?'Next step':active?'Pause route':delivery?'Resume route':'Start delivery';
   if($('#dispatch').textContent!==label)$('#dispatch').textContent=label;
 }
 if($('#send')){
   $('#send').onclick=()=>{
     $('#status').textContent=paid?'Duplicate ignored · Order still paid':'Payment recorded · Order paid';
     paid=true;$('#send').textContent='Replay confirmation';redraw();
   };
   $('#reset').onclick=()=>{paid=false;$('#send').textContent='Send confirmation';$('#status').textContent='Order pending';redraw()};
 }
 if($('#water'))$('#water').oninput=e=>{
   const ratio=Number(e.target.value);supply=ratio/100;
   $('#result').textContent=ratio+'% · '+(ratio===100?'Supply meets demand':Math.abs(100-ratio)+(ratio<100?'% shortfall':'% surplus'));redraw();
 };
 $('#motion').addEventListener('click',()=>{active=false;updateDispatch();redraw()});
 updateDispatch();
 function draw(m){
   const g=m.g,kind=m.id,angle=m.angle+(m.drag===null?.115*Math.sin(time*.53):0);
   const c=Math.cos(angle),s=Math.sin(angle),elevation=kind===1?.27:.52;
   const pitch=Math.cos(elevation),rise=Math.sin(elevation);
   const focus=kind===1?1.95:kind===0?.75:.53;
   const scale=kind===1?91:74;
   const faces=[];
   function project([x,y,z]){
     const d=x*s+z*c;
     return [390+scale*(x*c-z*s),314+scale*((focus-y)*pitch+d*rise),d*pitch+(y-focus)*rise];
   }
   function face(points,color,stroke='',offset=0){
     const v=points.map(project);
     faces.push({v,color,stroke,depth:offset+v.reduce((a,b)=>a+b[2],0)/v.length});
   }
   function box(x,y,z,w,h,d,colors){
     const [top,left,right]=colors;
     const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2,t=y+h;
     if(s>0)face([[b,y,l],[b,t,l],[b,t,r],[b,y,r]],right);
     else face([[a,y,l],[a,t,l],[a,t,r],[a,y,r]],right);
     if(c>0)face([[a,y,r],[a,t,r],[b,t,r],[b,y,r]],left);
     else face([[a,y,l],[a,t,l],[b,t,l],[b,y,l]],left);
     face([[a,t,l],[b,t,l],[b,t,r],[a,t,r]],top);
   }
   function round(x,y,z,r,rt,h,hue,sat,lum,n=24,wave=0){
     const ring=(j,R,Y)=>[x+Math.cos(j*Math.PI*2/n)*R,Y+wave*Math.sin(j*2.7),z+Math.sin(j*Math.PI*2/n)*R];
     for(let j=0;j<n;j++){
       const a=(j+.5)*2*Math.PI/n+angle;
       const light=lum*(.73-.27*Math.cos(a+.65));
       face([ring(j,r,y),ring(j+1,r,y),ring(j+1,rt,y+h),ring(j,rt,y+h)],'hsl('+hue+' '+sat+'% '+light+'%)');
       if(rt>0)face([ring(j,rt,y+h),ring(j+1,rt,y+h),[x,y+h,z]],'hsl('+hue+' '+sat+'% '+lum+'%)');
     }
   }
   g.clearRect(0,0,780,620);
   const tint=['#bf97ff','#ff9c5e','#62ffce'][kind];
   g.save();g.translate(390,322);g.rotate(-.24);
   for(let k=0;k<3;k++){
     g.strokeStyle=tint+'38';g.setLineDash(k===1?[3,9]:[]);g.lineWidth=1.3;
     g.beginPath();g.ellipse(0,0,336+k*22,206+k*15,0,0,2*Math.PI);g.stroke();
     const a=time*.31+k*2.12;
     g.fillStyle=tint;g.beginPath();g.arc((336+k*22)*Math.cos(a),(206+k*15)*Math.sin(a),4,0,2*Math.PI);g.fill();
   }
   g.restore();
   const dark=['#39385e','#201d42','#141633'],earth=['#72b458','#975932','#693d37'];
   const route=[[-2,2],[-1,2],[-1,1],[-1,0],[0,0],[1,0],[1,-1],[1,-2],[2,-2]];
   const progress=gallery?(time*.115)%1:delivery;
   if(kind!==1){
    for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
     const q=(i+4)*73+(j+5)*131;
     if(kind===0){
       const road=i===-1||i===1||j===0||Math.abs(j)===2;
       box(i,-.38,j,.99,.39,.99,road?['#222547','#17122e','#343058']:dark);
       if(!road){
         const height=.55+(q%11)*.18;
         box(i,0,j,.8,height,.78,['#a397ef','#4b448f','#2e295e']);
         box(i,height,j,.48,.12,.42,dark);
         for(let k=0;k<height-.22;k+=.28){
           for(let w=-1;w<=1;w++){
             const col=(q+w+Math.floor(k*10))%3?'#92bbff':'#ffbb87';
             const front=c>0?.4:-.4,side=s>0?.41:-.41;
             const a=i+w*.21,b=j+w*.21;
             face([[a-.06,k+.09,j+front],[a+.06,k+.09,j+front],[a+.06,k+.19,j+front],[a-.06,k+.19,j+front]],col,'',.09);
             face([[i+side,k+.09,b-.055],[i+side,k+.09,b+.055],[i+side,k+.19,b+.055],[i+side,k+.19,b-.055]],col,'',.09);
           }
         }
       }
     }else{
       const wet=supply>=.7,water=i===0||j===1;
       const floor=.12*(Math.abs(i)+Math.max(0,-j));
       const y=water?.03+.11*supply:floor;
       box(i,-.55,j,1,y+.55,1,water?['#43cce6','#14698b','#1c9fba']:wet?earth:['#d1a14b','#935335','#633d31']);
       if(water){
         const dx=.21*Math.sin(q+time*1.8);
         box(i+dx,y+.01,j,.33,.018,.046,['#c5ffff','#8adeef','#80deff']);
       }else if(i===-2&&j===-2){
         box(i,y,j,1,.85,1,['#f5b375','#efdeac','#dcaa77']);
         round(i,y+.85,j,.94,0,.77,8,84,60,4);
         box(i,y+.02,j+.51,.32,.56,.04,dark);
       }else if(q%4===0||Math.abs(i)===3){
         box(i,y,j,.13,.5,.13,earth);
         for(let n=0;n<3;n++)round(i,y+.22+n*.28,j,.4-.065*n,0,.68,wet?155:38,58,39+n*6,7);
       }else{
         for(let n=-1;n<=1;n++)box(i+n*.28,y,j,.16,.07+Math.min(1,supply)*.23,.76,wet?['#bbde63','#679c43','#548345']:['#f9cd77','#ba8236','#b17829']);
       }
     }
    }
   }else{
     const gap=gallery?.29+.10*Math.sin(time):paid?0:.36;
     const base=.22+(.36-gap)*2;
     const level=(y,i)=>base+y+gap*i;
     round(0,base,0,1.29,1.46,.38,31,88,59,40);
     round(0,level(.4,1),0,1.56,1.51,.14,102,72,46,48,.08);
     round(0,level(.55,2),0,1.43,1.43,.35,16,60,33,44,.026);
     const cheese=level(.92,3);
     for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
       const x=i*.224,z=j*.224;
       box(x,cheese-.26*Math.max(0,Math.abs(x*z)-.76),z,.226,.07,.226,['#ffdf45','#eaa020','#fea416']);
     }
     round(0,level(1,4),0,1.37,1.37,.19,4,85,53,44);
     round(0,level(1.21,5),0,1.57,1.49,.13,95,64,49,42,.09);
     const crown=level(1.38,6);
     for(let n=0;n<9;n++){
       const r=k=>1.46*Math.sqrt(1-(k/9)**2);
       round(0,crown+n*.095,0,r(n),r(n+1),.098,31+n*.7,90,57+n*2,44);
     }
     for(let j=0;j<39;j++){
       const r=1.26*Math.sqrt((j+1)/40),x=r*Math.cos(2.4*j),z=r*Math.sin(2.4*j);
       box(x,crown+.87*Math.sqrt(1-(r/1.46)**2),z,.048,.03,.11,['#fff7cd','#ffe791','#ffde87']);
     }
   }
   faces.sort((a,b)=>a.depth-b.depth);
   for(const {v,color,stroke} of faces){
     g.beginPath();g.moveTo(v[0][0],v[0][1]);
     for(let k=1;k<v.length;k++)g.lineTo(v[k][0],v[k][1]);
     g.closePath();g.fillStyle=color;g.fill();g.strokeStyle=stroke||color;g.lineWidth=.85;g.stroke();
   }
   if(kind===0){
     g.save();g.shadowBlur=12;g.shadowColor='#2cf4ff';g.strokeStyle='#64efff';g.lineWidth=5;g.lineJoin='round';g.beginPath();
     const pts=route.map(([x,z])=>project([x,.13,z]));
     pts.forEach(([x,y])=>g.lineTo(x,y));g.stroke();
     const v=progress*8,k=Math.min(7,Math.floor(v)),t=v-k;
     const [rx,ry]=pts[k].map((n,a)=>n+(pts[k+1][a]-n)*t);
     for(const [x,y] of [pts[0],pts[8]]){
       g.fillStyle='#ff9c68';g.beginPath();g.arc(x,y,9,0,2*Math.PI);g.fill();
       g.fillRect(x-2,y-39,4,39);g.beginPath();g.arc(x,y-39,8,0,2*Math.PI);g.fill();
     }
     g.fillStyle='white';g.beginPath();g.arc(rx,ry,10,0,2*Math.PI);g.fill();g.restore();
   }
 }
 function frame(now){
   const dt=Math.min(.1,(now-last)/1000);
   if(!reduced()&&!document.hidden&&dt>.046&&models.some(m=>{const r=m.canvas.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight})){
     last=now;time+=dt;
     for(const m of models)if(m.hover)m.angle+=dt*.63;
     if(active){
       delivery=Math.min(1,Math.max(0,(now-startedAt)/8000));
       if(delivery===1)active=false;
       updateDispatch();
     }
     redraw();
   }
   requestAnimationFrame(frame);
 }
 redraw();requestAnimationFrame(frame);
}
