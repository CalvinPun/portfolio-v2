// Project a tube along a space curve. Only the nearest sample in a cell is visible.
function drawKnot(ctx, stamp, shape, yaw, pitch) {
  const {sin,cos,sqrt,min,max} = Math;
  const {width,height} = ctx.canvas;
  const step=min(width,height)/59;
  const cols=Math.ceil(width/step),rows=Math.ceil(height/step);
  const depth=new Float32Array(cols*rows).fill(-1000),light=new Float32Array(depth.length);
  const k=min(cols/8.8,rows/8.8),r=k*(shape===1?.835:.69);
  const a=.35*sin(yaw),b=pitch+.23*sin(yaw*.7),rot=-.35+yaw*.21;
  for(let j=0;j<380;j++){
    const t=j*Math.PI/190;
    let x=sin(t)+2*sin(2*t),y=cos(t)-2*cos(2*t),z=-1.1*sin(3*t);
    if(shape===2){x=2.7*cos(t);y=1.7*sin(2*t);z=1.3*sin(t)}
    if(shape===3){x=2.55*cos(t);y=2.55*sin(t);z=1.13*sin(4*t)}
    const u=x*cos(a)+z*sin(a),v=z*cos(a)-x*sin(a);
    const q=y*cos(b)-v*sin(b),d=v*cos(b)+y*sin(b);
    const X=cols*.5+k*(u*cos(rot)-q*sin(rot));
    const Y=rows*.5+k*(u*sin(rot)+q*cos(rot)+.27*cos(rot)*(shape===1));
    for(let iy=max(0,Math.ceil(Y-r));iy<min(rows,Y+r);iy++){
      const ny=(iy-Y)/r;
      for(let ix=max(0,Math.ceil(X-r));ix<min(cols,X+r);ix++){
        const nx=(ix-X)/r,nz=sqrt(1-nx*nx-ny*ny),idx=iy*cols+ix,Z=d*k+nz*r;
        if(Z>depth[idx]){depth[idx]=Z;light[idx]=.44*nx+.75*ny-.48*nz-.34*d}
      }
    }
  }
  ctx.save();
  ctx.scale(step/5,step/5);
  for(let i=0;i<depth.length;i++) if(depth[i]>-999){
    const tone=min(10,max(0,Math.floor(5.8+light[i]*4.1+sin(i*457)*.75)));
    stamp((i%cols)*5,Math.floor(i/cols)*5,tone);
  }
  ctx.restore();
}

// Pre-render the ink ramp once per color instead of measuring thousands of
// individual glyphs on every animation frame.
function createStamp(ctx, color) {
  const sheet=document.createElement('canvas');
  const ramp='.:~+*xo%#@m';
  const rgb=color.match(/[0-9a-f]{2}/gi).map(n=>parseInt(n,16));
  // Leave more of the ramp for shadows when drawing with pale inks.
  const mid=(rgb[0]*.299+rgb[1]*.587+rgb[2]*.114)>150 ? 3 : 6;
  sheet.width=32*ramp.length;
  sheet.height=32;
  const brush=sheet.getContext('2d');
  brush.font='bold 29px Menlo, monospace';
  brush.textAlign='center';
  brush.textBaseline='middle';
  for(let i=0;i<ramp.length;i++){
    const mix = rgb.map(v=>Math.round(i<mid ? v+(255-v)*(mid-i)/9 : v*(1-(i-mid)*.064)));
    brush.fillStyle='rgb('+mix.join(',')+')';
    brush.fillText(ramp[i],16+32*i,17);
    if(i>=9) {
      brush.lineWidth=1.2;
      brush.strokeStyle=brush.fillStyle;
      brush.strokeText(ramp[i],16+32*i,17);
    }
  }
  return (x,y,tone)=>ctx.drawImage(sheet,32*tone,0,32,32,x-4,y-4,8,8);
}

// Shared outlines let the same letter move between solid, vector and ASCII ink.
const outlines = {
  c: 'M116 57H93C89 46 80 40 66 40C47 40 34 54 34 74C34 94 47 108 66 108C80 108 89 102 93 91H116C111 114 92 128 66 128C33 128 11 105 11 74C11 43 33 20 66 20C92 20 111 34 116 57Z',
  a: 'M101 24H117V124H101V108C93 120 80 126 64 126C31 126 12 103 12 74C12 44 32 22 64 22C80 22 93 28 101 40ZM65 37C42 37 29 52 29 74C29 96 42 111 65 111C86 111 101 95 101 74C101 53 86 37 65 37Z',
  l: 'M27 9H75V105Q75 117 87 117H108V136H83Q53 136 53 108V28H27Z',
  v: 'M5 21H36L64 96L93 21H123L80 127H48Z',
  i: 'M17 49H77V115H112V136H17V115H53V70H17ZM49 20A15.5 15.5 0 1 0 80 20A15.5 15.5 0 1 0 49 20Z',
  n: 'M14 23H37V37C45 26 57 20 73 20C99 20 114 37 114 64V126H90V69C90 50 82 41 66 41C48 41 38 54 38 73V126H14Z',
  p: 'M14 15H36V28C44 18 56 12 71 12C98 12 117 33 117 62C117 91 98 112 71 112C56 112 44 106 37 97V138H14ZM65 32C48 32 36 45 36 62C36 79 48 92 65 92C82 92 94 79 94 62C94 45 82 32 65 32Z',
  u: 'M15 22H33V80C33 102 43 111 60 111C80 111 95 96 95 74V22H113V124H96V107C88 120 74 127 56 127C30 127 15 111 15 84Z'
};

