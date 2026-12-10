(() => {
  const icon = document.querySelector('.scroll-top-pair');
  function paint() {
    const travel = document.documentElement.scrollHeight - innerHeight;
    const progress = Math.min(1, Math.max(0, scrollY / Math.max(1, travel)));
    icon.style.setProperty('--progress', progress);
  }
  addEventListener('scroll', paint, {passive: true});
  addEventListener('pageshow', paint);
  addEventListener('resize', paint);
  new ResizeObserver(paint).observe(document.body);
  paint();
})();
