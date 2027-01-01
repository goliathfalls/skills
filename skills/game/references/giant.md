# Giant

From an approved painting to a finished model. Written from Breakpalm, Keelpicker and Hushbill. Paths and pull request numbers belong to [the game repository](https://github.com/goliathfalls/goliathfalls.com). `look/` is short for `src/render/look/`.

| Giant | Rules | Drawing | Pull requests |
| --- | --- | --- | --- |
| Breakpalm | `src/sim/giant.ts` | `src/render/giant.ts` | #38, #55, #69 |
| Keelpicker | `src/sim/keelpicker.ts` | `src/render/keelpicker.ts` | #37, #50 |
| Hushbill | `src/sim/hushbill.ts` | `src/render/hushbill.ts` | #49, #52 |

## Order of work

1. **Painting.** One approved picture per giant in `concept/beasts/`. It decides body, scale and mood. `docs/design.md` decides what happens.
2. **Plain boxes.** Build the fight in `src/sim` with blocks. Go on only when the computer player wins, someone who does nothing loses, and every plate can be torn. `tests/hushbill.test.ts` shows the set.
3. **First body.** Silhouette, moving parts, plates, wounds, both endings. Merge it as soon as it beats the blocks.
4. **Second pass.** Surface, menace, weight, and where to hook and run. Every giant needed one.

The model changes drawing only. If a box stops the painting, name the box and ask. Do not move it.

## Proportions

- Put your render beside the painting after the first build, before any detail. Hushbill's first render showed a neck with a sharp bend, a bill open at a right angle and housings that hid the ribs. All three were cheap to fix then.
- Look from the shore, both sides, behind, below and at the hunter's height. Single views hid real faults: a neck plate over Keelpicker's far eye, and an empty black box under Hushbill's cape.
- Give it weight at the ground: wide feet and hands, deep gaps between the toes. Equal fingers read as one shoe, so Breakpalm's middle finger leads.
- Small things give size: lamps, windows, rungs, rivets, ropes, railings.

What made them friendly or toy-like, and what fixed it:

| Failed or rejected | Worked |
| --- | --- |
| Clean white ball as an eye | Small, clouded, unlit lens deep under a heavy brow |
| Bright, even body colour | Near-black, with worn brown edges where light catches |
| Smooth tubes as a shell | Staggered plates of uneven size that shade each other |
| Three equal round toes | Blunt claws of different length with cracked tips |
| Bronze cape like cloth, then like loose roof tiles | Thick curved plates from the spine down both sides, overlapping, closed by a tail |
| White fangs on a bill | Teeth cut into the bill's own edge |

## Matching the drawn shape to the boxes

The rules know only `Box` (`src/sim/boxes.ts`): position, rotation, half size. Hooks, feet and hits use the box, never the mesh.

- One group per box. Each frame copy `box.pos` and `box.quat` (`GiantLook.draw`, `HushbillLook.draw`). Build each shape from `box.half`, not from typed sizes.
- Where someone can stand, the mesh is flat at exactly `half.y`. Shape the sides and grooves freely. Hushbill's lower bill first dipped below its box, so the hunter floated. The cure was a flat top with the folds painted on.
- Nothing above that height where someone walks. Use inlays, not raised steps or catwalks.
- Tapered ends leave empty box corners. Accept that at claw tips, not where people land.
- Nothing may look hookable or solid where the rules have nothing.
- Prove it with rays against the mesh: `tests/palm.test.ts` checks the hand's height, the finger ends and the room under the forearm after a slam. For moving parts, sample poses over a whole hunt (Keelpicker: 1,750).

## Plates and hook places

- Rules: `new Plate(name, kind, part, local, half, side)`, with its strength per kind in `T.plate` (`src/sim/tuning.ts`). Breakpalm's leg plates wrap the whole leg, so a hook holds from any side.
- Gold means "this tears", white means "this swings". Lit hook rings go on tearable plates only. Lighting every climbable surface hid the difference.
- One large ring against a dark recess reads from afar. Rungs and treads stay smaller and darker. A ring in shadow disappears, so brighten its inner edge.
- The last target must look different from the others: Hushbill's pale reed fan, Keelpicker's gold sunburst. A matching cover hid the way in.
- No floating markers. They hide the crack that shows progress.
- Keep the way in free: no bridge, building or station across the entrance or the central climb.

How a plate tears (`PlateLook` in `src/render/giant.ts`):

1. `tear / toughness` runs from 0 to 1. The crack grows with it through `setDrawRange`.
2. The plate bends off its hinge with the square of that value, so it starts slowly. The far edge stays put.
3. The wound behind it is already there and lights up as it opens.
4. At 1 the plate becomes a loose piece that falls, splashes and goes away.

## Animation

- The rules own every pose. Drawing follows and adds only what has no effect on play: wrist, neck skin, ribs, claw tips, lamps.
- Long bends: one skin along a curve through the bones, with its ends buried in the next part (`swan` in `look/wader.ts`, `wrist` in `look/limbs.ts`). A separate connector would stretch with the joint and cost another call.
- Turn the claws on their own hinge and keep the foot level. Tilting the whole foot lifts the edge people stand on.
- Drive shapes from rule values: `gape` opens the bill, `air` spreads the ribs. Then the picture cannot lie about the attack.
- Check walking, each attack, kneeling, each torn plate, the fall, dead, spared, and the way in after both endings. Lamps go out when it dies and stay lit when it is spared.

## Surface

- Shapes come from `Sculpt` (`look/sculpt.ts`): one mesh per moving piece, colour per corner. Use `paint()` for dry stone and a generated texture per giant for the rest (`look/hushbill-paint.ts`, `look/chalk.ts`).
- Model what changes the outline or takes a foot: rings, rungs, plate edges. Paint rivets, seams, runs, dents and small windows.
- Dirt has a cause: rust below rivets, soot round chimneys, salt, weed and shells at the waterline. Even wear hid the size of the plates.
- Bake lamp light into the texture. Real point lights shine through walls and cost every frame. Keep it low enough to see metal below it, or it burns out to cream.
- Seen from the shore the giant stays a dark mass against the sky. Lighten stone only near the camera: Breakpalm's fades between 52 and 115 m.
- Warm light turned single stone faces on the feet pink. Smooth shading (`flatShading = false`) on the feet alone fixed it. Dimming the flare would have weakened the attack warning.
- Surfaces at the same depth flicker when they turn. Check deck edges on the wheel.
- Judge the surface from the chase camera during a real swing. Breakpalm's slopes passed in still views and looked plain from a swing (#69). Look again after each light change: a new light turned a row of trees black.

## Limits

Whole frame, full quality, 1600 × 900, seed 2, in the opening: **165 draw calls and 325,000 triangles**. Merged main on January 1, 2027, with Breakpalm: 155 and 311,254.

Open `/?bot&manual&seed=2&map=0&picture=full` (`map=1` Keelpicker, `map=2` Hushbill). In the page call `hunt.skip(seconds)`, `hunt.draw(16)`, then read `hunt.view.renderer.info.render`.

- Measure the busiest moment too: open wound, full gulp, close hook.
- Hide the giant and measure again to see whose cost it is. On Keelpicker's deck the shore alone took 185 of 232 calls. Views from high up still go over the limit.
- Measure again after every update from main. A new shore added about 39,500 triangles to Hushbill's view between two updates.
- Too many calls: merge rigid parts that share a material and move together, use instances for repeats, `batch()` (`src/render/batch.ts`) for figures with many moving parts. Merging Breakpalm's slopes saved 19 calls.
- Too many triangles: cut repeated window frames, hidden undersides, toes and palate first. Hushbill went from 341,850 to 312,666 that way without losing its outline.
- `reflect()` draws a part a second time in the water. Use it only for feet, head and what hangs low.
- Report frame times as well as counts, and say when runs overlap.

## The second pass

Put painting, last version and new version side by side from the same camera and the same second. Write down at most five faults in order, each with what you see and what it should be. All five on Hushbill's list were visible in the next sheet. Fix, compare again, then open the pull request.

Attach the sheet and a clip of about 15 seconds. Never attach someone else's reference pictures.

## Working in parallel

- One session per giant, one pull request per pass. New texture helpers go in the giant's own file.
- After touching shared code such as `look/armour.ts`, prove the other giants did not change: compare vertex data before and after (#50 did it for Breakpalm's seven plates).
- The check queue is long. Start the second pass locally from the first one's head and move the commits to main after the merge.

## Done when

- Rules, types, style and browser tests pass, with the computer player winning on all three maps.
- The limits hold in the opening, and any view above them is named with its numbers.
- Every pose in the list above was looked at, in full and light quality.
- It was compared with the painting side by side, and what still falls short is written in the pull request.
