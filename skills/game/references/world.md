# World: shore, sea, sky, ground and ruins

How the storm shore was built, in three passes: sea and air ([#58](https://github.com/goliathfalls/goliathfalls.com/pull/58), [#59](https://github.com/goliathfalls/goliathfalls.com/pull/59)), light ([#65](https://github.com/goliathfalls/goliathfalls.com/pull/65), see `light.md`), then ground and ruins ([#72](https://github.com/goliathfalls/goliathfalls.com/pull/72), [#74](https://github.com/goliathfalls/goliathfalls.com/pull/74)). Paths are in `src/render/` of the game repository.

## The order

1. Movement and air first, light second, surface detail last. Each pass changes what the next one has to fix.
2. One writer at a time on these files. The passes touch the same shaders.
3. Judge every round from the real chase camera, in motion. Side views flatter the sea and hide its faults.

## Where things are

| Part | File |
| --- | --- |
| Shallows, slate placement, calm water round fighters and rings | `shore.ts` |
| Waves, foam, reflection | `look/tide.ts` |
| Spray on the crests | `look/whitecaps.ts` |
| Burst of a landing foot, hand or plate | `look/breakers.ts` |
| Water draining from a lifted foot, chips at a seam | `look/runoff.ts` |
| Mist banks and far curtains of rain | `look/spindrift.ts` |
| Near rain, spume past the lens | `look/squall.ts` |
| Sky, opening in the clouds | `storm.ts` |
| Slate slabs | `look/reef.ts` |
| Stone thrown up by a landing | `look/shale.ts` |
| Cliffs and spillways | `look/headlands.ts` |
| Lamp towers, cranes, pier, chains | `look/quay.ts` |

## Sea

- **The rules treat the ground as flat.** Waves are only drawn, so they must not cover boots, fighters or warning rings. Rings sit at 0.35 m and the small waves of the channel stay below that.
- **Let the swell rise between the fighters.** `shelter` in `shore.ts` paints a small mask, two metres to a pixel, that calms the water at the boots of grounded fighters and round each ring. `swellAt` in `look/tide.ts` raises the sea everywhere else, more with distance. When a ring ends, the swell returns slowly.
- **Failed:** big waves only far offshore. The chase camera never saw them and the sea still read as a floor. Calming the whole battlefield failed for the same reason.
- **Foam belongs to the crest line,** in torn streaks with dark water between. Even speckle over a whole wave looked like snow or gravel. Pale sheets with a hard edge looked like ice.
- **Glitter only in the lit lane,** as few, small, hot points. A wide bright reflection flattened the troughs and fought with the lamps.
- **The grid is a fan in front of the camera** with most points close by. It replaced an even 208 x 208 grid (86,528 triangles) with 132 x 132 (34,848). Widen it when the camera looks steeply down or rolls, or its edge shows. Wind the triangles the right way round: the first fan showed the underside of the sea.
- `tide.ts` also draws the pools inside the giant. Compare two inside views before and after each change; ours matched byte for byte.

## Spray, mist and rain

- A landing needs four parts: a fast low sheet, higher broken wings at the sides, heavy drops that arc, and mist that hangs. A larger version of one soft puff still looked like tufts.
- Keep a **dark gap between stone and spray** and a thin, ragged, bright lip. White spray on pale stone under white mist hid the foot and the hunter.
- Each foot, hand and plate gets its own burst. A foot can touch down one tick before its impact event, so the heavier impact takes priority.
- Mist stays low and thin. Thick mist swallowed the falling water and washed out the giants. Anchor the banks to real places, such as the foot of a waterfall.
- Rain follows one wind. Streaks toward the vanishing point appear only at high camera speed. At running speed they crossed the rain and looked like scratches.
- With reduced motion, turn off the stretching by speed and keep the rain.
- Large pale flakes at eye level read as snow. Use fewer, of mixed size.

## Ground

- **Slate is layered at its broken edge, not on its top.** Parallel lines across the tops, all in one direction, read as wooden boards. Rows of small shells read as rivets.
- Use fewer, larger slabs with clipped corners, broad wet and dry areas, and a few irregular cracks. Shells only in clusters at the waterline.
- Keep it darker than the hunter and the rings.
- Slabs stay under 0.232 m high, with no shape that looks like cover the rules do not have.
- Cracks, shells, weed and stains live in the shader and fade with distance. Real geometry is for edges and silhouettes.
- Paint the footprint of each slab into the foam mask, so that foam gathers where the slab really is.

## Cliffs and ruins

- Break long straight top edges. Stepped layers, an undercut with fallen blocks, moss over the lip and a dark stain under each spillway did more than finer texture.
- A few large built things give scale: two lamp towers behind the giant, then a crane, a pier and a sea wall at the side.
- **Nothing outside the rules may look usable.** Fighters stop at 190 m to either side (`T.field.halfWidth`) and the nearest part of the quay starts at 194.5 m. Check this again when either number changes.
- Small things that sell the ruin: a ladder, soot under the eaves, sagging chains with separate links. The first chains had joined links and looked like rope.
- Wood needs its grain along the beam and a soft wet highlight. A sharp, metal-like one turned whole crane legs white.

## Before you call it done

- Run, a close step, a pull on the cable and a look along the shore, beside the reference (`light.md` explains the sheets).
- A walk, a sprint and a standstill on the ground, in `&picture=full` and `&picture=light`.
- All three giants (`&map=0`, `1`, `2`), the swing (`?bot=swing`), reduced motion, the town and two inside views.
- Triangles, draw calls and frame time against the limits in `light.md`.

## Still weaker than we want

Finer drops in the air, denser fittings on the far harbour wall, and broad plain cliff faces on the light setting. Small wet highlights can sparkle in a fast pan.
