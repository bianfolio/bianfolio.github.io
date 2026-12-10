(() => {
  const board = document.querySelector('.puzzle-board');
  const status = document.querySelector('#puzzle-count');
  // Coordinates in square widths, following the original pin-up from crown to roots.
  const drawings = [
    ['Leaf canopy', 2.13, .34, .51, -.24],
    ['Left fork', 1.63, 1.34, -.62, -.34],
    ['Right fork in ink', 2.63, 1.34, .67, -.31],
    ['Trunk in pencil', 2.13, 2.34, -.36, -.23],
    ['Fruit on the trunk', 2.13, 3.34, .46, -.2],
    ['Base of the tree', 2.13, 4.34, -.52, .29],
    ['Cut figs', .79, 3.34],
    ['Fig and leaves', .79, 2.34],
    ['A cluster of figs', 3.48, 2.34],
    ['Dense fruit cluster', 3.48, 3.34]
  ];
  let selected, drag, count;
  function position(el,x,y){
    el.style.left = (100*x/5.4)+'%';
    el.style.top = (100*y/5.8)+'%';
  }
  function select(piece){
    if(selected){
      selected.tile.classList.remove('selected');
      selected.tile.setAttribute('aria-pressed','false');
      selected.slot.classList.remove('target'); selected.slot.disabled=true;
    }
    selected=piece;
    if(!piece)return;
    piece.tile.classList.add('selected');piece.tile.setAttribute('aria-pressed','true');
    piece.slot.classList.add('target');piece.slot.disabled=false;
  }
  function place(piece){
    if(piece!==selected)return;
    const keyboardFocus = board.contains(document.activeElement);
    select(null);
    const fixed=document.createElement('span');fixed.className='placed';
    fixed.append(piece.tile.firstElementChild);position(fixed,piece.x,piece.y);
    piece.slot.replaceWith(fixed);piece.tile.remove();
    count++;
    status.textContent=count===6?'All six tree drawings are in place. The tree is complete.':count+' of 6 tree drawings placed';
    if(keyboardFocus)(board.querySelector('.puzzle-tile')||document.querySelector('#puzzle-reset')).focus({preventScroll:true});
  }
  function render(){
    select(null);drag=null;count=0;board.replaceChildren();status.textContent='0 of 6 tree drawings placed';
    drawings.forEach(([name,x,y,dx,dy],i)=>{
      const image=new Image();image.src='assets/sketch-'+(i+1)+'.webp';image.alt=name;image.draggable=false;
      if (dx === undefined) {
        const study=document.createElement('span');
        study.className='placed fruit-study';study.append(image);
        position(study,x,y);board.append(study);
        return;
      }
      const tile=document.createElement('button'),slot=document.createElement('button');
      const piece={tile,slot,x,y};
      tile.type=slot.type='button';slot.className='puzzle-slot';slot.disabled=true;
      slot.setAttribute('aria-label','Place '+name.toLowerCase()+' here');
      tile.className='puzzle-tile';tile.setAttribute('aria-label','Select '+name.toLowerCase());tile.setAttribute('aria-pressed','false');
      tile.append(image);
      position(slot,x,y);position(tile,x+dx,y+dy);board.append(tile,slot);
      slot.addEventListener('click',()=>place(piece));
      tile.addEventListener('click',()=>select(piece));
      tile.addEventListener('pointerdown',event=>{
        if(drag||event.button!==0)return;
        select(piece);drag={id:event.pointerId,x:event.clientX,y:event.clientY};
        tile.setPointerCapture(event.pointerId);
      });
      tile.addEventListener('pointermove',event=>{
        if(selected!==piece||drag?.id!==event.pointerId)return;
        tile.style.transform='translate('+(event.clientX-drag.x)+'px,'+(event.clientY-drag.y)+'px)';
      });
      tile.addEventListener('pointerup',event=>{
        if(selected!==piece||drag?.id!==event.pointerId)return;
        tile.style.transform='translate('+(event.clientX-drag.x)+'px,'+(event.clientY-drag.y)+'px)';
        const box=slot.getBoundingClientRect(),rect=tile.getBoundingClientRect();
        const dist=Math.hypot(rect.left-box.left,rect.top-box.top);
        const moved=Math.hypot(event.clientX-drag.x,event.clientY-drag.y)>4;
        drag=null;tile.style.transform='';
        if(moved && dist<box.width*.55)place(piece);
      });
      tile.addEventListener('lostpointercapture',event=>{
        if(drag?.id===event.pointerId){drag=null;tile.style.transform='';}
      });
    });
  }
  document.querySelector('#puzzle-reset').addEventListener('click',render);
  render();
})();
