(() => {
  const group = document.getElementById('detail-y2s1');
  const motif = document.querySelector('.project-icon[data-term="Y2S1"]');
  group.setAttribute('aria-label', 'Flamenco of Shade');
  for (const frame of group.children) {
    const mobile = frame.classList.contains('mobile-frames');
    const wrapper = document.createElementNS('http://www.w3.org/2000/svg','foreignObject');
    const [x,y,width,height] = mobile ? [249,621,134,190] : [215,1304,180,143];
    for (const [key,value] of Object.entries({x,y,width,height})) wrapper.setAttribute(key,value);
    wrapper.classList.add('pipa-entry','zine-entry');
    const article = document.createElement('article');
    const title = document.createElement('h3');
    const link = document.createElement('a');
    link.href = 'lad2006.html';
    link.textContent = 'Flamenco of Shade';
    title.append(link);
    const copy = document.createElement('p');
    copy.textContent = 'In Dunhuang, the pipa plays in harmony with other strings. In Holland Village, each fold of a canopy balances sun and shade, making room to walk, gather and dine outdoors.';
    const term = document.createElement('small');
    term.textContent = 'Holland Village, Singapore · NUSY2S1 · LAD2006';
    article.append(title,copy,term);
    wrapper.append(article);
    frame.replaceChildren(wrapper);
  }
  function label() {
    motif.setAttribute('aria-label', (motif.getAttribute('aria-expanded')==='true'?'Close ':'Reveal ')+'Flamenco of Shade');
  }
  motif.addEventListener('click',label);
  label();
})();
