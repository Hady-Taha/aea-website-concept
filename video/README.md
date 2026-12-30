# Showcase video

Two edits of the same material, both 1920×1080 at 60 fps (H.264 MP4):

| File | Length | Sound |
| --- | --- | --- |
| `out/aea-website-showcase.mp4` | 57.6 s | silent, no audio track |
| `out/aea-website-showcase-30s.mp4` | 30 s | sound effects, no music |

Every frame is a capture of the real production build. `stage/` is a 1920×1080 page that
embeds the built site three times (one desktop window, two phones) and choreographs the
camera, the scrolling, the captions and a real mouse pointer. `render.mjs` steps through
it one frame at a time in headless Chrome and pipes the frames to ffmpeg, so nothing is
screen-recorded in real time and no frame is dropped.

The sound effects are synthesized in `sound.mjs` from the timeline's own cue list: a click
when the pointer clicks, a tick per typed letter, a soft pop when a caption appears, a
whoosh on each big move and a chime on the title and end cards. There are no audio files.

## Render it again

Needs Chrome and ffmpeg on the machine.

```powershell
npm run build            # in the project root: the video shows whatever is in dist/
cd video
npm install
npm run render           # the full edit, silent: about six minutes
npm run render:30        # the 30-second edit with sound: about four minutes
```

Add `--sound` to give the full edit the same sound effects, or leave it off the short
one for a silent 30-second version:

```powershell
node render.mjs --sound
node render.mjs --cut short
```

To check single frames before a full render:

```powershell
node render.mjs --cut short --stills 6,10,15,21,25
```

## Change it

Both edits live in `stage/stage.js` under `CUTS`: the scroll positions (`deskScroll`), the
camera moves (`camera`), the captions, the pointer's path, clicks and typing (`pointer`),
and where the whooshes fall. Titles and styling are in `stage/index.html`. How each sound
is made, and how loud it is, is in `sound.mjs`.
