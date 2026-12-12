# OAG Hardware Simple 3D Model — Light Engine 1

A lightweight browser-based 3D concept model for an OAG hardware light engine: a transparent glass bulb with a glowing inner bulb, looping filament, and a three-blade rotor suspended inside.

The prototype is intentionally dependency-light: it uses Three.js from a CDN and runs as a static site. The rotor and model can be switched between moving and static modes.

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
- Use the **Mode** button to switch the rotor between moving and static
- Use **Reset view** to restore the camera

## Status

This is a visual hardware concept model, not a manufacturing-ready CAD design. Dimensions, mounting points, thermal design, and electronics remain to be specified.

## License

AGPL-3.0-or-later, matching the OAG core project.
