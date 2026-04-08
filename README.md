# Generative Art World Frontend

An immersive 3D generative art world viewer built with Three.js and React.

## What Is This?

A browser-based experience that lets you configure and inhabit a unique generative art world. You choose the aesthetic, and the world is generated and persisted — yours to return to via URL.

The world does not ask you to do anything. It simply exists.

## Architecture

React is a minimal shell for routing. The real work is in the `world` engine.

```
src/
├── main.tsx             # Entry point
├── app/
│   ├── router.tsx       # Routes + WorldCreator + WorldView
│   └── StartMenu.tsx    # Configuration UI before world creation
├── world/               # World rendering and logic
│   ├── World.ts         # Main orchestrator
│   ├── WorldLoader.ts   # API calls (create/fetch worlds)
│   ├── WorldScene.ts    # Three.js scene, fog, lighting
│   ├── WorldInterpreter.ts  # Converts WorldDefinition to geometry
│   ├── LineFieldGenerator.ts # Flow field line generation
│   ├── CameraController.ts  # First-person camera + breathing motion
│   ├── WorldBounds.ts   # Enforces invisible world limits
│   ├── Presence.ts      # User embodiment in the world
│   ├── PresenceBreath.ts # Subtle vertical camera breathing
│   ├── SessionPersistence.ts # Saves/restores position across visits
│   └── types.ts         # WorldDefinition TypeScript types
└── engine/              # Core math utilities
    ├── Determinism.ts   # Seed-based randomness
    ├── Noise.ts         # Simplex noise
    ├── FlowField.ts     # Flow field math
    └── WorldTime.ts     # Centralized time for breathing
```

## Running

```bash
npm install
npm run dev    # Dev server at http://localhost:5173
npm run build  # Production build
```

The dev server proxies `/api` requests to `http://localhost:8080` (the backend).

## Routes

- `/` — Start menu: configure your world, then generate it
- `/world/:id` — Load and inhabit a specific world by ID

## The Experience

1. Visit `/` and choose your world's aesthetic (flow type, intensity, complexity, palette)
2. Click **Generate World** — the backend creates a unique `WorldDefinition`
3. You're taken to `/world/:id` where your world is rendered in 3D
4. Your position is saved every 5 seconds, so you return where you left off
5. Share the URL — others can visit the same world

## Controls

| Input | Action |
|---|---|
| WASD / Arrow Keys | Move |
| Click | Lock pointer |
| Mouse | Look around |
| Scroll | Zoom (first ↔ third person) |
| ESC | Release cursor |

## Configuration Options

| Option | Choices |
|---|---|
| **Flow Type** | Perlin, Curl, Simplex, Vector, Random |
| **Intensity** | Gentle, Moderate, Intense |
| **Complexity** | Minimal, Balanced, Dense |
| **Color Palette** | Warm, Cool, Earth, Neon, Monochrome |

## Technology

- **Three.js** — 3D rendering
- **React** — minimal routing shell
- **Vite** — dev server and build
- **TypeScript** — type safety throughout
