'use strict';
const worlds = [
  {name:'Tomato Live', link:'#tomato', color:'171,121,255', slope:-.38},
  {name:'FoodieFlow', link:'#foodie', color:'255,134,69', slope:.24},
  {name:'JalKrishi AI', link:'#jal', color:'63,232,214', slope:-.22}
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
  select('#flow').classList.toggle('paused', paused);
  motion.textContent = paused ? '▶' : 'Ⅱ';
  motion.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation');
}
pauseFlow(reduced.matches);
reduced.addEventListener('change', () => pauseFlow(reduced.matches));
motion.onclick = () => pauseFlow(!select('#flow').classList.contains('paused'));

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
  if (resume) {
    select('#resume').href = resume.file;
    select('#resume').hidden = false;
  }
  const section = select('#documents');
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
renderDocuments();

// Small, local demonstrations. No order, payment or farm data leaves the page.
let confirmations = 0;
select('#send').onclick = () => {
  select('#status').textContent = ++confirmations === 1 ?
    'Payment recorded · Order paid' : 'Duplicate ignored · Order still paid';
  select('#send').textContent = 'Replay confirmation';
};
select('#reset').onclick = () => {
  confirmations = 0;
  select('#status').textContent = 'Order pending';
  select('#send').textContent = 'Send confirmation';
};
select('#water').oninput = event => {
  const ratio = +event.target.value;
  select('#result').textContent = ratio + '% · ' + (ratio === 100 ? 'Supply meets demand' :
    Math.abs(100-ratio) + (ratio < 100 ? '% shortfall' : '% surplus'));
};


const canvas = select('#orbit'), stars = select('#stars');
const TAU = 2*Math.PI;
let world=0, spin=0, drag=null, post;
const dimensions = () => ({
  width:stars.clientWidth,height:stars.clientHeight,
  resolution:Math.min(1280, Math.round(canvas.clientWidth*Math.min(1.6,devicePixelRatio)))
});
const options = {...dimensions(), mobile:innerWidth<=760, running:!reduced.matches};
if (location.protocol !== 'file:' && canvas.transferControlToOffscreen && typeof Worker !== 'undefined') {
  const worker = new Worker(document.currentScript.src);
  const globe = canvas.transferControlToOffscreen();
  const sky = stars.transferControlToOffscreen();
  worker.postMessage({...options, canvas:globe, stars:sky},[globe,sky]);
  post = data => worker.postMessage(data);
} else {
  createRenderer({...options,canvas,stars}, receive=>post=receive);
}
function changeWorld(step){
  world=(world+step+worlds.length)%worlds.length;
  document.body.dataset.world=world;
  const portal=select('#portal');
  portal.href=worlds[world].link;
  portal.querySelector('small').textContent='World 0'+(world+1)+' / 03';
  portal.querySelector('strong').textContent=worlds[world].name+' ↗';
  post({type:"world",world});
  canvas.classList.remove('arrive');void canvas.offsetWidth;canvas.classList.add('arrive');
}
select('#next').onclick=()=>changeWorld(1);
select('#prev').onclick=()=>changeWorld(-1);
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
const syncPlayback=()=>post({type:'play', running:visible && !document.hidden && !select('#flow').classList.contains('paused')});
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
function createRenderer({canvas,stars,mobile,width,height,resolution,running:initial},listen){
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
let world=0, spin=0, time=0, drag=null, tilt=0, last=0;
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
function makeTexture(){
  const rng=randomSource(230);
  for(let j=0,p=0;j<512;j++)for(let i=0;i<1024;i++,p++){
    const x=i/32,y=j/32;
    const warp=fbm(x*.25,y*.38,4)-.5;
    const f=fbm(x+warp*4,y+warp*5,6);
    let val;
    if(world===0){
      const band=y*6+warp*15+3*f;
      val=.34*f+.49*fbm(x*.74,band,5)+.09*Math.sin(band*1.3+f*7)+.085*rng();
    } else if(world===1){
      val=.6*fbm(x+5*f,y-3*f,6)+.4*f;
      val=.28*val+.8*Math.exp(-Math.abs(val-.49)*21)+.12*rng();
    } else {
      val=f+.09*warp+.04*(rng()-.5);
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
    }else{
      const land=v>.51;
      rgb=land?[7+160*l*u,27+227*l*u,32+97*l*u]:[3+17*l,12+330*l*v,33+177*l];
      if(v>.67)rgb=rgb.map(c=>c+200*l);
    }
    palette.set(rgb,4*(a*256+b));
  }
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
    if(world===0){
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
