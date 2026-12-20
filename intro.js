// Key poses across the intro. Each point describes a patch of type on a
// 100 × 100 sheet: center x/y, horizontal/vertical radii, ink density.
// The thin curl recedes as the heavier arc rolls up from the right.
const ribbonPoses=[
  // Upper curl
  [[70, 7,10,23, 3],[70, 9, 8,29, 2],[70,14, 4,29, 2],[70,18, 0, 0, 0]],
  [[64,29,16,16, 4],[66,35,12,15, 2],[70,41, 4,11, 1],[70,42, 0, 0, 0]],
  [[47,48,17,24, 5],[48,53,19,14, 2],[54,56, 9,11, 1],[55,59, 0, 0, 0]],
  // Broad arc
  [[102,47,22,14,14],[87,56,20,13,14],[62,59,16,13,14],[45,54,16,16,14],[32,27,14,20,13],[29,10,13,17,14],[29,-1,13,17,14]],
  [[ 84,53,14, 6, 3],[83,59,13,11,10],[65,68,18,11, 6],[46,65,22,13,12],[33,46,18,17, 7],[27,30,14,19, 5],[25,21,13,17, 4]],
  [[ 40,63,16,21,10],[39,78,17,26, 4],[50,83,16,18, 6],[51,79,20,18,10],[27,63,21,23,10],[20,48,18,22,11],[17,41,16,23,10]],
  [[ 39,86,20,22,16],[36,98,18,18,14],[50,96,18,17,15],[42,95,20,18,13],[21,81,19,23, 7],[11,70,19,20, 9],[ 6,62,17,21,10]],
  // Lower left lobe and trailing edge
  [[24,79, 8,11, 5],[15,74,15,15,14],[ 0,79,22,15,13],[-1,74,20,15,13],[ 9,66,14,14,13],[ 4,86,10,22, 6],[-4,82,15,23, 6]],
  [[34,96,10,16, 5],[21,94,14,20, 6],[14,97,23,10, 4],[17,93,23,13, 5],[33,94,22,16, 4],[42,98,19,19, 3],[47,93,21,22, 3]],
  // Thin strand entering from the right
  [[114,49, 0, 0,0],[106,52,13,10,2],[91,57,24, 9,6],[86,58,27,11,4],[91,51,24, 9,6],[96,47,19,13,5],[96,46,20,12,5]],
  [[114,52, 0, 0,0],[100,52, 9, 8,2],[76,62,14, 9,4],[66,65,22,12,3],[66,62,20,13,3],[75,59,24,10,5],[72,58,21,14,5]],
  [[114,60, 0, 0,0],[106,64, 0, 0,0],[78,69, 0, 0,0],[57,78,13,12,2],[49,77,20,14,3],[54,76,19,14,3],[54,74,18,14,3]]
];

function makeRibbon(sheet,accent) {
  const width=sheet.clientWidth, height=sheet.clientHeight;
  const scale=Math.min(devicePixelRatio,2,Math.sqrt(3200000/(width*height)));
  sheet.width=Math.round(width*scale);
  sheet.height=Math.round(height*scale);
  const ctx=sheet.getContext('2d');
  // Stamp only cells that change. Integer device pixels keep the tiny letters
  // registered without shaping and repainting a screen of text every frame.
  const ramp='.,,--^+*111ooo';
  const strip=document.createElement('canvas');
  const brush=strip.getContext('2d');
  const font=Math.max(12,Math.min(width,height)/30)*scale+'px Menlo,Consolas,monospace';
  brush.font=font;
  const dx=Math.ceil(brush.measureText('0').width), dy=dx*2;
  strip.width=dx*ramp.length;
  strip.height=dy;
  brush.font=font;
  brush.textBaseline='middle';
  brush.textAlign='center';
  brush.fillStyle=accent;
  brush.globalAlpha=.29;
  for(let i=0;i<ramp.length;i++) brush.fillText(ramp[i],(i+.5)*dx,dy/2);
  const columns=Math.ceil(sheet.width/dx), rows=Math.ceil(sheet.height/dy);
  const field=new Float32Array(columns*rows);
  const previous=new Int8Array(field.length).fill(-1);

  return (time,progress)=>{
    field.fill(0);
    const pose=progress*6;
    const index=Math.floor(pose), t=pose-index;
    for(const track of ribbonPoses) {
      if(index>=track.length-1) continue;
      // Match the velocity on either side of each pose so the ribbon
      // doesn't abruptly change direction halfway through a C.
      const a=track[index], prev=track[index-1] || a;
      const b=track[index+1];
      const next=track[index+2] || b;
      const [cx,cy,rx,ry,ink]=a.map((n,i)=>
        n+(b[i]-n)*t*t*(3-2*t)+.5*t*(1-t)*((1-t)*(b[i]-prev[i])-t*(next[i]-n)));
      if(rx<=0 || ry<=0 || ink<=0) continue;
      for(let y=0;y<rows;y++) {
        const dy=((y+.5)*100/rows-cy)/ry;
        if(Math.abs(dy)>=1) continue;
        for(let x=0;x<columns;x++) {
          const dx=((x+.5)*100/columns-cx)/rx;
          const density=1-dx*dx-dy*dy;
          if(density<=0) continue;
          const i=y*columns+x;
          field[i]=Math.max(field[i],ink*density);
        }
      }
    }
    for(let y=0;y<rows;y++) for(let x=0;x<columns;x++) {
      const i=y*columns+x, tone=field[i];
      if(!tone && previous[i]===-1) continue;
      const grain=.9*Math.sin(x*13.7+y*4.3+time*7);
      const level=tone ? Math.max(0,Math.min(ramp.length-1,Math.floor(tone+grain))) : -1;
      if(ramp[level]===ramp[previous[i]]) continue;
      if(previous[i]!==-1) ctx.clearRect(x*dx,y*dy,dx,dy);
      if(level!==-1) ctx.drawImage(strip,level*dx,0,dx,dy,x*dx,y*dy,dx,dy);
      previous[i]=level;
    }
  };
}

