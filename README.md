# WAR — MBT Vehicle Workshop

A browser-based Three.js vehicle-art prototype for a future game. The collection currently contains two original fictional main battle tank exterior models.

## Vehicles
- **MBT-01 “Bastion”** — angular hull, layered turret, detailed track assemblies, engine deck, hatches, and visual turret rotation.
- **MBT-02 “Sentinel”** — a distinct low-profile hull and broad wedge turret, six-wheel track layout, modular side panels, rear stowage, sensor housings, and a small nonfunctional machine-gun visual prop at the commander station.

## Run locally
Serve this folder with a local web server (ES modules do not work reliably from file://):
```bash
python -m http.server 8000
```
Open http://localhost:8000.

## Viewer controls
- Drag to orbit; scroll to zoom; right-drag to pan.
- Use camera presets for front, side, rear, top, and three-quarter inspection.
- Switch between the Bastion and Sentinel using **Vehicle Platform**.
- Choose field olive, dryland tan, winter grey, or urban graphite.
- Use the turret display slider to rotate the turret visually, or toggle automatic display rotation.

## Reusable assets
- `src/tank.js` exports `createMBT({ paint, scale })` and `createMBT02({ paint, scale })`.
- Each factory returns a Three.js group, turret pivot, paint metadata, visual turret-rotation setter, and dispose method.

All vehicles are fictional visual game assets, not engineering blueprints. Barrel and machine-gun-shaped parts are nonfunctional exterior props. The project does not model weapon employment, targeting, armor performance, or real-world vehicle operation.
