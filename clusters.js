// Retain the first visible pin as the anchor. No invented address offsets.
export function clusterPins(points, radius = 42) {
  const groups = [];
  points.forEach(({ x, y }, i) => {
    const close = groups.find((g) => Math.hypot(g.x - x, g.y - y) < radius);
    if (close) close.ids.push(i);
    else groups.push({ x, y, ids: [i] });
  });
  return groups.map((g) => g.ids);
}
