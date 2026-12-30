const assert = require("node:assert/strict");
const test = require("node:test");
const { createGrid, countLiving, nextGeneration } = require("../life-core");

test("a single live cell dies with no neighbors", () => {
  const grid = createGrid(3, 3);
  grid[1][1] = true;
  assert.equal(countLiving(nextGeneration(grid, 3, 3)), 0);
});

test("a blinker alternates orientation", () => {
  const grid = createGrid(5, 5);
  grid[2][1] = true;
  grid[2][2] = true;
  grid[2][3] = true;

  const next = nextGeneration(grid, 5, 5);
  assert.equal(countLiving(next), 3);
  assert.equal(next[1][2], true);
  assert.equal(next[2][2], true);
  assert.equal(next[3][2], true);
});

test("a still-life block remains unchanged", () => {
  const grid = createGrid(4, 4);
  grid[1][1] = grid[1][2] = grid[2][1] = grid[2][2] = true;
  assert.deepEqual(nextGeneration(grid, 4, 4), grid);
});

test("wrapped edges connect opposite board boundaries", () => {
  const grid = createGrid(3, 3);
  grid[0][0] = true;
  grid[0][1] = true;
  grid[2][1] = true;
  const next = nextGeneration(grid, 3, 3, true);
  assert.equal(next[0][0], true);
  assert.equal(next[0][2], true);
});
