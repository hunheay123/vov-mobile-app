export function splitDetectionsBySide(detections, previewWidth, photoWidth) {
  const scaleX = previewWidth / photoWidth;
  const centerX = previewWidth / 2;
  const leftSet = new Set();
  const rightSet = new Set();

  for (const item of detections) {
    const [xmin, , xmax] = item.bbox;
    const midX = ((xmin + xmax) / 2) * scaleX;
    if (midX < centerX) leftSet.add(item.class_name);
    else rightSet.add(item.class_name);
  }

  return [Array.from(leftSet), Array.from(rightSet)];
}

export function filterByTarget(detections, targetClass) {
  if (!targetClass) return detections;
  const norm = (s) => (s || "").trim().toLowerCase();
  return detections.filter((d) => {
    const name = norm(d.class_name);
    const tgt = norm(targetClass);
    return name === tgt || name.includes(tgt);
  });
}
