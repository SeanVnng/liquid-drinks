// Model dimensions are normalized to a height of three world units.
// Keep enough room for a carton turned sideways, including its tilted corners.
export function orthographicFrame(aspect, detail = false, mobile = false) {
  const safeAspect = Math.max(.1, aspect);
  const halfHeight = Math.max(detail ? 2.15 : mobile ? 2.3 : 2.55, 1.65 / safeAspect);
  return {halfHeight, halfWidth: halfHeight * safeAspect};
}

export function perspectiveDistance(size, aspect, fov = 30) {
  const halfVertical = fov * Math.PI / 360;
  const halfHorizontal = Math.atan(Math.tan(halfVertical) * Math.max(.1, aspect));
  const horizontal = Math.hypot(size.width, size.depth) / 2 + size.height * .06;
  const vertical = Math.hypot(size.height, Math.max(size.width, size.depth)) / 2;
  const depth = Math.hypot(size.width, size.depth) / 2 + size.height * .3;
  return (Math.max(vertical / Math.tan(halfVertical), horizontal / Math.tan(halfHorizontal)) + depth) * 1.06;
}

// Vertical touch gestures belong to the page. Horizontal ones rotate the carton.
export function dragIntent(dx, dy, pointerType) {
  if (pointerType !== 'touch') return 'rotate';
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 5) return 'pending';
  return Math.abs(dx) > Math.abs(dy) * 1.05 ? 'rotate' : 'scroll';
}

// Three quarters of the touch surface is one full revolution, on any phone.
export function rotationGain(width, pointerType) {
  return pointerType === 'touch' ? Math.PI * 2 / Math.max(160, width * .75) : .012;
}
