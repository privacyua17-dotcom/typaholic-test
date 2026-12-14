# TYPAHOLIC: ARENA KEYBOARD — Master Overhaul Specification (v0.5.0)

> **Build Version Tag:** `v0.5.0 // KEYCAP SIEGE` (Update `metadata.json`, `index.html`, and `MainMenu.tsx`).
> **Scope:** Major architectural polish, bugfixes, 60fps smoothness, Ultimate & Cooldown rebalance, Surrender-with-Rewards, LAN/2v2 sync fixes, and retention loop.
> **Terminology Law:** 100% pure Keyboard, Typing, & Bengkel Hardware terms. Zero `Ante`, `Tower`, `Shark`, `Zombie`, `Jellyfish`, `Lawnmower`, or `Crown`. Keep UI labels consistent with active `ID/EN` language (`SRG`, `TMG`, `JRS`, `CEPAT` in `ID`; `ATK`, `SHLD`, `ULT`, `FAST` in `EN`).

---

## [01] CORE LOOP UNIFICATION, SURRENDER-WITH-REWARDS & HYGIENE

1. **Unify Stage/Phase Loop (`App.tsx`, `ArenaBoard.tsx`, `WorkshopShop.tsx`):**
   - Fix the split-brain bug where `ArenaBoard` incremented internal `phase` without advancing `round` in `App.tsx`.
   - Every `45s` Combat Stage -> Timed/Hover `WorkshopShop` -> cleanly advances `round + 1` in `App.tsx` (or triggers `onStageAdvance`), ensuring `playerBlockHps(round)`, `rivalBlockHps(round)`, rotating `BossBlind`, and `bestEndlessStage` actually progress and persist!
   - Remove unused legacy dead files (`Keyboard25D.tsx`, `KeyboardShapeAsset.tsx`, `WordLaneCluster.tsx`) and remove obsolete `shape` property from `KEYBOARD_SKINS` (Shape belongs solely to `KEYBOARD_CHARACTERS`; Skin = Color Palette + Projectile/Shield FX).

2. **Safe Surrender / Retreat With Progress Rewards (`ArenaBoard.tsx`, `WorkshopShop.tsx`, `App.tsx`):**
   - Replace abrupt `Quit to Menu` (which discarded all progress) with **`[4] MENYERAH / AKHIRI RUN (AMBIL HADIAH)`** in Pause (`ESC`) and **`[ESC] Akhiri Run`** in Hover Shop:
     - Show quick 1-step confirmation: `[1] Akhiri & Ambil Hadiah` | `[2] Lanjut Main`.
     - On confirm, package all progress earned so far (stages cleared + current partial `damageDealt`, `wordsCompleted`, `avgWpm`, `accuracy`, `streakBonusCoins`) and call `finalizeMatch(history, false)` → routes directly to **`MatchResult.tsx`** awarding proportional **EXP**, **`🪙 Koin Bengkel`**, **Daily Quest progress**, and saving **`bestEndlessStage` / `bestWpm`**!
     - In LAN 1v1/2v2, send `{ type: 'SURRENDER' }` over WebSocket so opponents get a clean victory.

3. **Modal Input Isolation & Shop Timer Safety:**
   - Prevent global key leaks: `MainMenu.tsx` MUST ignore `1–5` / `P` when `compendiumOpen` is `true`. `CompendiumModal.tsx` and `SkillMergePopover.tsx` MUST call `e.stopPropagation()` on `Escape` so closing a modal never opens Pause/Quit behind it.
   - If the `20s` Buy Phase timer expires while `pendingAction` or `inspectedSkill` is open, close the sub-modal cleanly before resuming combat.

---

## [02] DECK SYNERGY, HONEST RULES & 60FPS SMOOTHNESS

1. **Make Word Deck & `TANGKIS` Matter (`ArenaBoard.tsx`):**
   - Route `completeDefenseAction()` (`TANGKIS`) through **`computeWordScore()`** so `Gold Keycap (+$3)`, `Glass (×1.75)`, `Bandaged (+10 HP)`, `Ceramic`, and `O-Ring Clips` work on Defense words too, and record `wpmSamples`, `wordsCompleted`, and `cleanStreak`!
   - Render visible mini-badges (`EMAS`, `KACA`, `BAJA`, `KLIP`) directly on `SERANG` and `TANGKIS` cards in the Bottom Dock.
   - Implement missing `80ms` typo-grace / **`180ms` Typo i-Frames** and reset `cleanStreak` properly when a typo breaks a word (with local shake on the Typed Buffer Pill).

