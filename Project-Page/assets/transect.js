(() => {
const phone = matchMedia('(max-width: 700px)');
let initialized = false;
function init(autoStart) {
  if (initialized || phone.matches) return;
  initialized = true;
  for (const image of document.querySelectorAll('#ridge-opening image')) {
    if (!image.hasAttribute('href')) image.setAttribute('href', image.dataset.src);
  }
const records=[{"step":1,"file":"assets/steps/01-history.svg","x":369,"y":56,"width":3768,"height":744},{"step":2},{"step":3,"file":"assets/steps/03-vegetation-and-upper-outpost.webp","x":0,"y":741,"width":4172,"height":1578},{"step":4,"file":"assets/steps/04-forest-platform.webp","x":2119,"y":1436,"width":2053,"height":918},{"step":5,"file":"assets/steps/05-isolated-bungalow.svg?v=71c6ddf8d9","x":0,"y":1998,"width":1834,"height":880},{"step":6,"file":"assets/steps/06-final-bungalow.webp","x":1995,"y":2353,"width":2177,"height":542}];
const pathLayers=[{"file":"assets/steps/path-1.webp","x":1137,"y":565,"width":2477,"height":995,"step":2,"foreground":false},{"file":"assets/steps/path-2.webp","x":834,"y":1527,"width":1313,"height":701,"step":4,"foreground":false},{"file":"assets/steps/path-2-foreground.webp","x":1490,"y":2208,"width":257,"height":114,"step":4,"foreground":true},{"file":"assets/steps/path-3.webp","x":1466,"y":2221,"width":857,"height":567,"step":6,"foreground":false},{"file":"assets/steps/path-3-foreground.webp","x":1490,"y":2228,"width":365,"height":304,"step":6,"foreground":true}];
const pathUnderlay={"file":"assets/steps/vegetation-under-path.webp","x":837,"y":1536,"width":1307,"height":403};

const width=4172,height=2947;
const titles=['Ridge history','The upper paths','Vegetation and the upper outpost','The next path and forest platform','The isolated bungalow','The final bungalow'];
const focus=[[62,0,1150,236],[65,-8,1150,454],[0,195,1150,580],[170,327,1150,660],[0,510,610,813],[432,588,1150,813]];
const board=document.querySelector('#board'),view=document.querySelector('#view'),nav=document.querySelector('#steps-nav');
board.style.width=width+'px';board.style.height=height+'px';
const images=records.map((r,i)=>{
  if(i===1)return null;
  const el=i===0?document.getElementById('ridge-opening'):document.createElement('img');
  el.classList.add('artwork');el.setAttribute('aria-label',titles[i]);el.draggable=false;
  Object.assign(el.style,{left:r.x+'px',top:r.y+'px',width:r.width+'px',height:r.height+'px'});
  if(i!==4&&i!==0){el.alt=titles[i];el.dataset.src=r.file}
  board.append(el);return el;
});
// Keep each road section in its own opacity layer so stepping backwards
// reverses an in-progress fade without moving a clipping boundary.
function addLayer(record,before){
  const img=document.createElement('img');
  img.alt='';img.draggable=false;img.className='artwork';
  img.src=record.file;
  Object.assign(img.style,{left:record.x+'px',top:record.y+'px',width:record.width+'px',height:record.height+'px'});
  board.insertBefore(img,before);
  return img;
}
const vegetationDetail=addLayer(pathUnderlay,images[3]);
const roads=pathLayers.map(part=>addLayer(part,part.foreground?null:images[2]));
const buttons=titles.map((title,i)=>{
  const b=document.createElement('button');
  b.title=(i+1)+' · '+title;
  b.setAttribute('aria-label',b.title);
  b.onclick=()=>show(i);
  nav.append(b);
  return b;
});let active=-1,routeReadyAt=0;
function frame(bounds){
  const [left,top,right,bottom]=bounds,unit=width/1150;
  const s=Math.min((view.clientWidth-24)/((right-left)*unit),(view.clientHeight-18)/((bottom-top)*unit));
  const tx=(view.clientWidth-(right+left)*unit*s)/2,ty=(view.clientHeight-(bottom+top)*unit*s)/2;
  board.style.transform='translate('+tx+'px,'+ty+'px) scale('+s+')';
}
function camera(){frame(focus[active])}
function show(i){
  if(i===active)return;
  images.forEach(el=>{if(el?.dataset.src && !el.hasAttribute('src'))el.src=el.dataset.src});
  const previous=active,now=performance.now();
  active=i;
  if(i>previous && pathLayers.some(part=>part.step>previous+1 && part.step<=i+1))routeReadyAt=now+500;
  roads.forEach((img,n)=>img.classList.toggle('shown',pathLayers[n].step<=i+1));
  images.forEach((im,j)=>{
    buttons[j].setAttribute('aria-current',String(j===i));
    if(!im)return;
    const arriving=j>previous&&j<=i&&[2,4,5].includes(j);
    im.style.transitionDelay=arriving&&!matchMedia('(prefers-reduced-motion: reduce)').matches?Math.max(0,routeReadyAt-now)+'ms':'';
    if(j===4){
      if(i>=4&&!im.hasAttribute('src'))im.src=records[4].file;
      if(i<4)im.removeAttribute('src');
    }
    im.classList.toggle('shown',j<=i);
  });
  vegetationDetail.style.transitionDelay=i===2?images[2].style.transitionDelay:'';
  vegetationDetail.classList.toggle('shown',i===2);
  board.style.transition=i===0?'none':'';
  camera();
  document.querySelector('#status').textContent=(i+1)+' / 6　'+titles[i];
  document.querySelector('#hint').textContent=i===5?'Scroll once more for the complete drawing ↓':'Scroll to follow the drawing ↓';
}

async function revealHistory(){
  if(reduced.matches){images[0].querySelector('#wipe').style.setProperty('transform','scaleX(1)','important');return;}
  const svg=images[0],wipe=svg.querySelector('#wipe');
  await Promise.all([...svg.querySelectorAll('image')].map(node=>{
    const im=new Image();im.src=node.getAttribute('href');return im.decode();
  }));
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    wipe.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:2800,easing:'linear',fill:'forwards'});
  }));
}

