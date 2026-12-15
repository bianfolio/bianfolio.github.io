const viewer = document.querySelector('#viewer');
const canvas = viewer.querySelector('.canvas');
const image = canvas.querySelector('img');
const zoom = viewer.querySelector('#zoom');

function changeZoom(event) {
  if (!image.naturalWidth) return;
  const bounds = image.getBoundingClientRect();
  const scale = Math.min(bounds.width / image.naturalWidth, bounds.height / image.naturalHeight);
  const x = event.target === image ? (event.clientX - bounds.left - bounds.width / 2) / (image.naturalWidth * scale) + .5 : .5;
  const y = event.target === image ? (event.clientY - bounds.top - bounds.height / 2) / (image.naturalHeight * scale) + .5 : .5;
  const expanded = canvas.classList.toggle('zoomed');
  zoom.textContent = expanded ? 'Fit image' : 'Zoom in';
  if (expanded) {
    const width = Math.max(canvas.clientWidth * 1.75, image.naturalWidth);
    canvas.style.setProperty('--expanded-width', width + 'px');
    canvas.scrollLeft = x * image.clientWidth - canvas.clientWidth / 2;
    canvas.scrollTop = y * image.clientHeight - canvas.clientHeight / 2;
  }
}

for (const link of document.querySelectorAll('.art')) {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || !viewer.showModal) return;
    event.preventDefault();
    image.src = link.href;
    zoom.disabled = !image.complete;
    image.alt = link.querySelector('img').alt;
    canvas.classList.remove('zoomed');
    zoom.textContent = 'Zoom in';
    viewer.showModal();
  });
}
image.addEventListener('load', () => { zoom.disabled = false; });
zoom.addEventListener('click', changeZoom);
image.addEventListener('click', changeZoom);
viewer.querySelector('#close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});