// Pair each print with its own moving border, always on the same 180-unit square.
function makeTile(tile,accent) {
  const sheet=tile.querySelector('canvas');
  const ctx=sheet.getContext('2d');
  const mark=new Path2D(outlines.c);
  const palette=getComputedStyle(tile);
  const [paper,ink,blue,orange,coral]=['paper','ink','cornflower','apricot','coral']
    .map(name=>palette.getPropertyValue('--'+name).trim());
  // Keep all 18 rows inside a 4096 px texture, including on Retina screens.
  const size=Math.min(216,Math.ceil(tile.clientWidth*devicePixelRatio));
  const scale=size/196;

  function rim(color,weight=3,inset=0) {
    ctx.strokeStyle=color;
    ctx.lineWidth=weight;
    ctx.strokeRect(inset,inset,180-2*inset,180-2*inset);
  }
  function shadow(color,depth) {
    ctx.fillStyle=color;
    ctx.fillRect(180,depth,depth,180);
    ctx.fillRect(depth,180,180,depth);
  }
  function corners(color,size) {
    ctx.fillStyle=color;
    for(const x of [0,180]) for(const y of [0,180]) {
      ctx.fillRect(x-size/2,y-size/2,size,size);
    }
  }
  function marquee(t,color,dash,space) {
    ctx.setLineDash([dash,space]);
    ctx.lineDashOffset=-t*(dash+space);
    rim(color,6,2);
    ctx.setLineDash([]);
  }
  function brackets(color,length) {
    ctx.strokeStyle=color;
    ctx.lineWidth=6;
    ctx.translate(90,90);
    ctx.beginPath();
    for(let i=0;i<4;i++) {
      ctx.moveTo(-88,-88+length);
      ctx.lineTo(-88,-88);
      ctx.lineTo(-88+length,-88);
      ctx.rotate(Math.PI/2);
    }
    ctx.stroke();
  }

  function fill(color) {
    ctx.fillStyle=color;
    ctx.fill(mark);
  }
  function outline(color,weight=3) {
    ctx.lineWidth=weight;
    ctx.strokeStyle=color;
    ctx.stroke(mark);
  }
  function screen(t,color,round=false) {
    ctx.clip(mark);
    ctx.fillStyle=color;
    ctx.beginPath();
    for(let y=0;y<=148;y+=8) for(let x=0;x<=128;x+=8) {
      const s=5.5+2.5*Math.sin(y*.05+x*.03-t*4);
      if(round) {
        ctx.moveTo(x+s*.55,y);
        ctx.arc(x,y,s*.55,0,2*Math.PI);
      } else ctx.rect(x-s/2,y-s/2,s,s);
    }
    ctx.fill();
  }
  function lines(t,angle,base,color) {
    fill(base);
    outline(ink,2);
    ctx.clip(mark);
    ctx.rotate(angle);
    ctx.fillStyle=color;
    for(let x=-160+t*10;x<200;x+=10) ctx.fillRect(x,-160,4,360);
  }
  // Render the tiny type once, before playback reaches the two text prints.
  function typeset(color,text) {
    const texture=document.createElement('canvas');
    texture.width=Math.ceil(140*scale);
    texture.height=Math.ceil(168*scale);
    const brush=texture.getContext('2d');
    brush.scale(scale,scale);
    brush.fillStyle=color;
    brush.font='bold 14px Menlo,monospace';
    for(let y=12;y<=168;y+=12) brush.fillText(text,0,y);
    return t=>{
      ctx.clip(mark);
      ctx.drawImage(texture,0,t*12-12,140,168);
    };
  }
  function copies(dx,dy,color) {
    for(let i=2;i>=-2;i--) {
      ctx.save();
      ctx.translate(i*dx,i*dy);
      fill(i===-2 ? color : paper);
      outline(i===-2 ? accent : ink,2.5);
      ctx.restore();
    }
  }
  const symbols=typeset(accent,'+*o1+*o1+*o1+*o1');
  const prints=[
    [t=>{ shadow(accent,3+3*t); rim(accent); rim(accent,2,8); },
     t=>screen(t,accent)],
    [t=>{ rim(accent,2); brackets(accent,24+58*t); },
     t=>{
      ctx.clip(mark);
      ctx.fillStyle=accent;
      for(let y=0;y<148;y+=8) ctx.fillRect(0,y,128,5+2*Math.sin(y*.06-t*5));
    }],
    [t=>{ rim(orange,10,4); marquee(t,ink,5,11); },
     t=>lines(t,.7,orange,ink)],
    [t=>{
      rim(ink);
      ctx.translate(6-10*t,6-10*t);
      rim(blue,4);
    }, t=>{
      ctx.translate(-8+8*t,4-4*t);
      fill(blue);
      ctx.translate(14-14*t,-8+8*t);
      outline(ink,4);
    }],
    [t=>{ rim(blue); corners(accent,10+4*t); },
     t=>{
      outline(blue);
      ctx.setLineDash([80,36]);
      ctx.lineDashOffset=-t*116;
      outline(ink);
      ctx.fillStyle=accent;
      for(const [x,y] of [[116,57],[66,40],[34,74],[66,108],[116,91],[66,128],[11,74],[66,20]]) {
        ctx.fillRect(x-4,y-4,8,8);
      }
    }],
    [t=>{ rim(ink,2,9); marquee(t,ink,3,5); },
     typeset(ink,'0101010101010101')],
    [t=>{ marquee(1-t,accent,14,10); corners(coral,10); },
     t=>symbols(1-t)],
    [t=>{ shadow(ink,6*t); rim(accent,8,2); },
     t=>{
      ctx.fillStyle=accent;
      ctx.fillRect(-14,-4,156,156);
      ctx.translate(64,74);
      ctx.scale(.91+.15*t,.91+.15*t);
      ctx.translate(-64,-74);
      fill(paper);
    }],
    [t=>{
      rim(ink,3);
      ctx.fillStyle=coral;
      ctx.fillRect(-3,172-172*t,186,8);
    }, t=>{
      const edge=152-t*156;
      ctx.fillStyle=coral;
      ctx.fillRect(-14,-4,156,edge+4);
      fill(paper);
      ctx.beginPath();
      ctx.rect(-14,edge,156,156);
      ctx.clip();
      fill(ink);
    }],
    [t=>{ ctx.lineCap='round'; marquee(t,ink,.1,10.9); },
     t=>screen(t,ink,true)],
    [t=>{ rim(blue,10,4); marquee(t,ink,10,10); corners(ink,8); },
     t=>{
      fill(blue);
      ctx.clip(mark);
      ctx.fillStyle=ink;
      for(let y=0;y<15;y++) for(let x=-2;x<13;x+=2) {
        ctx.fillRect((x+y%2+t)*10,y*10,10,10);
      }
    }],
    [t=>{ shadow(blue,6); rim(accent,6,2); rim(accent,2,6+5*t); },
     t=>lines(t,-.7,accent,paper)],
    [t=>{
      for(let i=-1;i<=1;i++) {
        ctx.save();
        ctx.translate(i*t*6,0);
        rim(i ? ink : accent,2);
        ctx.restore();
      }
    },t=>copies(6*t,0,paper)],
    [t=>{
      rim(ink);
      ctx.translate(-6,6*t);
      rim(orange,3);
    },t=>copies(6,-4*t,orange)],
    [t=>{ rim(coral,7,2); brackets(ink,78-60*t); },
     t=>{
      fill(orange);
      ctx.clip(mark);
      ctx.fillStyle=ink;
      for(let x=0;x<128;x+=8) ctx.fillRect(x,0,8*t,148);
    }],
    [t=>{
      rim(blue,2);
      corners(ink,8);
      ctx.fillStyle=blue;
      ctx.fillRect(0,24+t*132,180,2);
      ctx.fillRect(144-t*108,0,2,180);
    },()=>{
      outline(ink,3);
    }],
    [t=>{ shadow(accent,6*t); rim(ink,4); corners(accent,9); },
     t=>copies(-6*t,4*t,accent)],
    [t=>{ rim(accent,3); rim(ink,2,10*(1-t)); },
     t=>copies(-6*(1-t),4*(1-t),paper)]
  ];
  // Preprint one row per design. The compositor advances the square at up
  // to 120 Hz without asking the ribbon's draw loop to rasterize each C.
  const beat=100, columns=12;
  sheet.width=size*columns;
  sheet.height=size*prints.length;
  sheet.style.width=columns*100+'%';
  sheet.style.height=prints.length*100+'%';
  const frames=[];
  prints.forEach(([frame,letter],row)=>{
    for(let column=0;column<columns;column++) {
      const t=column/columns;
      ctx.setTransform(scale,0,0,scale,column*size+8*scale,row*size+8*scale);
      ctx.fillStyle=paper;
      ctx.fillRect(0,0,180,180);
      ctx.save();
      frame(t);
      ctx.restore();
      ctx.save();
      ctx.translate(26,16);
      letter(t);
      ctx.restore();
      frames.push({
        transform:'translate('+(-100*column/columns)+'%,'+(-100*row/prints.length)+'%)',
        easing:'step-end'
      });
    }
  });
  frames.push(frames.at(-1)); // Hold the last frame for the same interval.
  const duration=beat*prints.length;
  return {duration,play:()=>sheet.animate(frames,{duration})};
}

