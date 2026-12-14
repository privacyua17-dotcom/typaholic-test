# TYPAHOLIC: ARENA KEYBOARD — Unified Master Specification (v0.7.0)

> **Build Version Tag:** `v0.7.0 // KEYCAP SIEGE` (Update `metadata.json`, `index.html`, and `MainMenu.tsx` — remove `"Keeb Arena"`).
> **Execution Rule:** This is the single unified blueprint. Implement **ONE BATCH AT A TIME** (`Batch 1` → `Batch 5`) so every completed batch compiles cleanly (`npm run lint`) even if session quota is reached.
> **Terminology Law:** 100% pure Keyboard, Typing, & Bengkel Hardware terms. **NO `"OFFLINE"` label.** **ZERO** `Ante`, `Tower`, `Shark`, `Zombie`, `Jellyfish`, `Lawnmower`, or `Crown`. Zero `ID/EN` language mixing.

---

## [00] PRECEDENTS, REFERENCES & ACADEMIC CITATIONS

1. **Hick–Hyman Law (Hick, 1952; Hyman, 1953):** Decision latency scales logarithmically with simultaneous options. *Applied:* Bento Landing Page highlights 3 primary play anchors (`Ranked 1v1`, `Adventure & Practice`, `Online/LAN`), moving League & Target sliders to Setup.
2. **Progressive Disclosure & Training Wheels (Nielsen, 1995/2006; Carroll & Carrithers, 1984):** Deferring secondary tools cuts novice errors ~25%. *Applied:* Skill Cards, Merge `[M]`, and Quickbuy `[TAB]` appear post-combat via Hover Shop & Spotlight Tutorial.
3. **Working Memory `4±1` Chunks (Cowan, 2001; Miller, 1956):** *Applied:* Max `4` Skill Slots; decluttered HUD.
4. **Badge Competence & Progression Identity (Hamari et al., 2014; Xi & Hamari, 2019; Riot Games *Progression Identity*):** Visual badges signal competence; Account Level frames stay separate from Ranked Regalia; skins remain 0% Pay-to-Win. *Applied:* 6 escalating `RankEmblemArt` SVGs, `ProfileScreen`, & Character-Exclusive skins.
5. **Dopamine, Game Feel & Variable-Mix BGM (Ferreri et al., *PNAS* 2019; Schultz; Swink, 2008; Jonasson & Purho, GDC 2012; LouisF / *Balatro* OST):** *Applied:* 3 distinct genre compositions (`Lo-Fi Warnet`, `16-Bit Arcade`, `Synthwave`) with dynamic `menu/shop/battle/climax` stems, `+2 semitone` sequential skill trigger chimes, `80ms` input buffer, `25ms` hitstop, & `DynamicsCompressorNode` limiter.
6. **Typing Ergonomics & Microbreaks (Gerr et al., 2002; Kyushu Univ. *Work* 2023; Beltran et al., *Sensors* 2023; Microsoft *SuperBreak*):** *Applied:* `45s` burst stages + `15s` optional interactive "Rehat Ngopi" break (`+10% Max HP & +$3`).
7. **Zeigarnik Effect & Self-Determination Theory (Zeigarnik, 1927; Masicampo & Baumeister, 2011; Ryan, Rigby & Przybylski, 2006):** *Applied:* Daily Missions, Near-Miss `MatchResult` hooks, 10-match WPM sparkline, Solo Contract Drafts, & LAN Quick Emotes.
8. **60fps Compositor Performance:** Outer `requestAnimationFrame` `translate3d` wrappers separated from inner CSS `pop`/`squash` animations prevent transform conflicts.

---

## [BATCH 1] LANDING BENTO UI, PROFILE SCREEN, 6 RANK EMBLEMS & SETUP CLEANUP

1. **6 Progressive Pixel-Art Rank Emblems (`src/components/assets/RankEmblemArt.tsx`):**
   - Crisp `shapeRendering="crispEdges"` SVGs scaling across `24px–96px`:
     1. `membran` (`0–299 RP`): Simple gray rubber dome inside dull iron octagon frame.
     2. `outemu_perunggu` (`300–599 RP`): Copper-bronze cross-stem switch with small bronze side plates.
     3. `cherry_perak` (`600–999 RP`): Gleaming silver switch with symmetrical steel wings & ice-blue highlight.
     4. `gateron_emas` (`1000–1499 RP`): Pure gold switch inside layered golden wings & top star crest.
     5. `artisan_zamrud` (`1500–2099 RP`): Glowing emerald crystal artisan keycap flanked by wide obsidian-gold wings.
     6. `endgame_grandmaster` (`2100+ RP`): Prismatic magenta-gold-cyan crystal switch with stacked grand wings, corner sparkles, & apex crest.

