# Capturing the site: films, stills, before/after

A prospect will see the site first as a 15-second clip on a phone, usually in WhatsApp. The
clip has to be smooth, honest, and safe to forward.

## 1. What to make

| Asset | Size | Length | Made with | Used for |
|---|---|---|---|---|
| Hero film, desktop | 1920 x 1080, 60 fps | 10 to 20 s | `capture.cjs` | Studio case page, award entry, pitch |
| Phone film | 390 x 844 @3x, 60 fps (or real device) | 10 to 20 s | `capture.cjs --mobile`, then a real phone | WhatsApp, Instagram, pitch on a phone |
| Vertical cut | 1080 x 1920 | 10 to 15 s | ffmpeg pad (below) | Reels, Status |
| Parent's path, real phone | device native | under 15 s | adb or iOS screen recording | Proving it works on a cheap phone |
| Calm mode film | as above, `--reduced` | 10 s | `capture.cjs --reduced` | Accessibility proof |
| Tamil film | as above, URL with `?lang=ta` | 10 s | `capture.cjs` | Proving the second language is real |
| Before/after | 2 films side by side | 10 s | ffmpeg hstack | Pitch to clients with an old site |
| Stills | 1600 wide, plus phone | 6 to 10 | scroll-craft `shoot.mjs` contact sheet, pick the best | Award entry, case page |

## 2. Smooth 60 fps films: frame-stepped capture

Screen-recording a scroll page in real time catches wheel jitter and dropped frames. The
tool steps instead: for each frame it sets the scroll position on an eased path, waits for
the page to settle (animation frames, plus any `<video>` to finish seeking), screenshots,
and encodes the frames with ffmpeg as H.264 `yuv420p` with `+faststart`, which plays in
WhatsApp, PowerPoint, QuickTime and every browser.

```bash
node examples/tools/capture.cjs --url http://localhost:4800/ --out walk.mp4 \
     --from 0 --to 0.25 --seconds 10                  # 1920x1080 @60
node examples/tools/capture.cjs --url http://localhost:4800/ --out walk-phone.mp4 --mobile
node examples/tools/capture.cjs --url "http://localhost:4800/?lang=ta" --out walk-ta.mp4
node examples/tools/capture.cjs --url http://localhost:4800/ --out calm.mp4 --reduced
```

Options: `--from/--to` (fractions of the scroll range) or `--from-px/--to-px`, `--seconds`,
`--fps`, `--settle` (animation frames per step; raise it if a lerped effect lags),
`--hold-start/--hold-end` (still seconds at each end), `--keep-frames`.

**Tested** (5 Nov 2026, Chrome 156, ffmpeg 9.0.2):
- Demo site, 1280 x 720, 2 s: 144 frames, 60 fps, rendered in 13 s.
- Rightway v4 home walk, 1280 x 720, first 12% of the scroll, 3 s: 216 frames at 60 fps,
  `yuv420p`, `color_range=tv`, rendered in 22 s. The contact sheet shows the drone, the gate
  clip and the front-steps clip moving in sequence.
- An early version wrote `yuvj420p` (full-range JPEG colour), which some players show washed
  out. The encode now converts with `out_range=tv,format=yuv420p`.

**Honesty.** A frame-stepped film shows what the page renders at each position, at an even
pace. It is not proof of smoothness on a device. Pair it with a real-phone recording before
you tell anyone "it runs smoothly on a cheap phone".

## 3. Read the film before you use it

```bash
# contact sheet: every 24th frame, 3x3
ffmpeg -i walk.mp4 -vf "select='not(mod(n\,24))',scale=426:-1,tile=3x3" -frames:v 1 sheet.jpg
# distinct frames (duplicates dropped): low numbers mean the picture is not changing
ffmpeg -i walk.mp4 -vf mpdecimate -fps_mode vfr -f null - 2>&1 | grep -o "frame= *[0-9]*" | tail -1
```

Read `sheet.jpg`. The distinct-frame count is a useful diagnostic: the v4 capture above had
71 distinct frames out of 216 (36 were deliberate holds), because the walk clips at the time
had about 32 frames each. A film for a pitch needs footage dense enough to change every frame
or two at the chosen pace: capture a longer stretch more slowly, or wait for denser clips.

## 4. Real devices

- **Android** (the parents' phones): enable USB debugging, then
  `adb shell screenrecord --bit-rate 12000000 /sdcard/walk.mp4` (stop with Ctrl+C; 3 minute
  limit), `adb pull /sdcard/walk.mp4`. Record on a ₹10 to 15k phone, not a flagship.
- **iPhone**: Control Centre > Screen Recording; turn on Do Not Disturb first so no
  notification lands in the clip.
- Before recording: clear tabs, full battery, brightness up, notifications off, the site in
  public mode (never `?review=1`), language as intended.
- Record the parent's path in one take: open the link from WhatsApp → home → "Which class for
  my child?" → WhatsApp the office. That clip sells usability better than any effect.

## 5. Edits that are safe to make (ffmpeg, tested)

```bash
# Before/after side by side, same height
ffmpeg -i before.mp4 -i after.mp4 -filter_complex \
  "[0:v]scale=-2:720,setsar=1[a];[1:v]scale=-2:720,setsar=1[b];[a][b]hstack=inputs=2:shortest=1,format=yuv420p[v]" \
  -map "[v]" -c:v libx264 -crf 20 -movflags +faststart before-after.mp4

# Blur a region (x=100,y=300, 300x200) between 1.0 s and 2.5 s, e.g. a face that got through
ffmpeg -i in.mp4 -filter_complex \
  "[0:v]crop=300:200:100:300,boxblur=20:2[b];[0:v][b]overlay=100:300:enable='between(t,1,2.5)',format=yuv420p[v]" \
  -map "[v]" -c:v libx264 -crf 20 out.mp4

# Vertical 1080x1920 for Reels/Status: fit the 16:9 film and pad with the site's ink colour
ffmpeg -i walk.mp4 -vf "scale=1080:-2,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:color=0x12182b,format=yuv420p" \
  -c:v libx264 -crf 20 -movflags +faststart vertical.mp4
```

All three were run on the test captures above and produce 60 fps H.264 files (2560 x 720,
1280 x 720, 1080 x 1920).

## 6. Before you send any film

- [ ] Public mode only; no review labels, no draft Tamil shown as final, no to-do bars
- [ ] No child's face fills the frame; no names, ID cards, number plates readable
- [ ] No faith audio; films are silent or have licensed music the client approved
- [ ] No footage that came from downloaded YouTube copies in anything public (see
      [legal-ethics.md](legal-ethics.md) §4)
- [ ] The client said yes to this use, in writing
- [ ] First frame is a good still (it becomes the thumbnail); last frame holds for a second
- [ ] Small enough to send quickly on WhatsApp (aim under 16 MB); H.264 `yuv420p`; captions
      burned in or a caption file alongside if there is speech
