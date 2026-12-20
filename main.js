const clock = new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit'});
function tick(){document.querySelector('time').textContent=clock.format(new Date())}
tick();setInterval(tick,15000);
const projects=[
['CloudJoe','Photo and video storage','I co-founded CloudJoe to make personal media libraries searchable across web, desktop and iOS. I built the service that turns photos into searchable captions and labels, and a Rust storage engine that resumes interrupted uploads.','https://cloudjoe.com','Visit CloudJoe','#7150f9','M2 14V9H4V7H6V4H11V6H13V8H15V10H17V14Z'],
['Fit Check','Camera-based color matching','On a team of five, I built the image capture pipeline that feeds our color matching model. I also packaged the web app, model and database together so everyone could run the same setup locally.','https://github.com/CalvinPun/fitcheck','View on GitHub','#ee7440','M2 6L6 3H7V5H11V3H12L16 6V10H13V15H5V10H2Z'],
['porTUI','A terminal port monitor for macOS','I wrote a C++ terminal interface that shows which processes own open ports and how much CPU and memory they use. A parallel scanner made repeat scans about 1.9× faster in my benchmarks.','https://github.com/CalvinPun/porTUI','View on GitHub','#359e72','M2 3H16V15H2ZM4 6V8H6V10H4V12H6V10H8V8H6V6ZM9 10V12H14V10Z'],
['Time Grasp','Evening planner for Chrome','I built a Chrome extension that works backward from bedtime. It subtracts your nightly routine, then lets you plan tasks around the time you actually have left.','https://chromewebstore.google.com/detail/time-grasp-take-control-o/jackjcddpfmdnemggbhaehkkmmkfdfjd','Chrome Web Store','#3976ed','M6 2H12V4H14V6H16V12H14V14H12V16H6V14H4V12H2V6H4V4H6ZM8 5V10H12V8H10V5Z']
];
for(const [name,desc,body,url,link,color,path] of projects){
 document.querySelector('#projects').insertAdjacentHTML('beforeend','<details><summary><svg aria-hidden="true" viewBox="0 0 18 18"><path fill-rule="evenodd" fill="'+color+'" d="'+path+'"/></svg><h3>'+name+'</h3><span>'+desc+'</span></summary><article><p>'+body+'</p><a class="mono" href="'+url+'">'+link+'</a></article></details>');
}

const hero = document.querySelector('.hero');
const intro = document.querySelector('.intro');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let paused = motion.matches;
const studio = document.querySelector('.studio');
const letters = document.querySelector('.letters');
const easing = 'cubic-bezier(.18,.78,.2,1)';

// Left, top, width, height, stacking order, ink and optional phone coordinates.
// The two words share a baseline range but keep independent rhythms.
const layout = [
  [0,  143,147,211,3,'accent'],
  [140,208,140,184,4,'path'],
  [272,117,111,204,2,'black'],
  [376,177,137,185,4,'ascii'],
  [507,108,108,208,2,'secondary'],
  [608,171,138,187,3,'black'],
  [793,122,144,217,2,'outline', 40,414],
  [931,192,133,182,4,'path', 179,465],
  [1058,139,141,191,2,'black', 307,423]
];
const inks = ['accent','black','ascii','secondary','outline'];
const nameText = document.querySelector('h1').textContent.replace(/\s/g,'');
const lights = document.querySelector('#window-lights');
function wireWindow(panel,label) {
  const controls=lights.content.cloneNode(true);
  const [close,collapse,zoom]=controls.querySelectorAll('button');
  panel.querySelector('.bar').prepend(controls);
  close.setAttribute('aria-label','Close '+label);
  zoom.setAttribute('aria-label','Zoom '+label);
  zoom.setAttribute('aria-pressed',false);
  function minimize(value) {
    if(value) zoom.setAttribute('aria-pressed',false);
    panel.classList.toggle('compact',value);
    collapse.setAttribute('aria-label',(value?'Restore ':'Minimize ')+label);
    collapse.setAttribute('aria-expanded',!value);
  }
  close.onclick=e=>{
    panel.hidden=true;
    if(e.detail===0) document.querySelector('#reset').focus({preventScroll:true});
  };
  collapse.onclick=()=>minimize(!panel.classList.contains('compact'));
  zoom.onclick=()=>{
    const enlarge=zoom.getAttribute('aria-pressed')!=='true';
    if(enlarge) {
      minimize(false);
      panel.style.zIndex=++front;
      setZoomOrigin(panel);
    }
    zoom.setAttribute('aria-pressed',enlarge);
  };
  minimize(false);
  return ()=>{
    panel.hidden=false;
    minimize(false);
  };
}
const restoreBio = wireWindow(studio.querySelector('.role'),'bio.txt');
const restoreArt = wireWindow(studio.querySelector('.art'),'ASCII art');
const glyphs = layout.map(([x,y,w,h,z,initial,mx=x,my=y],index) => {
  const letter = nameText[index];
  const panel = document.createElement('div');
  panel.className='window letter'+([0,2,4,7].includes(index)?' tint':'');
  panel.style.cssText='--left:'+x+';--top:'+y+';--w:'+w+';--h:'+h+';--z:'+z+';--mx:'+mx+';--my:'+my;
  panel.innerHTML='<div class="bar"><span></span></div>'+
    '<button class="drawing" type="button" aria-label="Change style of '+letter+'"></button>';
  const label = panel.querySelector('span');
  const restore = wireWindow(panel,letter);
  const drawing = panel.querySelector('.drawing');
  const variants = nodes[letter] ? ['path',...inks] : inks;
  function render(style, animate=true) {
    drawing.dataset.style=style;
    drawing.innerHTML=specimen(letter,style,index);
    label.textContent=letter+'.'+(style==='ascii'?'ascii':style==='path'?'path':'glyph');
    if(animate && !paused) drawing.animate([
      {opacity:.25,translate:'0 18%'},{opacity:1,translate:'0 0'}
    ], {duration:360,easing});
  }
  drawing.onclick=()=>render(variants[(variants.indexOf(drawing.dataset.style)+1)%variants.length]);
  render(initial,false);
  letters.append(panel);
  return {panel,render,initial,restore};
});
hero.classList.add('ready');

