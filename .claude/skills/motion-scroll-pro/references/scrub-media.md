# Scrubbed image sequences and scrubbed video

Footage that plays forward and backward under the visitor's scroll. This file
decides between the two techniques, gives encode commands and budgets, and
documents the tested loaders in `examples/motion-kit.js`. scroll-craft owns the
storytelling side (which shots, how long, where the peak is) and its own engine;
read its `references/devices.md` §1 and `references/assets.md` ("Real footage",
"Encoding", "Portrait") for those.

## Contents
1. Which one
2. Image sequence: encode, load, draw
3. Video: encode, load, seek
4. Budgets for a cheap Android phone on 4G
5. Poster, Save-Data, Calm
6. Failure modes

---

## 1. Which one

| Question | Image sequence | Video (`<video>` + `currentTime`) |
|---|---|---|
| Frame accuracy | exact: frame i is drawn | approximate: the decoder lands near t, seeks are async |
| Seek cost | none (already decoded) | measured median 4ms dense GOP vs 13 to 17ms sparse, tiny 640x360 clip at 4x CPU; grows with resolution and GOP length |
| Bytes per second of footage | higher (every frame is a full picture) | lowest, if the GOP is dense enough to seek |
| Works on any static host | yes | needs HTTP Range (all real static hosts have it) or fetch-to-blob |
| iOS / Low Power Mode | reliable | quirks: a seeked-but-never-played video may stay blank; see scroll-craft `verify.md` "The phone is a different machine" |
| Memory | decoded frames add up fast (see §4) | one decoder |
| Progressive loading | yes, coarse-to-fine | no (needs the file or a range) |
| Best for | short walks (1 to 4 s), phones, "frame follows the scroll exactly", reversibility | longer or high-resolution clips on desktop, when bytes dominate |

Default for a school or small-business site that must work on cheap phones:
**image sequence**, 10 to 15 fps, at most about 60 frames per scene on phones.
This is what Rightway v4 uses for its walk (`assets/real/walks.json`, kind
"sequence").

Lower fps is fine: scroll is not real time. 12 fps over 0.35 screens of scroll
already gives a new frame every few pixels.

## 2. Image sequence

### Encode

```bash
# cut, crop, scale, sample: one command per walk (landscape and portrait crops separately)
ffmpeg -ss 2.96 -to 5.00 -i V02.mp4 -vf "crop=1280:720:640:0,scale=1280:-2,fps=12" \
  -c:v libwebp -quality 72 -compression_level 6 seq/l/f%03d.webp
ffmpeg -ss 2.96 -to 5.00 -i V02.mp4 -vf "crop=405:720:900:0,scale=720:-2,fps=12" \
  -c:v libwebp -quality 70 seq/p/f%03d.webp
```

- Seek before `-i` (`-ss` first) for speed on long sources; for frame-exact
  in/out, re-check the first and last frames by eye.
- Never upscale past the source's pixels (soft footage gets softer).
- Privacy blur (faces, number plates, name boards) must be burned into the
  frames before encoding, frame by frame, with a tracked box. A blur box that
  drifts off its target for three frames is a leak.
- WebP quality 65 to 75 is the useful range. AVIF is smaller but slower to
  decode on cheap phones; test before switching.

### Load and draw (`MK.sequence`)

```js
var urls = [];
for (var i = 1; i <= 48; i++) urls.push('media/seq/f' + String(i).padStart(3, '0') + '.webp');
MK.sequence(canvas, urls, sceneElement);   // draws round(p * (n-1)), nearest loaded frame
```

What it does, and why:

- **Starts after `load` and only when the scene is within one screen** (tested:
  the poster, the LCP image, finished before the first frame request).
- **Coarse-to-fine order**: every 8th frame, then every 4th, 2nd, all. A usable
  (choppy) scrub exists after one eighth of the bytes.
- **`img.decode()` before use**, so drawing never waits on a decode on the main
  thread.
- **Draws the nearest loaded frame**, never a blank, and only when the index
  changes. Tested: frames 0, 12, 24, 35, 47 at p 0, .25, .5, .75, 1, and 12
  again when scrolled back to .25.
- **Canvas sized to CSS size x devicePixelRatio, capped at 2**, cover-fit.
- **Poster stays until a real frame has been drawn**, then the canvas replaces
  it (`.live`).

