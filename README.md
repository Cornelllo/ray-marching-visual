# 2D Ray Marching

A [p5.js](https://p5js.org/) study that visualizes ray marching in 2D. A moving point casts rays in every direction and bounces off the polygons you place.

![Rays spreading from a point between three polygons](https://github.com/Cornelllo/ray-marching-visual/assets/48863307/8489b9f1-db39-49c1-85e2-64b1701e0d42)

![The same scene in debug mode, showing the grid, bounding boxes and march steps](https://github.com/Cornelllo/ray-marching-visual/assets/48863307/37bcb3fa-83cc-408f-aa2b-90efddf29183)

## Running

Open `index.html` in a browser. There is nothing to install or build.

## Controls

| Input | Action |
| --- | --- |
| Left click | Add a random polygon |
| `Space` | Pause or resume |
| `R` | Remove all polygons |
| `D` | Toggle debug mode |

Debug mode draws the grid, bounding boxes, visited cells and march steps, and logs frame timings to the browser console.

## How it works

Each ray measures the distance to the nearest polygon and advances by that amount, repeating until it is within a pixel of an edge.

To keep this fast, polygons are stored in a grid of 50px cells, and a ray only checks the polygons registered in its current cell. As a result, a ray also stops when it enters a cell with no polygons, which gives the light its winged shape.

## Code

- `sketch.js`: p5 setup, input, drawing, and the polygon, point and ray classes
- `geometry.js`: distance, bounding box and collision math
- `grid.js`: the spatial grid

`geometry.js` and `grid.js` don't depend on p5. Run their tests with Node.js 20 or later:

```sh
node --test
```