// The center line keeps its original 60-unit cells. The selected cell is
// also the starting rectangle of the window that opens onto the hero.
function monoWord() {
  const strokes={
    p:'M10 24 V92 M10 49 C10 15 51 15 51 49 S10 83 10 49 Z',
    o:'M51 49 C51 15 9 15 9 49 S51 83 51 49 Z',
    r:'M9 24 H22 V74 M22 49 Q22 24 46 24 H51 M9 74 H43',
    t:'M9 24 H51 M25 9 V59 Q25 74 40 74 H51',
    f:'M9 24 H50 M23 74 V17 Q23 3 38 3 H51 M9 74 H45',
    l:'M10 3 H27 V59 Q27 74 42 74 H50',
    i:'M10 24 H31 V74 M9 74 H50'
  };
  return [...'portfolio'].map((letter,index)=>{
    let cell='<path d="'+strokes[letter]+'"/>';
    if(letter==='i') cell+='<circle cx="31" cy="2" r="6.8" stroke="none" fill="currentColor"/>';
    if(index===5) {
      cell+='<g class="selection" opacity="0">'+
        '<rect x="-3" y="-10" width="66" height="118" stroke="none"/>'+
        '<path d="'+strokes.o+'" fill="none"/></g>';
    }
    return '<g transform="translate('+(index*60+2)+' 0) scale(.94 1)">'+cell+'</g>';
  }).join('');
}