// The points are placed at actual extrema of the two outline specimens.
const nodes = {
  a: [[12,74,12,44,12,103],[64,22,32,22,80,22],[64,126,31,126,80,126],
      [29,74],[65,37],[65,111],[101,74,101,53,101,95],[101,24],[117,24],[101,124],[117,124]],
  u: [[15,22],[33,22],[95,22],[113,22],[15,84,15,111],[33,80],[60,111,43,111,80,111],
      [95,74],[56,127,30,127,74,127],[113,124],[96,124]]
};

function specimen(letter, style, id) {
  const path = outlines[letter];
  const solid = '<path fill="currentColor" fill-rule="evenodd" d="'+path+'"/>';
  let ink = solid;
  if (style==='path') {
    const handles = nodes[letter] || [];
    ink = '<path class="guides" d="M0 22H128M0 126H128M14 0V148M114 0V148"/>'+
      '<path d="'+path+'" fill="var(--paper-window)" fill-rule="evenodd" stroke="var(--ink)" stroke-width="1.45"/>';
    for(const [x,y,...points] of handles) {
      for(let j=0;j<points.length;j+=2) {
        const a=points[j], b=points[j+1];
        ink+='<g class="handles"><path d="M'+x+' '+y+'L'+a+' '+b+'"/><circle cx="'+a+'" cy="'+b+'" r="2.3"/></g>';
      }
      ink+='<rect class="anchor" x="'+(x-2.5)+'" y="'+(y-2.5)+'" width="5" height="5"/>';
    }
  } else if (style==='outline') {
    ink = [8,4,0].map(offset=>'<path transform="translate('+offset+' '+offset+')" stroke="currentColor" stroke-width="1.45" fill-rule="evenodd" fill="'+(offset?'var(--paper-window)':'currentColor')+'" d="'+path+'"/>').join('');
  } else if (style==='ascii') {
    const chars=['0%1x+01#','+0#1*01@','*11%#0+x','10*x01#+'];
    const lines=Array.from({length:30},(_,j)=>'<text x="0" y="'+(j*6)+'" fill="currentColor">'+chars[j%4].repeat(5)+'</text>').join('');
    ink='<clipPath id="cut'+id+'"><path clip-rule="evenodd" d="'+path+'"/></clipPath>'+
      '<g clip-path="url(#cut'+id+')"><rect width="128" height="148" fill="currentColor" opacity=".17"/><g class="texture">'+lines+'</g></g>';
  }
  return '<svg viewBox="0 0 128 148" aria-hidden="true">'+ink+'</svg>';
}

// A two-strand, low-contrast band of type, sampled on a fixed grid. Its phase
// changes with time and the pointer bends the band near the cursor.
function makeField(canvas) {
  const ctx=canvas.getContext('2d');
  let width, height, dx, dy;
  const alphabet=' .,:-~+*01xo#';
  function size() {
    const scale = Math.min(window.devicePixelRatio||1,2);
    width=canvas.clientWidth;
    height=canvas.clientHeight;
    canvas.width=width*scale;
    canvas.height=height*scale;
    ctx.setTransform(scale,0,0,scale,0,0);
    dx=width<700?7:10;
    dy=dx*1.4;
    ctx.font=dy+'px Menlo,monospace';
    ctx.textBaseline='middle';
  }
  function paint(t,px,py,color) {
    ctx.clearRect(0,0,width,height);
    ctx.fillStyle=color;
    const amplitude=Math.min(height*.2,width*.16);
    const band=Math.min(height*.18,width*.15);
    for(let x=0;x<width;x+=dx) {
      const u=x/width;
      const phase=9*u + .35*t;
      const influence=Math.exp(-45*(u-px-.5)**2);
      const center = height*(.5+py*.28*influence);
      const a=center+amplitude*Math.sin(phase);
      const b=center+amplitude*.84*Math.sin(phase+2.1+.5*Math.cos(t*.27));
      const radius=band*(.66+.25*Math.sin(phase*2.1));
      const start=Math.max(0,Math.floor((Math.min(a,b)-radius)/dy));
      const end=Math.min(height,Math.max(a,b)+radius);
      for(let y=start*dy;y<=end;y+=dy){
        const d=Math.min(Math.abs(a-y),Math.abs(b-y))/radius;
        if(d>=1) continue;
        const strength=(1-d)**1.5;
        const n=1+Math.floor(strength*10+.9*Math.sin(x*.12+y*.05+t));
        ctx.globalAlpha=.17+strength*.62;
        ctx.fillText(alphabet[n],x,y);
      }
    }
  }
  return {size,paint};
}
