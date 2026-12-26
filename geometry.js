// Pure 2D geometry helpers. No p5 dependency, so they can be tested in Node.
// Points are any objects with numeric `x` and `y` properties.

// Closest point to `point` on the segment from `start` to `end`.
function closestPointOnSegment(point, start, end) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSq = dx * dx + dy * dy;
  if (lengthSq === 0) return { x: start.x, y: start.y };

  const projected = ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSq;
  const t = Math.min(Math.max(projected, 0), 1);
  return { x: start.x + dx * t, y: start.y + dy * t };
}

function distanceToSegment(point, start, end) {
  const closest = closestPointOnSegment(point, start, end);
  return Math.hypot(point.x - closest.x, point.y - closest.y);
}

// Shortest distance from `point` to the outline of a closed polygon.
function distanceToOutline(point, vertices) {
  let minDistance = Infinity;
  for (let i = 0; i < vertices.length; i++) {
    const end = vertices[(i + 1) % vertices.length];
    minDistance = Math.min(minDistance, distanceToSegment(point, vertices[i], end));
  }
  return minDistance;
}

// Axis-aligned bounding box of a list of vertices.
function boundsOf(vertices) {
  const xs = vertices.map((v) => v.x);
  const ys = vertices.map((v) => v.y);
  return {
    left: Math.min(...xs),
    top: Math.min(...ys),
    right: Math.max(...xs),
    bottom: Math.max(...ys),
  };
}

// Normal to bounce off when moving from `from` to `to`, or null if the path is clear.
// Edges the mover is already heading away from are ignored; otherwise it could be
// reflected straight back into an edge it has just bounced off.
function findBounceNormal(from, to, vertices, clearance) {
  let nearest = clearance;
  let normal = null;
  for (let i = 0; i < vertices.length; i++) {
    const start = vertices[i];
    const end = vertices[(i + 1) % vertices.length];
    const distance = distanceToSegment(to, start, end);
    if (distance >= nearest) continue;

    const closest = closestPointOnSegment(from, start, end);
    const awayX = from.x - closest.x;
    const awayY = from.y - closest.y;
    const approaching = (to.x - from.x) * awayX + (to.y - from.y) * awayY < 0;
    if (approaching) {
      const length = Math.hypot(awayX, awayY);
      nearest = distance;
      normal = { x: awayX / length, y: awayY / length };
    }
  }
  return normal;
}

// Browsers load this file as a classic script; Node loads it as a CommonJS module.
if (typeof module !== 'undefined') {
  module.exports = {
    closestPointOnSegment,
    distanceToSegment,
    distanceToOutline,
    boundsOf,
    findBounceNormal,
  };
}
