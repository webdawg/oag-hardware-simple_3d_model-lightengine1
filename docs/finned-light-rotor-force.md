# Finned Light Rotor: energy-unit force model

## Name

The disc-and-fin assembly is the **Finned Light Rotor**.

## Conceptual interaction

Energy units travel through the stationary, shaft-parallel streams. Most units continue through the stream without changing the rotor state. Occasionally, an energy unit interacts with a turbine fin and leaves in a different direction.

That change in direction transfers momentum to the fin. The transferred momentum produces a tangential impulse, and the tangential impulse creates torque around the shaft. Repeated interactions can make the Finned Light Rotor spin.

```text
parallel stream → fin interaction → changed outbound direction
                         ↓
                  momentum transfer
                         ↓
                 tangential force
                         ↓
                       torque
                         ↓
                 rotor acceleration
```

## Force and torque vocabulary

For an interaction event:

- `p_in` — incoming momentum of the energy unit
- `p_out` — outgoing momentum after the interaction
- `J = p_in - p_out` — momentum impulse delivered to the fin
- `r` — vector from the shaft to the interaction point
- `F_t` — tangential component of the transferred force
- `τ = r × F_t` — torque applied to the rotor
- `I` — rotational inertia of the Finned Light Rotor
- `α = τ / I` — angular acceleration

The visual model does not currently claim calibrated physical units. These equations define the intended behavior vocabulary and provide a future path toward a parameterized simulation.

## Event behavior

1. An energy unit enters a shaft-parallel stream.
2. It moves toward the fin plane in one direction.
3. An interaction probability is evaluated when it reaches a fin.
4. Most visual stream paths carry no discrete unit through the fin; discrete energy units are selected for collision events.
5. At the fin plane, the selected unit stops on contact and bounces tangentially away from the exact fin it touched.
6. An interacting unit changes its outbound direction.
7. The change in momentum creates a tangential impulse on the fin.
8. The impulse is accumulated as rotor torque.
9. The rotor angular velocity changes according to the accumulated torque and damping.
10. The cascade sends one unit toward an output fiber; the unit leaves the globe through one of the configured output fibers.

The interaction is intentionally **occasional**, not continuous pressure from every unit. This preserves the visual idea of discrete force events while allowing many events over time to produce smooth motion.

## Sign and direction

A collision that transfers momentum in the tangential direction matching the rotor's current rotation increases angular velocity. A tangential impulse in the opposite direction reduces angular velocity and may reverse the rotor if its magnitude is sufficient.

A radial impulse mainly loads the fin and contributes little to rotation. An axial impulse mostly loads the shaft and contributes little to torque. The rotor-driving component is the tangential component.

## Current visual implementation

The current browser prototype represents this concept visually:

- stationary shaft-parallel stream drawings;
- small moving energy units traveling along the streams;
- adjustable fin angle and Z-axis curve;
- laser-power/fin-torque control;
- static and moving rotor modes.

The current rotation control is a visual approximation. It does not yet perform per-unit collision detection, calculate momentum, or use measured material properties. A locked state prevents torque and uses the normal stream rate; unlocking accelerates the streams and allows continuing torque toward a visually asymptotic high-speed state, with a numerical cap for browser stability.

## Future implementation parameters

A later simulation can expose:

- interaction probability per unit/fin encounter;
- incoming unit energy or momentum;
- deflection angle;
- impact radius on the fin;
- tangential impulse multiplier;
- rotor inertia;
- shaft friction and damping;
- bounce dissipation lifetime (default visual value: 3 seconds);
- fin-bounce interval (default visual value: one event per second);
- output-fiber routing policy (the current concept routes one unit out for every cascade);
- number and placement of hollow-core escape fibers;
- energy loss per interaction;
- conservation and accounting diagnostics.

## Scope note

This is a speculative art and interaction model. “Energy unit” is a deliberate concept term, not a claim that a new fundamental particle has been observed. The document separates the intended interaction rules from established experimental physics.
