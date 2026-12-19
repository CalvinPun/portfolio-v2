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
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let paused = motion.matches;
const heading = document.querySelector('h1');
const nameText = heading.textContent;
heading.setAttribute('aria-label', nameText);
const letters = [...nameText].map((letter, index) => {
  const span = document.createElement('span');
  span.textContent = letter === ' ' ? '\u00a0' : letter;
  span.setAttribute('aria-hidden', 'true');
  span.dataset.glyph = '#+%x:@ *=M'[index];
  return span;
});
heading.replaceChildren(...letters);

function rollName(event) {
  if (paused || motion.matches || heading.getAnimations({subtree:true}).length) return;
  letters.forEach((letter, index) => {
    const rest = { transform: 'translateY(0)' };
    const glyph = { transform: 'translateY(100%)' };
    // On hover, scroll each letter out and back without a sudden text swap.
    const frames = event ? [rest, glyph, rest] : [glyph, rest];
    letter.animate(frames, {
      duration: event ? 560 : 420,
      delay: 38 * index,
      fill: 'backwards',
      easing: event ? 'ease-in-out' : 'cubic-bezier(.2,.75,.24,1)'
    });
  });
}
heading.addEventListener('pointerenter', rollName);
rollName();

// Outline coordinates and the corresponding control handles.
const glyphs = {
  C: {
    path: 'M107 49C102 29 86 19 64 19C34 19 17 39 17 69C17 100 35 119 64 119C87 119 102 107 107 87H92C87 99 79 106 64 106C44 106 32 92 32 69C32 47 44 32 64 32C79 32 88 38 92 49Z',
    handles:[[64,19,34,19,86,19],[17,69,17,39,17,100],[64,119,35,119,87,119],[32,69,32,47,32,92],[107,49],[92,49],[107,87],[92,87],[64,106],[64,32]]
  },
  P: {
    path: 'M28 119V19H70C95 19 107 32 107 51C107 71 93 84 70 84H43V119ZM43 32V71H70C85 71 92 64 92 51C92 39 85 32 70 32Z',
    handles:[[28,119],[28,19],[70,19,95,19],[107,51,107,32,107,71],[70,84,93,84],[43,84],[43,119],[43,32],[43,71],[70,71],[92,51,92,39,92,64],[70,32]]
  }
};
function showLetter(name) {
  const glyph = glyphs[name];
  const outline = document.querySelector('#outline');
  document.querySelector('#glyph-label').textContent = name + '.glyph';
  let markup = '<path fill="var(--paper)" fill-rule="evenodd" stroke-width="1.2" d="'+glyph.path+'"/>';
  for(const [x,y,...points] of glyph.handles) {
    for(let i=0;i<points.length;i+=2) {
      const a=points[i], b=points[i+1];
      markup += '<path stroke-width=".8" d="M'+x+' '+y+'L'+a+' '+b+'"/><circle cx="'+a+'" cy="'+b+'" r="2.1" fill="white"/>';
    }
    markup += '<rect x="'+(x-2)+'" y="'+(y-2)+'" width="4" height="4" fill="var(--accent)"/>';
  }
  outline.innerHTML=markup;
}
showLetter('C');
const letterButton = document.querySelector('#letter');
letterButton.onclick = () => {
  showLetter(document.querySelector('#glyph-label').textContent==='C.glyph' ? 'P' : 'C');
  if (!paused) letterButton.querySelector('svg').animate([{transform:'rotate(-180deg)'},{transform:'rotate(0)'}],{duration:300});
};

const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const butterfly = makeButterfly();
const filenames = ['monarch','trefoil','infinity','wave-ring'];
const swatches = document.querySelectorAll('.palette button');
let stamp, shape = 0, yaw = 0, pitch = 0, elapsed = 0, flapTime = -1;

function draw() {
  ctx.clearRect(0,0,canvas.width,canvas.height);
  if(shape===0) {
    const phase = Math.min(1,(elapsed-flapTime)/.8);
    const pulse = Math.sin(phase*Math.PI*2)**2 * (1-phase);
    butterfly(ctx,stamp,elapsed,yaw,pitch,pulse);
  } else {
    drawKnot(ctx,stamp,shape,yaw,pitch+.24);
  }
}
function setColor(button) {
  const ink = button.style.getPropertyValue('--swatch');
  hero.style.setProperty('--accent',ink);
  for (const item of swatches) item.setAttribute('aria-pressed',item===button);
  stamp = createStamp(ctx,ink);
  draw();
}
for (const button of swatches) button.onclick = () => setColor(button);
setColor(document.querySelector('.palette [aria-pressed=true]'));

new ResizeObserver(([entry]) => {
  const {width,height} = entry.contentRect;
  const scale = Math.min(3,Math.max(2,window.devicePixelRatio));
  canvas.width = Math.round(width*scale);
  canvas.height = Math.round(height*scale);
  draw();
}).observe(canvas);

function showShape(index) {
  shape = index;
  yaw = pitch = 0;
  const file = filenames[index];
  document.querySelector('#filename').textContent = file+'.ascii';
  canvas.setAttribute('aria-label','ASCII '+file+'. Drag or use arrow keys to rotate. Press Enter to change shape.');
  draw();
}
showShape(0);
function cycle() {
  showShape((shape+1)%filenames.length);
  if (!paused) canvas.animate([{opacity:.15,transform:'scale(.92)'},{opacity:1,transform:'scale(1)'}],
    {duration:340,easing:'cubic-bezier(.15,.75,.27,1)'});
}
document.querySelector('#shape').onclick = cycle;

