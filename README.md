# WAR — Vehicle Workshop

Browser-based Three.js vehicle-art prototype with four original fictional ground-vehicle assets.

## Collection
- **MBT-01 “Bastion”** — main battle tank with a detailed angular hull, turret, tracks, and exterior fittings.
- **MBT-02 “Sentinel”** — a distinct main battle tank with a broad wedge turret and six-wheel-per-side running gear.
- **MBT-04 “Frontier”** — a fictional 6x6 protected troop transport with passenger-compartment viewports, rear access ramp, a low-profile sensor turret, and two sealed decorative mission-pod casings.
- **JLARS** — a fictional 6x6 airspace-support truck with cab, flatbed, passive sensor housing, and eight closed decorative cargo canisters in a fixed 2-by-4 layout.

The Frontier's upper equipment and the JLARS canisters are static, nonfunctional visual props. They have no firing, guidance, targeting, or launch mechanics.

## Run locally
Serve this folder with a local web server (ES modules do not work reliably from file://):
```bash
python -m http.server 8000
```
Open http://localhost:8000.

## Viewer controls
- Drag to orbit; scroll to zoom; right-drag to pan.
- Use camera presets for front, side, rear, top, and three-quarter inspection.
- Choose a vehicle using **Vehicle Platform**.
- Change between field olive, dryland tan, winter grey, or urban graphite.
- Rotate a turret visually where the selected vehicle has one.

## Reusable assets
`src/tank.js` exports `createMBT`, `createMBT02`, `createMBT04`, and `createJLARS`. Each factory returns a Three.js group and a dispose method; turreted assets also expose a visual-only turret rotation setter.

All models are fictional visual game assets, not engineering blueprints. The project does not model weapon employment, targeting, armor performance, or real-world vehicle operation.
