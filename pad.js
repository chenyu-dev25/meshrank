(() => {
  'use strict';
  const canvas = document.getElementById('pad');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const W = 528, H = 400;
  const clamp = (v, lo=0, hi=1) => Math.min(hi, Math.max(lo,v));
  const smooth = v => (v=clamp(v), v*v*(3-2*v));
  const tau = 2*Math.PI;
  function surface(w,h) {
    const c = document.createElement('canvas');
    c.width=w; c.height=h;
    return c;
  }

  // A grayscale model of the shells and controls. Only its printed dots are shown.
  function model() {
    const plate = surface(W,H);
    const g = plate.getContext('2d',{willReadFrequently:true});
    g.translate(W/2,H/2);
    const ink = v => typeof v==='number' ? 'rgb('+v+','+v+','+v+')' : v;
    function ramp(gr,stops) {
      stops.forEach(([x,v])=>gr.addColorStop(x,ink(v)));
      return gr;
    }
    const line = (a,b,c,d,...s) => ramp(g.createLinearGradient(a,b,c,d),s);
    const spot = (x,y,r,...s) => ramp(g.createRadialGradient(x,y,0,x,y,r),s);
    function draw(p,v,w) {
      if (w) { g.strokeStyle=ink(v); g.lineWidth=w; g.stroke(p); }
      else { g.fillStyle=ink(v); g.fill(p); }
    }
    const shape = (s,...args) => draw(new Path2D(s),...args);
    function circle(x,y,r,...args) {
      const p = new Path2D();
      p.arc(x,y,r,0,tau); draw(p,...args);
    }
    function pill(x,y,w,h,v) {
      const p = new Path2D();
      p.roundRect(x-w/2,y-h/2,w,h,h/2); draw(p,v);
    }
    function pair(fn) {
      for(const side of [1,-1]) {
        g.save(); g.scale(side,1); fn(side); g.restore();
      }
    }
    const shell = new Path2D('M0 -111 C64 -111 107 -124 145 -115 C190 -105 206 -66 223 -5 C237 48 249 129 209 144 C173 159 146 112 117 83 C107 73 96 68 80 68 L-80 68 C-96 68 -107 73 -117 83 C-146 112 -173 159 -209 144 C-249 129 -237 48 -223 -5 C-206 -66 -190 -105 -145 -115 C-107 -124 -64 -111 0 -111 Z');
    pair(()=>{
      shape('M71 -105 L77 -125 Q80 -134 94 -136 C131 -141 160 -132 171 -124 L181 -102 L177 -80 Z',line(72,-124,175,-119,[0,182],[.36,240],[1,169]));
      shape('M73 -123 Q128 -136 172 -113',120,4);
    });
    g.save(); g.translate(0,6); draw(shell,222); g.restore();
    g.save(); g.clip(shell);
    g.fillStyle=line(-130,-126,10,96,[0,90],[.24,138],[.6,175],[.85,153],[1,216]);
    g.fillRect(-260,-160,520,320);
    function glow(x,y,r,color) {
      g.fillStyle=spot(x,y,r,[0,color],[1,'rgba(0,0,0,0)']);
      g.fillRect(x-r,y-r,2*r,2*r);
    }
    glow(87,-88,230,'rgba(245,245,245,.78)');
    glow(-78,-89,99,'rgba(0,0,0,.55)');
    glow(120,-26,95,'rgba(240,240,240,.6)');
    glow(-116,-33,114,'rgba(255,255,255,.67)');
    pair(()=>{
      shape('M191 -85 C209 -11 144 46 119 84 C137 92 179 195 239 136 L241 -41 Z',
        line(148,30,232,65,[0,193],[.27,165],[.61,115],[.87,168],[1,210]));
      shape('M198 -56 C198 -5 156 42 123 87',205,4);
      glow(201,137,70,'rgba(242,242,242,.91)');
    });
    glow(-184,32,128,'rgba(0,0,0,.52)');
    glow(-173,67,60,'rgba(0,0,0,.52)');
    draw(shell,line(-166,-115,-170,113,[0,76],[.46,128],[1,248]),13);
    draw(shell,line(0,-110,0,84,[0,177],[.5,168],[1,215]),4);
    g.restore();

    // Centre mark, menu buttons and indicator.
    g.lineJoin='bevel';
    shape('M-21.65 -41 V-80 L0 -60 L21.65 -80 V-41',0,10);
    pair(()=>{
      pill(54,-52,22,13,238);
      pill(54,-56,22,10,16);
      circle(13,-21.65,3.4,0);
      circle(4.33,-21.65,3.4,0);
    });

    // Cross rocker.
    g.save(); g.translate(-138.56,-43.3);
    circle(0,5,59,spot(-24,-35,95,[0,66],[.65,146],[1,247]));
    const cross = new Path2D('M-15 -45 H15 V-15 H45 V15 H15 V45 H-15 V15 H-45 V-15 H-15 Z');
    g.save(); g.translate(1,6); draw(cross,244,10); draw(cross,244); g.restore();
    draw(cross,0,4); draw(cross,0);
    g.restore();
    // Four action keys.
    for (let i=0; i<4; i++) {
      const a = i*tau/4;
      const x=138.56+39*Math.cos(a), y=-43.3+39*Math.sin(a);
      circle(x+1,y+6,25,246);
      circle(x,y,21.6,0);
    }

    // Thumbsticks. The offset rims give depth without hard outlines.
    pair(()=>{
      g.translate(64.95,34.6);
      circle(0,5,47,spot(-14,-32,82,[0,73],[.65,142],[1,243]));
      circle(0,4,41,line(0,-35,0,43,[0,238],[.65,225],[1,124]));
      circle(0,2,33,245);
      circle(0,-4.33,32.9,0);
      circle(0,-4.33,24.8,spot(10,17,50,[0,46],[.72,163],[1,247]));
    });
    return g.getImageData(0,0,W,H).data;
  }

  function print() {
    const mask = model();
    const groups = Array.from({length:24}, (_,i)=>{
      const v=i/23;
      return {color:'rgb('+Math.round(245-v*82)+','+Math.round(149-v*100)+','+Math.round(96-v*60)+')', dots:[]};
    });
    let seed = 767;
    const random = () => (seed = seed*16807%2147483647)/2147483647;
    const step=4.33;
    for(let i=-36;i<=36;i++) for(let j=-57;j<=57;j++) {
      const x=j*step, y=i*step;
      const k=((Math.round(y+H/2)*W)+Math.round(x+W/2))*4;
      if(mask[k+3]<110 || mask[k]<27) continue;
      const density = clamp(mask[k]/255 + (random()-.5)*.16 + Math.cos(.1*x+.035*y)*.024 + Math.sin(.083*y-.05*x)*.022);
      const r = step*(.226+.299*density);
      const a=Math.atan2(y,x)+(random()-.5)*1.85;
      const t=55+random()*158;
      groups[Math.round(23*density)].dots.push({x,y,r,dx:t*Math.cos(a),dy:t*Math.sin(a),delay:random()*.46});
    }
    return groups;
  }
  const groups=print();
  let base,progress=0,px=0,py=0,tx=0,ty=0,frame=0,onScreen=true,prev=-100;
  let lastX, lastY, start=0, end=1;
  function paint(g,fracture) {
    const unit=g.canvas.width/W;
    g.setTransform(unit,0,0,unit,g.canvas.width/2-12*unit,g.canvas.height/2-12*unit);
    g.rotate(-.24);
    g.scale(.99,.97);
    for(const {color,dots} of groups) {
      g.fillStyle=color;
      g.beginPath();
      for(const d of dots) {
        const e=fracture ? smooth((fracture-d.delay)/.54) : 0;
        if(e===1) continue;
        const x=d.x+e*d.dx, y=d.y+e*d.dy;
        let r=d.r*(1-e*.96);
        if(e>0) {
          // Soften escaping particles before they reach the edge of the canvas.
          const u=W/2-Math.abs(.962*x+.231*y-12);
          const v=H/2-Math.abs(.942*y-.235*x-12);
          r*=smooth(Math.min(u,v)/24);
          if(r<.15) continue;
        }
        g.moveTo(x+r,y);
        g.arc(x,y,r,0,tau);
      }
      g.fill();
    }
    g.resetTransform();
  }
  function render(t) {
    frame=0;
    if(!onScreen || document.hidden || !base) return;
    if(progress>0) {
      lastX=undefined;
      ctx.clearRect(0,0,canvas.width,canvas.height);
      if(progress<1) paint(ctx,progress);
    } else {
      if(reduce.matches || t-prev>=1000/36) {
        prev=t;
        px+=(tx-px)*.18; py+=(ty-py)*.18;
        const unit=canvas.width/W;
        const drift=reduce.matches ? 0 : unit*(1-smooth(scrollY/Math.max(1,start)));
        const x=Math.round(px*4*drift);
        const y=Math.round((py*4+3*Math.sin(t*.0012))*drift);
        if(x!==lastX || y!==lastY) {
          ctx.clearRect(0,0,canvas.width,canvas.height);
          ctx.drawImage(base,x,y);
          lastX=x; lastY=y;
        }
      }
      if(!reduce.matches) wake();
    }
  }
  function wake() {
    if (!frame && onScreen && !document.hidden) frame=requestAnimationFrame(render);
  }
  function scroll() {
    const next=reduce.matches ? 0 : clamp((scrollY-start)/(end-start));
    if(progress===next && lastX!==undefined) return;
    progress=next;
    prev=-100;
    wake();
  }
  function resize() {
    const dpr=clamp(devicePixelRatio,1.6,2.8);
    const w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr);
    if(!w || !h) return;
    if(!base || w!==canvas.width || h!==canvas.height) {
      canvas.width=w; canvas.height=h;
      base=surface(w,h);
      lastX=undefined;
      paint(base.getContext('2d'),0);
    }
    const vh=innerHeight/100 || 1;
    const offset=canvas.getBoundingClientRect().top+scrollY+canvas.clientHeight/2;
    start=canvas.hasAttribute('data-scatter-start') ? Number(canvas.dataset.scatterStart)*vh : Math.max(6*vh,offset-52*vh);
    end=canvas.hasAttribute('data-scatter-end') ? Number(canvas.dataset.scatterEnd)*vh : start+54*vh;
    scroll();
  }
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(entries=>{onScreen=entries[0].isIntersecting; wake()}).observe(canvas);
  window.addEventListener('resize',resize,{passive:true});
  window.addEventListener('scroll',scroll,{passive:true});
  window.addEventListener('pointermove',ev=>{
    if(ev.pointerType==='touch' || !onScreen || reduce.matches || progress>0) return;
    tx=2*ev.clientX/innerWidth-1; ty=2*ev.clientY/innerHeight-1; wake();
  },{passive:true});
  document.addEventListener('visibilitychange',wake);
  reduce.addEventListener('change',()=>{ lastX=undefined; scroll(); });
  resize();
})();
