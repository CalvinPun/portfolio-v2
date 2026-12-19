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
  ctx.scale(scale,scale);
  ctx.font=Math.max(12,Math.min(width,height)/30)+'px Menlo,Consolas,monospace';
  ctx.textBaseline='middle';
  ctx.fillStyle=accent;
  ctx.globalAlpha=.29;
  const step=ctx.measureText('0').width;
  const columns=Math.ceil(width/step), rows=Math.ceil(height/(step*2));
  const field=new Float32Array(columns*rows);
  const ramp='.,,--^+*111ooo';

  return (time,progress)=>{
    field.fill(0);
    const pose=progress*6;
    const index=Math.floor(pose);
    for(const track of ribbonPoses) {
      const a=track[index] || track[track.length-1];
      const b=track[index+1] || a;
      const [cx,cy,rx,ry,ink]=a.map((n,i)=>n+(b[i]-n)*(pose-index));
      if(!rx || !ry) continue;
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
    ctx.clearRect(0,0,width,height);
    // Keep the type on the same cells from frame to frame. One draw per
    // row keeps the cost independent of how much of the sheet is inked.
    for(let y=0;y<rows;y++) {
      let line='';
      for(let x=0;x<columns;x++) {
        const tone=field[y*columns+x];
        const grain=.9*Math.sin(x*13.7+y*4.3+time*7);
        const level=Math.max(0,Math.min(ramp.length-1,Math.floor(tone+grain)));
        line+=tone ? ramp[level] : ' ';
      }
      ctx.fillText(line,0,(y+.5)*step*2);
    }
  };
}

// The frame stays registered while the printing technique changes on each beat.
function makeTile(tile,accent) {
  tile.width=tile.height=Math.ceil(tile.clientWidth*Math.min(3,devicePixelRatio));
  const ctx=tile.getContext('2d');
  const mark=new Path2D(outlines.C);
  const paper='#fafaf7', ink='#19181e', blue='#7dabe8', orange='#feb569';
  ctx.scale(tile.width/194,tile.height/194);
  ctx.translate(4,4);
  ctx.fillStyle=accent;
  ctx.fillRect(6,6,180,180);
  ctx.fillStyle=paper;
  ctx.fillRect(0,0,180,180);
  ctx.strokeStyle=accent;
  ctx.lineWidth=3;
  ctx.strokeRect(0,0,180,180);
  ctx.strokeRect(7,7,166,166);
  ctx.translate(26,16);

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
    for(let y=0;y<=148;y+=8) for(let x=0;x<=128;x+=8) {
      const s=5.5+2.5*Math.sin(y*.05+x*.03-t*4);
      if(round) {
        ctx.beginPath();
        ctx.arc(x,y,s*.55,0,2*Math.PI);
        ctx.fill();
      } else ctx.fillRect(x-s/2,y-s/2,s,s);
    }
  }
  function lines(t,angle,base,color) {
    fill(base);
    outline(ink,2);
    ctx.clip(mark);
    ctx.rotate(angle);
    ctx.fillStyle=color;
    for(let x=-160+t*10;x<200;x+=10) ctx.fillRect(x,-160,4,360);
  }
  function type(t,color,text) {
    ctx.clip(mark);
    ctx.fillStyle=color;
    ctx.font='bold 14px Menlo,monospace';
    for(let y=t*12;y<162;y+=12) ctx.fillText(text,0,y);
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
  const prints=[
    t=>screen(t,accent),
    t=>{
      ctx.clip(mark);
      ctx.fillStyle=accent;
      for(let y=0;y<148;y+=8) ctx.fillRect(0,y,128,5+2*Math.sin(y*.06-t*5));
    },
    t=>lines(t,.7,orange,ink),
    t=>{
      ctx.translate(-8+8*t,4-4*t);
      fill(blue);
      ctx.translate(14-14*t,-8+8*t);
      outline(ink,4);
    },
    t=>{
      outline(blue);
      ctx.setLineDash([80,36]);
      ctx.lineDashOffset=-t*116;
      outline(ink);
      ctx.fillStyle=accent;
      for(const [x,y] of [[118,51],[65,29],[33,74],[65,119],[118,96],[65,140],[10,74],[65,8]]) {
        ctx.fillRect(x-4,y-4,8,8);
      }
    },
    t=>type(t,ink,'0101010101010101'),
    t=>type(1-t,accent,'+*o1+*o1+*o1+*o1'),
    t=>{
      ctx.fillStyle=accent;
      ctx.fillRect(-14,-4,156,156);
      ctx.translate(64,74);
      ctx.scale(.91+.15*t,.91+.15*t);
      ctx.translate(-64,-74);
      fill(paper);
    },
    t=>{
      const edge=152-t*156;
      ctx.fillStyle=accent;
      ctx.fillRect(-14,-4,156,edge+4);
      fill(paper);
      ctx.beginPath();
      ctx.rect(-14,edge,156,156);
      ctx.clip();
      fill(ink);
    },
    t=>screen(t,ink,true),
    t=>{
      fill(blue);
      ctx.clip(mark);
      ctx.fillStyle=ink;
      for(let y=0;y<15;y++) for(let x=-2;x<13;x+=2) {
        ctx.fillRect((x+y%2+t)*10,y*10,10,10);
      }
    },
    t=>lines(t,-.7,accent,paper),
    t=>copies(6*t,0,paper),
    t=>copies(6,-4*t,orange),
    t=>{
      fill(orange);
      ctx.clip(mark);
      ctx.fillStyle=ink;
      for(let x=0;x<128;x+=8) ctx.fillRect(x,0,8*t,148);
    },
    t=>{
      outline(ink,3);
      ctx.fillStyle=blue;
      ctx.fillRect(-8,8+t*132,144,2);
      ctx.fillRect(118-t*108,0,2,148);
    },
    t=>copies(-6*t,4*t,accent),
    t=>copies(-6*(1-t),4*(1-t),paper)
  ];
  const beat=125;
  return {
    duration:prints.length*beat,
    paint(ms) {
      const pass=Math.floor(ms/beat);
      ctx.save();
      ctx.fillStyle=paper;
      ctx.fillRect(-14,-4,156,156);
      prints[pass](ms/beat-pass);
      ctx.restore();
    }
  };
}

