(() => {
  const canvas = document.querySelector('canvas'), field = canvas.parentElement;
  const ctx = canvas.getContext('2d');
  const surfaces=document.createElement('div');
  surfaces.className='zine-surfaces';
  surfaces.setAttribute('aria-hidden','true');
  canvas.after(surfaces);
  const faces=Array.from({length:6},(_,i)=>{
    const face=document.createElement('div'),col=i%3;
    face.className='zine-face';
    face.style.width=(col===1?800:400)+'px';
    face.style.backgroundSize=(col===1?'200%':'400%')+' 200%';
    face.style.backgroundPosition=(col*50)+'% '+(i<3?0:100)+'%';
    surfaces.append(face);
    return face;
  });
  // Preload the reverse so the first gate turn has ink on both sides.
  const verso=new Image();
  verso.src='assets/lad2006/zine-verso.webp';
  const buttons = [...document.querySelectorAll('[data-fold]')];
  const keys = buttons.map(b => b.dataset.fold);
  const fraction = {left:0,right:0,half:0,turn:0};
  const target = {...fraction}, animations = new Map(), handles = {};
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let width, height, unit, frame, drag, cameraX=0, cameraY=0;
  const pi = Math.PI;
  const marks = {left:[-148.5,-60], right:[148.5,-108]};
  const label = {left:'left gate',right:'right gate'};
  const seam=document.querySelector('#seam'), menu=document.querySelector('#halves'), choose=document.querySelector('#choose');
  const frontViews={'-1':'Upper · Façades', '0':'Whole sheet', '1':'Lower · Street'};
  const reverseViews={'-1':'Left · Street', '0':'Whole sheet', '1':'Right · Street'};
  let opener, viewingFromBack=false;
  function canChoose(){
    return !drag && !animations.has('turn') && keys.some(k=>target[k]===1 && fraction[k]===1);
  }
  function closeMenu(restore=false){
    menu.hidden=true;
    for(const b of [choose,seam]) b.setAttribute('aria-expanded','false');
    if(restore && opener && !opener.disabled)opener.focus({preventScroll:true});
  }
  function openMenu(button){
    if(!canChoose())return;
    if(!menu.hidden){closeMenu();return;}
    opener=button;menu.hidden=false;
    for(const b of [choose,seam])b.setAttribute('aria-expanded','true');
    menu.querySelector('[data-view="'+target.half+'"]').focus({preventScroll:true});
  }
  for(const b of [choose,seam])b.addEventListener('click',()=>openMenu(b));
  for(const b of menu.children)b.addEventListener('click',()=>{
    if(canChoose()){viewingFromBack=Boolean(target.turn);animate('half',Number(b.dataset.view));}
    closeMenu(true);
  });
  document.addEventListener('pointerdown',e=>{if(!menu.contains(e.target)&&e.target!==seam&&e.target!==choose)closeMenu();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden)closeMenu(true);});
  function sync() {
    const names = [];
    for(const b of buttons) {
      const k=b.dataset.fold, closed=target[k]===1;
      b.setAttribute('aria-pressed',String(closed));
      handles[k].setAttribute('aria-label',(closed?'Unfold ':'Fold ')+label[k]);
      if(closed) names.push(label[k]);
    }
    const side=target.turn?'Reverse':'Front';
    const states=target.turn?reverseViews:frontViews;
    document.querySelector('#side').textContent=target.half ? side+' / '+states[target.half] : side;
    seam.disabled=choose.disabled=!canChoose();
    if(choose.disabled)closeMenu();
    for(const b of menu.children){
      b.textContent=states[b.dataset.view];
      b.setAttribute('aria-pressed',String(Number(b.dataset.view)===target.half));
    }
    document.querySelector('#status').textContent=side+'. '+(names.length?'Folded: '+names.join(', '):'Sheet open')+'. '+states[target.half];
    document.querySelector('#turn').setAttribute('aria-pressed',String(Boolean(target.turn)));
  }
  function animate(key,to) {
    target[key]=to;
    if(reduced.matches || fraction[key]===to){fraction[key]=to;animations.delete(key);}
    else animations.set(key,{from:fraction[key],to,start:performance.now(),duration:key==='turn'?820:610});
    sync();draw();
    if(!frame && animations.size) frame=requestAnimationFrame(tick);
  }
  function tick(now) {
    frame=0;
    let finished=false;
    for(const [k,a] of animations){
      const t=Math.min(1,(now-a.start)/a.duration);
      fraction[k]=a.from+(a.to-a.from)*t*t*(3-2*t);
      if(t===1){animations.delete(k);finished=true;}
    }
    if(finished)sync();
    draw();
    if(animations.size) frame=requestAnimationFrame(tick);
  }
  function openGateView(k){
    const other=k==='left'?'right':'left';
    if(!target[other] && (target.half || fraction.half))animate('half',0);
  }
  function toggle(k){
    if(target[k])openGateView(k);
    animate(k,1-target[k]);
  }

  // The vertical hinges sit at quarter-width. The A4 joins at y=±105 are seams,
  // not hinges. All faces share one 297 × 630 mm sheet and the same crease vertices.
  function project(x,y,wing,lower) {
    let z=0;
    function gates(){
      if(!wing)return;
      const hinge=wing*74.25, a=-wing*pi*fraction[wing<0?'left':'right'];
      const dx=x-hinge;
      x=hinge+dx*Math.cos(a)+z*Math.sin(a);
      z=-dx*Math.sin(a)+z*Math.cos(a);
    }
    gates();
    const half=fraction.half;
    if((half<0 && lower)||(half>0 && !lower)){
      // Fold the unused half away from the viewer; leave the chosen artwork on top.
      const a=pi*half*(viewingFromBack?-1:1), oldY=y;
      y=oldY*Math.cos(a)-z*Math.sin(a);
      z=oldY*Math.sin(a)+z*Math.cos(a);
    }
    const flip=pi*fraction.turn, roll=-flip/2;
    const u=x*Math.cos(flip)+z*Math.sin(flip);
    z=-x*Math.sin(flip)+z*Math.cos(flip);
    const v=y, perspective=1250/(1250-z);
    return {x:(u*Math.cos(roll)-v*Math.sin(roll))*perspective,
      y:(u*Math.sin(roll)+v*Math.cos(roll))*perspective,z};
  }
  function screen(p){
    return {x:width/2+(p.x-cameraX)*unit,y:height/2+(p.y-cameraY)*unit,z:p.z};
  }
  function line(a,b,colour,lineWidth,dash=[]) {
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.strokeStyle=colour;
    ctx.lineWidth=lineWidth;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);
  }
  function outline(p){
    ctx.beginPath();ctx.moveTo(p[0].x,p[0].y);for(const v of p.slice(1))ctx.lineTo(v.x,v.y);ctx.closePath();
  }
  // Map the four corners of the scanned rectangle to the projected paper.
  // Perspective division keeps straight pen lines straight as a flap turns.
  function mapScan(panel,order){
    const {row,col,p,cross}=panel,face=faces[row*3+col];
    const [a,b,c,d]=p, w=col===1?800:400,h=1705;
    const bx=b.x-c.x,by=b.y-c.y,dx=d.x-c.x,dy=d.y-c.y;
    const det=bx*dy-dx*by;
    face.hidden=Math.abs(det)<.01;
    if(face.hidden)return;
    const ex=a.x-b.x+c.x-d.x,ey=a.y-b.y+c.y-d.y;
    const g=(ex*dy-dx*ey)/det,k=(bx*ey-ex*by)/det;
    const matrix=[(b.x*(1+g)-a.x)/w,(b.y*(1+g)-a.y)/w,0,g/w,
      (d.x*(1+k)-a.x)/h,(d.y*(1+k)-a.y)/h,0,k/h,0,0,1,0,a.x,a.y,0,1];
    face.style.transform='matrix3d('+matrix.join(',')+')';
    face.style.zIndex=order;
    face.classList.toggle('verso',cross<0);
  }
  function draw() {
    if(!width||!height)return;
    const angle=pi/2*fraction.turn,c=Math.cos(angle),s=Math.sin(angle);
    unit=Math.min((width-52)/(297*c+630*s),(height-24)/(630*c+297*s));
    ctx.clearRect(0,0,width,height);
    const panels=[], xs=[-148.5,-74.25,74.25,148.5],ys=[-315,0,315];
    for(let row=0;row<2;row++)for(let col=0;col<3;col++){
      const f=(x,y)=>project(x,y,col-1,row===1);
      const p=[f(xs[col],ys[row]),f(xs[col+1],ys[row]),f(xs[col+1],ys[row+1]),f(xs[col],ys[row+1])];
      const cross=(p[1].x-p[0].x)*(p[3].y-p[0].y)-(p[1].y-p[0].y)*(p[3].x-p[0].x);
      // At a flat fold the faces coincide. Stack the outside layer above the inside one.
      const g=col===1?0:fraction[col===0?'left':'right'];
      const tucked=(fraction.half<0 && row===1)||(fraction.half>0 && row===0);
      const stack=tucked ? -2*Math.abs(fraction.half) : 0;
      const depth=p.reduce((v,q)=>v+q.z/4,0)+(Math.cos(pi*fraction.turn)*g+stack)*.04;
      panels.push({p,cross,depth,col,row,f});
    }
    // Track the projected paper bounds as the other half tucks underneath.
    const points=panels.flatMap(panel=>panel.p);
    const xx=points.map(p=>p.x), yy=points.map(p=>p.y);
    const x0=Math.min(...xx),x1=Math.max(...xx),y0=Math.min(...yy),y1=Math.max(...yy);
    const t=Math.abs(fraction.half), blend=t*t*(3-2*t);
    cameraX=blend*(x0+x1)/2;cameraY=blend*(y0+y1)/2;
    const closeup=Math.min((width-52)/Math.max(1,x1-x0),(height-40)/Math.max(1,y1-y0),unit*2.05);
    unit+=(closeup-unit)*blend;
    for(const panel of panels)panel.p=panel.p.map(screen);
    panels.sort((a,b)=>a.depth-b.depth);
    panels.forEach(mapScan);
    // Draw one common shadow so flat creases never look like gaps between cards.
    ctx.save();ctx.shadowColor='rgba(46,57,62,.20)';ctx.shadowBlur=12;ctx.shadowOffsetY=6;
    ctx.beginPath();
    for(const {p,cross} of panels){const pts=cross<0?[...p].reverse():p;ctx.moveTo(pts[0].x,pts[0].y);for(const q of pts.slice(1))ctx.lineTo(q.x,q.y);ctx.closePath();}
    ctx.fillStyle='#ebe8dc';ctx.fill();ctx.restore();
    for(const {p,cross,col,row,f} of panels){
      const movement=col===1?0:Math.sin(pi*fraction[col===0?'left':'right']);
      const shade=Math.round(27*movement+20*Math.sin(pi*Math.abs(fraction.half)));
      const rgb=cross>=0?[255,254,249]:[239,234,221];
      outline(p);ctx.fillStyle='rgb('+rgb.map(v=>v-shade).join(',')+')';ctx.fill();
      ctx.strokeStyle='rgba(84,88,83,.28)';ctx.lineWidth=.65;ctx.stroke();
      const join=row?105:-105;
      line(screen(f(xs[col],join)),screen(f(xs[col+1],join)),'rgba(129,123,106,.29)',.7,[2,4]);
    }
    for(const k of keys){
      const [x,y]=marks[k],a=screen(project(x,y,k==='left'?-1:1,false));
      const h=handles[k];h.style.left=a.x+'px';h.style.top=a.y+'px';
    }
    const rightEdge=screen(project(148.5,0,1,false)), hinge=screen(project(74.25,0,0,false));
    const point=fraction.right>.5?hinge:rightEdge;
    seam.style.left=point.x+'px';seam.style.top=point.y+'px';
    menu.style.left=Math.max(6,Math.min(width-165,point.x-162))+'px';
    menu.style.top=Math.max(4,Math.min(height-125,point.y-60))+'px';
  }
  function resize(){
    width=field.clientWidth;height=field.clientHeight;
    const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);draw();
  }
  for(const k of keys){
    const h=document.createElement('button');h.type='button';h.className='edge edge-'+k;field.append(h);handles[k]=h;
    let suppressClick=false;
    h.addEventListener('pointerdown',e=>{
      if(drag || e.button!==0 || animations.has('turn'))return;
      animations.delete(k);suppressClick=false;
      const [x,y]=marks[k],wing=k==='left'?-1:k==='right'?1:0;
      const start=fraction[k];fraction[k]=0;const p=screen(project(x,y,wing,false));
      fraction[k]=1;const q=screen(project(x,y,wing,false));fraction[k]=start;
      drag={id:e.pointerId,k,x:e.clientX,y:e.clientY,dx:q.x-p.x,dy:q.y-p.y,start};
      h.setPointerCapture(e.pointerId);
    });
    window.addEventListener('pointermove',e=>{
      if(drag?.k!==k||drag.id!==e.pointerId)return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(Math.hypot(dx,dy)<3&&!suppressClick)return;
      if(!suppressClick){openGateView(k);closeMenu();}
      suppressClick=true;
      const t=(dx*drag.dx+dy*drag.dy)/Math.max(1,drag.dx**2+drag.dy**2);
      fraction[k]=Math.max(0,Math.min(1,drag.start+t));draw();
    });
    window.addEventListener('pointerup',e=>{
      if(drag?.k!==k||drag.id!==e.pointerId)return;
      drag=null;if(suppressClick)animate(k,Number(fraction[k]>=.5));
    });
    h.addEventListener('pointercancel',()=>{if(drag?.k===k){drag=null;animate(k,target[k]);}});
    h.addEventListener('click',()=>{if(!suppressClick)toggle(k);suppressClick=false;});
  }
  for(const b of buttons)b.addEventListener('click',()=>toggle(b.dataset.fold));
  document.querySelector('#turn').addEventListener('click',()=>{closeMenu();animate('half',0);for(const k of keys)animate(k,0);animate('turn',1-target.turn);});
  document.querySelector('#reset').addEventListener('click',()=>{closeMenu();animate('half',0);for(const k of keys)animate(k,0);});
  new ResizeObserver(resize).observe(field);sync();resize();
})();

// Both drawings share the same canvas, so their outlines stay registered.
(() => {
  const icon = document.querySelector('.diary-return');
  function paint() {
    const travel = document.documentElement.scrollHeight - innerHeight;
    const progress = Math.min(1, Math.max(0, scrollY / Math.max(1, travel)));
    icon.style.setProperty('--progress', progress);
  }
  addEventListener('scroll', paint, {passive: true});
  addEventListener('pageshow', paint);
  addEventListener('resize', paint);
  new ResizeObserver(paint).observe(document.body);
  paint();
})();