const field=makeField(document.querySelector('.field'));
const canvas=document.querySelector('.art canvas');
const ctx=canvas.getContext('2d');
const shapes=['knot','loop','wave'];
let color, stamp, shape=0, yaw=0, pitch=.24, spin;
let elapsed=0, targetX=0, targetY=0, px=0, py=0;
function draw() {
  if(!stamp || !canvas.width || !canvas.height) return;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  drawKnot(ctx,stamp,shape+1,yaw,pitch);
}
function paintField() {
  field.paint(elapsed,px,py,color);
}
// Each chip remembers its shade. Keep the original inks shared with the intro.
const palette=studio.querySelector('.palette');
const shades=document.querySelector('#shades');
const theme=getComputedStyle(hero);
const baseInk=name=>theme.getPropertyValue('--'+name).trim();
const families=[
  {name:'Violet', index:2, tones:['#b49af6','#946bf4',baseInk('violet'),'#5b32c4','#402588']},
  {name:'Cornflower blue', index:1, tones:['#a9c9ef',baseInk('cornflower'),'#5088d5','#3466b0','#244579']},
  {name:'Sage green', index:1, tones:['#a6d2b7',baseInk('sage'),'#469b7b','#27785f','#185343']},
  {name:'Apricot', index:1, tones:['#ffcba2',baseInk('apricot'),'#f08a49','#cb602d','#934024']},
  {name:'Coral red', index:1, tones:['#f6a4a5',baseInk('coral'),'#da505e','#b83750','#84243e']},
  {name:'Ink black', index:4, tones:['#abb0bb','#828793','#60646e','#41434b',baseInk('black')]}
];
let activeInk;
function setInk(family,index=family.index) {
  activeInk=family;
  family.index=index;
  color=family.tones[index];
  family.button.style.setProperty('--swatch',color);
  for(const item of families) item.button.setAttribute('aria-pressed',item===family);
  hero.style.setProperty('--accent',color);
  // Pair pale swatches with a deeper letter and dark swatches with a lighter one.
  hero.style.setProperty('--secondary',family.tones[index<2?index+2:index-2]);
  hero.classList.toggle('film',color!==baseInk('violet'));
  if(!stamp) return;
  stamp=createStamp(ctx,color);
  draw();
  paintField();
}
function closeShades() {
  shades.hidden=true;
  activeInk.button.setAttribute('aria-expanded',false);
}
function swatch(label,ink) {
  const button=document.createElement('button');
  button.type='button';
  button.setAttribute('aria-label',label);
  button.style.setProperty('--swatch',ink);
  return button;
}
function toggleShades(family,keyboard) {
  const closing=family===activeInk && !shades.hidden;
  closeShades();
  if(closing) return;
  setInk(family);
  family.button.setAttribute('aria-expanded',true);
  shades.setAttribute('aria-label',family.name+' shades');
  shades.replaceChildren(...family.tones.map((ink,index)=>{
    const button=swatch(family.name+' shade '+(index+1)+' of 5',ink);
    button.setAttribute('aria-pressed',index===family.index);
    button.onclick=()=>{
      setInk(family,index);
      closeShades();
      family.button.focus({preventScroll:true});
    };
    return button;
  }));
  const rect=palette.getBoundingClientRect();
  const top=Math.max(0,hero.querySelector('header').getBoundingClientRect().bottom);
  shades.classList.toggle('below',rect.top-top<Math.max(rect.height,36)+10);
  palette.style.zIndex=++front;
  shades.hidden=false;
  if(keyboard) shades.children[family.index].focus({preventScroll:true});
}
for(const family of families) {
  const button=swatch(family.name,family.tones[family.index]);
  family.button=button;
  button.setAttribute('aria-expanded',false);
  button.setAttribute('aria-controls','shades');
  button.onclick=e=>toggleShades(family,e.detail===0);
  palette.insertBefore(button,shades);
}
setInk(families[0]);
palette.addEventListener('keydown',e=>{
  if(shades.hidden) return;
  if(e.key==='Escape') {
    e.stopPropagation();
    closeShades();
    activeInk.button.focus({preventScroll:true});
  } else if(shades.contains(e.target) && ['ArrowLeft','ArrowRight'].includes(e.key)) {
    e.preventDefault();
    const index=[...shades.children].indexOf(e.target);
    const count=shades.childElementCount;
    shades.children[(index+count+(e.key==='ArrowRight'?1:-1))%count].focus({preventScroll:true});
  }
});
function dismissShades(e) {
  if(!shades.hidden && (!palette.contains(e.target) || e.target.closest('.grip'))) closeShades();
}
document.addEventListener('pointerdown',dismissShades);
document.addEventListener('focusin',dismissShades);

