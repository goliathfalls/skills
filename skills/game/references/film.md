# film: checking with computer players and frames

**A computer player that wins proves that the rules hold, and nothing about control or clarity.** It knows where everything is and reacts at once. All of them won every hunt while the first person to play could not hang still and did not know what to do after the giant fell. Use two more kinds of player for that:

| Player | What it lacks | What it finds |
| --- | --- | --- |
| Late hands, `tests/person.ts` | Quick reactions, a steady aim | Controls that only a machine can use |
| Screen reader, `scripts/follow.mjs` and `tests/way.test.ts` | Every rule. It reads the words and pointers on the screen | Goals that do not say what to do or where |

The screen reader found these within an hour, and every other test was green: a banner that never went away and hid the goal, a way in that nobody could walk into, a goal that went back to "Strike the guardian" after the choice at the heart, a label hidden under a box.

```sh
node <skill>/scripts/follow.mjs 4199 /tmp/follow "seed=5&map=0" take 700 0
```

It skips the fight and plays from the fall on. It writes what the screen said and when to `log.txt`. Look for a line that stays for a long time. It cannot see the picture, so it is harder on an old build than a person would be.

Tests say whether the rules hold. Film shows whether a person could see what happens. Several faults passed every test and were only found by looking at frames one by one.

## Computer players

| Address | What plays |
| --- | --- |
| `?bot&map=0` (1, 2) | The usual hunt of each giant |
| `?bot=bait` | Breakpalm with the horn |
| `?bot=jam&map=1` | Keelpicker, wheel jammed by the company |
| `?bot=swing` | Circles the giant on the cable |
| `?bot=spare` | Leaves the heart in place |
| `?bot&inside`, `?bot&hollow` | Straight inside, or into the body |
| `?bot&map=2&friends=0,1` | The last hunt with both spared giants |

- `&seed=1` repeats the same hunt. Name seed and second in every report, so others can see the same thing.
- `&manual` stops the clock. Then only `hunt.draw(16.67)` in the page moves the game on, one frame at a time.

## Filming

Serve a built copy, then run the script in the game's folder. It steps the game, so a slow or busy computer still gives a smooth film.

```sh
bunx vite build --outDir /tmp/game --emptyOutDir
python3 -m http.server 4199 -d /tmp/game &
node <skill>/scripts/film.mjs 4199 /tmp/film 30 10 "bot=swing&seed=1&map=0" 12
ffmpeg -framerate 30 -i /tmp/film/%04d.jpg -c:v libx264 -crf 22 -pix_fmt yuv420p film.mp4
ffmpeg -i film.mp4 -vf "fps=2,scale=640:-1,tile=5x4" -frames:v 1 sheet.jpg
```

Serve a copy, not the folder you build into. Otherwise the next build changes the game in the middle of a film or a test.

## Looking

1. Make a sheet of frames and answer for each: where is the hunter, where is the danger, what does the text tell me to do?
2. **Read the text against the picture.** In the hunt with a spared giant, the hint said "Let go and get off the gold spot" while the stab went for the other giant. Every test was green (#73).
3. Look at two to ten frames a second around a fault. The white ghost of the outline lasted about half a second (#75).
4. Compare before and after at the same seed and second, side by side. `film.mjs` fixes the dice, so what differs comes from the change.
5. Say what stays weak. "For half a second inside the rolling wheel the hunter is hard to find" helps the next person more than "looks good".

## Counting

Pictures persuade, and numbers catch what nobody looked at. Play hunts without graphics and count every frame, as `tests/camera.test.ts` does.

- Good counts: share of frames in which the hunter can be seen, longest time without, lens in stone, lens under water, jumps of more than two metres in one frame, time and damage of a won hunt.
- **Use several seeds.** Four to eight hunts. One hunt turns around with any small change.
- **Distrust a good number.** The first camera check skipped frames under stone and left out the armour, so it reported almost no trouble while the picture was full of it (#39).
- **Report what got worse, too.** A better view at Breakpalm cost twice as many sudden cuts.
- **A new test has to fail on the old code.** Run it there once.

## Drawing cost

`node <skill>/scripts/cost.mjs 4199 "bot&seed=1&map=2&friends=0,1" 10,20,30` prints draw calls and triangles. Target: about 165 calls for a whole view.

- Batched meshes draw through an extension. A counter that only watches the usual four calls shows them as free. Ours did at first.
- Frame times from a busy computer say little. Draw calls are the same everywhere.
- What helped: one batched mesh for the outline (18 calls fewer), no shadows for the giants in the mist (about 20), the stone of a returning giant in a few batches (18).

## What the computer cannot tell

Whether it is fun, how it feels in the hands, and how fast it runs on a real Windows PC or phone. Write "not played by a person yet" until somebody has. The Windows check in GitHub draws without a graphics card, so it finds errors and not frame rates.
