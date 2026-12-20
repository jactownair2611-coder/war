# WAR — Vehicle Workshop

Browser-based Three.js vehicle-art prototype with five original fictional ground-vehicle assets and one modular infantry character.

## Collection
- **MBT-01 “Bastion”** — main battle tank with a detailed angular hull, turret, tracks, and exterior fittings.
- **MBT-02 “Sentinel”** — a distinct main battle tank with a broad wedge turret and six-wheel-per-side running gear.
- **MBT-04 “Frontier”** — a refined 6x6 protected troop transport with sculpted wheel arches, tire tread blocks, visible suspension dress parts, detailed doors and hinges, divided glazing, front fascia, guarded lights, rear ramp hinges, stowage fittings, and a low-profile sensor turret. Its two sealed mission-pod casings remain inert visual props.
- **JLARS** — a refined 6x6 airspace-support truck with more finished cab glazing, door seams and hardware, windshield wipers, mirrors, tire tread, wheel arches, suspension dress parts, front grille and bumper, deck seams, cargo-bed rails, tie-downs, rear lighting, passive sensor mast, and eight closed decorative cargo canisters in a fixed 2-by-4 layout.

- **LTV-05 “Pathfinder”** — a compact 4x4 light utility transport with four seats, a reinforced open-cabin roll cage, divided glazing, detailed doors, side steps, raised bonnet, utility deck, four treaded wheels, visible suspension dressing, marker lamps, mirrors, and recovery fittings.

- **INF-01 “Field Soldier”** — a detailed procedural infantry character with generated woodland, desert, winter and urban camouflage textures; layered uniform, plate carrier, shoulder and elbow protection, knee pads, helmet, eye protection, gloves, boots, backpack, utility pouches, and appearance-only field, medical, communications and service kits. A first-person preview uses camera-mounted sleeves, separate gloved hands, subtle idle grip movement, and four selectable fictional nonfunctional props: a compact pulse array, long-range sensor array, multi-aperture projector, and compact beacon. Each design has a distinct sci-fi silhouette, with graphite, field olive, desert sand, and arctic finish presets. They are original energy/sensor-style game props, not realistic firearm replicas.

The Frontier's sealed turret equipment housing, upper fittings and the JLARS canisters are static, nonfunctional visual props. The soldier's gear and scanner are cosmetic game assets; no realistic firearm replicas or weapon-operation details are included. They have no firing, guidance, targeting, or launch mechanics.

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
- Select INF-01 to change camouflage, cosmetic field kit, and handheld field instrument, then use the First Person camera preset for a viewpoint preview. Changing the kit or instrument preserves first-person view when it is already active.

## Reusable assets
`src/tank.js` exports `createMBT`, `createMBT02`, `createMBT04`, `createJLARS`, and `createLTV05`; `src/soldier.js` exports `createINF01` and its camouflage presets. INF-01's first-person rig supports the `assault`, `sniper`, `shotgun`, and `pistol` fictional prop categories, plus `graphite`, `field`, `sand`, and `arctic` cosmetic finishes. Each factory returns a Three.js group and a dispose method; turreted assets also expose a visual-only turret rotation setter.

All models are fictional visual game assets, not engineering blueprints. The project does not model weapon employment, targeting, armor performance, or real-world vehicle operation.


## AH-01 Kestrel Attack Helicopter

The AH-01 Kestrel is a fictional helicopter display asset with a rounded tandem cockpit, layered canopy framing, tapered fuselage, tail boom, main and tail rotors, landing gear, exhaust housings, access panels, lights and sealed aerodynamic side fairings. Its exterior is visual only: it contains no weapons, weapon stations, targeting systems or firing mechanics. Rotor groups animate slowly for display.
