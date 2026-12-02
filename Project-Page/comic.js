const comicReader = (() => {
  // Coordinates are shared by the scene drawings and the separately exported ink.
  const panels = [
    {rect:[54,52,1247,541], alt:'A resident spots a sign outside a flat.', lines:[
      {ink:'discovery', rect:[32,68,239,169], text:'IKEA?'}]},
    {rect:[1022,52,1016,539], alt:'The next doorway comes into view.', lines:[
      {ink:'bang', rect:[1284,6,294,219], text:'BANG!', action:'A visitor opens the door.'}]},
    {rect:[1759,52,713,541], alt:'A sofa and low table sit on a patterned rug.'},
    {rect:[2153,52,786,541], alt:'The view continues across the furnished room to the kitchen.'},
    {rect:[2620,58,661,538], alt:'The visitor pauses beside a red sofa.', lines:[
      {ink:'showroom', rect:[2815,28,342,172], text:'So… it’s like a small showroom?'}]},
    {rect:[54,774,1446,715], alt:'A representative and a resident meet inside the showroom.', lines:[
      {ink:'welcome', rect:[40,648,552,288], text:'Hi, I’m from IKEA. We’re setting up a temporary exhibition here. Feel free to look around'},
      {ink:'renovation', rect:[473,678,493,245], text:'The renovation will improve the unit, while still allowing residents to return later'},
      {ink:'reply', rect:[1023,686,476,250], text:'Sounds like it saves time cost'}]},
    {rect:[1520,652,1764,837], alt:'Neighbours browse the furniture and displays.'},
    {rect:[54,1558,1076,747], alt:'Two floor plans show the unit during and after its temporary use.',
      detail:['ink-plan-tail',[155,1285,241,283]], lines:[
      {ink:'plan-caption', rect:[78,2258,935,29], text:'Units are temporarily occupied, upgraded, and gradually returned to residents'}]},
    {rect:[1230,1558,1440,750], alt:'Years later, a parent holds a child in the living room.',
      detail:['ink-years',[972,1823,441,196]], lines:[
      {ink:'coming', rect:[1826,1611,342,172], text:'Coming!'}]},
    {rect:[2240,1606,1044,702], alt:'A family member calls from the dining room.', lines:[
      {ink:'dinner', rect:[2710,1551,551,288], text:'Dinner’s ready, come eat'}]}
  ];
  const beats = panels.flatMap((panel, index) =>
    [null, ...(panel.lines || [])].map(line => ({panel:index, line})));
  const boards = [
    ['Poster', 'assets/comic/poster.jpg', 'Life in Grids, the original Rotational Fabric project poster.'],
    ['Facade', 'assets/rooms/board.jpg', 'The elevation of Block 536 and six room perspectives.'],
    ['Timeline', 'assets/timeline/timeline.jpg', 'The complete programme timeline from Now to Future.'],
    ['Comic', 'assets/comic/board.jpg', 'The complete ten-panel comic about a flat becoming a showroom and returning to housing.']
  ];
  const select = selector => document.querySelector(selector);
  const reader = select('.comic-reader');
  const archive = select('.board-archive');
  const sheet = select('.comic-sheet');
  const art = select('.comic-art');
  const controls = select('.comic-controls');
  const archiveControls = select('.archive-controls');
  const track = select('.archive-track');
  const links = [], tabs = [], layers = [];
  let current = -1;

  function layer(asset, rect, at) {
    const img = new Image();
    img.src = 'assets/comic/' + asset + '.webp';
    img.alt = '';
    const [x,y,w,h] = rect;
    Object.assign(img.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
    sheet.append(img);
    layers.push({img,at});
  }
  function build() {
    beats.forEach(({panel,line}, at) => {
      const scene = panels[panel];
      if (!line) {
        layer('panel-' + String(panel+1).padStart(2,'0'), scene.rect, at);
        if (scene.detail) layer(...scene.detail, at);
      } else {
        if (line.ink === 'bang') layer('visitor', [1464,158,308,428], at);
        layer('ink-' + line.ink, line.rect, at);
      }
    });
  }
  function frameScene() {
    if (current < 0 || reader.hidden) return;
    const {panel} = beats[current];
    const scene = panels[panel];
    const [x,y,w,h] = scene.rect;
    const width = art.clientWidth, height = art.clientHeight;
    if (!width || !height) return;
    let halfWidth = w/2, halfHeight = h/2;
    const annotations = (scene.lines || []).map(note => note.rect);
    if (scene.detail) annotations.push(scene.detail[1]);
    for (const [left,top,iw,ih] of annotations) {
      halfWidth = Math.max(halfWidth, x+w/2-left, left+iw-x-w/2);
      halfHeight = Math.max(halfHeight, y+h/2-top, top+ih-y-h/2);
    }
    const scale = Math.min(width * (width < 700 ? .91 : .80) / w, height * .77 / h,
      (width-16)/(2*halfWidth), (height-24)/(2*halfHeight));
    const tx = (width - w*scale)/2 - x*scale;
    const ty = (height - h*scale)/2 - y*scale;
    sheet.style.transform = 'translate('+tx+'px,'+ty+'px) scale('+scale+')';
  }
  new ResizeObserver(frameScene).observe(art);
  function buildArchive() {
    boards.forEach(([name, file, alt], i) => {
      const frame = document.createElement('figure');
      const link = document.createElement('a');
      link.href = file;
      link.title = 'Open the full-resolution ' + name.toLowerCase() + ' board';
      const img = new Image();
      img.src = file;
      img.alt = alt;
      link.append(img);
      frame.append(link);
      track.append(frame);
      links.push(frame);
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.textContent = name;
      tab.addEventListener('click', () => show(archiveStart + i));
      archiveControls.append(tab);
      tabs.push(tab);
    });
    const revisit = document.createElement('button');
    revisit.type = 'button';
    revisit.className = 'revisit';
    revisit.addEventListener('click', () => show([0, 1, 8, comicStart][step - archiveStart]));
    archiveControls.append(revisit);
  }

  function display(beat, board) {
    const reading = beat >= 0, browsing = board >= 0;
    const openingSpread = browsing && board === boards.length - 1 && current === beats.length-1
      && !matchMedia('(prefers-reduced-motion: reduce)').matches ? sheet.getBoundingClientRect() : null;
    const entering = reading && current < 0;
    current = beat;
    reader.hidden = controls.hidden = !reading;
    archive.hidden = archiveControls.hidden = !browsing;
    if (reading) {
      if (!layers.length) build();
      const {panel} = beats[beat];
      layers.forEach(({img,at}) => {
        img.classList.toggle('revealed', at <= beat);
        img.classList.toggle('earlier', beats[at].panel < panel);
      });
      const last = beat === beats.length-1;
      if (panel === panels.length-1 && !links.length) buildArchive();
      const next = last ? 'View gallery' : beats[beat+1].line ? 'Continue' : 'Next panel';
      controls.querySelector('[data-direction="1"]').textContent = next+' →';
      art.setAttribute('aria-label',next);
      select('.comic-count').textContent = String(panel+1).padStart(2,'0')+' / '+panels.length;
      if (entering) sheet.classList.add('arrive');
      frameScene();
      if (entering) { sheet.getBoundingClientRect(); sheet.classList.remove('arrive'); }
    }
    if (browsing) {
      if (!links.length) buildArchive();
      track.style.transform = 'translateX(-' + 100 * board + '%)';
      links.forEach((frame, i) => { frame.inert = i !== board; });
      tabs.forEach((tab, i) => {
        if (i === board) tab.setAttribute('aria-current','page');
        else tab.removeAttribute('aria-current');
      });
      const revisit = archiveControls.querySelector('.revisit');
      revisit.hidden = board === 0;
      revisit.textContent = ['','Explore rooms ↗','Explore timeline ↗','Read comic ↗'][board];
      if (openingSpread) {
        const image = links[board].querySelector('img');
        const target = image.getBoundingClientRect();
        const transform = 'translate(' + (openingSpread.x - target.x) + 'px,' + (openingSpread.y - target.y) +
          'px) scale(' + openingSpread.width / target.width + ')';
        image.animate([{transformOrigin:'top left', transform}, {transformOrigin:'top left', transform:'none'}],
          {duration:520, easing:'cubic-bezier(.23,.65,.23,1)'});
      }
    }
  }

  art.addEventListener('click', () => move(1));
  controls.querySelectorAll('[data-direction]').forEach(button => {
    button.addEventListener('click', () => move(Number(button.dataset.direction)));
  });
  return { display, panels, beats, boards };
})();


