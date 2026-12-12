const rooms = [
  {name:'Study Room', color:'#385d97', points:[[623,42]]},
  {name:'Library', color:'#3883a0', points:[[176,165]]},
  {name:'Terrace', color:'#39774d', points:[[676,181],[465,738]]},
  {name:'Physiotherapy Centre', color:'#995f43', points:[[392,368]]},
  {name:'Function Room', color:'#956d18', points:[[351,553]]},
  {name:'Movie / Game Room', color:'#a94471', points:[[654,628]]}
];
const rail=document.querySelector('.rail');
const gallery=document.querySelector('.perspectives');
const intro=document.querySelector('.introduction');
const elevation=document.querySelector('.elevation svg');
const nav=document.querySelector('.view-nav');

const labels=['Elevation', ...rooms.map(room=>room.name), 'Full board', ...timelineStages.map(stage=>stage.year), 'Overview'];
const comicStart=labels.length;
const archiveStart=comicStart+comicReader.beats.length;
const lastBoard=archiveStart+comicReader.boards.length-1;
// Mobile traverses the existing drawings, omitting the two overviews and comic beats.
const phone=matchMedia('(max-width:700px), (pointer:coarse) and (max-width:1000px) and (max-height:540px)');
const firstYear=rooms.length+2;
const roomSteps=rooms.map((_,i)=>i+1);
const yearSteps=timelineStages.map((_,i)=>firstYear+i);
const panelSteps=comicReader.boards.map((_,i)=>archiveStart+i);
const phoneSteps=[0,...roomSteps,...yearSteps,...panelSteps];
function phoneStep(n){
  if(n===firstYear-1)return roomSteps.at(-1);
  if(n===comicStart-1)return yearSteps.at(-1);
  if(n>=comicStart && n<archiveStart)return lastBoard;
  return n;
}
function picker(selector,entries){
  const container=document.querySelector(selector);
  return entries.map(([label,destination,description])=>{
    const button=document.createElement('button');
    button.type='button';button.textContent=label;
    if(description)button.setAttribute('aria-label',description);
    button.addEventListener('click',()=>show(destination));
    container.append(button);
    return button;
  });
}
const sections=picker('.section-picker',[['Project Introduction',0],['Elevation',1],['Timeline',firstYear],['Gallery',archiveStart]]);
const roomPicker=picker('.elevation-picker',rooms.map((r,i)=>[i+1,i+1,'Elevation '+(i+1)+' · '+r.name]));
const yearPicker=picker('.year-picker',timelineStages.map((stage,i)=>[stage.year,yearSteps[i]]));
const panelPicker=picker('.panel-picker',comicReader.boards.map(([name],i)=>[name,panelSteps[i]]));
function markCurrent(buttons,current){
  buttons.forEach((button,i)=>{
    if(i===current)button.setAttribute('aria-current','step');
    else button.removeAttribute('aria-current');
  });
}
document.querySelector('.mobile-next').addEventListener('click',()=>{show(1);roomPicker[0].focus({preventScroll:true})});
let step=0;
const views=rooms.map((room,index)=>{
  const figure=document.createElement('figure');
  const image=new Image();
  image.src='assets/rooms/room-'+(index+1)+'.jpg';
  image.alt=room.name+' perspective';
  const caption=document.createElement('figcaption');
  const number=document.createElement('span');
  number.className='room-number';
  number.style.setProperty('--accent',room.color);
  number.textContent=String(index+1).padStart(2,'0');
  const name=document.createElement('h2');
  name.textContent=room.name;
  caption.append(number,name);
  figure.append(image,caption);
  gallery.append(figure);
  const markers=room.points.map(([x,y])=>{
    const ring=document.createElementNS('http://www.w3.org/2000/svg','circle');
    ring.setAttribute('cx',x);ring.setAttribute('cy',y);ring.setAttribute('r',20);
    ring.classList.add('halo');
    elevation.append(ring);
    return ring;
  });
  return {figure,markers};
});
const buttons=labels.map((name,i)=>{
  const button=document.createElement('button');
  button.type='button';button.textContent=i>0 && i<7?i:name;
  if(i>=8)button.classList.add('phase-stop');
  button.setAttribute('aria-label',i>0&&i<7?i+' · '+name:name);
  button.title=name;button.addEventListener('click',()=>show(i));
  nav.append(button);return button;
});
const comicEntry=document.createElement('button');
comicEntry.type='button';
comicEntry.textContent='Read comic →';
comicEntry.addEventListener('click',()=>show(comicStart));
nav.append(comicEntry);
const projectReturn=document.querySelector('.project-return');
const galleryEntry=document.querySelector('.gallery-entry');
galleryEntry.addEventListener('click',()=>{
  show(archiveStart);
  projectReturn.focus({preventScroll:true});
});
projectReturn.addEventListener('click',()=>{
  show(0);
  galleryEntry.focus({preventScroll:true});
});
function move(direction){
  if(phone.matches){
    const next=phoneSteps[phoneSteps.indexOf(step)+direction];
    if(next!==undefined)show(next);
    return;
  }
  if(step===archiveStart-1 && direction>0){show(lastBoard);return;}
  if((step===archiveStart && direction<0) || (step===lastBoard && direction>0))return;
  show(step+direction);
}
function show(next){
  step=Math.max(0,Math.min(lastBoard,phone.matches?phoneStep(next):next));
  // Room six stays in place underneath the board during the reversible reveal.
  const inTimeline=step>=8 && step<comicStart;
  const inComic=step>=comicStart && step<archiveStart;
  const inArchive=step>=archiveStart;
  const overview=step===comicStart-1;
  const comicOffset=inComic?step-comicStart:-1;
  const board=inArchive?step-archiveStart:-1;
  if(phone.matches){
    markCurrent(sections,inArchive?3:inTimeline?2:step===0?0:1);
    markCurrent(roomPicker,step-1);
    markCurrent(yearPicker,step-firstYear);
    markCurrent(panelPicker,board);
    if(inTimeline)timeline.scrollTop=0;
  }
  nav.hidden=inComic||inArchive;
  comicEntry.hidden=!overview;
  projectReturn.hidden=step===0;
  galleryEntry.hidden=step!==0;
  comicReader.display(comicOffset,board);
  const room=Math.min(step,6);
  intro.hidden=room!==0;gallery.hidden=room===0;
  views.forEach(({figure,markers},i)=>{
    const active=room===i+1;
    figure.classList.toggle('active',active);figure.setAttribute('aria-hidden',String(!active));
    for(const ring of markers)ring.classList.toggle('active',active);
  });
  buttons.forEach((button,i)=>{
    button.hidden=overview?i<comicStart-2:inTimeline?i<7:i>8||i===8&&step!==7;
    if(i===8){
      button.textContent=inTimeline?'Now':'Timeline →';
      button.setAttribute('aria-label',inTimeline?'Now':'Continue right to the timeline');
    }
    if(i===step)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');
  });
  document.querySelector('.section-name').textContent=inArchive?'Board gallery':inComic?'The comic':inTimeline?'Timeline':'The Rooms';
  displayTimeline(inTimeline?step-8:-1);
  document.querySelector('.page-count').textContent=step>0&&step<7?step+' / 6':'';
  const beat=comicReader.beats[comicOffset];
  const announcement=inComic?'Panel '+(beat.panel+1)+' of '+comicReader.panels.length+'. '+
    (beat.line?[beat.line.action,beat.line.text].filter(Boolean).join(' '):comicReader.panels[beat.panel].alt):
    inArchive?comicReader.boards[board][0]+' board, '+(board+1)+' of '+comicReader.boards.length:labels[step];
  document.querySelector('[role=status]').textContent=announcement;
  if (room===0) fitCopy();
  alignBoard();
  rail.classList.toggle('full-board',step>=7);
  document.querySelector('.studio').inert=step>=7;
  document.querySelector('.board').inert=step!==7;
  document.querySelector('.board a').tabIndex=step===7?0:-1;
}
// Register the board's elevation crop (710,64 to 1548,1054 on the proof)
// against the elevation already on screen. CSS interpolates both directions.
const boardFrame=document.querySelector('.board a');
function alignBoard(){
  const frame=boardFrame.getBoundingClientRect();
  const facade=elevation.getBoundingClientRect();
  if(!frame.width || !facade.width)return;
  const scale=facade.width/(frame.width*838/1548);
  const left=facade.left-frame.left-frame.width*710/1548*scale;
  const top=facade.top-frame.top-frame.height*64/1095*scale;
  rail.style.setProperty('--facade-frame','translate('+left+'px,'+top+'px) scale('+scale+')');
}
function fitCopy(){
  if(phone.matches){intro.querySelector('.project-copy').style.removeProperty('--copy-size');return}
  if(intro.hidden)return;
  const copy=intro.querySelector('.project-copy');
  copy.style.removeProperty('--copy-size');
  let size=parseFloat(getComputedStyle(copy).fontSize);
  const bottom=intro.getBoundingClientRect().bottom-5;
  const hint=intro.querySelector('.instruction');
  while(hint.getBoundingClientRect().bottom>bottom && size>8){
    size-=.25;
    copy.style.setProperty('--copy-size',size+'px');
  }
}
let lastWheel=0, lastStep=0, sum=0, direction=0;
window.addEventListener('wheel',event=>{
  if(event.ctrlKey||event.metaKey)return;
  if(phone.matches && Math.abs(event.deltaY)>=Math.abs(event.deltaX))return;
  if(step>=8 && Math.abs(event.deltaY)>Math.abs(event.deltaX) && timeline.contains(event.target)){
    const remaining=timeline.scrollHeight-timeline.clientHeight-timeline.scrollTop;
    if(event.deltaY>0 && remaining>2 || event.deltaY<0 && timeline.scrollTop>2)return;
  }
  event.preventDefault();
  const delta=Math.abs(event.deltaX)>Math.abs(event.deltaY)?event.deltaX:event.deltaY;
  const now=performance.now(),sign=Math.sign(delta);
  if(now-lastWheel>150||sign!==direction){sum=0;lastStep=0}
  lastWheel=now;direction=sign;
  sum+=delta*(event.deltaMode===1?16:event.deltaMode===2?innerHeight:1);
  if(Math.abs(sum)>=26 && (lastStep===0 || (step<7 && now-lastStep>540 && Math.abs(delta)>8))){
    move(sign);sum=0;lastStep=now;
  }
},{passive:false});
let start=null;
rail.addEventListener('touchstart',e=>{
  start=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null;
},{passive:true});
rail.addEventListener('touchmove',e=>{
  if(!start || e.touches.length!==1 || !e.cancelable)return;
  const dx=e.touches[0].clientX-start[0],dy=e.touches[0].clientY-start[1];
  if(Math.abs(dx)>Math.abs(dy) && Math.abs(dx)>6)e.preventDefault();
},{passive:false});
rail.addEventListener('touchend',e=>{
  if(!start||e.touches.length){start=null;return}
  const dx=start[0]-e.changedTouches[0].clientX,dy=start[1]-e.changedTouches[0].clientY;
  start=null;
  if(phone.matches && Math.abs(dy)>=Math.abs(dx))return;
  if(step>=8 && step<comicStart && Math.abs(dy)>Math.abs(dx) && timeline.scrollHeight>timeline.clientHeight+2)return;
  const d=Math.abs(dx)>Math.abs(dy)?dx:dy;
  if(Math.abs(d)>32){if(e.cancelable)e.preventDefault();move(Math.sign(d))}
},{passive:false});
rail.addEventListener('touchcancel',()=>start=null);
window.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey)return;
  if(phone.matches && ['ArrowUp','ArrowDown','PageUp','PageDown'].includes(e.key))return;
  const directions={ArrowRight:1,ArrowDown:1,PageDown:1,ArrowLeft:-1,ArrowUp:-1,PageUp:-1};
  if(e.key in directions){e.preventDefault();move(directions[e.key]);}
  if(e.key==='Home'){e.preventDefault();show(step>=archiveStart?archiveStart:0);}
  if(e.key==='End'){e.preventDefault();show(step>=comicStart?lastBoard:step>=8?comicStart-1:7);}
});
new ResizeObserver(()=>{fitCopy();alignBoard()}).observe(rail);
document.fonts.ready.then(()=>{fitCopy();alignBoard()});
try{if(sessionStorage.getItem('lad2007-entering')){document.body.classList.add('arriving');sessionStorage.removeItem('lad2007-entering')}}catch{}
const entryPoints={'#timeline':8,'#comic':comicStart,'#gallery':lastBoard,'#poster':archiveStart};
function openEntryPoint(){
  show(phone.matches && location.hash==='#gallery'?archiveStart:entryPoints[location.hash]??0);
}
function setReaderLayout(){
  document.documentElement.classList.toggle('phone-reader',phone.matches);
  show(step);
}
phone.addEventListener('change',setReaderLayout);
document.documentElement.classList.toggle('phone-reader',phone.matches);
window.addEventListener('hashchange',openEntryPoint);
openEntryPoint();
