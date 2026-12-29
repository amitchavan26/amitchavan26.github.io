'use strict';
// Paint the planetary textures off the UI thread, using sphere normals and sunlight.
if(typeof document==='undefined'){
  let sky;self.onmessage=({data})=>{if(data.skyOnly)data.layers=[sky];else sky=data.layers[0];paint(data)};
}else start();
function paint({layers,w,h,skyOnly,focus=0}){
  const tau=2*Math.PI, clamp=x=>Math.max(0,Math.min(1,x));
  let seed=819;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const noiseGrid=Float32Array.from({length:65536},rand);
  function noise(x,y){
    const a=Math.floor(x),b=Math.floor(y),p=a&255,q=(a+1)&255,t=(b&255)<<8,d=((b+1)&255)<<8;
    let u=x-a,v=y-b;u*=u*(3-2*u);v*=v*(3-2*v);
    return (noiseGrid[t+p]*(1-u)+noiseGrid[t+q]*u)*(1-v)+(noiseGrid[d+p]*(1-u)+noiseGrid[d+q]*u)*v;
  }
  function field(x,y,n=6){
    let f=0,k=.52;
    while(n--){f+=k*noise(x,y);x=x*2.03+34;y=y*2.03+76;k*=.49}
    return f;
  }
  function blend(a,b,f){return a.map((c,i)=>c+(b[i]-c)*clamp(f))}
  function glow(g,x,y,r,rgb,strength){
    const grad=g.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,'rgba('+rgb+','+strength+')');grad.addColorStop(1,'rgba('+rgb+',0)');
    g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);
  }
  function sky(canvas){
    const g=canvas.getContext('2d');
    const wide=w>h;
    canvas.width=w;canvas.height=h;
    const a=wide?520:340,b=wide?310:510;
    const temp=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(a,b):document.createElement('canvas');
    temp.width=a;temp.height=b;
    const ctx=temp.getContext('2d'),img=ctx.createImageData(a,b),data=img.data;
    for(let j=0,p=0;j<b;j++)for(let i=0;i<a;i++,p+=4){
      const x=i/a,y=j/b;
      const f=field(x*6,y*5),u=field(x*15+f*3,y*13+f*2);
      const ridge=(y-.88+x*.82+(f-.5)*.58);
      const mix=Math.exp(-ridge*ridge*20)*(.22+2.8*u**3);
      const k=field(x*4,y*6,4),l=(.5+rand())*mix;
      data[p]=3+15*l+7*k;data[p+1]=5+25*l+8*k;
      data[p+2]=13+55*l+17*k;data[p+3]=255;
    }
    ctx.putImageData(img,0,0);g.drawImage(temp,0,0,w,h);
    for(let i=0;i<w*h/255;i++){
      const x=rand()*w,y=rand()*h,v=rand(),r=.32+1.24*v**12;
      const col=i%6===0?'255,208,156':i%3?'200,223,255':'130,185,255';
      if(v>.967)glow(g,x,y,r*5,col,.28);
      if(v>.995){g.fillStyle='rgba('+col+',.6)';g.fillRect(x-5,y-.38,10,.76);g.fillRect(x-.38,y-5,.76,10)}
      g.fillStyle='rgba('+col+','+(.16+.82*v**2)+')';
      g.beginPath();g.arc(x,y,r*.82,0,tau);g.fill();
    }
  }
  if(skyOnly){sky(layers[0]);return}
  function ball(canvas,kind){
    const g=canvas.getContext('2d'),W=canvas.width,C=W/2;
    const r=kind===0?C/2.4:kind===4?C/2.5:C/2;
    const size=Math.round(r*2),img=g.createImageData(size,size);
    function rings(near){
      g.save();g.translate(C,C);g.rotate(-.35);
      for(let i=0;i<300;i++){
        const radius=r*(1.18+i*.00355);
        if(i>218&&i<231||i===103)continue;
        const light=.5+.5*rand();
        g.strokeStyle='rgba('+[242,216,170].map(c=>Math.floor(c*light)).join(',')+','+(i<48?.08:i>218?.53:.8)+')';
        g.lineWidth=.52+rand()*.55;g.beginPath();g.ellipse(0,0,radius,radius*.275,0,near?0:Math.PI,near?Math.PI:tau);g.stroke();
      }
      g.restore();
    }
    if(kind===4)rings(false);
    if(kind===0){
      glow(g,C,C,C,'255,88,0',.85);
      for(let i=0;i<1500;i++){
        const a=rand()*tau,rr=r*(1.02+rand()**6*.27);
        glow(g,C+rr*Math.cos(a),C+rr*Math.sin(a),2+rand()*14,'255,99,4',.19);
        if(i%16===0){
          g.strokeStyle='rgba(255,138,29,.42)';g.lineWidth=rand()*1.6;
          g.beginPath();g.arc(C+r*Math.cos(a),C+r*Math.sin(a),r*(.015+rand()**4*.18),a-1.72,a+1.72);g.stroke();
        }
      }
    }
    // Broad geographic outlines, distorted near the coast to give the Earth detail.
    const continents=[
      [-.06,.25,.43,.54],[.04,.57,.22,.41],[-.36,.075,.23,.22],
      [-.18,-.33,.31,.19],[.11,-.43,.45,.22],[.58,-.4,.61,.38],
      [.42,-.05,.22,.2],[.75,.04,.14,.22],[-.67,-.78,.2,.26],[-.97,.29,.17,.3]];
    for(let j=0,p=0;j<size;j++)for(let i=0;i<size;i++,p+=4){
      const x=(i+.5)/r-1,y=(j+.5)/r-1,d=x*x+y*y;if(d>1)continue;
      const z=Math.sqrt(1-d),u=Math.atan2(x,z),v=Math.asin(y);
      const f=field(4*u+23,4*v+9),m=field(12*u+f*4,12*v+f*4),grain=rand();
      let rgb;
      if(kind===0){
        const s=field(u*38+f*9,v*38+m*4,5);
        const k=clamp(.16+f*.42+.47*m+.7*(s-.5)+.16*(grain-.5));
        rgb=[255,82+169*k,2+104*k**3];
        if(z<.22)rgb=blend(rgb,[255,240,165],1-z/.22);
      }else if(kind===1){
        let land=-10;
        for(const [a,b,w,h] of continents)land=Math.max(land,1-((x-a)/w)**2-((y-b)/h)**2);
        const terrain=land+1.55*(f-.5)+1.36*(m-.5);
        rgb=terrain>0?blend([45,96,45],[223,187,105],.33+1.2*(m-.5)+.4*Math.cos(y*12)):blend([8,51,135],[19,154,185],terrain+.78);
        const clouds=field(8*u+f*4,17*v+m*1.8,6);
        rgb=blend(rgb,[242,251,255],(clouds-.51)*4.4+Math.max(0,Math.abs(y)-.76)*4);
      }else if(kind===2){
        rgb=blend([86,36,24],[255,137,73],.28+1.22*(f-.45)+.68*m+.12*grain);
        if(y<-.82+f*.10)rgb=blend(rgb,[249,202,175],.66);
      }else if(kind===3||kind===4){
        const b=v+.19*u+.11*(f-.5)+.04*(m-.5);
        const band=.45+.23*Math.sin(21*b)+.13*Math.sin(47*b)+.28*(noise(5,80*b)-.5)+.15*(m-.5);
        rgb=kind===3?blend([142,65,36],[255,239,208],band*1.28):blend([180,132,75],[255,240,196],.23+.9*band);
        if(kind===3&&((x+.28)/.21)**2+((b-.22)/.095)**2<1)rgb=blend(rgb,[174,67,37],.7);
      }else{
        rgb=blend([24,54,165],[92,195,255],.16+.43*f+.16*Math.cos(11*v+u)+.12*m);
        if(y>.13&&y<.14+.06*m)rgb=blend(rgb,[207,240,255],.38);
      }
      if(kind){
        const dx=[0,.82,-.41,-.94,.9,-.39][kind],dy=[0,.46,.87,.28,-.25,-.82][kind];
        const l=clamp(.1+.98*(dx*x+dy*y+.42*z));
        const rim=(1-z)**3;
        rgb=rgb.map((a,n)=>a*(.074+Math.pow(l,.74))+(kind===1||kind===5?[50,145,255]:[165,121,84])[n]*rim*.63+grain*4);
      }
      img.data[p]=rgb[0];img.data[p+1]=rgb[1];img.data[p+2]=rgb[2];img.data[p+3]=255;
    }
    const tmp=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(size,size):document.createElement('canvas');
    tmp.width=tmp.height=size;tmp.getContext('2d').putImageData(img,0,0);
    g.drawImage(tmp,C-r,C-r,r*2,r*2);
    if(kind===4)rings(true);
    if(kind===0)glow(g,C-r*.26,C-r*.35,r*1.12,'255,221,88',.42);
  }
  // Yield between draws so the browser can present the three visible textures
  // before sky noise and full-resolution detail finish on the worker.
  const visible=[focus,(focus+1)%6,(focus+5)%6];
  const sizes=layers.slice(1).map(c=>c.width);
  const jobs=visible.map(i=>()=> {
    const canvas=layers[i+1];
    canvas.width=canvas.height=144;
    ball(canvas,i);
  });
  jobs.push(()=>sky(layers[0]));
  for(const i of new Set([...visible,0,1,2,3,4,5])){
    jobs.push(()=>{
      const canvas=layers[i+1];
      canvas.width=canvas.height=sizes[i];
      ball(canvas,i);
    });
  }
  function next(){
    jobs.shift()();
    if(jobs.length)setTimeout(next,0);
  }
  next();
}
function start(){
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
  {group:'Internships', title:'Java Developer Internship Certificate', issuer:'Codec Technologies Pvt. Ltd.', date:'6 Feb – 8 Mar 2026', file:'assets/docs/codec-completion.pdf'},
  {group:'Internships', title:'Cloud Computing Training Completion', issuer:'Acmegrade', date:'10 Sep – 10 Oct 2024', file:'assets/docs/acmegrade-completion.pdf'},
  {group:'Certifications', title:'Mobile Application Development in Flutter', issuer:'Incubators by Core2web', date:'30 Nov 2025', file:'assets/docs/flutter-certificate.pdf'},
  {group:'Certifications', title:'Young Turks 2025 — Certificate of Merit', issuer:'Naukri Campus', date:'29 Sep 2025', file:'assets/docs/young-turks.pdf'},
  {group:'Certifications', title:'Java Language Course', issuer:'Core2web', date:'1 Sep 2025', file:'assets/docs/java-certificate.pdf'}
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
// Resolve document heights before jumping to Contact. Only validated PDFs get a link.
let docReady;
function loadDocuments(){return docReady??=renderDocuments()}
const documentObserver=new IntersectionObserver(entries=>{
  if(entries.some(e=>e.isIntersecting)){
    documentObserver.disconnect();
    loadDocuments();
  }
},{rootMargin:'100% 0px'});
documentObserver.observe(select('#about'));
if(documents.some(doc=>doc.group==='Resume'&&doc.file))loadDocuments();

// Small, local demonstrations. No order, payment or farm data leaves the page.
if(select('#skill')){
  const skill=select('#skill');
  skill.onchange=()=>{
    const list=[['Tomato Live','tomato','Java Spring Boot PostgreSQL Redis'],['FoodieFlow','foodie','Java Spring Boot PostgreSQL'],['JalKrishi AI','jal','Java Spring Boot MongoDB React FastAPI Docker']];
    select('#matches').innerHTML=list.filter(item=>item[2].includes(skill.value)).map(item=>'<a href="#'+item[1]+'">'+item[0]+' ↗</a>').join(' ');
  };
  skill.onchange();
}

function initModels(root){
 const $=q=>root.querySelector(q);
 const gallery=!!$('.gates');
 let paid=false,supply=.85,delivery=0,active=false,startedAt=0;
 const reduced=()=>document.body.classList.contains('still');
 const models=Array.from(root.querySelectorAll('.model'),canvas=>({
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
     $('.left').onclick=()=>{m.angle-=.42;redraw()};
     $('.right').onclick=()=>{m.angle+=.42;redraw()};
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
   $('.reset').onclick=()=>{active=false;delivery=0;updateDispatch();redraw()};
 }
 function updateDispatch(){
   if(!$('#dispatch'))return;
   const status=delivery>=1?'Delivered to the customer.':delivery>.45?'Order picked up · En route to customer':active||delivery?'Rider assigned · Heading to pickup':'A rider is ready for a delivery.';
   if($('.status').textContent!==status)$('.status').textContent=status;
   const label=delivery>=1?'Replay route':reduced()?'Next step':active?'Pause route':delivery?'Resume route':'Start delivery';
   if($('#dispatch').textContent!==label)$('#dispatch').textContent=label;
 }
 if($('#send')){
   $('#send').onclick=()=>{
     $('.status').textContent=paid?'Duplicate ignored · Order still paid':'Payment recorded · Order paid';
     paid=true;$('#send').textContent='Replay confirmation';redraw();
   };
   $('.reset').onclick=()=>{paid=false;$('#send').textContent='Send confirmation';$('.status').textContent='Order pending';redraw()};
 }
 if($('#water'))$('#water').oninput=e=>{
   const ratio=Number(e.target.value);supply=ratio/100;
   $('#result').textContent=ratio+'% · '+(ratio===100?'Supply meets demand':Math.abs(100-ratio)+(ratio<100?'% shortfall':'% surplus'));redraw();
 };
 document.querySelector('#motion').addEventListener('click',()=>{active=false;updateDispatch();redraw()});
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
   id=requestAnimationFrame(frame);
 }
 let id;
 function start(){if(id)return;redraw();id=requestAnimationFrame(frame)}
 return {start, stop(){cancelAnimationFrame(id);id=null;active=false;updateDispatch()}};
}

const buttons=[select('#star'),...document.querySelectorAll('.planet')];
const stops=[...document.querySelectorAll('.stop')];
const nav=[...document.querySelectorAll('nav a')];
const ship=select('.craft'), system=select('#system');
const still=()=>document.body.classList.contains('still');
const layers=[select('#sky'),...buttons.map(b=>b.querySelector('canvas'))];
let worker;
const first=location.hash.slice(1);
const focus=['tomato','foodie','jal'].includes(first)?1:Math.max(0,stops.findIndex(s=>s.id===first));
const dims=()=>({focus,w:Math.min(2300,innerWidth),h:Math.min(1500,innerHeight)});
if(location.protocol!=='file:'&&layers[0].transferControlToOffscreen&&typeof Worker!=='undefined'){
  worker=new Worker(document.currentScript.src);
  const transfers=layers.map(l=>l.transferControlToOffscreen());
  worker.postMessage({layers:transfers,...dims()},transfers);
}else paint({layers,...dims()});

const gallery=initModels(select('.view0'));
const galleryObserver=new IntersectionObserver(entries=>{
  if(entries[0].isIntersecting)gallery.start();else gallery.stop();
},{rootMargin:"0px 0px 50px 0px"});
galleryObserver.observe(select(".gates"));
const cases=[...document.querySelectorAll('#projects .panel')].slice(1);
const models=new Map();
let expanded=null,active=-1;
function expand(panel){
  if(expanded===panel)return;
  models.get(expanded)?.stop();
  expanded=panel;
  cases.forEach(c=>c.hidden=c!==panel);
  if(panel){
    if(!models.has(panel))models.set(panel,initModels(panel));
    models.get(panel).start();
  }
}
const map=select('#map'), route=select('nav'),intro=stops[0];
let heights=[],topSpace=0,w=0,h=0,diameter=0;
function measure(){
  topSpace=map.offsetHeight;
  heights=stops.map(s=>s.offsetTop-topSpace);
  w=system.clientWidth;h=topSpace-route.offsetHeight;
  diameter=Math.min(w*.33,h*.60,310);
  buttons.forEach((b,i)=>b.style.setProperty('--size',diameter*[1,1,.91,1,.86,1][i]+'px'));
  render();
}
// Move the camera during the last viewport of each section, after longer text.
function render(){
  const y=Math.max(0,scrollY);
  const span=Math.max(1,innerHeight-topSpace);
  let pos=0;
  for(let i=1;i<heights.length;i++){
    const range=Math.min(span,heights[i]-heights[i-1]);
    pos+=Math.min(1,Math.max(0,1-(heights[i]-y)/range));
  }
  const current=Math.round(pos);
  if(current!==active){
    active=current;
    nav.forEach((a,i)=>i===current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
    select('#prev').disabled=!current;
    select('#next').disabled=current===5;
  }
  // Keep a constant sticky footprint so resizing the scene never moves the anchors.
  const extra=Math.max(0,heights[1]-y);
  map.style.setProperty('--extra',extra+'px');
  intro.style.clipPath='inset('+Math.max(0,y)+'px 0 0)';
  if(still())pos=current;
  const cx=w/2,cy=h*.49,step=w*(w<650?.375:.355);
  buttons.forEach((b,i)=>{
    let distance=i-pos;
    if(distance>3)distance-=6;
    if(distance< -3)distance+=6;
    const k=Math.min(1,Math.abs(distance));
    b.style.visibility=Math.abs(distance)>1.7?'hidden':'visible';
    const arrival=Math.max(0,1-k);
    const zoom=still()?1:1+.19*Math.sin(arrival*Math.PI)*arrival;
    b.style.transform='translate3d('+(cx+step*distance)+'px,'+(cy+h*.153*distance*distance)+'px,0) scale('+((1-.72*k*k)*zoom)+')';
    b.style.opacity=1-.27*k;
    b.classList.toggle('near',i===current);
  });
  const t=pos%1,arc=Math.sin(Math.PI*t);
  const x=cx-diameter*.72+arc*step*.57;
  const py=cy+diameter*(w<650?-.27:.22)-arc*diameter*(w<650?.34:.7);
  ship.style.transform='translate3d('+x+'px,'+py+'px,0) translate(-73%,-50%) rotate('+( (w<650?18:-19)-arc*29+arc*t*96)+'deg)';
  ship.classList.toggle('flying',arc>.04);
  select('#sky').style.transform='translateX('+(-pos*2)+'%)';
}
let queued=false;
addEventListener('scroll',()=>{
  if(!queued)requestAnimationFrame(()=>{render();queued=false});
  queued=true;
},{passive:true});
async function travel(key,instant=false){
  if(key==='contact'){
    await loadDocuments();
    if(location.hash!=='#contact')return;
  }
  const panel=cases.find(c=>c.dataset.view===key);
  const stop=panel?stops[1]:stops.find(s=>s.id===key);
  if(!stop)return;
  if(stop===stops[1])expand(panel||null);
  measure();
  const target=panel||stop;
  if(!target.id)target.tabIndex=-1;
  target.focus({preventScroll:true});
  scrollTo({top:target.getBoundingClientRect().top+scrollY-topSpace,behavior:instant||still()?'instant':'smooth'});
}
function visit(key){
  if(location.hash!=='#'+key)history.pushState(null,'','#'+key);
  travel(key);
}
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(!a||a.hash==='#main'||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();visit(a.hash.slice(1));
});
buttons.forEach((b,i)=>b.onclick=()=>visit(stops[i].id));
function move(dir){
  const next=stops[active+dir];
  if(next)visit(next.id);
}
select('#prev').onclick=()=>move(-1);
select('#next').onclick=()=>move(1);
addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||e.target.closest('select,input,textarea,.window'))return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
  if(e.key==='Escape'&&expanded&&active===1)visit('projects');
});
addEventListener('popstate',()=>travel(location.hash.slice(1)||'home',true));
new ResizeObserver(measure).observe(select('main'));
let timer;
addEventListener('resize',()=>{
  measure();
  clearTimeout(timer);
  timer=setTimeout(()=>{
    if(worker)worker.postMessage({skyOnly:true,...dims()});
    else paint({layers,skyOnly:true,...dims()});
  },180);
});
measure();
system.classList.add('ready');
if(location.hash)travel(location.hash.slice(1),true);