2. **Bento Landing Page — Zero Empty Space (`MainMenu.tsx`, `App.tsx`):**
   - **Live Equipped Deskmat Backdrop:** Render `activeBg.cssClass` + `<DeskmatArtOverlay deskmatId={backgroundId} variant="stage" />` + soft `bg-black/25` veil behind `MainMenu`, `PlaySetup`, `CollectionShop`, `SettingsScreen`, `LanLobby`, `ProfileScreen`, and `MatchResult` (replace hardcoded `keeb-deskmat-pattern`).
   - **Top Strip:** Clickable **Profile Pill** (Mascot + `username` + `RankEmblemArt` + RP + `Lv. X` + `EXP` bar → opens `STATE_PROFILE`) + `🪙 Koin Bengkel` + `Best Endless`.
   - **Asymmetric Bento Grid (`items-stretch`, zero dead vertical space):**
     - **Row 1 (Primary Play Anchors — Sized by Priority):**
       - `[1] RANKED 1v1` (`5 cols` — largest featured card showing `RankEmblemArt`, Tier Name, RP, & progress bar to next Tier → `STATE_MATCHMAKING`).
       - `[2] PETUALANGAN & LATIHAN` (`4 cols` — NO `"OFFLINE"` word! → `STATE_SOLO_SETUP`).
       - `[3] MAIN BARENG` (`3 cols` — Online/LAN 1v1 & 2v2 → `STATE_LAN_LOBBY`).
     - **Row 2 (Equal Height):**
       - Left (`7 cols`): Live Deskmat + Large Interactive Showcase Keyboard (direct A–Z test + quick prev/next arrows to cycle owned Characters & Deskmats right on Landing).
       - Right (`5 cols`): Tight `2×2` Utility Grid (`[4] Toko & Koleksi`, `[5] Cara Main`, `[6] Buku Montir & FAQ`, `[7] Pengaturan`) stacked tightly above a compact Daily Missions & WPM Sparkline summary strip.

3. **Remove Duplicate Ranked from Solo Setup (`PlaySetup.tsx`):**
   - **REMOVE `ranked_1v1` completely from `PlaySetup.tsx`!** Keep ONLY `[1] Petualangan Endless`, `[2] Duel 1v1 vs Bot`, and `[3] Arena Tim 2v2` (+ League selector, Win Target Slider `1–10`, and Daily Seeded Run).

4. **Player Profile Screen (`STATE_PROFILE` — `src/components/ProfileScreen.tsx`):**
   - Add `username`, `avatarId` (`cat_cool`, `cat_happy`, `penguin_king`, `cat_sad`), and `title` to `PlayerProfile` (`localStorage`).
   - Allow editing Username, choosing Mascot & unlocked Title, viewing large `RankEmblemArt` (`88px`) + RP Ladder, 10-match `WpmSparkline`, Personal Bests, Compendium %, and Last-20 Match History.

---

## [BATCH 2] 3 DISTINCT BGM COMPOSITIONS & AUDIO AUDITION (`audio.ts`, `SettingsScreen.tsx`)

1. **Replace Single Shared Loop with 3 Truly Distinct Genre Compositions (`src/engine/audio.ts`):**
   - Keep `DynamicsCompressorNode` master limiter (`threshold: -14, ratio: 6`) and carve melodies gently below `1.1 kHz` so `1.5–4 kHz` mechanical switch clicks stay crystal clear.
   - Each preset has its own **chord progression, bassline pattern, drum groove, waveform synthesis, and tempo**, while smoothly adapting across `menu`, `shop` (`low-pass` warm slowdown), `battle`, and `climax` (`<= 15s` / `10x` Combo):
     - **`lofi_warnet` (`90 BPM`, Swung 4/4):** Warm jazz-hop chords (`Fmaj7 → Em7 → Dm9 → Cmaj7`) on detuned Rhodes sine-waves, walking sub-bass, soft boom-bap kick, rim-snare on beats 2 & 4, and ultra-subtle warm vinyl texture.
     - **`arcade_16bit` (`134 BPM`, Straight 4/4):** Heroic chiptune (`Am → F → C → G → E7`), fast 16th-note pulse-square arpeggio lead, octave-jumping triangle bassline, and crisp white-noise arcade snares.
     - **`synthwave_cyber` (`120 BPM`, Driving 16th):** Dark neon retrowave (`Dm → Bb → Gm → A7`), driving 16th-note running synth bass (`D-D-D-D...`), dual-detuned sawtooth pads, four-on-the-floor kick, and punchy gated snare.
     - **`asmr_only`:** BGM muted; pure mechanical switch & feedback audio.