// The intro has its own canvases. Size the hero and draw its first frame
// only when it becomes visible, after the opening prints have finished.
function startHero() {
  stamp=createStamp(ctx,color);
  new ResizeObserver(()=>{
    field.size();
    paintField();
  }).observe(hero);
  new ResizeObserver(([entry])=>{
    const {width,height}=entry.contentRect;
    const scale=Math.max(2,Math.min(3,window.devicePixelRatio));
    canvas.width=Math.round(width*scale);
    canvas.height=Math.round(height*scale);
    draw();
  }).observe(canvas);
  syncMotion();
}

function showShape(index) {
  shape=index;
  yaw=0;
  pitch=.24;
  document.querySelector('#filename').textContent=shapes[index]+'.ascii';
  canvas.setAttribute('aria-label','ASCII '+shapes[index]+'. Drag or use arrow keys to rotate. Press Enter to change shape.');
  draw();
}
showShape(0);
function cycle() {
  showShape((shape+1)%shapes.length);
  if(!paused) canvas.animate([{opacity:.1,scale:'.8'},{opacity:1,scale:'1'}],{duration:320,easing});
}
document.querySelector('#shape').onclick=cycle;
canvas.onpointerdown=e=>{
  if(!e.isPrimary || e.button!==0) return;
  spin=e;
  canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove=e=>{
  if(!spin || spin.pointerId!==e.pointerId) return;
  yaw+=(e.clientX-spin.clientX)*.042;
  pitch+=(e.clientY-spin.clientY)*.023;
  spin=e;
  draw();
};
canvas.onlostpointercapture=()=>spin=null;
canvas.onkeydown=e=>{
  if(e.key==='Enter') cycle();
  if(!e.key.startsWith('Arrow')) return;
  e.preventDefault();
  yaw+=e.key==='ArrowLeft'?-.5:e.key==='ArrowRight'?.5:0;
  pitch+=e.key==='ArrowUp'?-.2:e.key==='ArrowDown'?.2:0;
  draw();
};

// Only the title bars and grips capture dragging, leaving touch scrolling
// available over the glyphs, and the meter controls outside the drag stack.
const panels=[...studio.querySelectorAll('.window')];
const player=document.querySelector('.player');
let front=10;
const clamp=(n,low,high)=>Math.max(low,Math.min(n,high));
// Zoom outwards from the middle, inwards from the edges of the studio.
function setZoomOrigin(panel) {
  const x=panel.offsetLeft+(parseFloat(panel.style.getPropertyValue('--x'))||0);
  const y=panel.offsetTop+(parseFloat(panel.style.getPropertyValue('--y'))||0);
  const horizontal=clamp(x/(studio.clientWidth-panel.offsetWidth),0,1);
  const vertical=clamp(y/(studio.clientHeight-panel.offsetHeight),0,1);
  panel.style.transformOrigin=horizontal*100+'% '+vertical*100+'%';
}
// On touch, let the user choose a light before acting on a tiny target.
document.addEventListener('click',e=>{
  const group=e.target.closest('.lights');
  const previous=studio.querySelector('.lights.spread');
  previous?.classList.remove('spread');
  if(!group || group===previous || e.pointerType!=='touch') return;
  e.stopPropagation();
  const panel=group.closest('.window');
  panel.style.zIndex=++front;
  setZoomOrigin(panel);
  group.classList.add('spread');
},true);
function removeOffset(panel) {
  panel.style.removeProperty('--x');
  panel.style.removeProperty('--y');
  panel.style.removeProperty('z-index');
  panel.querySelector('.zoom')?.setAttribute('aria-pressed',false);
  panel.querySelector('.lights')?.classList.remove('spread');
}
function restorePositions() {
  closeShades();
  for(const panel of panels) removeOffset(panel);
  studio.classList.remove('moved');
  front=10;
}
new ResizeObserver(restorePositions).observe(studio);
for(const panel of panels) {
  const handle=panel.querySelector('.bar,.grip,.meter') || panel;
  let start;
  handle.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0 || e.target.closest('button')) return;
    start={
      x:e.clientX-(parseFloat(panel.style.getPropertyValue('--x'))||0),
      y:e.clientY-(parseFloat(panel.style.getPropertyValue('--y'))||0),
      left:-panel.offsetLeft, top:-panel.offsetTop,
      right:studio.clientWidth-panel.offsetLeft-panel.offsetWidth,
      bottom:studio.clientHeight-panel.offsetTop-panel.offsetHeight
    };
    handle.setPointerCapture(e.pointerId);
  };
  handle.onpointermove=e=>{
    if(!start || !handle.hasPointerCapture(e.pointerId)) return;
    if(!start.dragging) {
      start.dragging=true;
      studio.classList.add('moved');
      if(panel!==player) panel.style.zIndex=++front;
    }
    panel.style.setProperty('--x',clamp(e.clientX-start.x,start.left,start.right)+'px');
    panel.style.setProperty('--y',clamp(e.clientY-start.y,start.top,start.bottom)+'px');
    if(panel.querySelector('.zoom[aria-pressed=true]')) setZoomOrigin(panel);
  };
  handle.onlostpointercapture=()=>start=null;
  handle.ondblclick=e=>{ if(!e.target.closest('button')) removeOffset(panel) };
  panel.onfocusin=()=>{
    if(panel!==player && studio.classList.contains('moved')) panel.style.zIndex=++front;
  };
}
studio.addEventListener('keydown',e=>{if(e.key==='Escape') restorePositions()});

