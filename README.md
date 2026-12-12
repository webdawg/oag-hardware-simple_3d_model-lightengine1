# OAG Hardware Simple 3D Model — Light Engine 1

A lightweight browser-based 3D concept model for an OAG hardware light engine: a transparent glass outer envelope with a glowing inner bulb, looping filament, a suspended metal figure, a center splitter, light-flow particles, and a frisbee-like wheel with flat fins.

The prototype is intentionally dependency-light: it uses Three.js from a CDN and runs as a static site. In moving mode, split light flows through the frisbee like wind and drives its vertical-axis spin; in static mode, the wheel remains still for inspection. A solid, mirror-like transformed core is shown as a clearly marked speculative visual element. It remains stationary while the flat frisbee wheel spins; it is not evidence of another dimension or an established physical mechanism. The concept can be viewed in five roles: transmitter, receiver, generator, decoder, and encoder. These are interface-level concepts, not claims of a working communications or energy device.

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
- Use the **Wheel** button to switch the wheel between moving and static
- Select an **Engine role** to view the transmitter, receiver, generator, decoder, or encoder concept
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
