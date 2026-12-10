const trace = document.querySelector('#trace');
const layers = [...document.querySelectorAll('.layers img')];
const stages = [...document.querySelectorAll('[data-stage]')];
const captions = [
  'The figs grow in tight clusters against the trunk.',
  'Clay holds the rounded form of each cluster.',
  'A few contours carry the shape of the clay onto paper.',
  'The traced edges become paths across the slope.',
  'The paths connect three fig species across the park.'
];
function traceDrawing(){
  const position = Number(trace.value) / 100;
  const active = Math.round(position);
  const from = Math.floor(position);
  layers.forEach((img, i) => {
    const opacity = i === from ? 1 : i === from + 1 ? position - from : 0;
    img.style.opacity = opacity;
    img.style.visibility = opacity ? 'visible' : 'hidden';
  });
  stages.forEach((button, i) => button.setAttribute('aria-pressed', String(i === active)));
  trace.setAttribute('aria-valuetext', stages[active].textContent);
  document.querySelector('#trace-caption').textContent = captions[active];
}
trace.addEventListener('input', traceDrawing);
stages.forEach((button, i) => button.addEventListener('click', () => {trace.value = i * 100;traceDrawing();}));
traceDrawing();

const trees = [...document.querySelectorAll('[data-tree]')];
const scenes = [
  {title:'Among the aerial roots',text:document.querySelector('#scene-text').textContent,
   views:[[6,'Net walkway','A suspended net walkway threads between the aerial roots'],[1,'Tunnel','A passage beneath a dense canopy of aerial roots'],[4,'Jumping pods','Suspended pods and ropes among the trees']]},
  {title:'An open entrance',text:'Fruit gathers along the trunk of Ficus variegata and draws birds close. At the park entrance, the canopy shelters an open space where neighbours can meet or stop for a performance.',
   views:[[3,'Entrance','Collage of the sheltered entrance to the park']]},
  {title:'A hollow in the ground',text:'I traced the hollows and ridges of the trunk into a sunken slope. People can lie back against the ground or settle in small groups beneath the branches.',
   views:[[2,'Sunken clearing','A sunken gathering space under Ficus concinna'],[5,'Land slope','People sitting and walking along the planted slope']]}
];
const viewList = document.querySelector('#scene-views');
function chooseView(views, index){
  const [number, name, description] = views[index];
  const url = 'assets/view-' + number + '.webp';
  const img = document.querySelector('#scene-picture');
  img.src = url; img.alt = description;
  document.querySelector('#scene-link').href = url;
  document.querySelector('#scene-caption').textContent = name;
  [...viewList.children].forEach((button,i)=>button.setAttribute('aria-pressed',String(i === index)));
}
function visitTree(index){
  const {title,text,views} = scenes[index];
  trees.forEach((button,i)=>button.setAttribute('aria-pressed',String(i === index)));
  document.querySelector('#scene-title').textContent = title;
  document.querySelector('#scene-text').textContent = text;
  viewList.replaceChildren();
  if(views.length>1) views.forEach((view,i)=>{
    const button = document.createElement('button');
    button.type='button'; button.textContent=view[1];
    button.addEventListener('click',()=>chooseView(views,i)); viewList.append(button);
  });
  chooseView(views,0);
}
trees.forEach((button,i)=>button.addEventListener('click',()=>visitTree(i)));
visitTree(0);
