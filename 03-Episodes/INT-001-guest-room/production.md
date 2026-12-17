# INT-001 — Guest Room interior commercial (31s, 9:16)

Source: Fabian's Muse prompt PDF, 2026-12-16. Story, script, scene order and captions are locked.
Exterior version (EXT-001) is built from this same template next.

## Status — 2026-12-17

| Piece | State |
|---|---|
| End card (`assets/end-card.mp4`, 3.5s, real logo on cream) | ✅ done |
| Clip 1 / 2 / 3 | ⛔ blocked — Higgsfield balance is 0. Quote: **70 credits per 10s clip** (Seedance 2.5, 720p) → ~210 credits for all three, ~280 with one retry |
| Narration (one voice, whole spot) | ⛔ same block |
| Assembly + burned captions (`assemble.sh`) | ✅ ready — runs once the clips exist |

## Claims check

- "1 coat to refresh the same color. 2 coats for a new color." — ✅ confirmed by Fabian 2026-12-17, written into OC repo `context/ABOUT-VIP.md`.
- "In 30 minutes … up to 20 custom color schemes — 10+ visualizations" — ⚠️ **not yet confirmed.** Do not run paid ads with this line until Fabian confirms.
- No "free", no "AI", no prices, phone, reviews or ratings anywhere. ✅

## How it is made (why it's built this way)

- Clips are generated **without words on screen and without speech** — models misspell text and change voices between clips. Captions are burned in by `assemble.sh` from the exact script, and the narration is **one** continuous voice track so the narrator sounds the same throughout.
- Same homeowner and same room in every clip: Clip 1's best frame becomes the reference image for Clips 2 and 3.
- Fabian's own photos (before, damage, visualization, estimate, working, after) replace the marked shots when provided. A generated room is never presented as a real before/after.

## Shared description (paste into every clip prompt)

```
Photorealistic, vertical 9:16, warm natural daylight through sheer curtains, believable Orange County home, documentary realism, no text, no captions, no logos, no speech.
HOMEOWNER: woman in her 50s, shoulder-length dark brown bob, cream knit sweater, dark blue jeans, silver watch and bracelet.
ROOM: one guest bedroom — white bedding with a sage-green throw and pillows, wood headboard and nightstand, table lamp, light rug, window with sheer curtains, white paneled door. Not a mansion or showroom.
```

## Clip 1 — Hook and paint chips (8s)

```
[shared description]
At the start the walls are tired off-white, there is a dark hole in the wall beside the door, and black scuff marks on the white baseboards.
Shot 1: close on her hand turning the silver doorknob and opening the white guest-room door; the camera reveals the dark hole in the wall and black scuffs on the baseboard.
Shot 2: close-up of her worried, embarrassed face looking down at the damage.
Shot 3: close-up of her hands fanning paint chips against the wall — white, warm gray, sage green, pale blue; the colors look different in the room light.
Shot 4: her face again, eyes closing briefly, frustrated and unsure which color to pick.
Quiet natural room ambience only.
```

## Clip 2 — Phone photo, visualizations, itemized estimate (11s)

```
[shared description] Same woman and same room as the reference image.
Shot 1: medium shot from behind and to the side: she holds her phone up and takes one photo of the guest room.
Shot 2: over-the-shoulder close-up of a tablet showing that same guest room repainted, a row of round color swatches along the bottom of the screen; her finger taps through color schemes and the wall color on screen changes, until one calm warm neutral remains with a check mark.
Shot 3 (hold): the tablet screen splits — the chosen room color on the left, an itemized estimate on the right made of soft blurred unreadable lines with no numbers; her finger scrolls slowly down it line by line. She nods and smiles, relieved.
Quiet natural room ambience only.
```

## Clip 3 — Painter, finished room, family arrives (9s)

```
[shared description] Same woman and same room as the reference image.
Shot 1: a professional painter with dark hair and a short beard, plain navy work shirt with no logo, patches the hole in the wall with a putty knife.
Shot 2: the same painter rolls a calm warm neutral color onto the wall with a paint roller, realistic roller motion, no paint-can branding.
Shot 3: her hand opens the same white door into the finished room — walls freshly painted warm neutral, hole patched, baseboards clean, bed made.
Shot 4: wide shot, finished guest room in the foreground; she stands smiling at the doorway welcoming her adult family — a younger woman in a rust-orange blouse and a man with a travel bag. They smile back. She is relieved and proud.
Quiet natural room ambience only.
```

## Narration (one track, warm confident female voice, ~27s)

```
Do you want to host your family with your walls messed up?
A wrong color costs the whole job twice. See it first.
Send one photo. In 30 minutes, see up to 20 custom color schemes — 10+ visualizations with exact Sherwin-Williams colors — then get an itemized estimate.
1 coat to refresh the same color. 2 coats for a new color.
```

## Assembly

Save the clips as `assets/clip1.mp4`, `assets/clip2.mp4`, `assets/clip3.mp4`, the narration as `assets/narration.mp3`, then run `bash assemble.sh`. Output: `INT-001-guest-room.mp4`.
