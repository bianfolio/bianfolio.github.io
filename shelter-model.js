(() => {
  const model = document.querySelector('#shelter-model');
  const sharedSlider = model.querySelector('#shelter-travel');
  const examples = model.querySelectorAll('.shared-canopy');

  function setExtension(path, value) {
    path.setAttribute('stroke-dasharray', value + ' 101');
  }

  function updateComparison() {
    for (const path of examples) setExtension(path, sharedSlider.value);
    sharedSlider.setAttribute('aria-valuetext', sharedSlider.value + '% extended');
  }
  sharedSlider.addEventListener('input', updateComparison);
  updateComparison();

  const plan = model.querySelector('.lawn-plan');
  const pieces = Array.from(plan.querySelectorAll('.shelter-piece'), node => {
    const roof = node.querySelector('.piece-roof');
    const length = roof.getTotalLength();
    const points = Array.from({length: 101}, (_, i) => roof.getPointAtLength(length * i / 100));
    return {node, roof, points};
  });
  let drag;
  const invitation = model.querySelector('.lawn-invitation');
  const openingHint = invitation.textContent;
  const gatheringArc = pieces.find(piece => piece.node.getAttribute('aria-valuenow') === '0');

  function updateLawn() {
    const remaining = pieces.filter(piece => piece.node.getAttribute('aria-valuenow') !== '100');
    plan.classList.toggle('occupied', remaining.length === 0);
    let message = remaining.length + ' shelters left to extend.';
    if (remaining.length === 0) message = 'The café lawn is open. Friends arrive, find each other and settle in for a picnic by the tree.';
    else if (remaining.length === 1) message = remaining[0] === gatheringArc ? openingHint : 'One shelter left to extend.';
    if (invitation.textContent !== message) invitation.textContent = message;
  }

  function apply(piece, value) {
    const amount = Math.max(0, Math.min(100, value));
    setExtension(piece.roof, amount);
    piece.node.setAttribute('aria-valuenow', amount);
    piece.node.setAttribute('aria-valuetext', amount + '% extended');
    updateLawn();
  }

  function nearest(piece, point) {
    let distance = Infinity;
    let value = 0;
    piece.points.forEach((p, i) => {
      const d = (p.x - point.x) ** 2 + (p.y - point.y) ** 2;
      if (d < distance) { distance = d; value = i; }
    });
    // Give each end a small landing area, especially where the two tracks cross.
    return {distance, value: value >= 96 ? 100 : value <= 4 ? 0 : value};
  }

  function position(event) {
    return new DOMPoint(event.clientX, event.clientY).matrixTransform(plan.getScreenCTM().inverse());
  }

  plan.addEventListener('pointerdown', event => {
    if (drag || event.button !== 0 || !event.target.closest('.shelter-piece')) return;
    const point = position(event);
    // At crossings, choose the closest rail under the pointer, then keep it for the drag.
    let best = Infinity;
    for (const piece of pieces) {
      if (!piece.node.querySelector('.piece-hit').isPointInStroke(point)) continue;
      const {distance, value} = nearest(piece, point);
      if (distance <= best) { best = distance; drag = {piece, value, id:event.pointerId}; }
    }
    if (!drag) return;
    event.preventDefault();
    drag.piece.node.focus({preventScroll:true});
    drag.piece.node.classList.add('dragging');
    plan.setPointerCapture(event.pointerId);
    apply(drag.piece, drag.value);
  });

  function followPointer(event) {
    if (drag?.id === event.pointerId) apply(drag.piece, nearest(drag.piece, position(event)).value);
  }
  plan.addEventListener('pointermove', followPointer);
  plan.addEventListener('pointerup', followPointer);
  plan.addEventListener('lostpointercapture', event => {
    if (drag?.id !== event.pointerId) return;
    drag.piece.node.classList.remove('dragging');
    drag = null;
  });

  for (const piece of pieces) {
    piece.node.addEventListener('keydown', event => {
      const value = Number(piece.node.getAttribute('aria-valuenow'));
      const keys = {Home:0, End:100, ArrowRight:value+5, ArrowUp:value+5,
        ArrowLeft:value-5, ArrowDown:value-5};
      if (!(event.key in keys)) return;
      event.preventDefault();
      apply(piece, keys[event.key]);
    });
  }
})();