let drag;
canvas.onpointerenter = e => {
  if (!paused && e.pointerType==='mouse' && elapsed-flapTime>.9) flapTime=elapsed;
};
canvas.onpointerdown = e => {
  if(!e.isPrimary || e.button!==0) return;
  drag = e;
  canvas.setPointerCapture(e.pointerId);
  if (!paused && elapsed-flapTime>.4) flapTime=elapsed;
};
canvas.onpointermove = e => {
  if(!drag || drag.pointerId!==e.pointerId) return;
  yaw+=(e.clientX-drag.clientX)*.026;
  pitch+=(e.clientY-drag.clientY)*.012;
  drag=e;
  if (paused) draw();
};
canvas.onlostpointercapture = () => drag=null;
canvas.onkeydown = e => {
  if(e.key==='Enter') cycle();
  if(!e.key.startsWith('Arrow')) return;
  e.preventDefault();
  yaw+=e.key==='ArrowLeft'?-.5:e.key==='ArrowRight'?.5:0;
  pitch+=e.key==='ArrowUp'?-.2:e.key==='ArrowDown'?.2:0;
  draw();
};

// Keep the window controls reachable after dragging or resizing the stage.
const studio = document.querySelector('.studio');
const layers = [...studio.querySelectorAll('.glyph,.art,.palette,.cursor')];
const reset = studio.querySelector('.reset');
const positions = [];
let restoring;
function resetLayout(animate) {
  clearTimeout(restoring);
  if (animate && !paused) {
    studio.classList.add('restoring');
    restoring = setTimeout(()=>studio.classList.remove('restoring'),400);
  }
  for (const restore of positions) restore();
  studio.classList.remove('moved');
  reset.hidden = true;
}
reset.onclick = () => resetLayout(true);
studio.addEventListener('keydown',event=>{
  if (event.key==='Escape') resetLayout(true);
});
new ResizeObserver(()=>resetLayout(false)).observe(studio);

function bringForward(panel) {
  if (panel.classList.contains('palette')) return;
  for (const item of studio.querySelectorAll('.art,.glyph')) {
    item.style.zIndex = item===panel ? 2 : 1;
  }
}
const clamp = (x,lo,hi) => Math.max(lo,Math.min(x,hi));
for (const panel of studio.querySelectorAll('.window')) {
  const handle = panel.querySelector('.bar,.grip');
  let start, x=0, y=0;
  function position(left,top) {
    x=clamp(left,-panel.offsetLeft,studio.clientWidth-panel.offsetWidth-panel.offsetLeft);
    y=clamp(top,-panel.offsetTop,studio.clientHeight-panel.offsetHeight-panel.offsetTop);
    panel.style.setProperty('--x',x+'px');
    panel.style.setProperty('--y',y+'px');
  }
  positions.push(() => {
    panel.style.zIndex='';
    position(0,0);
  });
  handle.onpointerdown = e => {
    if (!e.isPrimary || e.button!==0 || e.target.closest('button')) return;
    studio.classList.remove('restoring');
    handle.setPointerCapture(e.pointerId);
    start={x:e.clientX-x,y:e.clientY-y};
  };
  handle.onpointermove = e => {
    if (!start || !handle.hasPointerCapture(e.pointerId)) return;
    bringForward(panel);
    studio.classList.add('moved');
    reset.hidden=false;
    position(e.clientX-start.x,e.clientY-start.y);
  };
  handle.onlostpointercapture = () => start=null;
  handle.ondblclick = e => {
    if(!e.target.closest('button')) resetLayout(true);
  };
  panel.onfocusin = () => {
    if(!reset.hidden) bringForward(panel);
  };
}

let targetX=0,targetY=0,px=0,py=0;
hero.onpointermove = e => {
  if(e.pointerType!=='mouse' || paused) return;
  const bounds = hero.getBoundingClientRect();
  targetX = (e.clientX-bounds.left)/bounds.width-.5;
  targetY = (e.clientY-bounds.top)/bounds.height-.5;
};
hero.onpointerleave = () => targetX=targetY=0;
function parallax(dt) {
  if (Math.abs(targetX-px)+Math.abs(targetY-py)<.001) return;
  const ease=1-Math.exp(-dt*6);
  px+=(targetX-px)*ease;
  py+=(targetY-py)*ease;
  layers.forEach((layer,i) => {
    const speed=[-14,8,21,66][i];
    layer.style.setProperty('--dx',(px*speed).toFixed(2)+'px');
    layer.style.setProperty('--dy',(py*speed).toFixed(2)+'px');
  });
}

let last, frameId, visible=false;
function frame(now) {
  const dt=last ? Math.min((now-last)/1000,.06) : 0;
  last=now;
  elapsed+=dt;
  if(!drag && shape) yaw+=dt*.48;
  parallax(dt);
  draw();
  frameId=requestAnimationFrame(frame);
}
const pause = document.querySelector('#pause');
function syncMotion() {
  cancelAnimationFrame(frameId);
  last=0;
  if(visible && !paused) frameId=requestAnimationFrame(frame);
  hero.classList.toggle('paused',paused);
  pause.title=paused?'Play animation':'Pause animation';
  pause.setAttribute('aria-label',pause.title);
  if(paused) hero.getAnimations({subtree:true}).forEach(animation=>animation.cancel());
}
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  syncMotion();
}).observe(studio);
pause.onclick=()=>{ paused=!paused; syncMotion() };
motion.addEventListener('change',()=>{ paused=motion.matches; syncMotion() });
syncMotion();

if(!paused) {
  layers.forEach((layer,i) => layer.animate([
    { opacity:0, translate:'0 22px', scale:'.96' },
    { opacity:1, translate:'0 0', scale:'1' }
  ],{duration:640,delay:90*i,fill:'backwards',easing:'cubic-bezier(.18,.8,.22,1)'}));
}
