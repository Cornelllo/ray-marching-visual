const CANVAS_SIZE = 400;
const GRID_SIZE = 50; // Side length of a spatial grid cell, in pixels
const RAY_COUNT = 180; // Rays emitted by the moving point
const BASE_SPEED = 4; // Pixels the moving point travels per frame
const MAX_MARCH_STEPS = 20; // Upper bound on steps per ray
const HIT_DISTANCE = 1; // A ray this close to an edge counts as a hit

let polygons = [];
let grid;
let movingPoint;
let debug = false; // Draws the grid, bounds and march steps, and logs timings
let paused = false;

function setup() {
  createCanvas(CANVAS_SIZE, CANVAS_SIZE);
  grid = new SpatialGrid(width, height, GRID_SIZE);
  movingPoint = new MovingPoint(random(width), random(height));
}

function draw() {
  timed('draw', () => {
    background(0);
    if (debug) drawGrid();

    timed('drawPolygons', () => {
      for (const polygon of polygons) {
        polygon.display();
        if (debug) drawBoundingBox(polygon.bounds);
      }
    });

    if (!paused) {
      timed('moveAndCastRays', () => {
        movingPoint.move(polygons);
        movingPoint.castRays(grid);
      });
    }

    movingPoint.display();
    if (debug) movingPoint.displayDebug();
  });
}

// Run a function, logging how long it took when debugging is enabled.
function timed(label, fn) {
  if (!debug) {
    fn();
    return;
  }
  console.time(label);
  fn();
  console.timeEnd(label);
}

function keyPressed() {
  switch (key.toLowerCase()) {
    case 'd':
      debug = !debug;
      break;
    case 'r':
      clearPolygons();
      break;
    case ' ':
      paused = !paused;
      return false; // Stop the browser from scrolling the page
  }
}

function mousePressed() {
  const insideCanvas = mouseX >= 0 && mouseX < width && mouseY >= 0 && mouseY < height;
  if (mouseButton === LEFT && insideCanvas) {
    addPolygon(new Polygon(mouseX, mouseY, int(random(5, 11)), random(20, 100)));
  }
}

function addPolygon(polygon) {
  polygons.push(polygon);
  grid.insert(polygon, polygon.bounds);
}

function clearPolygons() {
  polygons = [];
  grid.clear();
}

function drawGrid() {
  stroke(40);
  for (let x = 0; x < width; x += GRID_SIZE) line(x, 0, x, height);
  for (let y = 0; y < height; y += GRID_SIZE) line(0, y, width, y);
}

function drawBoundingBox({ left, top, right, bottom }) {
  noFill();
  stroke(255, 0, 0);
  rect(left, top, right - left, bottom - top);
}

// Irregular, possibly concave polygon centred on (x, y).
class Polygon {
  constructor(x, y, sides, size) {
    this.vertices = Polygon.randomVertices(x, y, sides, size);
    this.bounds = boundsOf(this.vertices);
  }

  static randomVertices(x, y, sides, size) {
    const vertices = [];
    const angleOffset = random(TWO_PI);
    for (let i = 0; i < sides; i++) {
      const angle = (TWO_PI / sides) * i + angleOffset;
      const radius = size * random(0.7, 1.3); // Uneven radii allow concave shapes
      vertices.push(createVector(x + cos(angle) * radius, y + sin(angle) * radius));
    }
    return vertices;
  }

  display() {
    noFill();
    stroke(255);
    beginShape();
    for (const v of this.vertices) vertex(v.x, v.y);
    endShape(CLOSE);
  }
}

// Point that bounces around the canvas, emitting rays in every direction.
class MovingPoint {
  constructor(x, y) {
    this.position = createVector(x, y);
    this.direction = p5.Vector.random2D();
    this.rays = Array.from(
      { length: RAY_COUNT },
      (_, i) => new Ray(this.position, (TWO_PI * i) / RAY_COUNT) // Rays share this position
    );
  }

  move(polygons) {
    const next = p5.Vector.add(this.position, p5.Vector.mult(this.direction, BASE_SPEED));

    for (const polygon of polygons) {
      const normal = findBounceNormal(this.position, next, polygon.vertices, BASE_SPEED);
      if (normal) {
        // Turn now and move next frame, once the new path has been checked too.
        this.direction.reflect(createVector(normal.x, normal.y));
        return;
      }
    }

    if (next.x < 0 || next.x > width) this.direction.x *= -1;
    if (next.y < 0 || next.y > height) this.direction.y *= -1;
    this.position.set(constrain(next.x, 0, width), constrain(next.y, 0, height));
  }

  castRays(grid) {
    for (const ray of this.rays) ray.march(grid);
  }

  display() {
    fill(255, 0, 0);
    noStroke();
    circle(this.position.x, this.position.y, 10);
    for (const ray of this.rays) ray.display();
  }

  displayDebug() {
    for (const ray of this.rays) ray.displaySteps();
    for (const ray of this.rays) ray.displayVisitedCells();
  }
}

class Ray {
  constructor(origin, angle) {
    this.origin = origin;
    this.direction = p5.Vector.fromAngle(angle);
    this.steps = [];
    this.visitedCells = [];
  }

  // Repeatedly advance by the distance to the nearest polygon until something is hit.
  // Only polygons sharing the current grid cell are considered, so a ray also ends
  // when it enters an empty cell. That is what gives the light its winged shape.
  march(grid) {
    this.steps = [];
    this.visitedCells = [];
    const position = this.origin.copy();

    for (let i = 0; i < MAX_MARCH_STEPS; i++) {
      const cell = grid.cellAt(position.x, position.y);
      this.visitedCells.push(cell);

      let minDistance = Infinity;
      for (const polygon of grid.itemsIn(cell)) {
        minDistance = Math.min(minDistance, distanceToOutline(position, polygon.vertices));
      }
      if (minDistance === Infinity) break;

      this.steps.push(position.copy());
      if (minDistance < HIT_DISTANCE) break;

      position.add(p5.Vector.mult(this.direction, minDistance));
    }
  }

  display() {
    if (this.steps.length === 0) return;
    const end = this.steps[this.steps.length - 1];
    stroke(255, 100);
    line(this.origin.x, this.origin.y, end.x, end.y);
  }

  // Dots at each march step, fading along the ray.
  displaySteps() {
    noStroke();
    this.steps.forEach((step, i) => {
      fill(255, 0, 0, lerp(255, 50, i / Math.max(this.steps.length - 1, 1)));
      circle(step.x, step.y, 5);
    });
  }

  displayVisitedCells() {
    noFill();
    stroke(0, 255, 0);
    for (const { col, row } of this.visitedCells) {
      rect(col * GRID_SIZE, row * GRID_SIZE, GRID_SIZE, GRID_SIZE);
    }
  }
}
