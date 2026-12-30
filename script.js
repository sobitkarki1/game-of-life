const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const toggleButton = document.getElementById("toggle");
const stepButton = document.getElementById("step");
const randomButton = document.getElementById("random");
const clearButton = document.getElementById("clear");
const status = document.getElementById("status");
const presetSelect = document.getElementById("preset");
const speedInput = document.getElementById("speed");
const wrapInput = document.getElementById("wrap");
const themeSelect = document.getElementById("theme");

const rows = 30;
const cols = 45;
const cellWidth = canvas.width / cols;
const cellHeight = canvas.height / rows;

let grid = createGrid();
let running = false;
let timer = null;
let painting = false;
let paintValue = true;
let generation = 0;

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
  status.textContent = `${running ? "Running" : "Paused"} - ${countLiving()} living cells - Generation ${generation}`;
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
          const wrappedRow = wrapInput.checked
            ? (neighborRow + rows) % rows
            : neighborRow;
          const wrappedCol = wrapInput.checked
            ? (neighborCol + cols) % cols
            : neighborCol;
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

  grid = next;
  generation += 1;
  draw();
}

function setRunning(value) {
  running = value;
  if (timer) {
    window.clearInterval(timer);
    timer = null;
  }
  if (running) {
    timer = window.setInterval(nextGeneration, 550 - Number(speedInput.value));
  }
  updateStatus();
}

const presets = {
  glider: [
    [0, 1],
    [1, 2],
    [2, 0],
    [2, 1],
    [2, 2],
  ],
  pulsar: [
    [2, 0], [3, 0], [4, 0], [8, 0], [9, 0], [10, 0],
    [2, 5], [3, 5], [4, 5], [8, 5], [9, 5], [10, 5],
    [0, 2], [0, 3], [0, 4], [0, 8], [0, 9], [0, 10],
    [5, 2], [5, 3], [5, 4], [5, 8], [5, 9], [5, 10],
    [7, 2], [7, 3], [7, 4], [7, 8], [7, 9], [7, 10],
    [12, 2], [12, 3], [12, 4], [12, 8], [12, 9], [12, 10],
    [2, 12], [3, 12], [4, 12], [8, 12], [9, 12], [10, 12],
  ],
  gun: [
    [5, 1], [5, 2], [6, 1], [6, 2],
    [5, 11], [6, 11], [7, 11], [4, 12], [8, 12],
    [3, 13], [9, 13], [3, 14], [9, 14], [6, 15],
    [4, 16], [8, 16], [5, 17], [6, 17], [7, 17], [6, 18],
    [3, 21], [4, 21], [5, 21], [3, 22], [4, 22], [5, 22],
    [2, 23], [6, 23], [1, 25], [2, 25], [6, 25], [7, 25],
    [3, 35], [4, 35], [3, 36], [4, 36],
  ],
};

function loadPreset(name) {
  setRunning(false);
  grid = createGrid();
  generation = 0;
  if (!name || !presets[name]) {
    draw();
    return;
  }

  const pattern = presets[name];
  const height = Math.max(...pattern.map(([row]) => row)) + 1;
  const width = Math.max(...pattern.map(([, col]) => col)) + 1;
  const startRow = Math.floor((rows - height) / 2);
  const startCol = Math.floor((cols - width) / 2);

  pattern.forEach(([row, col]) => {
    grid[startRow + row][startCol + col] = true;
  });
  draw();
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
  generation = 0;
  grid = grid.map((row) =>
    row.map(() => Math.random() < 0.25)
  );
  presetSelect.value = "";
  draw();
});

clearButton.addEventListener("click", () => {
  setRunning(false);
  generation = 0;
  grid = createGrid();
  presetSelect.value = "";
  draw();
});

presetSelect.addEventListener("change", () => loadPreset(presetSelect.value));

speedInput.addEventListener("input", () => {
  if (running) setRunning(true);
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

themeSelect.addEventListener("change", () => {
  document.body.dataset.theme = themeSelect.value;
  localStorage.setItem("game-of-life-theme", themeSelect.value);
});

document.addEventListener("keydown", (event) => {
  if (event.target.matches("input, select")) return;

  if (event.code === "Space") {
    event.preventDefault();
    setRunning(!running);
  } else if (event.code === "Enter") {
    event.preventDefault();
    setRunning(false);
    nextGeneration();
  } else if (event.key.toLowerCase() === "t") {
    const themes = ["midnight", "forest", "paper"];
    const nextTheme = themes[(themes.indexOf(themeSelect.value) + 1) % themes.length];
    themeSelect.value = nextTheme;
    themeSelect.dispatchEvent(new Event("change"));
  }
});

const savedTheme = localStorage.getItem("game-of-life-theme");
if (savedTheme) {
  themeSelect.value = savedTheme;
  themeSelect.dispatchEvent(new Event("change"));
}

draw();
