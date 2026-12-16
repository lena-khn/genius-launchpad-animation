# The Genius Launchpad – astronaut animation

2D cartoon scenes for the "a" story (apple, astronaut, ant, alligator), built as code:
SVG layers driven by a frame timeline, rendered with headless Chrome and encoded with FFmpeg.

## Scenes

| Scene | Video | Script |
|---|---|---|
| Opening (logo test) | `launchpad/Launch-Test-Clip.mp4` | `launchpad/scene.js` |
| Apple, ant and sneeze – space | `launchpad/Apple-Ant-Sneeze.mp4` | `launchpad/space-scene.js` |
| Apple, ant and sneeze – inside the ship | `launchpad/Apple-Ant-Sneeze-Ship-v3.mp4` (latest) | `launchpad/ship-scene.js` |
| Scene 3 – Crash landing (space → mountains and pond, UFO) | `launchpad/Scene3-Crash-Landing-v3.mp4` (latest) | `launchpad/scene3b.js` |
| Scene 3 – earlier swamp version | `launchpad/Scene3-Crash-Landing.mp4` | `launchpad/scene3.js` |

## Characters

- `launchpad/rig.js` – the astronaut boy. Arms are one continuous sleeve (no elbow seams), legs keep the
  original drawing, expressions (eyes, brows, mouths, cheeks, nose) swap independently, helmet on/off,
  apple in four bite stages.
- `launchpad/ant.js` – the ant, top view (walking on him) and side view (standing on his head/helmet).
  Legs are single strokes from inside the body so they never detach.
- Sheets: `Astronaut-Character-Sheet.png`, `Apple-Scene-Assets.png`, `Scene3-v3-Asset-Sheet.png`.

## Render

```
cd launchpad
npm install            # puppeteer-core (uses the installed Chrome)
SCENE=./ship-scene FRAMES=frames-ship node render.js out.mp4 0 17.5 30
node export-scene3b.js all     # Scene 3: element files, transparent layer videos (.mov), combined video
node render-combined-s3.js     # Scene 3: combined video in one pass
```

Needs Google Chrome and FFmpeg on the PATH. The Chrome path is set in the render scripts.

Transparent layer videos (`*.mov`) and frame folders are not committed; the export scripts re-create them.

## Credits

The spaceship interior background, the tree pack, the mountain packs and the UFO are based on artwork
"Designed by Freepik" – credit Freepik in the video description or end credits. This repository is private.