const track=document.getElementById('transect-track'),reduced=matchMedia('(prefers-reduced-motion:reduce)');
const heading=document.querySelector('#transects h2');
let resolving=false;
function freeze(){
  if(track.hidden || resolving)return;
  resolving=true;
  document.documentElement.classList.remove('reading-transect');
  document.documentElement.classList.add('resolving-transect');
  window.scrollTo({top:0,behavior:'instant'});
  const complete=()=>{
    track.hidden=true;track.classList.remove('resolving');resolving=false;
    document.documentElement.classList.remove('resolving-transect');
    heading.focus({preventScroll:true});
  };
  if(active!==5 || reduced.matches){complete();return}
  const drawing=document.querySelector('.final-board img').getBoundingClientRect();
  const origin=view.getBoundingClientRect();
  track.classList.add('resolving');
  board.style.transform='translate('+(drawing.left-origin.left)+'px,'+(drawing.top-origin.top)+'px) scale('+drawing.width/width+')';
  track.animate([{opacity:1,offset:0},{opacity:1,offset:.55},{opacity:0,offset:1}],{duration:720,fill:'none'}).finished.then(complete,complete);
}function advance(dir){
  if(resolving)return;
  if(active===5 && dir>0){freeze();return}
  show(Math.max(0,Math.min(5,active+dir)));
}
function play(){
  track.hidden=false;
  document.documentElement.classList.remove('starting-transect');
  lastWheel=total=lastTurn=0;used=false;
  document.documentElement.classList.add('reading-transect');
  const wipe=images[0].querySelector('#wipe');
  wipe.getAnimations().forEach(a=>a.cancel());
  active=-1;show(0);
  revealHistory().catch(()=>wipe.style.setProperty('transform','scaleX(1)','important'));
  track.tabIndex=-1;track.focus({preventScroll:true});
}
let lastWheel=0,total=0,used=false,lastTurn=0;
track.addEventListener('wheel',event=>{
  if(event.ctrlKey || Math.abs(event.deltaX)>Math.abs(event.deltaY))return;
  event.preventDefault();
  const now=performance.now();
  if(now-lastWheel>145){total=0;used=false}
  lastWheel=now;
  if(used || now-lastTurn<220)return;
  total+=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?innerHeight:1);
  if(Math.abs(total)>=24){used=true;lastTurn=now;advance(Math.sign(total))}
},{passive:false});
let start=null;
track.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')start=e.clientY});
track.addEventListener('pointercancel',()=>start=null);
track.addEventListener('pointerup',e=>{
  if(start!==null && Math.abs(start-e.clientY)>28)advance(Math.sign(start-e.clientY));
  start=null;
});
track.addEventListener('keydown',e=>{
  if(e.key===' ' && e.target.tagName==='BUTTON')return;
  if(['ArrowDown','PageDown',' ','ArrowUp','PageUp','Escape'].includes(e.key)){
    e.preventDefault();if(e.repeat)return;
    if(e.key==='Escape')freeze();else advance(['ArrowUp','PageUp'].includes(e.key)?-1:1);
  }
});
document.getElementById('show-full').onclick=freeze;
document.getElementById('replay').onclick=play;
addEventListener('resize',()=>{if(!track.hidden)camera()});
reduced.addEventListener('change',()=>{if(reduced.matches)freeze()});
if(autoStart && !reduced.matches && ['', '#top','#transects'].includes(location.hash))play();


  phone.addEventListener('change', () => {
    if (phone.matches && !track.hidden) {
      track.hidden = true;
      track.classList.remove('resolving');
      document.documentElement.classList.remove('reading-transect','starting-transect','resolving-transect');
    }
  });
}
init(true);
phone.addEventListener('change', () => init(false));
})();