2. **Fix Fake Boss/Disruption Rules (`catalog.ts`, `ArenaBoard.tsx`):**
   - Remove misleading "2x tap" / "150ms sticky" descriptions that had no code effect:
     - `coffee_spill` Boss: Vowels on incoming packets accelerate packet movement by `+15%`.
     - `key_jam` Disruption: Hides 1 letter (`?`) on an active word OR locks 1 Action card for `3.5s` until 1 packet is destroyed.
     - `sticky_keys` Disruption: Slows `Bar Jurus` energy gain by `-20%` for `4.5s`.
   - Visually render **`cat_on_keeb` (`catPawLane`)** with a chunky pixel Cat Paw SVG covering that row's incoming status until another word is completed!

3. **60 FPS `requestAnimationFrame` + Anti-Overlap + True Vertical `Top-Down` (`ArenaBoard.tsx`, `index.css`):**
   - Replace `setInterval(..., 50)` (20 FPS) with **`requestAnimationFrame` + `deltaTime`** driving smooth `transform: translate3d(...)` GPU coordinates (`60+ FPS`, zero jitter).
   - Dynamic Anti-Overlap Spacing: Compute safe horizontal gap per word length (`minGap = 0.22 + word.length * 0.022`) and clamp track range (`16%–84%`) so 9–10 letter cards never clip edges or touch neighbors.
   - True **`Atas–Bawah` (`Top-Down`) Layout:** When `layoutMode === 'vertical'`, render **3 Vertical Columns** (`Blok Kiri | PCB Utama | Blok Kanan`) so enemy packets descend vertically from Rival's top keyboard toward Player's bottom keyboard. Keep **3 Horizontal Rows** for `Kanan–Kiri` (`Side-by-Side`).

---

## [03] ULTIMATE / JURUS OVERHAUL, BALANCED ENERGY & COOLDOWNS

1. **Balanced `Bar Jurus` Energy Gain (Prevent 4-Word Spam):**
   - Replace the oversized `+20%–35%` per word gain with calibrated fill rates (target: ~1–2 Ultimates per `45s` stage):
     - `3–4` letters: **`+6%`** (`+8%` Clean)
     - `5–6` letters: **`+10%`** (`+13%` Clean)
     - `7+` letters: **`+16%`** (`+20%` Clean)
     - `TANGKIS` Normal: **`+5%`** | **`TANGKIS BALIK` (Critical Zone Parry): `+18%` Bonus!**
     - `Typo`: `+0%` (`-5%` if afflicted by `Overheat`).
   - Calibrate AI Partner (`P2`) and Rival AI to gain `+8–10%` per completed action (NOT `+22%` per spawn).

2. **Strict Cooldown System (`ArenaBoard.tsx`):**
   - **`JURUS` (`ENTER`) Cooldown (`12s`):** After firing `ENTER` Ultimate, `Bar Jurus` enters a visible orange-red **`PENDINGINAN 12s`** cooldown state before energy can charge again.
   - **`TANGKIS` Cooldown (`5s`):** Standard `5s` cooldown, reduced to **`3.5s`** as a skill reward whenever you land a `TANGKIS BALIK` parry!
   - Render a sweeping cooldown curtain & countdown timer directly on `TANGKIS` and `JURUS` cards.

3. **Unmistakable Ultimate Visuals & 2v2 Clarity (`ArenaBoard.tsx`, `index.css`):**
   - **Super Flash Caster Banner (`1.4s`):** Whenever ANY player (`[P1 KAMU]`, `[P2 PARTNER]`, `[RIVAL 1]`, `[RIVAL 2]`) casts Jurus, display a bold fighting-game cut-in banner at top-center showing their **Mascot Avatar + Name + Team Color + Signature Ultimate Name** (e.g., `⚡ [P2] KanaSplit: TRACKBALL TURBO!`).
   - **380ms Two-Stage Beam Sweep (Never Disappear in `0ms`!):**
     - `0–380ms`: Micro-dim stage + sweep a **custom Skin/Character Ultimate Beam** across the tracks (*65% OLED* Neon Triple Laser, *True Split* Crossfire Beams, *Ergo Wave* Energy Arc, *Maltron 3D* Giant Spinning Trackball, *Typewriter 1910/1985* Manuscript & Red-Black Ink Wave + `"TING!"` bell, *Calc 2005* Receipt & `"9999!"` Storm).
     - `380ms`: Swept packets explode into pixel sparks + `SAPU BERSIH!` callout, launching the `Paket Raksasa`.
   - **2v2 Active-Typing Protection & Duo Overclock:** Partner `[P2]`'s Jurus NEVER deletes the packet `[P1]` is currently mid-typing (`typedBuffer` match is shielded/preserved!). When P1 & P2 trigger Jurus within `4s`, fire Twin Gold-Cyan **`DUO OVERCLOCK ×1.25`** beams with screen shake.

---

## [04] VISUAL POLISH, LASER SHOTS, AUDIO LIMITER & RETENTION LOOP