Measured under 6x CPU throttling with a 30-notch wheel flick: zero long
animation frames.

## 3. Video

### Encode for seeking, not playback

```bash
ffmpeg -i in.mp4 -an -vf "scale=1280:-2,fps=24" -c:v libx264 -pix_fmt yuv420p \
  -crf 23 -preset slow -g 4 -keyint_min 4 -sc_threshold 0 -movflags +faststart out.mp4
```

- `-g` sets the keyframe interval. A normal web encode has one every 2 to 5 s,
  so every seek decodes forward from far away. `-g 4` to `-g 8` is the usual
  trade; `-g 1` (all-intra) makes every frame instant but files several times
  larger.
- `-an` strips audio (a scrubbed clip never plays sound), `+faststart` puts the
  index first.
- scroll-craft's `scripts/encode.sh` does this with desktop/mobile presets and
  finds a full ffmpeg build.

### Seek (`MK.scrubVideo`)

- Never queue a seek while one is in flight. Keep only the latest wish and
  apply it on `seeked`. A flick otherwise piles up seeks and the picture
  freezes.
- Skip seeks smaller than one frame.
- `muted`, `playsinline`, no `autoplay`, no `controls`, `aria-hidden`, and the
  poster `<img>` carries the alt text.
- Reveal the video only after a real frame (`requestVideoFrameCallback`, or
  `seeked`).
- Use `data-src`, not `src`, so Calm and Save-Data never download it.

Tested: final `currentTime` matched the scroll position within 2ms after a
jumpy 21-position sequence, for both encodes.

Longer clips: `WebCodecs` (`VideoDecoder`) can decode a dense clip into frames
in a worker and draw them like a sequence. Powerful, but more code; not
covered by the tested examples here.

## 4. Budgets for a cheap Android phone on 4G

Plan for Lighthouse's "Slow 4G" profile (about 1.6 Mbps, 150ms RTT) and a
2 to 4 GB RAM phone with a slow CPU (test at 4x to 6x CPU throttling).

| Budget | Value | Why |
|---|---|---|
| Bytes per scrubbed scene, phone | aim for 400 to 700 KB | about 2 to 3.5 s on Slow 4G; must finish while the visitor reads the previous stop |
| Bytes on first load before the first scene | poster only | LCP < 2.5 s |
| Frame width, phone portrait | 540 to 720 px | above that, bytes and memory grow faster than visible sharpness |
| Frames per scene, phone | 30 to 60 | 12 fps x 2.5 to 5 s |
| Decoded memory | width x height x 4 bytes per frame | 720 x 1280 x 4 = 3.7 MB; 60 frames = 221 MB: too much to hold. 540 x 960 x 4 = 2.1 MB; 40 frames = 83 MB: workable |
| Scenes held in memory | current and next | drop references to frames of scenes left behind |

Prefetch the next scene while the visitor is at a stop (IntersectionObserver
on the stop, not on the scene). Respect `navigator.connection.saveData`.

## 5. Poster, Save-Data, Calm

- The poster is a real `<img>` with alt text, sized (`width`/`height`), and
  preloaded with `fetchpriority="high"` if it is the LCP element.
- Save-Data (`navigator.connection.saveData`, or the site's own setting): show
  posters, load no sequences.
- Calm: show the most informative still of each scene, not the first frame.
  Tested: Calm fetched zero sequence frames.

## 6. Failure modes

| Symptom | Cause | Fix |
|---|---|---|
| Scrubs, but the picture sits frozen while the stage slides in/out | clip mapped to the pinned travel only | map across the stage's visible life (scroll-craft `devices.md` §1) |
| Video scrubs like mud, plays fine | sparse GOP | re-encode `-g 4` to `-g 8` |
| Video never seeks on the local server | server ignores Range | `scripts/serve.cjs` supports Range; or fetch to blob |
| Blank frame flashes | poster hidden before the first real frame | hide the poster only after a draw / `requestVideoFrameCallback` |
| Phone stutters only on the 3rd scene | decoded memory of earlier scenes still held | release frames of scenes left behind |
| The harness says frames advance, the screen looks still | something covers the canvas | read the contact sheet. In testing, a caption plate with `height: 100%` covered the whole canvas; change per step was 1.4% instead of 45% |
