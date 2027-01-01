# move: hook, swing, climb and camera

Everything here is the same on all giants and under the buds inside them. Code and pull request numbers are in `goliathfalls/goliathfalls.com`.

| Part | Where |
| --- | --- |
| The arc, reeling, speed limits | `src/sim/cable.ts` |
| Swing, run, vault, kick-off, throw | `src/sim/world.ts` |
| Every number | `T.swing` and `T.hook` in `src/sim/tuning.ts` |
| Camera | `src/render/camera.ts` |
| Poses, lantern trail, outline | `src/render/hunter.ts`, `src/render/look/outfit.ts` |
| Checks | `tests/swing.test.ts`, `tests/camera.test.ts` |

## What makes it work

1. **One button, and the crosshair decides.** Gold bites a plate and tears, white bites stone and swings. A second button for swinging was rejected: two hooks to think about in full flight are one too many.
2. **A real arc.** Gravity adds speed, the cable never gets longer, a shorter cable turns faster.
3. **Nothing stops you in flight.** Letting go of the hook keeps the speed. Arriving fast becomes a run along the stone, also up a wall. An upper edge is a vault, any other edge a flight.
4. **Reward the chain.** Hook again within 0.8 s and you get up to 7 m/s faster, the sooner the more.
5. **The giant throws you.** The hook moves with the arm it sits in, and jumping off adds up to 30 m/s of it.
6. **Two limits:** above 54 m/s the air slows you, 74 m/s is the end. Without a limit you are soon flung out of reach.
7. **Hands off means still.** With no key held you come to rest where you are. A key takes you that way, first at walking speed, and becomes a full swing when you keep holding it. Space goes up, Shift goes down (`hang` in `cable.ts`, #80).

## Camera

- Stay close at speed: 7.5 m behind, 76 degrees at most. At 12 m and 82 degrees the hunter was a dot, 7.4 to 8.2% of the picture's height (#56). Width gives the feeling of speed, distance takes it away.
- The crosshair never moves by itself. To keep the hunter in the picture, widen it or move the lens. Turning the view would change where the player aims.
- When stone comes between, cut in at once. Easing in shows the inside of the stone.
- When the view from behind is blocked, go sideways before going up. Up pushes the hunter off the bottom of the picture.
- Keep the lens above the water, also when it dodges a hand (`LOW`).
- Count armour plates as solid, not only stone. The first check skipped them and was too kind (#39).

## Finding the hunter at a glance

- Behind stone the hunter shows as an outline (`ghost` in `outfit.ts`), only where no other part of the hunter is visible. That takes a stencil mark. A depth offset alone left gaps when the hunter was less than 1.8 m inside the stone.
- Every figure that may pass in front of the player has to leave the same mark (`noOutline`) and be drawn after the stone. The company did not, and the player flashed up as a white ghost (#75).
- One batched mesh draws the whole outline. One mesh for each body part cost 18 draw calls in every view (#70).
- At speed the edge of the coat lights up and the lantern leaves a trail. Waterfalls thin out close to the lens.
- With reduced motion the picture does not widen, hardly shakes and has no trail.

## What failed

| Tried | What happened | Instead |
| --- | --- | --- |
| Search more places for the camera | The hunter was lost less, and the sudden jumps doubled | Keep the distance, search outward |
| Let the camera move in when it passes a corner | It dived into the coat | The same |
| Take any stone contact as an arrival | A hand that swept into someone standing still started a run | Only the hunter's own speed counts. There is a test for it |
| Let the cable pull you up while no key is held | The first person to play could not control where they hung | Come to rest within about two seconds (#80) |
| Give a short press the full swing at once | Late hands overshoot every time | Walking speed for the first 0.65 s, then it builds up |
| Judge the swing with one computer hunt | Two tests rested on few seeds and turned with any change | Four hunts for the camera, eight for the horn |

## Checks for a change

1. `bun run test` covers the rules and counts camera frames on all three giants. A new camera test must fail on the old camera, otherwise it proves nothing.
2. Every computer player still wins, in about the same time. The swing itself moved Keelpicker from 242 to 283 s, and that was worth noticing.
3. `?bot=swing` circles each giant. Measured when it was built: up to 11 hooks in a row, over 90% of the time off the ground, 41 to 51 m/s on average.
4. Film it at speed and look at the frames: see `film.md`.

## Late and clumsy hands

The computer players won every hunt, and the first person who played found hanging hard to control. The computer acts on the same step it sees, 60 times a second, and never needs to rest or to reach a spot it chose. So measure with `tests/person.ts`: it sees 0.25 to 0.3 s late, holds a key fully or not at all, and aims a little off. Count what a person wants from the controls, on every giant and with keyboard, controller and touch:

| Question | Before #80 | After |
| --- | --- | --- |
| Seconds to rest after a hard swing, hands off | 3.6, never, never | 0, 1.8, 1.4 |
| Metres moved by one short press | 3.1, 6.5, 6.8 | 0.5, 0.8, 0.6 |
| Chosen spots reached, keyboard | 0 of 112 | 186 of 189 |

Not known yet: whether a person likes it now, and whether the swing starts too slowly.