// A five-column terminal alphabet with the same baseline as the vector row.
function bitmapWord() {
  const glyphs={
    p:['11110','10001','10001','10001','11110','10000','10000'],
    o:['01110','10001','10001','10001','01110'],
    r:['10110','11001','10000','10000','10000'],
    t:['01000','11110','01000','01000','01001','00110'],
    f:['00110','01001','11110','01000','01000','01000','01000'],
    l:['01100','00100','00100','00100','00100','00100','01110'],
    i:['00100','00000','01100','00100','00100','00100','01110']
  };
  let path='';
  [...'portfolio'].forEach((letter,i)=>{
    const rows=glyphs[letter];
    const y=74-(rows.length-(letter==='p'?2:0))*10;
    rows.forEach((row,j)=>{
      for(let x=0;x<5;x++) if(row[x]==='1') path+='M'+(5+i*60+x*10)+' '+(y+j*10)+'h10v10h-10Z';
    });
  });
  return '<path d="'+path+'"/>';
}

function portfolioRows() {
  const word='<text x="4" y="76" textLength="532" lengthAdjust="spacingAndGlyphs">portfolio</text>';
  return [
    ['light',word],['italic',word],['bitmap',bitmapWord()],['mono-print',monoWord()],
    ['serif',word],['outline',word],['heavy',word]
  ].map(([face,content])=>'<svg class="'+face+'" viewBox="0 -13 540 124">'+content+'</svg>').join('');
}