1. **Visual Juice & Tactile Feedback (`ArenaBoard.tsx`, `KeyboardVisual.tsx`, `audio.ts`):**
   - Shoot a crisp `120ms` pixel laser/spark line from the player's keyboard directly to the coordinates of the packet being typed, and pop a 1-second **Damage Breakdown tag** (`48 DMG · OilKing ×1.35`) when a packet shatters.
   - Render larger (`22px`) detached flying keycaps in an unclipped layer over the keyboard/deskmat edge; add subtle low-opacity edge-only Deskmat atmospheric particles (rain drops, sakura petals, gold traces) and **Fever Edge Pulse** at `5x` / `10x` Clean Streaks.
   - Add a **`DynamicsCompressorNode`** master limiter in `audio.ts` to prevent clipping during fast bursts + BGM, and reserve `playCarriageDing()` for `ENTER` Jurus & giant finishers.

2. **Retention / "One More Run" System (`MainMenu.tsx`, `WorkshopShop.tsx`, `MatchResult.tsx`):**
   - **3 Daily Workshop Quests** on Landing Page (persisted per calendar date in `localStorage`, e.g., *"30 Kata Mulus"*, *"1x Merge Hybrid"*, *"5x Tangkis Balik"* → `+40–60 🪙`).
   - **Contract Reward Draft (Every 3 Stages in Solo):** Choose 1 of 3 free perks (*+2 Glass Words & +$4*, *1 Random Rare Skill Card*, or *Full Repair + +15% Max HP*).
   - **WPM & Accuracy Progress Chart (Last 5–10 Matches)** in `MatchResult.tsx` + **"Hampir Terbuka!" (*Near-Miss Hook*)** highlighting the closest Character or Merge recipe (`"Kurang 15 🪙 lagi untuk True Split RGB!"`).

---

## [05] ONLINE / LAN 1V1 & 2V2 SYNC HARDENING (`server.ts`, `LanLobby.tsx`, `ArenaBoard.tsx`)

1. **Server-Synced Ambient Packets:** `server.ts` emits deterministic `AMBIENT_PACKET` waves (including `Keycap Emas`) every few seconds to all clients in a LAN room so 1v1/2v2 arenas are immediately lively at `00:00`.
2. **Zero-Collision LAN Receive:** If an incoming LAN packet shares a first letter with local `SERANG`/`TANGKIS`, auto-reroll that local action card cleanly.
3. **2v2 Delta HP & Reconnect Grace:** Replace blind teammate full `BLOCK_HP_SYNC` overwrites with **`DAMAGE_DELTA` / `HEAL_DELTA`** (or server-authoritative block HP) so teammate hits never erase P1's damage. Add a **`6s` reconnect grace timer** on `ws.close` before deleting a room or ending a match.
4. **In-Lobby Loadout & Quick Emotes:** Let guests joining via `?room=CODE` switch their Character/Skin/Deskmat right inside `LanLobby.tsx`, and add 4 quick Cat Emote buttons (`Mantap!`, `Awas!`, `Waduh!`, `Gas!`) during Face-Off and Duel.

---

## [06] RECOMMENDED 4-BATCH PATCH ORDER FOR GOOGLE AI STUDIO APPS

Execute one batch at a time to stay well within output token limits:
- **Batch 1 (Core Loop, Surrender & Deck Fixes):** Implement `[01]` and `[02.1–02.2]` (`round` unification, Surrender-with-Rewards to `MatchResult`, modal key isolation, `computeWordScore` on `TANGKIS`, dock mod badges, honest Boss/Disruption rules + Cat Paw SVG, dead file cleanup).
- **Batch 2 (60fps Smoothness, True Top-Down & Visual/Audio Polish):** Implement `[02.3]` and `[04.1]` (`requestAnimationFrame` loop, dynamic word-width anti-overlap, 3-column vertical `Top-Down`, keycap-to-packet laser sparks, damage micro-log, `22px` flying keycaps, Deskmat particles, `DynamicsCompressorNode` audio limiter).
- **Batch 3 (Ultimate Visuals, Cooldowns, Energy Rebalance & Retention):** Implement `[03]` and `[04.2]` (`+6%–20%` Bar Jurus fill, `12s` Jurus cooldown, `5s/3.5s` Tangkis cooldown, Super Flash Caster Banner + `380ms` custom skin beam sweep, 2v2 active-word protection + `DUO OVERCLOCK`, Daily Quests, 3-Stage Contract Draft, WPM chart, & Near-Miss `MatchResult`).
- **Batch 4 (LAN/2v2 Sync Hardening & Emotes):** Implement `[05]` (`server.ts` ambient packet spawner, `DAMAGE_DELTA` 2v2 sync, `6s` reconnect grace window, in-lobby Character/Deskmat picker, and 4 quick battle emotes).