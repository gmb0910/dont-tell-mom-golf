# Don't Tell Mom Golf

A chaotic, stylized low-poly 3D indoor golf game where you play a 3-hole round through a house while trying to sink shots, avoid shattering expensive furniture, and not get caught by Mom.

## Tech Stack
- **Vite + React 19 + TypeScript + Tailwind CSS v4**
- **Three.js + React Three Fiber (`@react-three/fiber`, `@react-three/drei`) + Rapier3D (`@react-three/rapier`)**
- **Zustand** for cleanly separated physics, HUD, audio, and game-phase state
- **Procedural Web Audio API** synthesizer (zero external audio dependencies)

## Gameplay Features
- **Aim & Camera:** Move mouse horizontally or press `A`/`D` (Left/Right arrows) to aim with a short 20% dotted flight preview. Hold Right-Click or `Q`/`E` (outside panic mode) to orbit around the room.
- **Hold-and-Snap Swing:** Hold **Left-Click** or **Space** to charge.
  - **Chunk (Early Release):** Slams the floor, leaves a scuff mark, adds +5% noise, dribbles weakly.
  - **Green Sweet Spot:** Clean, accurate shot.
  - **Red SKULL ZONE (Late Release):** Launches a 140% power low-loft line-drive rocket with horizontal spray.
- **4-Club Bag (`1`–`4`):** Putter, Lob Wedge, 7-Iron, and the Forbidden **Driver (`4`)** with flashing Low Ceiling Warning and backswing collision hazards.
- **Predictive TV Kill-Cam:** Instant multi-step ballistic prediction triggers 0.25x physics slow-mo, a dramatic side-tracking camera, bass swell, and physics shard shattering on High-Value Targets.
- **Mom Radar & Act Natural Panic Loop:** Noise warnings at 35% and 70%; hitting 100% triggers an 8-second Footsteps Panic countdown with pulsing red edges and rattling doorknobs. Sink the cup for a **Hero Play**, press `F` to **Act Natural** (+2 strokes), or get **Grounded** (+5 strokes & Driver confiscated).
- **3-Hole Indoor Course:**
  1. **Hole 1 — The Bedroom (Par 3):** Shag carpet, 8ft ceiling, bunk bed, spinning ceiling fan collider, mini-trampoline booster, Laundry Hamper cup, 65" OLED TV ($1,400), Bedroom Window ($650), Desk Lamp ($120), Framed Poster ($45).
  2. **Hole 2 — The Living Room (Par 4):** Fast hardwood floor, L-shaped couch bunker, coffee table with Mom's Porcelain Vase ($350), Glass Fish Tank ($900), Fireplace Mantel with Picture Frames ($150), patrolling Roomba, Taped Solo Cup.
  3. **Hole 3 — Upstairs Hallway to Kitchen Island (Par 5):** Staircase tee, hallway bank walls & banister, Hallway Chandelier ($1,200), tiled kitchen, Dog Water Bowl hazard, elevated Kitchen Island with Frying Pan booster, Stock Pot cup, Kitchen Window ($700), Crystal Wine Glasses ($180).
- **Mom's Invoice Thermal Receipt:** Animated line-by-line thermal receipt scorecard with golf score, itemized damages, and S / A / B / F rank badges.

## Local Development
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```
