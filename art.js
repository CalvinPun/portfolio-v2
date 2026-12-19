// Ink values for one wing. Closed cells leave the veins between them intact.
function wingTexture() {
  const surface = document.createElement('canvas');
  surface.width = 250;
  surface.height = 340;
  const pen = surface.getContext('2d', {willReadFrequently:true});
  const gray = value => 'rgb(' + [value,value,value].join(',') + ')';
  function fill(path, ink) {
    pen.fillStyle = typeof ink === 'number' ? gray(ink) : ink;
    pen.fill(new Path2D(path));
  }
  function spots(points, ink = 0) {
    pen.fillStyle = gray(ink);
    for (const [x,y,r,ry=r,a=0] of points) {
      pen.beginPath();
      pen.ellipse(x,y,1.15*r,1.15*ry,a,0,Math.PI*2);
      pen.fill();
    }
  }
  function wash(x,y,r) {
    const gradient = pen.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0,gray(14));
    gradient.addColorStop(.55,gray(68));
    gradient.addColorStop(.84,gray(128));
    gradient.addColorStop(1,gray(62));
    return gradient;
  }

  // Scalloped hindwing and its fan of cells.
  fill('M4 162 Q122 128 179 163 Q193 170 191 186 Q202 197 193 211 Q197 228 184 238 Q186 251 171 256 Q168 273 152 276 Q146 292 130 291 Q120 307 104 302 Q90 316 73 309 Q55 316 44 300 C17 279 12 233 4 162Z',244);
  const lower = wash(80,222,98);
  [
    'M19 175 Q63 177 107 187 Q140 194 169 180 Q177 190 163 203 Q133 213 99 200Z',
    'M102 206 Q144 217 163 209 Q169 220 149 233 Q126 232 102 206Z',
    'M85 211 Q114 219 144 238 Q140 253 121 255 Q105 252 85 211Z',
    'M66 209 Q92 227 115 259 Q111 275 91 274 Q73 256 66 209Z',
    'M48 213 Q64 234 82 278 Q74 289 56 282 Q46 254 48 213Z',
    'M17 186 Q41 217 41 269 Q24 252 17 186Z',
    'M20 180 Q79 185 96 204 Q57 229 20 180Z'
  ].forEach(d=>fill(d,lower));
  spots([[43,282,3],[51,298,4],[66,295,5],[82,300,4],[93,286,5],[107,293,4],[119,280,5],[130,269,5],[146,264,4],[152,249,5],[166,247,3],[167,231,5],[181,221,4],[177,208,5],[184,193,3]]);

  // Leading edge, discal cell, radial veins, and pale apical spots.
  fill('M3 150 C37 90 155 6 227 4 Q250 2 244 26 C237 60 220 79 217 105 Q210 152 181 168 Q151 188 9 170Z',251);
  const upper = wash(122,97,106);
  [
    'M26 132 Q92 57 174 29 Q147 47 131 69 Q76 88 26 132Z',
    'M19 147 Q79 90 130 76 Q111 109 77 124Z',
    'M22 152 Q98 120 120 102 Q137 116 136 128 Q90 145 22 152Z',
    'M21 158 Q95 152 138 134 Q146 146 144 159 Q115 170 21 158Z',
    'M129 96 Q139 74 158 60 L184 57 Q168 79 163 102 Q148 105 129 96Z',
    'M133 104 Q155 111 188 105 Q194 116 180 128 L144 126Z',
    'M145 133 L178 135 Q177 150 152 157Z'
  ].forEach(d=>fill(d,upper));
  spots([[152,53,5,11,.87],[170,40,5,10,.81],[188,31,5,10,.94],[206,24,5,7,.85],[225,16,4],[234,30,4],[220,40,5],[206,50,4],[193,67,6,12,.6],[182,87,7,11,.42],[200,89,5],[210,70,4],[223,56,3],[206,107,4,6],[201,124,4],[191,140,5],[181,153,4],[168,161,3],[151,169,3],[127,172,3]]);
  return pen.getImageData(0,0,250,340).data;
}

function makeButterfly() {
  const texture = wingTexture();
  const wing = [];
  const body = [];
  const {sin,cos} = Math;
  // Keep each character attached to its point on the wing through the flap.
  for (let y=3;y<340;y+=6.3) {
    for (let x=2.2;x<250;x+=4.45) {
      const value = texture[4*(Math.floor(y)*250+Math.floor(x))];
      if (!value) continue;
      const noise = sin(x*372+y*923)*.5 + sin(x*y)*.5;
      const ink = Math.max(1,Math.min(10, Math.round(value/25.5 + noise*1.5)));
      wing.push([x,y-155,ink]);
    }
  }
  for(let y=-29;y<=88;y+=5) {
    const radius = y<-14 ? 7 : y<14 ? 10 : 8*Math.sqrt(1-(y-15)/74);
    for(let x=-radius;x<=radius;x+=4) body.push([x,y,Math.abs(x)<3 ? 8:10]);
  }
  for (let i=0;i<18;i++) {
    const u=i/17;
    for (const side of [-1,1]) body.push([side*(2+46*u*u),-25-71*u+24*u**3,i===17?10:7]);
  }
  return function butterfly(ctx, stamp, t, rotation, tilt, pulse) {
    const {width,height} = ctx.canvas;
    const scale = Math.min(width/559,height/383);
    const lift = .23 + .21*sin(t*2.6) + pulse*.93;
    const turn = .33*sin(rotation);
    const bank = .055*sin(t*1.4) + .42*sin(tilt);
    ctx.save();
    ctx.translate(width/2,height/2+scale*(sin(t*2)*3+4));
    ctx.rotate(bank);
    ctx.scale(scale,scale);
    for (const side of [-1,1]) {
      const angle = lift + side*turn;
      for (const [x,y,ink] of wing) {
        const fold = angle + .085*sin(y*.012+t*3) * (x/245);
        const z = x*sin(fold);
        const px = side*x*cos(fold);
        const py = y*(1+.00038*z) - .12*z + x*.12*sin(tilt);
        stamp(px,py,ink);
      }
    }
    for(const [x,y,ink] of body) stamp(x,y,ink);
    ctx.restore();
  };
}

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
  const ramp='.:~+*xo%#@M';
  const rgb=color.match(/[0-9a-f]{2}/gi).map(n=>parseInt(n,16));
  sheet.width=32*ramp.length;
  sheet.height=32;
  const brush=sheet.getContext('2d');
  brush.font='bold 29px Menlo, monospace';
  brush.textAlign='center';
  brush.textBaseline='middle';
  for(let i=0;i<ramp.length;i++){
    const mix = rgb.map(v=>Math.round(i<6 ? v+(255-v)*(6-i)/9 : v*(1-(i-6)*.064)));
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
