(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.LifeCore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  function createGrid(rows, cols) {
    return Array.from({ length: rows }, () => Array(cols).fill(false));
  }

  function countLiving(grid) {
    return grid.reduce(
      (total, row) => total + row.reduce((sum, cell) => sum + Number(cell), 0),
      0
    );
  }

  function nextGeneration(grid, rows, cols, wrapEdges = false) {
    const next = createGrid(rows, cols);

    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        let neighbors = 0;
        for (let rowOffset = -1; rowOffset <= 1; rowOffset += 1) {
          for (let colOffset = -1; colOffset <= 1; colOffset += 1) {
            if (rowOffset === 0 && colOffset === 0) continue;

            const neighborRow = row + rowOffset;
            const neighborCol = col + colOffset;
            const wrappedRow = wrapEdges ? (neighborRow + rows) % rows : neighborRow;
            const wrappedCol = wrapEdges ? (neighborCol + cols) % cols : neighborCol;

            if (
              wrappedRow >= 0 &&
              wrappedRow < rows &&
              wrappedCol >= 0 &&
              wrappedCol < cols &&
              grid[wrappedRow][wrappedCol]
            ) {
              neighbors += 1;
            }
          }
        }

        next[row][col] = grid[row][col]
          ? neighbors === 2 || neighbors === 3
          : neighbors === 3;
      }
    }

    return next;
  }

  return { createGrid, countLiving, nextGeneration };
});
