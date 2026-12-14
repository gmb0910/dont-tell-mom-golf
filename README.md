# Don't Tell Mom Golf

Play nine holes of comic-book golf through the house. Thread rings, launch off a drum and time a shot past a giant pendulum while keeping Mom asleep. The full course is par 37.

## Daily Smash

Pick Daily Smash for one swing with unlimited retries. The room changes at midnight UTC. Every dollar on the repair bill earns one point, successive tricks add 100, then 200, then 300 and so on, and sinking the ball adds 1,000. Mom is out. Retry keeps your angle and club, with the last power marked on the meter.

Challenge a friend shares a link with the date, club, angle, power and target score. The recipient can watch the shot or play the same room. The game re-simulates the shot, so physics changes can affect old replays. Shared scores are friendly targets only. Watching a replay does not count toward your best. Daily records and course stars live on this browser. No account is needed.

## Tech Stack
- **Vite + React 19 + TypeScript + Tailwind CSS v4**
- **Three.js + React Three Fiber (`@react-three/fiber`, `@react-three/drei`) + Rapier3D (`@react-three/rapier`)**
- **Zustand** for cleanly separated physics, HUD, audio, and game-phase state
- **Procedural Web Audio API** synthesizer (zero external audio dependencies)

## Gameplay Features
- **Aim & Camera** — Drag horizontally or use A/D (hold Shift for fine adjustments). Scroll for small corrections. C faces the cup, Tab scouts the room, and Q/E or right-drag orbits the camera.
- **Swing** — Pull down on the room and release, or slide back to the starting point to cancel. Hold Space or Swing to charge and release to fire. Drag the power meter for a precise shot. Escape cancels a charge or opens the game menu. R returns to the previous lie.
- **Clubs** — 1 Putter, 2 Lob Wedge, 3 7-Iron, 4 Driver. Red power launches a 140% rocket. The driver can damage nearby furniture on the backswing.
- **Trick shots** — Hit yellow chevrons with a rolling ball, thread a gold ring for a redirect, or bank off the walls and trays. Rings, drums and pans carry your angle and power into the next bounce. The guide samples the first contact, including one wall reflection. Mint highlights ring entries. Moving obstacles can cross your line after release. The receipt tracks the best combo in your round.
- **Breakage** — Every room has a breakable stack. Take out a support to drop the top piece. Strike hard to shatter all three and add each item to the bill.
- **Finishing** — Roll the ball in slowly or drop it steeply through the middle. A fast, shallow shot can ricochet off the rim.
- **Course stars** — Collect up to 27 stars across visits. Each hole awards a star for par or better, finishing with no damage, and chaining at least three tricks in one shot. See the goals on the invoice and your collection in Hole select.
- **Practice** — Start on a later hole from Hole select. Only full nine-hole rounds enter the rankings. Previous three-hole scores stay in My Receipts. You can also open `?hole=1` through `?hole=9` directly.
- **Predictive TV Kill-Cam:** Instant multi-step ballistic prediction triggers 0.25x physics slow-mo, a dramatic side-tracking camera, bass swell, and physics shard shattering on High-Value Targets.
- **Mom Radar & Act Natural Panic Loop:** Noise warnings at 35% and 70%; hitting 100% triggers an 8-second Footsteps Panic countdown with pulsing red edges and rattling doorknobs. Sink the cup for a **Hero Play**, press `F` to **Act Natural** (+2 strokes), or get **Grounded** (+5 strokes & Driver confiscated).
- The **indoor course** has nine holes.

  | Hole | Room | Par | Target | Shot idea |
  | --- | --- | --- | --- | --- |
  | 1 | The Bedroom | 3 | Laundry hamper | Putt up the ramp and through the ring. |
  | 2 | The Living Room | 4 | Taped solo cup | Cut across the sofa with the 7-iron. |
  | 3 | The Kitchen | 5 | Stock pot | Take the stairs or go high past the chandelier. |
  | 4 | Laundry Day | 3 | Soap bucket | Thread the left ring to bypass the spinning arm. |
  | 5 | Band Practice | 4 | Bass drum | Hit a red drum to launch a high rebound. |
  | 6 | The Sunroom | 4 | Flower pot | Lob across the koi pond. A splash costs one extra stroke. |
  | 7 | Pit Stop | 4 | Oil pan | Line up the launch ramp to clear the tires. |
  | 8 | Space Camp | 5 | Moon crater | Slip past the orbiting planets or lob through the ring. |
  | 9 | The Attic | 5 | Treasure chest | Wait for the pendulum to swing away from the center. |

- **Mom's Invoice Thermal Receipt:** Animated line-by-line thermal receipt scorecard with golf score, itemized damages, group standings, and S / A / B / F rank badges.
- **Sign-In, Profiles & Global Leaderboards:** Instant Guest play with custom display name & golf ball color, plus Supabase Auth (Email/Password, Magic Link, Google OAuth) and Postgres leaderboards (**Best Golfers**, **Most Chaos ($)**, and **My Saved Receipts**).
- **Live Real-Time Multiplayer Foursomes (2–4 Players):** Create/join `MOM-XXXX` house rooms with shareable `?room=MOM-XXXX` invite links, live 3D colored remote golf balls + nametags, shared destructibles, shared Mom Radar panic, quick emotes, and Group Mom's Invoice receipts. Automatically runs over **Supabase Realtime** when configured or **Local Multi-Tab BroadcastChannel** when running without keys.

## Deploy to Vercel + Supabase (5 Minutes)
1. **Deploy Frontend to Vercel:** Import `gmb0910/dont-tell-mom-golf` in Vercel (`vercel.json` is preconfigured for Vite SPA routing & caching). The game is immediately playable in Guest + Local Multi-Tab mode even before adding env vars.
2. **Run Database Migration in Supabase:** Open your Supabase project → **SQL Editor**, paste and run `supabase/migrations/20261208000000_init_dont_tell_mom_golf.sql`. This creates `public.profiles` and `public.round_results` with strict Row-Level Security (RLS) policies and leaderboard indexes.
3. **Add Environment Variables in Vercel:** In **Project Settings → Environment Variables**, add:
   - `VITE_SUPABASE_URL` = your Supabase project URL
   - `VITE_SUPABASE_PUBLISHABLE_KEY` = your Supabase publishable key (`sb_publishable_...` or legacy anon key)
   - Redeploy! (Optionally enable Google OAuth under Supabase **Authentication → Providers** and add your Vercel domain to **URL Configuration → Redirect URLs**.)

## Local Development
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```