function playIntro(dialog,accent,assemble,onClose) {
  const paper=dialog.querySelector('.intro-sheet');
  const sheet=paper.querySelector('.ribbon');
  const tile=paper.querySelector('.tile');
  const stack=paper.querySelector('.type-stack');
  const popup=dialog.querySelector('.window');
  paper.hidden=false;
  paper.style.clipPath='none';
  popup.style.visibility='hidden';
  if(!stack.childElementCount) stack.innerHTML=portfolioRows();
  dialog.showModal();
  const printRibbon=makeRibbon(sheet,accent);
  const opening=makeTile(tile,accent);
  const rows=[...stack.children];
  const selection=stack.querySelector('.selection');
  let origin, width, height, side;
  function measure() {
    origin=selection.getBoundingClientRect();
    width=dialog.clientWidth;
    height=dialog.clientHeight;
    side=Math.max(116,Math.min(width,height)*.27);
  }
  measure();

  // All cues are in milliseconds. The artwork can update at the display's
  // refresh rate without changing the hard cuts between rows and inks.
  const entries=[0,83,208,292,417,500,625];
  const select=opening.duration+entries.at(-1)+540;
  const colors=['ink','sage','apricot','cornflower','coral','violet'];
  const cycle=colors.length*120, open=select+cycle;
  const expand=860, cover=open+expand, reveal=cover+240;
  const end=dialog.animate([{opacity:1},{opacity:0}],{duration:reveal,easing:'step-end'});
  const windows=assemble(reveal);

  // Each line stays printed until the expanding window physically covers it.
  const cuts=rows.map((row,i)=>row.animate([{opacity:0},{opacity:1}],
    {duration:opening.duration+entries[i],easing:'step-end'}));
  cuts.push(opening.play());
  cuts.push(tile.animate([{opacity:1},{opacity:0}],
    {duration:opening.duration,easing:'step-end',fill:'forwards'}));
  // Hold each ink for one beat. The final violet stays under the window.
  const highlights=colors.map(color=>({
    opacity:1,fill:'var(--'+color+')',easing:'step-end',
    stroke:color==='ink' || color==='violet' ? 'var(--paper)' : 'var(--ink)'
  }));
  highlights.push(highlights.at(-1));
  cuts.push(selection.animate(highlights,{delay:select,duration:cycle,fill:'forwards'}));

  // Cut through the intro sheet to the real hero. Only the rim moves, so
  // the grid never scales or shifts, even when the two viewports differ.
  function openWindow(age) {
    const t=age/expand;
    // The initial title-bar pop and the expansion overlap, with no resting pose.
    const grow=1-(1-t)**6;
    const spread=t*t*(3-2*t);
    const mix=(a,b,p)=>a+(b-a)*p;
    const w=Math.round(mix(mix(origin.width,side,grow),width+32,spread));
    const h=Math.round(mix(mix(origin.height,side*1.28,grow),height+96,spread));
    const cx=mix(origin.left+origin.width/2,width/2,spread);
    const cy=mix(origin.top+origin.height/2,height/2,spread);
    const x=Math.round(cx-w/2), y=Math.round(cy-h/2);
    popup.style.width=w+'px';
    popup.style.height=h+'px';
    popup.style.transform='translate('+x+'px,'+y+'px)';
    popup.style.visibility='visible';
    const l=(x+1)+'px', r=(x+w-1)+'px', a=(y+1)+'px', b=(y+h-1)+'px';
    paper.style.clipPath='polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,'+
      l+' '+a+','+r+' '+a+','+r+' '+b+','+l+' '+b+','+l+' '+a+')';
  }

  let frame;
  function paint() {
    const time=end.currentTime||0;
    if(time>=cover) {
      paper.hidden=true;
      popup.style.visibility='hidden';
      return;
    }
    printRibbon(time/1000,time/cover);
    if(time>=open) openWindow(time-open);
    frame=requestAnimationFrame(paint);
  }

  const events=new AbortController();
  function finish() {
    if(!dialog.open) return;
    events.abort();
    cancelAnimationFrame(frame);
    for(const cut of cuts) cut.cancel();
    if(end.playState!=='finished') for(const animation of windows) animation.cancel();
    end.cancel();
    dialog.close();
    sheet.width=sheet.height=0;
    tile.querySelector('canvas').width=0;
    onClose();
  }
  const options={signal:events.signal};
  dialog.addEventListener('cancel',finish,options);
  window.addEventListener('resize',measure,options);
  for(const event of ['pagehide','hashchange']) window.addEventListener(event,finish,options);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',finish,options);
  end.onfinish=finish;
  paint();
}
