/* Coordinates follow the original Illustrator board's axonometric strip. */
const timelineStages = [
  {year:'Now', title:'One centre at the void deck',
   copy:'At Block 536, the yellow strip marks Fei Yue, the activity centre we found on site. The proposal starts here, with the existing centre and the next flat that becomes vacant.',
   partners:['fei-yue'], users:[0]},
  {year:'2027', title:'The first hybrid room',
   copy:'When a household moves out, one vacant flat can open as a shared room. Fei Yue and community organisers can test small programmes for childcare, older residents and neighbours who need a place to meet.',
   partners:['fei-yue'], users:[1]},
  {year:'2028', title:'A network takes shape',
   copy:'As more flats fall vacant, other NGOs can join Fei Yue in Block 536. Each room can change programme as residents’ needs change. Together, the first hybrid rooms form a small network.',
   partners:['services'], users:[2,3]},
  {year:'2030', title:'Rooms can change back',
   copy:'A converted unit can give the household above a garden below, with a shared route through it. Quiet, social and therapeutic rooms coexist. If housing demand rises, one or two rooms can return to family use. Once Block 536 is stable, the same approach can extend to Block 537.',
   partners:['family-care','child-support','specialised'], users:[4,5,6]},
  {year:'2035', title:'New partners, on residents’ terms',
   copy:'NGOs remain the main operators. Partners such as Artistree or IKEA could contribute arts activities, volunteers or resources while reaching new audiences. Access is time-limited and reviewed for affordability and public benefit.',
   partners:['wellness','workers','arts','commercial','care'], users:[7,8,9]},
  {year:'2040', title:'A destination in Limbang',
   copy:'Blocks 536 and 537 could become neighbourhood landmarks. Shared programmes draw visitors from beyond the estate and may attract new residents. Community organisations and social enterprises continue to share the spaces.',
   partners:['arts','commercial','care'], users:[10,11,12,13]},
  {year:'Future', title:'Beyond the two blocks',
   copy:'As households and their needs change, nearby blocks could join the network. The outlined volumes explore possible extensions to the rental buildings, allowing housing, care and community uses to grow together.',
   partners:['family-care','specialised','arts','commercial'], users:[10,11,12,13]}
];
const partnerGroups={
 'fei-yue':['Community services',['fei-yue']],
 services:['Community services',['beyond','sacs','thk']],
 'family-care':['Family & social care',['touch','bethesda']],
 specialised:['Specialised care',['minds','rainbow','spd']],
 'child-support':['Community-based child support',['boys-town','wishing-well','shine']],
 wellness:['Wellness / fitness',['club-heal','fitness-partner','innervate']],
 workers:['Workers’ rights',['project-dignity','bizlink']],
 arts:['Creative / arts',['artistree','animal-project']],
 commercial:['Social / commercial',['ikea','muji','social-space']],
 care:['Care / support',['scape','pcf','access']]
};
const brandNames={
 'fei-yue':'Fei Yue Community Services',beyond:'Beyond Social Services',sacs:'Singapore Anglican Community Services',thk:'Thye Hua Kwan Moral Charities',
 touch:'TOUCH Community Services',bethesda:'Bethesda Care Services',minds:'MINDS',rainbow:'Rainbow Centre',spd:'SPD',
 'boys-town':'Boys’ Town','wishing-well':'Children’s Wishing Well',shine:'SHINE',
 'club-heal':'Club HEAL','fitness-partner':'Metta Welfare Association',innervate:'Innervate Fitness','project-dignity':'Project Dignity',bizlink:'Bizlink Café',
 artistree:'Artistree','animal-project':'The Animal Project',ikea:'IKEA',muji:'MUJI','social-space':'The Social Space',scape:'SCAPE',pcf:'PAP Community Foundation',access:'Access'
};
const userNames=['Older resident','Older resident','Single man','Child with guardian','Older couple','Worker','Resident with a disability and helper','Children','Teenage friends','Workers','Couple','Child with guardian','Extended family','Couple with one child'];
const timeline=document.querySelector('.timeline');
const stagePanel=timeline.querySelector('.phase');
const camera=timeline.querySelector('.axis-window');
const sourceBoard=timeline.querySelector('.timeline-overview');
const svgNS='http://www.w3.org/2000/svg';
const objectDir='assets/timeline/objects/';
const bounds={
  'ngo-connectors':[352.7492,794.6401,84.2827,67.4132],
  'block-now':[132.57,671.11,136,165.43],
  'shared-rooms':[295.99,740.2,132.93,100.11],
  'block-network':[404.05,706.42,211.5,198.73],
  'block-converted':[591.14,611.67,196.54,198.67],
  'block-neighbour':[611.43,807.96,176.25,192.17],
  'blocks-rotation':[952.01,765.77,300.55,283.37],
  'blocks-landmark':[1487.49,714.04,392.52,362.41],
  'expansion':[2029.23,867.2,327.8,299.71],
  'catchment':[1250.29,696.69,850.46,504.16],
  'return-home':[934.97,727.15,147.79,240.44],
  'pin-7':[194.3,652.99,45.31,136.69],
  'pin-14':[300.57,681.47,32.73,123.87],
  'pin-13':[331.96,650.69,32.73,135.28],
  'pin-12':[362.4,620.34,32.73,146.93],
  'pin-9':[812.72,683.52,32.73,119.09],
  'pin-8':[818.65,826.63,32.73,182.17],
  'pin-11':[871.86,684.42,32.73,355.38],
  'pin-18':[1256.3,871.73,32.73,161.72],
  'pin-16':[1297.48,916.87,32.73,138.86],
  'pin-15':[1345.95,934.79,32.73,147.83],
  'pin-17':[1405.82,869.93,32.73,178.92],
  'pin-10':[1448.92,829.69,33.36,195.38],
  'existing-flat':[39.97,818.33,74.79,56.09],
  'hybrid-flat':[78.84,754.02,83.49,89.75]
};
// This polyline is the red Illustrator path, in the same coordinates as the objects.
const route=[[115.68,815.85],[195.24,769.89],[303.44,832.39],[417.90,766.62],[531.89,832.51],[711.00,729.56],[888.77,831.88],[710.97,933.48],[888.25,1035.09],[1084.47,921.83],[1361.96,1080.68],[1643.21,918.86],[2067.32,1161.91],[2231.50,1066.76]];
const additions=[
 ['block-now','pin-7'],['hybrid-flat','existing-flat'],
 ['ngo-connectors','shared-rooms','block-network','pin-14','pin-13','pin-12'],
 ['block-converted','block-neighbour','pin-9','pin-8','pin-11'],
 ['blocks-rotation','return-home','pin-18','pin-16','pin-15','pin-17','pin-10'],
 ['catchment','blocks-landmark'],['expansion']
];
function svgItem(tag,attrs){
 const el=document.createElementNS(svgNS,tag);
 for(const [key,value] of Object.entries(attrs))el.setAttribute(key,String(value));
 return el;
}
function artObject(id){
 const [x,y,width,height]=bounds[id];
 return svgItem('image',{x,y,width,height,href:objectDir+id+'.png'});
}
function redAxis(points){
 return svgItem('polyline',{points:points.map(p=>p.join(',')).join(' '),fill:'none',stroke:'#883e42','stroke-width':12.17,'stroke-linejoin':'miter'});
}
function element(tag,cls,text){
 const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el;
}
const graphicSizes={
  'artistree':[241,121],
  'project-dignity':[239,217],
  'bizlink':[238,210],
  'animal-project':[241,156],
  'fitness-partner':[240,185],
  'club-heal':[242,234],
  'innervate':[240,119],
  'pcf':[241,55],
  'scape':[240,122],
  'access':[239,98],
  'social-space':[241,134],
  'muji':[241,129],
  'ikea':[241,98],
  'bethesda':[238,112],
  'touch':[240,79],
  'spd':[240,71],
  'rainbow':[239,81],
  'minds':[240,63],
  'sacs':[241,122],
  'thk':[241,97],
  'beyond':[240,120],
  'fei-yue':[200,146],
  'boys-town':[219,69],
  'wishing-well':[219,95],
  'shine':[180,160],
  'resident-0':[82,170],
  'resident-1':[63,169],
  'resident-2':[64,170],
  'resident-3':[53,169],
  'resident-4':[96,170],
  'resident-5':[58,169],
  'resident-6':[169,167],
  'resident-7':[119,171],
  'resident-8':[108,169],
  'resident-9':[122,171],
  'resident-10':[72,169],
  'resident-11':[77,170],
  'resident-12':[137,170],
  'resident-13':[169,156]
};
function graphic(id,label){
 const img=new Image();
 const [width,height]=graphicSizes[id];
 img.width=width;img.height=height;
 img.style.setProperty('--ratio',String(width/height));
 img.src=objectDir+id+'.png';img.alt=label;img.title=label;return img;
}
function legend(stage,index){
 const pane=element('div','legend-pane');
 const partners=element('section');
 partners.append(element('h3','',index<4?'Community organisations':index===4?'Potential partners':'Continuing partners'));
 const groups=element('div','partner-list');
 for(const key of stage.partners){
   const [label,ids]=partnerGroups[key];
   const group=element('figure'),row=element('div','brand-row');
   for(const id of ids)row.append(graphic(id,brandNames[id]));
   group.append(row,element('figcaption','',label));groups.append(group);
 }
 partners.append(groups);
 const residents=element('section');residents.append(element('h3','','Residents'));
 const people=element('div','people-list');
 for(const id of stage.users){
   const group=element('figure');group.append(graphic('resident-'+id,''),element('figcaption','',userNames[id]));people.append(group);
 }
 residents.append(people);pane.append(partners,residents);return pane;
}
const panels=[];
const scene=timeline.querySelector('.route-drawing');
// Adjacent sections meet at a point on the original red axis. Within a
// section every building, arrow, activity board and pin uses one transform.
const zoneStarts=[0,1.83,4.52,8.32,10.72,11.72];
const stageZone=[0,0,1,2,3,4,5];
// Camera bounds in the Illustrator drawing's coordinates.
const windows=[
 [64,616,270,264],
 [21,604,282,300],
 [249,588,410,350],
 [544,566,409,506],
 [884,668,665,465],
 [1196,652,969,596],
 [1978,821,418,402]
];
let phase=-1;
let frame=0;
let shown=null;
const objects=[];
const line=redAxis(route);
function buildTimeline(){
 // Paint callouts above architecture even when a later block enters the scene.
 const architecture=svgItem('g',{'data-layer':'architecture'});
 const callouts=svgItem('g',{'data-layer':'callouts'});
 scene.append(line,architecture,callouts);
 timelineStages.forEach((stage,i)=>{
   const text=element('div','phase-description');
   text.append(element('p','phase-year',stage.year),element('h2','phase-title',stage.title),element('p','phase-copy',stage.copy));
   timeline.querySelector('.descriptions').append(text);
   const panel=legend(stage,i);
   timeline.querySelector('.phase-legend').append(panel);
   panels.push({text,panel});
   for(const id of additions[i]){
     const image=artObject(id);
     image.dataset.object=id;
     if(id==='catchment')scene.prepend(image);
     else if(id.startsWith('pin-')||id==='return-home')callouts.append(image);
     else architecture.append(image);
     objects.push({id,stage:i,image});
   }
 });
}
function pointOn(points,station){
 const i=Math.floor(station), t=station-i;
 if(!t)return points[i];
 return points[i].map((v,k)=>v+(points[i+1][k]-v)*t);
}
function arrange(index){
 const w=scene.clientWidth,h=scene.clientHeight;
 const overview=index===timelineStages.length;
 const [x,y,width,height]=overview?[10,570,2390,675]:windows[index];
 const zoom=Math.min(w/width,h/height);
 const active=stageZone[index];
 const scales=zoneStarts.map((_,i)=>{
   if(overview||i===active)return zoom;
   return zoom*(Math.abs(i-active)===1?.78:.62);
 });
 const pivots=zoneStarts.map(t=>pointOn(route,t));
 const origins=[[0,0]];
 for(let i=1;i<pivots.length;i++){
   origins.push(pivots[i].map((v,j)=>origins[i-1][j]+(v-pivots[i-1][j])*scales[i-1]));
 }
 function project(point,zone){
   return point.map((v,j)=>origins[zone][j]+(v-pivots[zone][j])*scales[zone]);
 }
 const center=project([x+width/2,y+height/2],overview?0:active);
 function screen(point,zone){
   const [px,py]=project(point,zone);
   return [px-center[0]+w/2,py-center[1]+h/2];
 }
 // Include the shared pivots so the red segments remain joined at every scale.
 const stops=[...route.keys(),...zoneStarts.slice(1)].sort((a,b)=>a-b);
 const points=stops.map(t=>{
   const location=index===0?Math.max(1,t):t;
   const zone=zoneStarts.findLastIndex(start=>start<=location);
   return screen(pointOn(route,location),zone);
 });
 // In 2040 the final building is still to come. Carry its approach past the
 // viewport along the last segment, then return to the drawn endpoint in Future.
 if(index===timelineStages.length-2){
   const end=points.at(-1),previous=points.at(-2);
   const extension=Math.max(0,w+12-end[0]);
   end[1]+=extension*(end[1]-previous[1])/(end[0]-previous[0]);
   end[0]+=extension;
 }
 const art=objects.map(({id,stage})=>{
   const zone=stageZone[stage],k=scales[zone];
   const [left,top,iw,ih]=bounds[id];
   return [...screen([left,top],zone),iw*k,ih*k,stage<=index?1:0];
 });
 return {points,art,stroke:Math.min(11,12.17*zoom)};
}
function paint(layout){
 shown=layout;
 line.setAttribute('points',layout.points.map(p=>p.join(',')).join(' '));
 line.setAttribute('stroke-width',layout.stroke);
 objects.forEach(({image},i)=>{
   const [x,y,width,height,opacity]=layout.art[i];
   image.setAttribute('x',x);image.setAttribute('y',y);
   image.setAttribute('width',width);image.setAttribute('height',height);
   image.style.opacity=opacity;
   image.style.visibility=opacity===0?'hidden':'visible';
 });
}
function draw(index,animate){
 cancelAnimationFrame(frame);
 if(!scene.clientWidth||!scene.clientHeight)return;
 const dest=arrange(index);
 if(!shown||!animate||matchMedia('(prefers-reduced-motion:reduce)').matches){paint(dest);return}
 const from=shown,start=performance.now();
 function advance(now){
   const t=Math.min(1,(now-start)/(index===timelineStages.length?930:680)),e=t*t*(3-2*t);
   const mix=(a,b)=>a+(b-a)*e;
   const interpolate=(a,b)=>b.map((v,i)=>v.map((n,j)=>mix(a[i][j],n)));
   paint({points:interpolate(from.points,dest.points),art:interpolate(from.art,dest.art),stroke:mix(from.stroke,dest.stroke)});
   if(t<1)frame=requestAnimationFrame(advance);
 }
 frame=requestAnimationFrame(advance);
}
function displayTimeline(index){
 if(index===phase)return;
 const previous=phase;
 phase=index;
 const on=index>=0;
 timeline.inert=!on;
 document.querySelector('.rail').classList.toggle('in-timeline',on);
 if(!on){cancelAnimationFrame(frame);return}
 if(!panels.length)buildTimeline();
 const overview=index===timelineStages.length;
 sourceBoard.hidden=false;
 sourceBoard.inert=!overview;
 stagePanel.inert=overview;
 timeline.classList.toggle('is-overview',overview);
 if(previous<0||overview)timeline.scrollTop=0;
 if(overview){draw(index,true);return}
 panels.forEach(({text,panel},i)=>{
   for(const el of [text,panel]){
     el.classList.toggle('visible',i===index);
     el.setAttribute('aria-hidden',String(i!==index));
   }
 });
 scene.setAttribute('aria-label',timelineStages[index].year+' · '+timelineStages[index].title);
 draw(index,previous>=0);
}
new ResizeObserver(()=>{if(phase>=0&&phase<=timelineStages.length)draw(phase,false)}).observe(scene);