// Illustrates DispatchService.dispatchOrder, with A acquiring the rider lock first.
function setupSlotDemo(){
  const canvas=select('#slots'), g=canvas.getContext('2d');
  const toggle=select('#race'), status=select('#raceStatus');
  const stages=[
    'Orders A and B are ready. One rider has one free slot.',
    'Both orders enter the API.',
    'Redis finds the same nearby rider for both orders.',
    'A locks the rider row in PostgreSQL. B waits.',
    'A creates a pending offer and releases the lock. B can now check the rider.',
    'B finds no free slot after counting A’s pending offer. It looks for another rider.'
  ];
  let step=0,progress=0,handle=0,previous=0;
  function draw(){
    const theme=getComputedStyle(canvas);
    const ink=theme.color, muted=theme.getPropertyValue('--muted'), accent=theme.getPropertyValue('--accent');
    const narrow=canvas.clientWidth<500;
    const w=narrow?316:600,h=narrow?218:230;
    if(canvas.width!==w*2){canvas.width=w*2;canvas.height=h*2}
    g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,w,h);
    g.textAlign='center';g.textBaseline='middle';
    const col=[18,w*.22,w*.43,w*.66,w-37];
    g.font=(narrow?'12':'15')+'px monospace';
    ['API','Redis','DB lock','Rider'].forEach((label,i)=>{
      g.fillStyle=ink;g.fillText(label,col[i+1],22);
      g.fillStyle=theme.getPropertyValue('--line');g.fillRect(col[i+1]-1,42,2,128);
    });
    // One pending offer reserves a slot before the rider accepts.
    const pending=step>=4?1:0;
    const free=1-pending;
    const yA=76,yB=138;
    const a=[[col[0],yA],[col[1],yA],[col[2],yA],[col[3],yA],[col[4],yA],[col[4],yA]];
    const b=[[col[0],yB],[col[1],yB],[col[2],yB],[col[3]-26,yB],[col[3],yB],[col[4],177]];
    function packet(path,label,color){
      const [x,y]=path[step], [toX,toY]=path[Math.min(step+1,5)];
      const t=progress*progress*(3-2*progress);
      const px=x+(toX-x)*t,py=y+(toY-y)*t;
      g.beginPath();g.moveTo(...path[0]);
      for(let i=1;i<=step;i++)g.lineTo(...path[i]);
      g.lineTo(px,py);g.strokeStyle=color;g.lineWidth=2;g.stroke();
      g.beginPath();g.arc(px,py,14,0,Math.PI*2);g.fillStyle=color;g.fill();
      g.fillStyle=theme.getPropertyValue('--bg');g.fillText(label,px,py);
    }
    packet(a,'A',accent);packet(b,'B',ink);
    g.fillStyle=accent;g.fillText(free?'1 free':'Offer A',col[4],49);
    g.fillStyle=muted;
    if(step===3)g.fillText('Waiting',col[3]-26,168);
    if(step===5)g.fillText('Next rider →',w-63,205);
    else g.fillText(free+' free  ·  '+pending+' pending',w/2,198);
  }
  function label(){
    status.textContent=stages[step];
    toggle.textContent=step===5?'Replay':still()?'Next step':handle?'Pause':step||progress?'Resume':'Start simulation';
  }
  function halt(){
    cancelAnimationFrame(handle);handle=previous=0;label();
  }
  function tick(now){
    if(still()||expanded!==canvas.closest('.panel')){halt();return}
    if(previous)progress+=Math.min(100,now-previous)/1450;
    previous=now;
    if(progress>=1){step++;progress=0;label()}
    draw();
    if(step===5)halt();else handle=requestAnimationFrame(tick);
  }
  function reset(){step=progress=0;halt();draw()}
  toggle.onclick=()=>{
    if(handle){halt();return}
    if(step===5)reset();
    if(still()){step++;progress=0;draw()}
    else handle=requestAnimationFrame(tick);
    label();
  };
  select('#raceReset').onclick=reset;
  motion.addEventListener('click',halt);
  reduced.addEventListener('change',halt);
  theme.addEventListener('click',draw);
  new ResizeObserver(draw).observe(canvas);
  reset();
}
setupSlotDemo();
}
