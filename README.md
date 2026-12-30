# Conway's Game of Life

A small, responsive implementation of Conway's Game of Life built with HTML, CSS, and JavaScript.

**Live demo:** https://sobitkarki1.github.io/game-of-life/

## Features

- Start and pause the simulation
- Advance the board one generation at a time
- Randomize the board
- Clear all living cells
- Draw or erase cells directly on the grid
- Desktop controls in a side panel and responsive mobile controls
- Choose Glider, Pulsar, or Glider Gun presets
- Adjust simulation speed and optionally wrap board edges
- Track living cells and the current generation
- Switch between Midnight, Forest, and Paper themes
- Use keyboard shortcuts from the desktop

## Preview

![Desktop preview](docs/desktop-preview.png)

![Mobile preview](docs/mobile-preview.png)

## Run locally

Open `index.html` directly in a browser, or serve the project with a local static server:

```powershell
npx serve
```

## Controls

- **Start / Pause** runs or pauses the simulation
- **Step** advances exactly one generation
- **Random** creates a random starting board
- **Clear** removes every living cell
- **Click or drag** on the board to create or remove cells
- **Preset** loads a classic pattern
- **Speed** controls generations per minute
- **Wrap edges** connects opposite sides of the board
- **Theme** changes the color scheme
- **Space** starts or pauses the simulation
- **Enter** advances one generation
- **T** cycles through themes

## Tests

Run the focused Game of Life rule tests with:

```powershell
node --test tests/life-core.test.js
```
