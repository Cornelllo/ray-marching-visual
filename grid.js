// Uniform grid used to look up the polygons near a point.
class SpatialGrid {
  constructor(width, height, cellSize) {
    this.cellSize = cellSize;
    this.cols = Math.ceil(width / cellSize);
    this.rows = Math.ceil(height / cellSize);
    this.clear();
  }

  clear() {
    this.cells = Array.from({ length: this.cols }, () =>
      Array.from({ length: this.rows }, () => [])
    );
  }

  // Cell containing a position. Positions off the grid map to the nearest edge cell.
  cellAt(x, y) {
    const clampIndex = (value, count) =>
      Math.min(Math.max(Math.floor(value / this.cellSize), 0), count - 1);
    return { col: clampIndex(x, this.cols), row: clampIndex(y, this.rows) };
  }

  // Register an item in every cell its bounding box overlaps.
  insert(item, bounds) {
    const first = this.cellAt(bounds.left, bounds.top);
    const last = this.cellAt(bounds.right, bounds.bottom);
    for (let col = first.col; col <= last.col; col++) {
      for (let row = first.row; row <= last.row; row++) {
        this.cells[col][row].push(item);
      }
    }
  }

  itemsIn({ col, row }) {
    return this.cells[col][row];
  }
}

// Browsers load this file as a classic script; Node loads it as a CommonJS module.
if (typeof module !== 'undefined') {
  module.exports = { SpatialGrid };
}
