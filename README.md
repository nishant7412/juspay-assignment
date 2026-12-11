# ScratchPlay Studio

A Scratch-inspired visual coding playground built with **React**, **Vite**, and **Tailwind CSS**, featuring drag-and-drop block scripting, multi-sprite concurrent playback, and a **Collision-Based Animation Swap** engine.

---

## Features

### 1. Visual Block Categories
- **Motion**
  - `Move [steps] steps` — Moves the sprite along its current heading (`angle`), clamped to stage bounds.
  - `Turn [degrees] degrees` — Rotates the sprite clockwise on the stage.
  - `Go to x: [x] y: [y]` — Moves the sprite directly to the specified stage coordinates.
- **Looks**
  - `Say [text] for [seconds] s` — Displays a speech bubble above (or below near the top edge) the sprite for the configured duration.
  - `Think [text] for [seconds] s` — Displays a thought bubble for the configured duration.
- **Control**
  - `Repeat [count] times` — Loops the sequence of blocks placed before or after it.

### 2. Drag-and-Drop Workspace
- Drag blocks from the **Block Palette** into the active sprite's **Script Area** (or click `+` to quick-add).
- Drag blocks within the **Script Area** to reorder execution order, edit parameters inline, remove individual blocks, or clear a script.
- Drag sprites directly on the **480 × 360 Stage** to update their starting `Start X` / `Start Y` positions.

### 3. Multi-Sprite Support
- Create multiple sprites from built-in presets (**Cat**, **Fox**, **Rocket**, **Ball**).
- Rename sprites, edit starting coordinates (`Start X`, `Start Y`), or delete sprites (at least one sprite is always kept).
- Click **Play** to run every sprite's script concurrently; click **Reset** at any time to restore initial positions, `0°` rotation, and pre-collision scripts.

### 4. Hero Feature: Collision-Based Animation Swap
- During playback, whenever two sprites collide on the stage (`|Δx| < 46` and `|Δy| < 46`), their scripts are **swapped dynamically** and both sprites immediately continue executing their newly assigned animations.
- A **Collision Swap!** banner and radial pulse highlight the collision on the stage, with a 500 ms per-pair cooldown to prevent repeated swaps while separating.
- Out of the box, **Cat** (`x: -140, y: 0`, `Move 10 steps` + `Repeat 30 times`) and **Fox** (`x: 140, y: 0`, `Move -10 steps` + `Repeat 30 times`) move toward each other, collide at the center, swap scripts, and reverse direction.

---

## Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- npm

### Installation & Running Locally

```bash
# Install dependencies
npm install

# Start the development server on http://localhost:3000
npm start
```

Open **http://localhost:3000** in your browser.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm start` | Starts the Vite dev server on `http://localhost:3000` |
| `npm run dev` | Alias to start the Vite dev server on `http://localhost:3000` |
| `npm run build` | Builds the production bundle into `dist/` |
| `npm run preview` | Previews the production build locally on port `3000` |
| `npm run lint` | Runs `oxlint` across the codebase |

---

## Project Structure

```text
src/
├── App.jsx                        # Main 3-panel workspace layout
├── index.css                      # Tailwind CSS v4 import & stage animations
├── main.jsx                       # React entry point
├── components/
│   ├── BlockCard.jsx              # Individual draggable block UI & inline inputs
│   ├── BlockPalette.jsx           # Categorized Motion / Looks / Control palette
│   ├── ScriptArea.jsx             # Drop zone & reorderable script editor
│   ├── SpriteAvatar.jsx           # SVG sprite illustrations (Cat, Fox, Rocket, Ball)
│   ├── SpriteManager.jsx          # Sprite creation, selection & property editor
│   └── Stage.jsx                  # 480×360 stage, Play/Reset controls & bubbles
├── hooks/
│   └── usePlaygroundEngine.js     # Execution engine, timers & collision swap logic
└── utils/
    ├── blocks.js                  # Block definitions, cloning & Repeat expansion
    └── sprites.js                 # Stage constants, presets & overlap detection
```

---

## Tech Stack
- **React 19** + **Vite 8**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Lucide React** for UI icons
- **Oxlint** for linting
