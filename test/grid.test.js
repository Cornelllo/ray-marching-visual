const test = require('node:test');
const assert = require('node:assert/strict');
const { SpatialGrid } = require('../grid.js');

const occupiedCells = (grid) => {
  const occupied = [];
  for (let col = 0; col < grid.cols; col++) {
    for (let row = 0; row < grid.rows; row++) {
      if (grid.itemsIn({ col, row }).length > 0) occupied.push([col, row]);
    }
  }
  return occupied;
};

test('insert registers an item in every overlapping cell', () => {
  const grid = new SpatialGrid(200, 200, 50);
  grid.insert('a', { left: 40, top: 60, right: 110, bottom: 90 });
  assert.deepEqual(occupiedCells(grid), [[0, 1], [1, 1], [2, 1]]);
});

test('insert accepts items overhanging the grid', () => {
  const grid = new SpatialGrid(100, 100, 50);
  grid.insert('a', { left: -80, top: -80, right: 20, bottom: 20 });
  grid.insert('b', { left: 70, top: 70, right: 180, bottom: 180 });
  assert.deepEqual(occupiedCells(grid), [[0, 0], [1, 1]]);
});

test('cellAt clamps positions outside the grid', () => {
  const grid = new SpatialGrid(100, 100, 50);
  assert.deepEqual(grid.cellAt(-10, 250), { col: 0, row: 1 });
  assert.deepEqual(grid.cellAt(100, 0), { col: 1, row: 0 });
});

test('clear empties every cell', () => {
  const grid = new SpatialGrid(100, 100, 50);
  grid.insert('a', { left: 0, top: 0, right: 99, bottom: 99 });
  grid.clear();
  assert.deepEqual(occupiedCells(grid), []);
});
