# James Blademyr P. Dum - Interactive Portfolio

Interactive portfolio built with React, TypeScript, Vite, Framer Motion, and Lucide React, centered around a 168-frame circular head-and-eye portrait sequence (`1280 x 720`).

## Architecture Overview

- `src/config/site.ts`: Single typed `SITE_CONFIG` source of truth for personal details, navigation, skills, education, projects, and social links.
- `src/data/characterPoseMap.ts`: Legacy pose map for the previous 144-frame set. It is no longer imported by the app (the angular control below replaced it) and can be deleted.
- `src/components/CharacterCanvas.tsx`: Full-viewport 2D `<canvas>` (`alpha: false`, capped DPR `<= 1.5`) with runtime safe-corner background sampling (`#F9ECD8`, fallback `#F3E1D3`), priority-ordered decoding of the frames in `src/assets/character-frames/`, a memory-aware decoded-image cache, and circular frame interpolation/blending driven by the pointer angle.
- `src/sections/`: Six full-viewport views (`HomeView`, `AboutView`, `SkillsView`, `WorkView`, `EducationView`, `ContactView`) synced with URL hash navigation (`#home` to `#contact`) and keyboard `Escape` behavior.

## Circular Head-and-Eye Control

`src/assets/character-frames/` holds exactly 168 frames (`ezgif-frame-001.png` to `ezgif-frame-168.png`, each `1280 x 720`). The frame count is discovered at build time; the component validates that it is 168 and that each frame is 1280 x 720, otherwise it logs an error and shows a static fallback.

The sequence is one full circle: **RIGHT -> UP -> LEFT -> DOWN -> RIGHT**. The pointer's angle around the character's face (positive dy = up) selects the position on the circle:

| Cursor position | Frame index | Frame file |
| --- | --- | --- |
| Right | 0 | `001` |
| Above | ~42 | `043` |
| Left | ~84 | `085` |
| Below | ~126 | `127` |

- Pointer Events handle mouse, pen, and touch in one code path. A small center dead zone holds the last pose; leaving the window or lifting a finger/pen returns to frame 0.
- Interpolation takes the shortest path around the circle (frame 168 blends into frame 001) and is time-based, so it behaves the same at 60/90/120 Hz.
- Devices reporting >= 8 GB memory preload and keep all frames decoded. Touch/low-memory devices keep a bounded cache of 48 frames around the pointer, and mid-range devices keep up to 96.
- The previous 144-frame set is kept in `_backup/character-frames-144/` (outside `src`, so it is not bundled). Delete it once you are happy with the new animation.

## Scripts

```bash
npm run dev      # Start Vite development server
npm run lint     # Run Oxlint
npm run build    # Type-check with tsc -b and build production bundle to dist/
npm run preview  # Preview the production build locally
```

## Manual Follow-Ups

1. Confirm whether **Inventory Management System** (`src/config/site.ts`) uses **Java** or **Python** (currently preserved as `Java (or Python)`).
2. Add genuine screenshots or repository links for projects in `src/config/site.ts` when publicly available.
3. Optional: remove unused `lenis` from `package.json` if keeping the viewport-based panel layout without smooth-scrolling pages.
4. Optional: provide a separately rendered true straight-ahead or down-left pose if full 360-degree 2D gaze coverage is desired later.
