# WAR — Vehicle Workshop

Browser-based Three.js vehicle-art prototype with an expanded fictional collection of tracked vehicles, troop transports, support vehicles, one modular infantry character, and a detailed utility-configurable helicopter.

## Vehicle collection
- **MBT-01 “Bastion”** and **MBT-02 “Sentinel”** — two distinct tracked heavy-vehicle silhouettes with detailed hulls, display turrets, tracks, and cosmetic exterior fittings.
- **MBT-03 “Bulwark”** — an additional heavy tracked vehicle with angular armor surfaces and a sealed, nonfunctional observation turret.
- **MBT-05 “Lynx”** — a compact tracked reconnaissance vehicle with a raised sensor cupola and detailed running gear.
- **MBT-04 “Frontier”** and **APC-06 “Badger”** — protected troop transports, including a new 8x8 carrier with divided cabin glazing, passenger windows, rear access doors, steps, lights, and exterior hardware.
- **IFV-07 “Marten”** — a six-wheel infantry carrier with an enclosed passenger compartment and sealed observation cupola.
- **MED-08 “Lifeline”** — a protected medical transport with patient-compartment windows, rear access doors, medical markings, and emergency beacons.
- **ENG-09 “Mule”** — a tracked engineering/recovery support vehicle with a folded display boom, service deck, and utility blade.
- **JLARS** and **AAS-10 “Horizon”** — support trucks. Horizon is a passive airspace-surveillance and communications display vehicle with a rotating sensor panel; it has no interception, targeting, or engagement functions.
- **LTV-05 “Pathfinder”** — a compact 4x4 light utility transport with four seats, roll cage, doors, divided glazing, and a detailed utility deck.
- **AH-01 “Kestrel”** — a tandem-seat helicopter with a tapered lofted fuselage, detailed canopy frames, cockpit seats and instrument panels, engine fairings and intake details, four-blade main rotor, side-mounted tail rotor, landing gear, stub wings, surface panels, lights, and antennas. Selectable clean, survey-sensor, and rescue-supply fits are visual-only.
- **INF-01 “Field Soldier”** — procedural camouflage, layered uniform and armor, selectable cosmetic kits, and a first-person preview with original nonfunctional sci-fi props.

All models are fictional visual game assets, not engineering blueprints. Turrets and sensor assemblies are display-only. The airspace-surveillance vehicle is not an operational anti-air system; there are no weapon, targeting, interception, or firing mechanics.

## Run locally
Serve this folder with a local web server (ES modules do not work reliably from the file protocol):
```
python -m http.server 8000
```
Open http://localhost:8000.

## Viewer controls
- Drag to orbit; scroll to zoom; right-drag to pan.
- Use camera presets for front, side, rear, top, and three-quarter inspection.
- Choose a platform using **Vehicle Platform**.
- Change between field olive, dryland tan, winter grey, or urban graphite.
- Rotate the visual observation turret on platforms that have one.
- Select INF-01 to change camouflage, cosmetic field kit, and handheld prop, then use the First Person camera preset.
- Select AH-01 to change exterior finish and optional utility fit.

## Reusable assets
- src/tank.js exports MBT-01, MBT-02, MBT-04, JLARS, and LTV-05.
- src/expansionVehicles.js exports MBT-03, MBT-05, APC-06, IFV-07, MED-08, ENG-09, and AAS-10.
- src/soldier.js exports INF-01 and its camouflage presets.
- src/helicopter.js exports AH-01 and its utility-fit options.

Each factory returns a Three.js group and a dispose method. Where present, turret rotation affects only the cosmetic observation assembly.