2. **Live Audition in `SettingsScreen.tsx`:** Clicking any BGM preset immediately switches `soundEngine.setBgmPreset` and plays a live preview so players hear the genre contrast immediately.

---

## [BATCH 3] 16 GAMEPLAY DESKMATS & PHILOSOPHICAL KEYBOARD ANIMATIONS

1. **Expand to 16 Deskmats with Fair Gameplay Sidegrades (`deskmats.ts`, `DeskmatArtOverlay.tsx`, `CollectionShop.tsx`, `scoring.ts`, `ArenaBoard.tsx`):**
   - Add 4 new distinctive Deskmats (`glasspad_frost`: frosted ice glass + corner crystals; `komik_manga`: B&W manga halftone screentone + edge speed lines; `hutan_pixel`: pixel moss + corner campfire; `cetak_biru_switch`: engineer blueprint + exploded switch diagram).
   - Assign every Deskmat 1 balanced **Material Archetype (Non-Pay-to-Win Sidegrade — starter/affordable mats cover archetypes equally)**:
     - `BALANCED` (`0%` mod): *Cutting Mat Senja (Starter)*, *Topografi Kontur*.
     - `SPEED` (`+10% Bar Jurus` fill rate, `-10% Shield cap`): *Sirkuit Emas*, *Synthwave Horizon*, *Glasspad Frost*, *Komik Manga*.
     - `CONTROL` (`+12% Shield cap`, `+0.2s` `SERANG` cooldown): *Marmer Zamrud*, *Terrazzo Kafe*, *Sakura Kelopak*, *Hutan Pixel RPG*.
     - `HEAVY / WORKSHOP` (`+10%` DMG on 6+ letter words OR `+$1` Cash per phase, `-5%` Main PCB HP): *Warnet 2005*, *Save Room 1996*, *Ombak Ukiyoe*, *Marmer Tembaga*, *Marmer Emas*, *Cetak Biru Switch*.
   - Display Deskmat Material badge & effect in `CollectionShop` (previewing keyboards directly over the active Deskmat!), `FaceOffLoading`, and `ArenaBoard`.

2. **Philosophical Mechanical Animations per Keyboard Type (`KeyboardVisual.tsx`):**
   - Replace generic flat box recoil with authentic animated SVG mechanisms driven by keystrokes, WPM, & word completion:
     - `typewriter_mansion` (1910): Striking vertical typebar rod jumps up on every keypress, paper advances horizontally left per letter, curved carriage lever swings + brass bell shakes on word finish/`ENTER`.
     - `typewriter_vintage` (1985): Typebasket hammer vibrates rapidly inside top window, red-black ink ribbon shifts, wedge chassis performs a tactile vertical buckling bounce.
     - `maltron_3d`: Center trackball sphere physically spins (rotating specular highlight + RPM ring scaling with WPM) + numpad LEDs light sequentially.
     - `true_split`: Left-hand keys (`Q–B`) recoil ONLY the left half, right-hand keys (`Y–M`) recoil ONLY the right half, and alternating hands sends a visible electric pulse sliding across the curved bridge cable!
     - `ergo_wave`: Center circular dial rotates and emits an expanding curved wave ripple across the wave chassis on each keypress.
     - `oled_65`: Top-right rotary knob turns on word finish, mini OLED displays animated 3-bar equalizer + mini expression (`^‿^` / `⚡`) on streaks, colored arrow keys pulse.
     - `calculator`: Top receipt strip physically feeds upward with new printed ink lines per completed word & green 7-segment LCD flashes damage/WPM readout.
   - Use `React.useId()` for ALL `<clipPath>` / `<linearGradient>` IDs across `KeyboardVisual.tsx`, `DeskmatArtOverlay.tsx`, and `UltimateVfxOverlay.tsx` so Player & Rival SVGs never collide!

---

## [BATCH 4] IMMERSIVE ARENA RE-SIZING, WIDER MONITOR RUNWAY & AUDIT BUGFIXES

