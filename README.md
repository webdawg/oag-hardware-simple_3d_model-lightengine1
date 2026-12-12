# OAG Hardware Simple 3D Model — Light Engine 1

A minimal browser-based 3D art study: an upright glass globe containing a level solid **Finned Light Rotor** with six adjustable turbine fins. The disc remains perpendicular to its vertical pin and spins on top like a top. The top is pulled 45° toward the viewer/fourth wall, opposite a pushed-away lean, with its post directed toward the ground. The model uses one bare line-drawn wireframe stream per turbine fin, parallel to the shaft, with wireframe hollow-core fibers attached to both ends of every line. Cascade units visibly travel through the output fibers before resetting. Tiny light units continuously move along those same parallel streams like aerodynamic wind, with a very small, coherent jitter around their paths so they read as streams rather than separate clouds. The device is centered at the globe’s center while tilted; laser power applies torque, so more power produces faster spin. Each fin has adjustable radial angle and Z-axis curve/pitch.

The prototype is intentionally dependency-light: it uses Three.js from a CDN and runs as a static site. The default is static/frozen for inspection. Moving mode spins the round disc in front of the viewer; the pin stays behind it along the viewing axis. The lock/unlock behavior, randomized laser paths, fin impacts, bouncing energy units, dissipation, and escape fibers are an artistic visualization. The laser streams are always active; energy flow controls rotor torque. Every fin-bounce cascade sends one energy unit toward an output fiber. The unit travels through one of four hollow-core globe output fibers rather than disappearing; the dissipation setting controls the lifetime of the bounce state before the next cascade. This is not a claim of a working communications, energy, or dimensional device. The intended interaction is documented in [`docs/finned-light-rotor-force.md`](docs/finned-light-rotor-force.md).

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
- Use the **Energy flow / fin torque** slider to add force; the visual energy units continue streaming and bouncing even at 0%, while more flow spins the Finned Light Rotor faster
- Use the **Bounce dissipation** slider to control how long bounced energy remains inside; it starts at 3.0 seconds
- Use the **Fin bounce interval** slider to tune how often an energy unit reaches a fin; it starts at one bounce per second
- The hollow-core fiber and bright moving units are a conceptual visualization; they are not established fundamental particles
- There is one stationary stream per fin; every stream remains parallel to the shaft rather than changing direction
- Use the **Finned Light Rotor** button to switch between moving and static
- The system starts **LOCKED**; unlock it to accelerate the streams and apply continuing torque toward an asymptotic high-speed state
- Orbit/zoom the model, then use **Set current view** to save that placement in this browser
- Use **Reset view** to clear the saved placement and return to the default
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
