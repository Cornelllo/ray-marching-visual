const test = require('node:test');
const assert = require('node:assert/strict');
const {
  closestPointOnSegment,
  distanceToOutline,
  boundsOf,
  findBounceNormal,
} = require('../geometry.js');

const square = [
  { x: 0, y: 0 },
  { x: 10, y: 0 },
  { x: 10, y: 10 },
  { x: 0, y: 10 },
];

test('closestPointOnSegment projects onto the segment and clamps to its ends', () => {
  const start = { x: 0, y: 0 };
  const end = { x: 10, y: 0 };
  assert.deepEqual(closestPointOnSegment({ x: 4, y: 3 }, start, end), { x: 4, y: 0 });
  assert.deepEqual(closestPointOnSegment({ x: -5, y: 3 }, start, end), start);
  assert.deepEqual(closestPointOnSegment({ x: 15, y: 3 }, start, end), end);
});

test('closestPointOnSegment handles a zero-length segment', () => {
  const point = { x: 2, y: 2 };
  assert.deepEqual(closestPointOnSegment({ x: 5, y: 5 }, point, point), point);
});

test('distanceToOutline measures to the nearest edge from inside and outside', () => {
  assert.equal(distanceToOutline({ x: 5, y: 3 }, square), 3);
  assert.equal(distanceToOutline({ x: 13, y: 14 }, square), 5);
  assert.equal(distanceToOutline({ x: -2, y: 5 }, square), 2); // Closing edge
});

test('boundsOf returns the bounding box', () => {
  const vertices = [{ x: 3, y: -1 }, { x: -2, y: 4 }, { x: 0, y: 9 }];
  assert.deepEqual(boundsOf(vertices), { left: -2, top: -1, right: 3, bottom: 9 });
});

test('findBounceNormal faces the mover when it approaches an edge', () => {
  assert.deepEqual(findBounceNormal({ x: -5, y: 5 }, { x: -1, y: 5 }, square, 4), { x: -1, y: 0 });
});

test('findBounceNormal ignores distant edges and edges being left behind', () => {
  assert.equal(findBounceNormal({ x: -20, y: 5 }, { x: -16, y: 5 }, square, 4), null);
  assert.equal(findBounceNormal({ x: -1, y: 5 }, { x: -3, y: 5 }, square, 4), null);
});
