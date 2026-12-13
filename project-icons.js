(() => {
  const works = document.querySelector('.work-index');
  if (!works) return;
  works.dataset.motion = 'unroll';
  const motionParam = new URLSearchParams(location.search).get('motion');
  const motionKey = 'bian-portfolio.project-motion';
  // A tap starts the project animation even on a first visit to this site.
  let projectMotion = motionParam === 'system' ? 'system' : 'full';
  try {
    if (motionParam === 'full' || motionParam === 'system') {
      localStorage.setItem(motionKey, motionParam);
    } else if (localStorage.getItem(motionKey) === 'system') {
      projectMotion = 'system';
    }
  } catch {
    // The current visit also works when browser storage is unavailable.
  }
  works.dataset.projectMotion = projectMotion;
  const board = works.querySelector('.board-works');
  const desktopView = board.getAttribute('viewBox');
  const mobile = matchMedia('(max-width: 760px)');
  function placeFrames() {
    board.setAttribute('viewBox', mobile.matches ? '0 0 390 968.16' : desktopView);
  }
  mobile.addEventListener('change', placeFrames);
  placeFrames();
  // Keep mobile type in HTML so Safari paints the text, links and postcard
  // together even when the ribbon and SVG illustrations are composited.
  const route = works.querySelector('.project-route');
  const entries = document.createElement('div');
  entries.className = 'phone-entries';
  route.append(entries);
  function sizeEntries() {
    entries.style.setProperty('--board-scale', route.clientWidth / 390);
  }
  new ResizeObserver(sizeEntries).observe(route);
  sizeEntries();
  for (const button of works.querySelectorAll('.project-icon')) {
    const project = document.getElementById(button.getAttribute('aria-controls'));
    const mobileFrames = project.querySelector('.mobile-frames');
    let entry;
    // The postcard and pipa articles are populated by later deferred scripts.
    document.addEventListener('DOMContentLoaded', () => {
      const source = mobileFrames.querySelector('foreignObject.zine-entry');
      entry = document.createElement('div');
      entry.className = source.getAttribute('class');
      entry.id = project.id + '-mobile';
      entry.dataset.project = button.dataset.term;
      entry.style.left = source.getAttribute('x') + 'px';
      entry.style.top = source.getAttribute('y') + 'px';
      entry.style.width = source.getAttribute('width') + 'px';
      entry.hidden = button.getAttribute('aria-expanded') !== 'true';
      entry.append(source.querySelector('article'));
      entries.append(entry);
      source.remove();
      button.setAttribute('aria-controls', project.id + ' ' + entry.id);
    }, {once:true});
    const lines = [...mobileFrames.querySelectorAll('.line-space')]
      .sort((a, b) => a.y.baseVal.value - b.y.baseVal.value);
    const firstLineDelay = mobileFrames.querySelector('.image-space') ? 100 : 0;
    lines.forEach((line, index) => {
      line.style.setProperty('--reveal-delay', (firstLineDelay + index * 55) + 'ms');
    });
    project.setAttribute('aria-hidden', 'true');
    button.addEventListener('click', () => {
      const opening = button.getAttribute('aria-expanded') === 'false';
      button.setAttribute('aria-expanded', String(opening));
      project.setAttribute('aria-hidden', String(!opening));
      if (entry) entry.hidden = !opening;
    });
  }
})();
