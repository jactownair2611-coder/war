# WAR — MBT-01 “Bastion”

A browser-based Three.js vehicle-art prototype for a future game. The first vehicle is an original fictional main battle tank with a detailed procedural exterior and an interactive inspection viewer.

## Run locally
Serve this folder with a local web server (ES modules do not work reliably from file://):
```bash
python -m http.server 8000
```
Open http://localhost:8000.

## Viewer controls
- Drag to orbit; scroll to zoom; right-drag to pan.
- Use camera presets to inspect the front, side, rear, top, or three-quarter view.
- Switch between field olive, dryland tan, winter grey, and urban graphite.
- Use the turret display slider to rotate the turret visually, or toggle automatic display rotation.

## Reusable asset
src/tank.js exports createMBT({ paint, scale }). It returns a Three.js group, a turret pivot, paint/material metadata, a visual turret-rotation setter, and a dispose method.

## Project layout
- index.html — viewer UI and import map
- styles.css — responsive workshop interface
- src/main.js — Three.js scene, camera, lighting, and controls
- src/tank.js — procedural MBT-01 model

The tank is a fictional visual game asset, not a replica or engineering blueprint. The barrel and other weapon-like exterior elements are nonfunctional props; the project does not model weapon employment, targeting, armor performance, or real-world vehicle operation.
