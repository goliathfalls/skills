# Light, contrast, effects and frame time

What the storm's light pass taught ([#65](https://github.com/goliathfalls/goliathfalls.com/pull/65)), and how every picture change is compared and measured. Paths are in `src/render/` of the game repository.

## One light rules the picture

- The opening in the clouds (`storm.ts`, `breakLight`) is the main light. Sky, water, mist and spray all read its direction from there.
- White centre, thin burning gold edge, blue-black cloud round it. A wide orange sky would fight with the lamps and the giant's face.
- Cut a slower, nearer cloud layer across the opening. Without it the centre clipped into a flat white patch.
- Keep gold edges close to the opening. Farther out they looked like a web of veins.
- The giant stands dark against the opening and its face is the brightest thing on it. Near figures are almost black, lit mist is in the middle, far cliffs are pale.
- Pale stone that is too bright needs less light and more shadow, not new paint.

## Gold that lights things

- **One moving light does the work** (`look/firelight.ts`). It sits at the giant's face, moves to the plate under the cable, and flies out of the wound when the plate tears. Ports, far lamps and seams only glow.
- The tear flash lasts 0.86 s and fades fast. The first version was wider and swallowed the hunter.
- Amber, not pink: saturated warm light on flat grey facets looked like a patchwork. Flat shading makes each facet answer alone, so the rest must be fixed in the stone's material.
- The light must not be confused with the gold warning ring. The ring is solid and flat, the flash is orange and short.
- Put the light in front of the giant's real shape. Hushbill's long bill buried a light placed in front of its head.

## Picture finish

- `picture.ts` has two grades, `outside` and `inside`. Change one and prove that the other did not move.
- Two glow widths, tight and wide. A single strong blur made the sky a flat patch.
- The lit rim is found in the finish from depth, on the side that faces the opening. It costs no extra scene.
- The light setting skips this finish. Roll off the highlights in the sky shader too, or it clips there.
- Spray glows through its thin torn edge and goes dark away from the light.

## Never outshine

Hook target, warning rings, cable, hunter and the giant's face. Check them in every round, on all three giants.

## Compare

1. **Fix the moments.** `?bot&seed=2&manual` plays the same hunt each time. `window.hunt.skip(seconds)` jumps, `window.hunt.draw(1000 / 60)` draws one step. Ours: run at 2.23 s, pull at 20.58 s, close step at 34.68 s.
2. Skip to a few seconds before the moment and **draw the rest frame by frame**. Spray, mist and the camera need that time to settle.
3. Put reference, old and new side by side at the same size, 640 x 360 each. A reference shown larger always wins.
4. Make the same sheet in grey. If giant, mist and hunter blend there, colour will not save the picture.
5. Look at motion: a strip of frames 0.1 s apart, and one uncut take of 20 to 30 s.
6. Name what is weaker, fix it, and go again. Each pass took six to nine rounds.
7. Sheets with somebody else's picture stay on your computer. Attach only our own frames to a pull request.

```sh
ffmpeg -i old.jpg -i new.jpg -filter_complex \
  "[0]scale=960:540[a];[1]scale=960:540[b];[a][b]hstack,format=gray" -frames:v 1 values.png
```

What was sent back after such a sheet, although the work looked good alone:

| Seen beside the reference | Change |
| --- | --- |
| The sea is a floor in every chase frame | Swell between the fighters |
| White spray, white mist, pale stone | Dark gap, shaded side, thin bright lip |
| The fight has empty air | Low spume, runoff and grit at the seam |
| Sky, stone, mist and sea are equally bright | One opening, dark giant, lit mist |
| Slate looks like boards, foam like snow | Layers only at edges, foam only at crests |

## Limits

| | Full | Light |
| --- | --- | --- |
| Opening view, whole scene | 325,000 triangles | no more than before the change |
| Shore, hunters and effects, without the giant | about 220,000 triangles | |
| One pass may add to the median frame | 1 to 3 ms | 0.2 to 0.5 ms |
| One pass may add draw calls | 10 | 10 |

Measured on one fast computer with [`scripts/budget.mjs`](../scripts/budget.mjs), game commit `3e3fd15`, 1920 x 1080, seed 2. Other computers and phones are untested, so a good frame time here is no proof for them. That is why triangles have their own limit.

| View | Full: calls, triangles, median, slowest 5% | Light |
| --- | --- | --- |
| Opening | 156, 311,142, 5.1 ms, 5.9 ms | 78, 138,754, 1.5 ms, 1.9 ms |
| Run | 155, 311,030, 5.4 ms, 6.2 ms | 77, 138,642, 1.5 ms, 1.9 ms |
| Pull | 155, 309,192, 5.3 ms, 6.6 ms | 80, 148,180, 1.8 ms, 2.2 ms |
| Close step | 154, 301,166, 5.9 ms, 6.8 ms | 79, 143,488, 1.6 ms, 2.0 ms |

- Compare two builds in the same session, three runs each, and change the order. Other work on the computer moved the slowest frames by several milliseconds.
- Read one pixel back after each frame, as the script does. Otherwise you time the request and not the drawing.
- Add up all passes against the build before the first one. Small steps hide a large total.

## Where the triangles went

Count per object **and per pass**: main view, water reflection, shadow map. Wrapping `renderer.renderBufferDirect` and reading `renderer.info.render` before and after each draw shows it.

- The reflection drew the cliffs again in full. A simple outline cut that from 34,220 to 3,192 triangles.
- The sea fan saved 51,680.
- Slabs are sorted from left to right, so the camera draws only a nearby range of one mesh.
- Chains and rails are smaller than a pixel in the reflection. Leave them out there.
- In total the opening went from 423,926 to 315,574 with the new harbour included, and the run, step and pull looked the same.

## Light setting

Same look, cheaper parts: no moving light, no shadow map, no live reflection, fewer cloud layers and drops. It draws at half the width and height. Giving it the extra light cost 0.5 ms and went over the limit, so nearby glow stands in for it.
