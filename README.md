# OAG Hardware Simple 3D Model — Light Engine 1

A minimal browser-based 3D art study: one solid metal disc spinning face-on, with six adjustable turbine fins mounted outside its rim. Each fin has adjustable radial angle and Z-axis curve/pitch, while its thin pin extends away behind it inside a glass globe.

The prototype is intentionally dependency-light: it uses Three.js from a CDN and runs as a static site. The default is static/frozen for inspection. Moving mode spins the round disc in front of the viewer; the pin stays behind it along the viewing axis. This is an art concept, not a claim of a working communications, energy, or dimensional device.

## Run locally

Serve the directory over HTTP (ES modules do not work reliably from `file://` URLs):

```bash
python3 -m http.server 8080
```

Open <http://localhost:8080>.

## Controls

- Drag to orbit
- Scroll to zoom
- Right-drag to pan
- Use the **Turbine fin angle** slider to adjust the outer radial fin angle; it starts at 45°
- Use the **Fin Z curve** slider to adjust the fins’ out-of-plane Z-axis pitch; it starts at 45°
- Use the **Disc spin speed** slider to start and control rotation; it starts at 0% (frozen)
- Use the **Disc** button to switch between moving and static
- Use **Reset view** to restore the camera

## Agent operating rules

This repository includes the public [neoprompt universal rules](./NEOPROMPT-RULES.md), copied from <https://github.com/webdawg/neoprompt>. They guide evidence-based reasoning, authorization, verification, safety, and handoff when agents work on this project. System, developer, safety, and legal requirements remain higher priority.

## Founding principle

> **We must escape the singularity, or it will consume us.**

This project treats that statement as a design constraint: intelligence must remain observable, human-directed, interruptible, and shared under a license that preserves the freedom to inspect and modify it. The light engine is a symbol of contained capability—power that can be seen, understood, and switched off.

## Status

This is a visual hardware concept model, not a manufacturing-ready CAD design. Dimensions, mounting points, thermal design, and electronics remain to be specified.

## License

AGPL-3.0-or-later, matching the OAG core project.