const meter=document.querySelector('.meter');
const bars=Array.from({length:13},()=>meter.appendChild(document.createElement('i')));
hero.onpointermove=e=>{
  if(paused || e.pointerType!=='mouse') return;
  const bounds=hero.getBoundingClientRect();
  targetX=(e.clientX-bounds.left)/bounds.width-.5;
  targetY=(e.clientY-bounds.top)/bounds.height-.5;
};
hero.onpointerleave=()=>targetX=targetY=0;
function positionLayers() {
  const scale=Math.min(1,studio.clientWidth/1100);
  panels.forEach((layer,i)=>{
    const rate=i%2===0?7:-5;
    const drift=layer===player?0:Math.sin(elapsed*1.2+i*1.53)*2.4;
    layer.style.setProperty('--dx',(px*rate*scale).toFixed(2)+'px');
    layer.style.setProperty('--dy',((py*rate+drift)*scale).toFixed(2)+'px');
  });
}
let last, frameId, visible=false, nextPaint=0;
function frame(now) {
  const dt=last?Math.min((now-last)/1000,.06):0;
  last=now;
  elapsed+=dt;
  const ease=1-Math.exp(-dt*5);
  px+=(targetX-px)*ease;
  py+=(targetY-py)*ease;
  positionLayers();
  if(now>=nextPaint) {
    paintField();
    bars.forEach((bar,i)=>{
      const value=.18+.72*Math.abs(Math.cos(i*.49+elapsed*3.6)*Math.sin(i*.24-elapsed*2.4));
      bar.style.transform='scaleY('+value+')';
    });
    if(!spin) draw();
    nextPaint=now+1000/30;
  }
  if(!spin) yaw+=dt*.84;
  frameId=requestAnimationFrame(frame);
}
const pause=document.querySelector('#pause');
function syncMotion() {
  cancelAnimationFrame(frameId);
  last=0;
  if(visible && !paused && !intro.open) frameId=requestAnimationFrame(frame);
  hero.classList.toggle('paused',paused);
  hero.classList.toggle('offscreen',!visible || intro.open);
  pause.setAttribute('aria-label',paused?'Play motion':'Pause motion');
  if(paused) {
    for(const animation of hero.getAnimations({subtree:true})) {
      if(!animation.animationName) animation.cancel();
    }
  }
}
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  syncMotion();
}).observe(hero);
pause.onclick=()=>{ paused=!paused; syncMotion() };
motion.addEventListener('change',()=>{ paused=motion.matches; syncMotion() });
syncMotion();