1. **Immersive 3-Monitor Sizing & Longer Packet Runway (`ArenaBoard.tsx`, `BattleTrackStage.tsx`):**
   - Re-proportion 3-Monitor grid from cramped `[27fr_46fr_27fr]` to **`lg:grid-cols-[21fr_58fr_21fr]`** (`58%` Center Main Monitor!).
   - Trim bulky outer monitor bezels/chins/stands (`2px` sleek pixel bezel + corner LEDs) so `~92%` of the Center Monitor is playable stage.
   - Expand horizontal packet travel span from `0.16..0.84` (`68%`) to **`0.06..0.94` (`88%` width, clamped cleanly by `cardW/2 + 8px`)** — nearly doubling visible travel distance!
   - Recalibrate `getWordTravelMs` (`catalog.ts`) and cap Overtime (`phase >= 4`) at `1.55×` (instead of `2.2×`) so words feel smooth, readable, and never frantic:
     - `Pemula`: `8.0s + len * 0.65s` | `Menengah`: `6.0s + len * 0.50s` | `Pro`: `4.4s + len * 0.35s`.
   - Below `1024px` (`< lg`), render a sleek **Compact Mini-Keyboard Status Bar** above/below the Center Monitor instead of hiding both keyboards (`hidden lg:flex`). In `2v2`, tighten P1 + P2 card spacing to fit `100vh` cleanly without clipping.

2. **Critical Gameplay, Visual & Hygiene Bugfixes:**
   - **Solo Endless Stage Advance (`balance.ts`, `ArenaBoard.tsx`, `InteractiveTutorial.tsx`):** Set Stage-1 `RIVAL_HP_BASE` to **`80 / 160 / 80`** (`1.0×` Beginner, `1.25×` Standard, `1.5×` Pro) and sync Tutorial numbers (`80|160|80`). In `solo_roguelike`, when `45s` expires without KO, evaluate Stage winner (more intact blocks → tie-break total HP %) and call `finishRound` → Shop → **`Stage +1`** (rotating `BossBlind` every 3rd stage, triggering `ContractDraftModal`, and saving `bestEndlessStage`)! Keep `45s → 20s Hover Buy Phase` for PvP/2v2/Ranked.
   - **Separate `rAF` & Pop Transforms (`BattleTrackStage.tsx`):** Keep `translate3d` on outer positioned `div` (owned by `rAF`) and `pop`/`squash` scale animations on an inner child `div` so animations never fight.
   - **Clean Laser Origin (`ArenaBoard.tsx`, `KeyboardVisual.tsx`):** Remove duplicate static horizontal laser inside `KeyboardVisual.tsx`; make `emitKeyLaser` start from the matching lane vertical height (`16%` Row 1, `50%` Row 2, `84%` Row 3) on the left stage edge.
   - **Promo Code Character-Skin Lock (`App.tsx`):** Redeeming `NOIR-KEEB` or `WARNET-05` never equips a skin onto a different locked Character; unlock `ownerCharacterId` or store into `equippedSkinByCharacter[ownerCharacterId]` safely, and remove dead `vintage_olive_1985` from `types/game.ts`.
   - **100% KBBI/Merriam-Webster & Pure UI Strings:** Remove `'EFEKTIVITA'`, `'SUMBERDAYA'`, `'BENGKELAN'`, `'BERHENTIAN'` (`LEXICON_ID`) and `'HOTSWAPS'`, `'OPTICALS'` (`LEXICON_EN`); purge ALL mixed `ID/EN` strings across `metadata.json`, `index.html`, `MainMenu`, `ArenaHeader`, `ArenaBoard`, `WorkshopShop`, `InteractiveTutorial`, `LanLobby`, `MatchResult`, & `WpmSparkline`.

---

## [BATCH 5] LAN / 2V2 SYNC & FINAL VERIFICATION (`ArenaBoard.tsx`, `server.ts`, `package.json`)

1. Fix `START_PHASE` in `ArenaBoard.tsx` so `flushesLeft` preserves `Holee Mod` (`+1`) and `ContractMods` (`extraFlushes`) bonuses.
2. Verify `DAMAGE_DELTA` / `HEAL_DELTA` / `SHIELD_ADD` authoritative team sync in `server.ts` works seamlessly with the `80/160/80` block scaling and Deskmat material modifiers.
3. Run `npm run lint` and `npm run lex:check` cleanly with zero errors.