# On-site content template

Turns phone clips from a job into a 25–30s vertical video (Reels / TikTok / Stories):
**job-site steps → Fabian midway → job-site finish → Fabian with the CTA.**

Example job: `04-Agents/outputs/onsite-videos/2026-12-santa-barbara-condos/`

## Make a new one (about 5 minutes)
1. Make a folder: `04-Agents/outputs/onsite-videos/<yyyy-mm>-<job-name>/source/`
2. Drop in the phone clips and `fabian.png`.
3. Copy `job.json` from the example and change:
   - `location`: shows on every job-site shot ("On site · …")
   - `shots`: one line per shot. `clip` file, `start` second, `dur` seconds, `step` number, `label`, `caption`
   - `{ "founder": true, … }`: where Fabian appears midway, and his line
   - `end`: the CTA card (Fabian + logo + button + phone)
4. Run: `node 04-Agents/templates/onsite-video/build.js 04-Agents/outputs/onsite-videos/<job-folder>`

Wrap a word in `<g>…</g>` to make it gold.

## Rules (from the brand files)
- No "free" (say "complimentary"), no "AI", no star ratings or review counts.
- Phone is (949) 418-6461.
- Only caption what the clip actually shows. If you're not sure a wall is finished, don't call it finished.
- Silent by design. Most people watch with sound off. Add licensed music in Ads Manager or the app.
