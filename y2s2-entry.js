/* The homepage provides both sets of coordinates and the motif's toggle. */
(() => {
  const group = document.querySelector('#detail-y2s2');
  const motif = document.querySelector('button[data-term="Y2S2"]');
  const svgNS = 'http://www.w3.org/2000/svg';
  const projectUrl = 'Project-Page/lad2007.html';
  const cards = [];
  let reverse = false;
  let readyAt = 0;
  group.setAttribute('aria-label', 'Rotational Fabric, Limbang Meadow');
  motif.setAttribute('aria-label', 'Reveal Rotational Fabric');
  let entering = false;
  async function enterProject(card) {
    if (entering) return;
    entering = true;
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
      const bounds = card.getBoundingClientRect();
      const layer = document.createElement('div');
      layer.className = 'postcard-departure';
      const art = new Image();
      art.src = card.querySelector('.back').src;
      art.alt = '';
      layer.append(art);
      document.body.append(layer);
      Object.assign(art.style, {left: bounds.left+'px', top: bounds.top+'px', width: bounds.width+'px', height: bounds.height+'px'});
      const dx = innerWidth/2 - bounds.left - bounds.width/2;
      const dy = innerHeight/2 - bounds.top - bounds.height/2;
      const scale = Math.max(innerWidth/bounds.width, innerHeight/bounds.height)*1.08;
      const timing = {duration:650, easing:'cubic-bezier(.45,.02,.18,1)', fill:'forwards'};
      layer.animate([{backgroundColor:'transparent'},{backgroundColor:'#f8f5ee'}],timing);
      const flight = art.animate([{transform:'none',opacity:1},{transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')',opacity:0}],timing);
      try { await flight.finished; sessionStorage.setItem('lad2007-entering','1'); } catch {}
    }
    location.assign(projectUrl);
  }
  window.addEventListener('pageshow', () => {
    entering = false;
    document.querySelector('.postcard-departure')?.remove();
  });
  function refresh() {
    for (const card of cards) {
      card.classList.toggle('reverse', reverse);
      card.title = reverse ? 'Enter Rotational Fabric' : 'Turn the postcard over';
      card.setAttribute('aria-label', card.title);
    }
  }
  for (const frame of group.children) {
    const slot = frame.querySelector('.image-space');
    const firstLine = frame.querySelector('.line-space');
    const wrapper = document.createElementNS(svgNS, 'foreignObject');
    wrapper.setAttribute('x', slot.getAttribute('x'));
    // Leave clearance above the lower bend of the mobile ribbon.
    const topInset = frame.classList.contains('mobile-frames') ? 24 : 0;
    wrapper.setAttribute('y', Number(firstLine.getAttribute('y')) - topInset);
    wrapper.setAttribute('width', frame.classList.contains('mobile-frames') ? 175 : 217);
    wrapper.setAttribute('height', '345');
    wrapper.setAttribute('class', 'zine-entry');
    const article = document.createElement('article');
    const title = document.createElement('h3');
    const titleLink = document.createElement('a');
    titleLink.href = projectUrl;
    titleLink.textContent = 'Rotational Fabric';
    title.append(titleLink);
    const story = document.createElement('p');
    story.textContent = 'The flying apsara brings movement to a still mural, and my design makes room within four fixed walls for the changing rhythms of everyday life.';
    const description = document.createElement('p');
    description.className = 'project-description';
    description.textContent = 'This project turns vacant public rental flats at Limbang Meadow into rooms the whole block can share.';
    const caption = document.createElement('small');
    caption.textContent = 'Y2S2 · LAD2007';
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'zine-card';
    for (const side of ['front','back']) {
      const image = document.createElement('img');
      image.src = 'assets/lad2007/postcard-' + side + '.jpg';
      image.alt = '';
      image.className = side;
      card.append(image);
    }
    card.addEventListener('click', () => {
      if (performance.now() < readyAt) return;
      if (reverse) { enterProject(card); return; }
      reverse = true;
      readyAt = performance.now() + 500;
      refresh();
    });
    article.append(title, story, description, card, caption);
    wrapper.append(article);
    frame.replaceChildren(wrapper);
    cards.push(card);
  }
  refresh();
  motif.addEventListener('click', () => {
    reverse = false;
    readyAt = 0;
    refresh();
    motif.setAttribute('aria-label', motif.getAttribute('aria-expanded') === 'true' ? 'Close Rotational Fabric' : 'Reveal Rotational Fabric');
  });
  function restoreEntrance() {
    if (location.hash !== '#y2s2') return;
    if (motif.getAttribute('aria-expanded') !== 'true') motif.click();
    const offset = innerHeight * (innerWidth > 760 ? .15 : .54);
    scrollTo({top: scrollY + motif.getBoundingClientRect().top - offset, behavior: 'instant'});
  }
  window.addEventListener('pageshow', restoreEntrance);
  window.addEventListener('hashchange', restoreEntrance);
})();



