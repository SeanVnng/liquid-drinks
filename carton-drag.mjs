import {dragIntent, rotationGain} from './product-layout.mjs?v=18';

// Shared by the hero, product and vote canvases. No wheel interception.
export function bindCartonDrag(element, options) {
  const {getPose, onChange, onStart = () => {}, reduced, maxPitch = .55} = options;
  const raf = options.raf ?? requestAnimationFrame;
  const caf = options.caf ?? cancelAnimationFrame;
  const now = options.now ?? (() => performance.now());
  let drag = null, frame = 0;
  const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));

  function release(gesture) {
    element.classList.remove('is-dragging');
    if (gesture && element.hasPointerCapture(gesture.id)) element.releasePointerCapture(gesture.id);
  }
  function cancel() {
    caf(frame); frame = 0;
    const previous = drag; drag = null;
    release(previous);
  }
  function coast(gesture) {
    if (reduced?.matches || Math.abs(gesture.velocity) < .001) return;
    let velocity = clamp(gesture.velocity, .012), travelled = 0, last = now();
    let pose = {...gesture.pose};
    function tick(time) {
      frame = 0;
      const elapsed = Math.max(0, Math.min(40, time - last)); last = time;
      const next = velocity * Math.exp(-elapsed / 150);
      const delta = Math.sign(velocity) * Math.min(Math.abs((velocity - next) * 150), 1.4 - travelled);
      travelled += Math.abs(delta); velocity = next;
      pose.yaw += delta; onChange({...pose});
      if (travelled < 1.4 && Math.abs(velocity) > .00015) frame = raf(tick);
    }
    frame = raf(tick);
  }
  function down(event) {
    if (event.button !== 0 || !event.isPrimary || event.target.closest('button,a')) return;
    cancel(); onStart();
    const pose = {...getPose()};
    drag = {id:event.pointerId, type:event.pointerType, x:event.clientX, y:event.clientY,
      start:pose, pose:{...pose}, lastX:event.clientX, lastTime:event.timeStamp,
      gain:rotationGain(element.clientWidth, event.pointerType), velocity:0,
      intent:event.pointerType === 'touch' ? 'pending' : 'rotate'};
    if (drag.intent === 'rotate') {
      element.setPointerCapture(event.pointerId);
      element.classList.add('is-dragging'); element.focus({preventScroll:true});
    }
  }
  function move(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (drag.intent === 'pending') {
      drag.intent = dragIntent(dx, dy, drag.type);
      if (drag.intent === 'scroll') { const previous = drag; drag = null; release(previous); return; }
      if (drag.intent === 'pending') return;
      element.setPointerCapture(event.pointerId); element.classList.add('is-dragging');
    }
    const elapsed = Math.max(1, event.timeStamp - drag.lastTime);
    const speed = clamp((event.clientX - drag.lastX) * drag.gain / elapsed, .035);
    drag.velocity = drag.velocity * .35 + speed * .65;
    drag.lastX = event.clientX; drag.lastTime = event.timeStamp;
    drag.pose.yaw = drag.start.yaw + dx * drag.gain;
    if (drag.type !== 'touch') drag.pose.pitch = clamp(drag.start.pitch + dy * .006, maxPitch);
    onChange({...drag.pose});
  }
  function up(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const previous = drag; drag = null; release(previous);
    // Pausing before lifting is an intentional stop. Mouse remains direct.
    if (previous.type === 'touch' && previous.intent === 'rotate' && event.timeStamp - previous.lastTime < 80) coast(previous);
  }
  function interrupted(event) {
    if (drag?.id === event.pointerId) cancel();
  }
  const listeners = {pointerdown:down, pointermove:move, pointerup:up, pointercancel:interrupted, lostpointercapture:interrupted};
  Object.entries(listeners).forEach(([type, listener]) => element.addEventListener(type, listener));
  const visibility = typeof document === 'undefined' ? null : document;
  const stopHidden = () => { if (visibility.hidden) cancel(); };
  const stopReduced = () => { if (reduced.matches) cancel(); };
  visibility?.addEventListener('visibilitychange', stopHidden);
  reduced?.addEventListener('change', stopReduced);
  return {cancel, dispose() {
    cancel(); Object.entries(listeners).forEach(([type, listener]) => element.removeEventListener(type, listener));
    visibility?.removeEventListener('visibilitychange', stopHidden);
    reduced?.removeEventListener('change', stopReduced);
  }};
}
