# inside: places and fights inside a giant

The way in has two guarded stretches, then the heart with its guardian. The second stretch is the giant's own country and has one rule of its own. Code and pull request numbers are in `goliathfalls/goliathfalls.com`.

| Part | Where |
| --- | --- |
| The way, defenders, guardian, heart | `src/sim/inside.ts` |
| The three countries | `src/sim/salt.ts`, `street.ts`, `lung.ts` |
| Numbers | `T.inside` in `src/sim/tuning.ts` |
| Average computer player | `src/sim/inside-bot.ts` |
| Drawing | `src/render/inside.ts`, `street.ts`, `salt.ts`, `lung.ts` |
| Checks | `tests/inside.test.ts` |

Open it with `?inside&map=0` (1, 2), and let the computer play with `&bot`.

## One rule for each country

| Giant | The rule | The warning | What it gives you | The way out |
| --- | --- | --- | --- | --- |
| Breakpalm | Running cracks the salt floor | The tile shakes for 0.6 s | Throw defenders through cracked tiles | It grows back after 14 s |
| Keelpicker | The street turns, the left wall becomes the floor | 2 s: a groan, and the coming wall lights up | Hang from a lamp, drop on those who crashed | Run to the lit wall, or plant the lance |
| Hushbill | The lung breathes: wind, then walls | The folds glow for 1.6 s | Wind carries thrown defenders over the edge, fish carry you | Plant the lance, or stand on a fold |

What they share, and what a new one needs:

1. **It comes from the giant.** The blind one cracks when you are loud, the rolling one turns, the breathing one breathes.
2. **It uses moves the player already has:** walk softly, hook, plant the lance, the third strike. No new button.
3. **It helps as much as it hurts.** Each gives a way to beat defenders without striking them down.
4. **It always does the same.** The street always turns the same way and the wind always blows to the far edge, so it can be learned.
5. **One thing moves at a time.** The giant does not lean while the street turns or the lung breathes.
6. **The way on can never be lost.** Holes close again, and the landing is rock.

## What the screen has to say

The first person who got here did not know what to do after the giant fell. At every moment the screen now answers three things: where am I, what do I do now, and where is it. All of it comes from `src/way.ts`, and the chain is a table in `docs/design.md` (#81).

- Name the goal and the reason, and count down: "Beat the guards to open the way to the heart: 2 left".
- Point at the next target, also when it is behind the player.
- A warning goes in the line below. It never replaces the goal.
- A new stretch or country is not finished before it has its own steps there.

## Building a new one

1. Write the rule as its own class in `src/sim`, with `step(dt)` and plain questions such as `holds(x, z)` or `near(p)`. Add its name to `WAYS` and replace the floors of the second stretch in the constructor of `Inside`.
2. Ask it everywhere a floor or wall matters: hunters, thrown defenders, shots, hooks, and the camera.
3. Teach the computer player the rule. It must not walk over an edge with open eyes.
4. Draw it in plain shapes and play it. Final art comes in its own pull request, without changing a rule.

Keep gravity pointing down and move the houses. Turning the player's view as well would change the controls in the middle of a fight.

## What failed

| Tried | What happened | Instead |
| --- | --- | --- |
| Wind pushes everybody | 15 of 38 falls in twelve runs came from standing in the wind | It slows who walks, and only takes along who is in the air |
| Raised stones higher than a step of 0.75 m | Hunters waded through them up to the neck | Running at a stone lifts you onto it in a tenth of a second (#57) |
| Thrown defenders only check the floor when they land | They hung in the air where the floor had gone | The floor is asked in every step (#46) |
| Small salt tiles, a maze of folds | Rejected on paper: one breaks under every step, the other needs more than six seconds | Tiles of four metres, four straight walls |
| A held hook on a bud starts a swing | The old fast swing came back, and people fell into the gap | A bud always carries you across (#81) |
| The way into Keelpicker's body inside its wheel | The pointer said 5 m and there was no way in. The computer players got through by hooking all the time | It lies where you can walk to it, and a test walks there (#81) |
| Art on top of the turning street | Ribs and hanging rocks stuck through the houses | Clear the space around a moving part first (#64) |

## Checks for a change

1. **An average computer player wins 16 of 16**, on every map. `createInsideBot` plays with skill 0.7 on purpose: a perfect player hides an unfair rule.
2. **The time stays about the same:** 101 to 110 s for the whole way with any of the three countries, 108 s with none.
3. **Count what the rule does.** Falls of the hunter and of defenders in each run, with and without it. Salt: 2.6 falls instead of 2.1, and 2.8 of 10 defenders gone instead of 1.9. That shows whether the rule matters and whether it is fair.
4. **Test the rule from both sides:** who ignores the warning is hit, who heeds it is not.
5. **Look for gaps:** turn the street through a full circle and ask for a floor at each place. One test does just that.
6. Take the heart and spare it. Both must work.

Not known yet: whether a person finds these fights fun. Only the computer has played them.