// Each letter advances 60 units. The seven weights share one baseline and
// fixed cell centers, so the selected 'o' is always one cell right of center.
function portfolioRow(weight,selectable) {
  const strokes={
    p:'M10 24 V92 M10 49 C10 15 51 15 51 49 S10 83 10 49 Z',
    o:'M51 49 C51 15 9 15 9 49 S51 83 51 49 Z',
    r:'M9 24 H22 V74 M22 49 Q22 24 46 24 H51 M9 74 H43',
    t:'M9 24 H51 M25 9 V59 Q25 74 40 74 H51',
    f:'M9 24 H50 M23 74 V17 Q23 3 38 3 H51 M9 74 H45',
    l:'M10 3 H27 V59 Q27 74 42 74 H50',
    i:'M10 24 H31 V74 M9 74 H50'
  };
  const inset=(weight-3)*.28;
  const glyphs=[...'portfolio'].map((letter,index)=>{
    const path='<path d="'+strokes[letter]+'"/>';
    let cell=path;
    if(letter==='i') cell+='<circle cx="31" cy="2" r="'+(weight/2+2)+'" stroke="none" fill="currentColor"/>';
    if(selectable && index===5) {
      cell+='<g class="selection" opacity="0"><rect x="-3" y="-10" width="66" height="118" fill="currentColor" stroke="none"/>'+
        '<path d="'+strokes.o+'" stroke="var(--paper)"/></g>';
    }
    return '<g transform="translate('+(index*60+inset)+' 0) scale('+(1-inset/30)+' 1)">'+cell+'</g>';
  });
  return '<svg viewBox="0 -13 540 124" stroke-width="'+weight+'">'+glyphs.join('')+'</svg>';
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
  stack.innerHTML=[3.1,5.2,7.4,9.6,12,14.3,16.5].map((w,i)=>portfolioRow(w,i===3)).join('');
  dialog.showModal();
  const printRibbon=makeRibbon(sheet,accent);
  const opening=makeTile(tile,accent);
  const rows=[...stack.children];
  const selection=stack.querySelector('.selection');
  const origin=selection.getBoundingClientRect();
  const width=dialog.clientWidth, height=dialog.clientHeight;
  const side=Math.max(116,Math.min(width,height)*.27);

  // All cues are in milliseconds. The artwork can update at the display's
  // refresh rate without changing the hard cuts between rows and inks.
  const entries=[0,83,208,292,417,500,625];
  const select=opening.duration+1460, open=select+480;
  const expand=860, cover=open+expand, reveal=cover+240;
  const end=dialog.animate([{opacity:1},{opacity:0}],{duration:reveal,easing:'step-end'});
  const windows=assemble(reveal);

  // Schedule hard cuts on the same timeline. The canvas stays in layout and
  // the SVG rows are ready before the final C gives way to the first word.
  const cuts=rows.map((row,i)=>{
    const exit=open+460-Math.abs(i-3)*115;
    return row.animate([
      {opacity:0,easing:'step-end'},
      {opacity:1,offset:(opening.duration+entries[i])/exit,easing:'step-end'},
      {opacity:0}
    ],{duration:exit,fill:'both'});
  });
  cuts.push(tile.animate([{opacity:1},{opacity:0}],
    {duration:opening.duration,easing:'step-end',fill:'forwards'}));
  cuts.push(selection.animate([{opacity:1},{opacity:1}],{delay:select,duration:open-select}));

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
    if(time<opening.duration) opening.paint(time);
    if(time>=open) openWindow(time-open);
    frame=requestAnimationFrame(paint);
  }

  const events=new AbortController();
  function finish() {
    events.abort();
    cancelAnimationFrame(frame);
    for(const cut of cuts) cut.cancel();
    if(end.playState!=='finished') for(const animation of windows) animation.cancel();
    end.cancel();
    dialog.close();
    sheet.width=sheet.height=0;
    onClose();
  }
  const options={signal:events.signal};
  dialog.addEventListener('cancel',finish,options);
  for(const event of ['scroll','pagehide','hashchange','resize']) window.addEventListener(event,finish,options);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',finish,options);
  end.onfinish=finish;
  paint();
}