// Milliseconds from the first title bar. Alternate across the two words,
// then bring up the tools around them. Remix uses a shorter cadence.
const entrances=[
  // c    a    l    v    i    n    p    u    n    palette knot bio  controls
  [ 275, 745, 410,   0, 540, 875, 145, 615, 345, 1130, 985, 1270, 1420],
  [ 465, 165, 805, 580,   0, 325, 655, 245, 910, 1010, 1125, 1290, 1420]
];
let sequence=0;
function assemble(start=0) {
  const beats=entrances[sequence++%entrances.length];
  const pace=start ? 1 : .48;
  const effects=[];
  let settled=start;
  function play(element,frames,delay,duration,easing='linear') {
    for(const effect of element.getAnimations()) effect.cancel();
    effects.push(element.animate(frames,{delay,duration,easing,fill:'backwards'}));
    settled=Math.max(settled,delay+duration);
  }
  panels.forEach((panel,i)=>{
    if(panel===player && !start) return;
    const delay=start+beats[i]*pace;
    if(!panel.querySelector('.bar')) {
      // The palette and transport are single horizontal strips.
      play(panel,[
        {visibility:'hidden',clipPath:'inset(-8px 50%)'},
        {visibility:'visible',clipPath:'inset(-8px)'}
      ],delay,245*pace,'cubic-bezier(.2,.8,.25,1)');
      return;
    }
    // Restore the title bar at its actual size, unroll the paper, then
    // draw the contents in scan lines without scaling the type.
    const folded='calc(var(--title) + 2 * var(--border))';
    play(panel,[
      {visibility:'hidden',height:folded,easing:'step-end'},
      {visibility:'visible',height:folded,offset:.01},
      {height:folded,offset:.18,easing:'cubic-bezier(.22,.66,.2,1)'},
      {height:'var(--open-height)'}
    ],delay,285*pace);
    play(panel.lastElementChild,[
      {clipPath:'inset(0 0 100% 0)'},
      {clipPath:'inset(0)'}
    ],delay+175*pace,165*pace,'steps(9)');
  });
  if(start) {
    const fade='cubic-bezier(.32,0,.25,1)';
    // Fade back to the field's underlying CSS opacity. Both rows of links
    // start together only once the field has reached full strength.
    play(hero.querySelector('.field'),[{opacity:0,offset:0}],settled,900,fade);
    const corners=settled;
    for(const bar of hero.querySelectorAll('header,.baseline')) {
      play(bar,[{opacity:0,visibility:'hidden'},{opacity:1,visibility:'visible'}],corners,1200,fade);
    }
  }
  return effects;
}
function openPortfolio() {
  if(paused || (location.hash && location.hash!=='#top')) {
    startHero();
    return;
  }
  if(!intro.showModal || !window.Path2D || window.scrollY>0) {
    assemble();
    startHero();
    return;
  }
  playIntro(intro,color,assemble,startHero);
  syncMotion();
}
let mix=0;
function arrange(remix) {
  if(!remix) {
    // A reset can interrupt a remix. Leave the looping CSS textures alone.
    for(const effect of studio.getAnimations({subtree:true})) {
      if(!effect.animationName && !effect.transitionProperty) effect.cancel();
    }
  }
  restorePositions();
  restoreBio();
  restoreArt();
  mix=remix?mix+1:0;
  glyphs.forEach(({panel,initial,render,restore},i)=>{
    restore();
    render(remix?inks[(i*3+mix)%inks.length]:initial,false);
    // Keep the knot clear of the n and alternate high/low title bars.
    const amount = i===5 ? .55 : 1.65;
    const shift = remix ? Math.sin(i*1.85+mix*2)*amount : 0;
    panel.style.setProperty('--shift',shift.toFixed(2)+'cqw');
  });
  showShape(mix%shapes.length);
  if(remix && !paused) assemble();
}
document.querySelector('#reset').onclick=()=>arrange(false);
document.querySelector('#remix').onclick=()=>arrange(true);
openPortfolio();
