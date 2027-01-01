---
name: game
description: Build, extend or check a part of Goliath Falls or a game like it, in the browser with Three.js. Use for a new land, a new giant, hook and swing movement, the inside of a giant, light and effects, checking the game by filming it, or the trailer.
---

# Game

The first word picks the action. Read its playbook in `references/<action>.md` before you start. Without an action, list the playbooks in `references/` and stop.

| Action | Use it for |
| --- | --- |
| `world` | A land: shore, sea, sky, ground and ruins |
| `giant` | A giant: its model, armour, movement and how its plates tear |
| `move` | Hook, swing, climb and the camera that follows |
| `inside` | The places and fights inside a giant |
| `light` | Light, contrast, effects and frame time |
| `film` | Checking by filming computer-played hunts and looking at the frames |
| `trailer` | Choosing, recording and cutting trailer shots |

If a playbook is missing, say so and work from the code and `docs/design.md`. Write the playbook when the work has proved itself.

## Always

- Read `AGENTS.md` and `docs/design.md` in the game repository first. They win over a playbook.
- Rules live in `src/sim` and run at 60 fixed steps a second. `src/render` only draws.
- The computer player must still win on every map.
- Look at real frames next to the approved reference before you call something finished.
