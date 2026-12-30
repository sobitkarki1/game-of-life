const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const toggleButton = document.getElementById("toggle");
const stepButton = document.getElementById("step");
const randomButton = document.getElementById("random");
const clearButton = document.getElementById("clear");
const status = document.getElementById("status");

const rows = 30;
const cols = 45;
const cellWidth = canvas.width / cols;
const cellHeight = canvas.height / rows;

let grid = createGrid();
let running = false;
let timer = null;
let painting = false;
let paintValue = true;

function createGrid() {
  return Array.from({ length: rows }, () => Array(cols).fill(false));
}

function countLiving() {
  return grid.reduce(
    (total, row) => total + row.reduce((sum, cell) => sum + Number(cell), 0),
    0
  );
}

function updateStatus() {
  status.textContent = `${running ? "Running" : "Paused"} - ${countLiving()} living cells`;
  toggleButton.textContent = running ? "Pause" : "Start";
  toggleButton.classList.toggle("primary", !running);
}

function draw() {
  ctx.fillStyle = "#0b1120";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#67d7b7";
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      if (grid[row][col]) {
        ctx.fillRect(
          col * cellWidth + 1,
          row * cellHeight + 1,
          cellWidth - 2,
          cellHeight - 2
        );
      }
    }
  }

  ctx.strokeStyle = "#1b263a";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let col = 0; col <= cols; col += 1) {
    const x = col * cellWidth;
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
  }
  for (let row = 0; row <= rows; row += 1) {
    const y = row * cellHeight;
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
  }
  ctx.stroke();
  updateStatus();
}

function nextGeneration() {
  const next = createGrid();

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      let neighbors = 0;
      for (let rowOffset = -1; rowOffset <= 1; rowOffset += 1) {
        for (let colOffset = -1; colOffset <= 1; colOffset += 1) {
          if (rowOffset === 0 && colOffset === 0) continue;
          const neighborRow = row + rowOffset;
          const neighborCol = col + colOffset;
          if (
            neighborRow >= 0 &&
            neighborRow < rows &&
            neighborCol >= 0 &&
            neighborCol < cols &&
            grid[neighborRow][neighborCol]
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

  grid = next;
  draw();
}

function setRunning(value) {
  running = value;
  if (timer) {
    window.clearInterval(timer);
    timer = null;
  }
  if (running) {
    timer = window.setInterval(nextGeneration, 150);
  }
  updateStatus();
}

function paintAtEvent(event) {
  const rect = canvas.getBoundingClientRect();
  const point = event.touches ? event.touches[0] : event;
  const x = ((point.clientX - rect.left) / rect.width) * canvas.width;
  const y = ((point.clientY - rect.top) / rect.height) * canvas.height;
  const col = Math.floor(x / cellWidth);
  const row = Math.floor(y / cellHeight);

  if (row >= 0 && row < rows && col >= 0 && col < cols) {
    grid[row][col] = paintValue;
    draw();
  }
}

toggleButton.addEventListener("click", () => setRunning(!running));

stepButton.addEventListener("click", () => {
  setRunning(false);
  nextGeneration();
});

randomButton.addEventListener("click", () => {
  setRunning(false);
  grid = grid.map((row) =>
    row.map(() => Math.random() < 0.25)
  );
  draw();
});

clearButton.addEventListener("click", () => {
  setRunning(false);
  grid = createGrid();
  draw();
});

canvas.addEventListener("pointerdown", (event) => {
  painting = true;
  canvas.setPointerCapture(event.pointerId);
  const rect = canvas.getBoundingClientRect();
  const col = Math.floor(((event.clientX - rect.left) / rect.width) * cols);
  const row = Math.floor(((event.clientY - rect.top) / rect.height) * rows);
  paintValue = !(row >= 0 && row < rows && col >= 0 && col < cols && grid[row][col]);
  paintAtEvent(event);
});

canvas.addEventListener("pointermove", (event) => {
  if (painting) paintAtEvent(event);
});

canvas.addEventListener("pointerup", () => {
  painting = false;
});

canvas.addEventListener("pointercancel", () => {
  painting = false;
});

draw();
