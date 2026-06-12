# DECISIONS

Decisions made autonomously while building Turbo Smash.

1. **Vite + React instead of Next.js.** The brief said "Next.js or your choice" and "deploy to a free github link." A static Vite build deploys to GitHub Pages with zero server config; Next.js static export works too but adds config for no benefit here. `base: './'` makes the build path-relative so it works at any Pages URL.

2. **All vehicles are original SVG art, no Hot Wheels/Monster Jam assets.** Real Hot Wheels and Grave Digger artwork is trademarked, so every car is drawn in code as an original design. "GRAVE DIGGER" is styled as a black monster truck with green flames and purple rims to capture the vibe. After Max's feedback, the art was redone from flat cartoon outlines to a shaded console-racer look: gradient paint with specular highlights, tinted glass canopies, metallic rims with accent rings, ground shadows, and neon underglow.

3. **Grave Digger always wins battles via a "BLOCKED!" mechanic.** Instead of silently rigging the result, Grave Digger can take damage down to 1 star but blocks any finishing blow with a green shield spark effect. It feels mighty rather than broken, and Grave Digger always wins, as required. Races are fair (boost-tap driven) — the always-wins rule was only requested for battles.

4. **Both modes are auto-playing shows, not skill games** (changed by Max's feedback — one computer can't take two kids tapping at once). Races play back a randomly generated "story" with lead changes, nitro surges, OVERTAKE!/PHOTO FINISH! banners, and a close finish. Battles direct themselves with random attack types (ram, spin attack, flying MEGA SMASH for monster trucks) plus dodges. The kids pick the cars and watch the drama.

5. **Sound is synthesized with WebAudio.** No audio files to license or load; engine revs, boosts, explosions, and a victory fanfare are generated in code. A mute button is in the corner for parents' sanity.

6. **Same car can't be picked by both players.** Tapping a picked car unpicks it; when both slots are full, the next tap replaces Player 2's pick so kids can keep tapping without getting stuck.

7. **Separate GitHub repo for deployment.** The app lives in `universe/turbo-smash` (per the brief, untracked by the monorepo like other side projects here), and is pushed to its own public GitHub repo `maxminsker/turbo-smash` so GitHub Pages can serve it for free. Deploys run automatically via GitHub Actions on push to `main`.
