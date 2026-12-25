# TYPAHOLIC: ARENA KEYBOARD — Internal Design & Copywriting Skill Guide

> Binding project guardrails for all future UI, art, audio, and copywriting edits. Read this document before modifying any screen, component, sprite, or localization string.

---

## 1. Strict Preservation Law

**NEVER rewrite, stub out, or delete existing working game logic, props, or systems.**

### Protected Modules & Hooks
- **`useMobileTypingInput`** — mobile keyboard bridge, web pad vs. device keyboard toggle, focus management, and input buffering.
- **`lanClient`** — Online/LAN WebSocket/WebRTC room lifecycle, reconnection, ready states, emotes, and authoritative **Best-of-N** match refereeing.
- **`cloudSave`** — player profile persistence, coins, unlocked boards/skins/deskmats, discovered items/merges, settings, and match history sync.
- **`leaderboardService`** — global/ranked leaderboard fetching, tier mapping, and player rank standing.
- **`audio` (`SoundEngine`)** — lookahead BGM scheduler, switch sound profiles (`linear_red`, `tactile_brown`, `clicky_blue`, `typewriter_classic`), SFX chimes, and finite `AudioParam` guards.
- **`scoring`** — word-tier base chips/mult, WPM/flow modifiers, 5-tier combo momentum, keycap enhancements, O-Ring clips, hybrid merges, character passives, and deskmat material modifiers.
- **`adaptiveTyping`** — per-key confidence EMA tracking, reaction latency metrics, and typo-pair diagnostics.

### Protected Product Guarantees
- **Ranked 0%-Stat Fairness:** Ranked 1v1 stays pure skill with zero pay-to-win skin/deskmat stat advantages.
- **Online/LAN Best-of-N Referee:** Keep authoritative server/host round transitions, match format rules (`BO1–BO10` / `FT2`), and disconnect handling intact.
- **Mid-Run Solo Gear Switcher:** Preserve `MidRunGearModal` swapping during Solo runs without dropping run state.
- **Custom Avatar & Photo Upload:** Preserve `AvatarWithFrame`, uploaded custom avatar data URLs, frame unlocking, and background color customization.
- **Keyboard & Workshop Narrative Theme:** Every term belongs to custom mechanical keyboards and a cozy repair workshop.
  - **FORBIDDEN off-theme / RPG words:** `Dungeon`, `Wizard`, `Gem`, `Stamina`, `Shark`, `Zombie`, `Ante`, `Tower` (and equivalents in Indonesian such as `Penjara Bawah Tanah`, `Penyihir`, `Permata`, `Hiu`, `Zombi`, `Menara`).
  - **Preferred on-theme vocabulary:** `Bengkel` / `Workshop`, `Tahap` / `Stage`, `Babak` / `Sector`, `Dana` / `Cash`, `Koin Bengkel` / `Workshop Coins`, `Tameng` / `Shield`, `PCB Utama` / `Main PCB`, `Blok Kiri/Kanan` / `Left/Right Block`, `Jurus` / `Ult`, `Gangguan` / `Glitch`, `Boss Glitch`.

### Change Hygiene
- Make surgical, targeted edits to pre-existing files—never wipe and regenerate working modules for localized polish.
- Run typecheck (`npm run lint`), lexicon check (`npm run lex:check`), and build (`npm run build`) after any code change.

---

## 2. Midnight Indigo Pixel Palette (Anti-Halation for 33cm Mobile Viewing)

Calibrated for close-distance smartphone viewing (`~33cm`) in dark environments to minimize white-on-pure-black halation while keeping sharp pixel separation and high readability.

### Surface & Typography Tokens

| Role | Token | Hex | Usage |
| :--- | :--- | :--- | :--- |
| Void Background | `--bg-void` | `#11121F` | Deep outer canvas, modal backdrop scrim bases, track troughs |
| Panel Surface | `--bg-panel` | `#1A1C2E` | Screen headers, bottom docks, inspector bars, side rails |
| Card Surface | `--bg-card` | `#242740` | Standard cards, shop stalls, stat containers, leaderboard rows |
| Tile / Elevated | `--bg-tile` | `#2F3454` | Nested interactive chips, keycap wells, hover/selected tiles |
| Bold Sprite / Frame Outline | `--ink-outline` | `#0D0E17` | Outer perimeter outlines for pixel sprites, buttons, and crisp frames |
| Warm Cream Text | `--text-primary` | `#EFEAD8` | Primary readable text (never harsh `#FFFFFF` for long paragraphs) |
| Muted Label Text | `--text-muted` | `#9BA3C2` | Secondary captions, timestamps, helper labels, inactive tabs |

### Semantic Accent Tokens

| Semantic Role | Color Name | Hex | Primary Use |
| :--- | :--- | :--- | :--- |
| **Attack / Offense** | Cyan Swords | `#52D6DE` | Attack cards/bolts, active focus rings, primary info highlights |
| **Parry / Defense** | Mint Shield | `#78C87A` | Parry actions, shields, clean/success states, owned badges |
| **Ult / Cash / Primary CTA** | Gold | `#F0B93C` | Ultimate charge, coins/cash (`$` / `🪙`), Ranked CTA, legendary trim |
| **Danger / Damage** | Crimson | `#EB5358` | Boss Glitches, HP loss, critical zone alerts, destructive actions |
| **Rare / Multiplayer** | Violet | `#9F7AEA` | Rare tier items, Online/LAN multiplayer accents, special modifiers |

### Dark-UI Comfort Rules
- Never place large pure `#FFFFFF` body blocks on pure `#000000` backgrounds.
- Avoid stacking heavy glowing drop-shadows on dense mobile grids; rely on clean `2px` (`< sm`) / `3px` (`sm+`) `#0D0E17` borders and subtle surface stepping (`Void -> Panel -> Card -> Tile`).
- Keep decorative stage stickers (`DeskmatArtOverlay variant="stage"`) hidden below `lg` (`hidden lg:block`) on menu/setup pages so background text never collides with mobile headers.

---

## 3. Bold-Outlined Cel-Shaded Pixel Art Rule

Every custom SVG sprite, skill card illustration, rank emblem, emote, and UI icon must share one cohesive handcrafted pixel-art style:

1. **Bold Outer Outline:** Wrap the outer perimeter silhouette in `#0D0E17` (minimum `1px` crisp pixel step; never soft blurry strokes or mid-gray outer edges).
2. **3-Tone Cel Shading:** Build depth with three distinct flat steps per material:
   - **Shadow tone** (bottom-right / recessed faces)
   - **Base mid-tone** (main surface)
   - **Light tone** (top-left bevel / facing plane)
3. **Specular Highlights:** Place crisp `1–2px` specular highlight pixels on the **top-left** edge or rounded glass/metal crown to suggest tactile plastic, anodized aluminum, or brass keycaps.
4. **Crisp Edge Rendering:** Always apply `shapeRendering="crispEdges"` on pixel-grid SVGs and avoid sub-pixel gradients or anti-aliased blurs inside pixel icons.
5. **No Orphan Silhouettes:** Locked items still preserve their crisp `#0D0E17` silhouette with subdued indigo fill (`#151722` / `#2C3144`) so collections read as intentional silhouettes.

---

## 4. Optical Mobile vs. Desktop Scale

### Combat Readability (Priority #1 at 100+ WPM)
- **Active target words** inside the arena track must stay bold, uncluttered, and high-contrast:
  - **Mobile (`< sm`):** `14–15px` crisp monospace
  - **Desktop (`lg+`):** `20–22px` bold monospace
- Never shrink active typing words to fit decorative badges.

### Mobile UI Chrome Scale (`< 640px`)
- **Page / Section Headers:** `15–16px` (`font-mono-keeb` bold; avoid oversized multi-line `font-pixel` titles on phones)
- **Card Titles & Primary Buttons:** `12–13px` bold (minimum touch height `38–42px` on primary mobile buttons)
- **Body Descriptions, Tooltips & Inspector Text:** `11–12px` in **`font-sans` or `font-mono-keeb`** (`leading-snug`) — **NEVER** use wide `font-pixel` (Silkscreen) for multi-word sentences or descriptions
- **Short 1–2 Word Badges & Counters Only:** `10px` floor (e.g., `BIASA`, `LANGKA`, `PEMULA`, `RP`, `LV.5`)
- **STRICTLY BANNED:**
  - Any readable text sized `6px`, `7px`, `8px`, or `9px`
  - Truncating (`...` / `truncate`) keyboard, skin, deskmat, or skill card titles where full/short names should remain legible

### Layout Density & Scrollbars
- Prefer **Icon-First Grids + Tap Inspector** on mobile shops (`WorkshopShop`, `CollectionShop`) so cards never cram paragraphs into narrow columns.
- **Outer mobile screen padding:** `px-2.5 pt-2.5 pb-20`; card padding `p-2.5 sm:p-4`; grid gaps `gap-1.5` to `gap-2.5`.
- **Global Dark Thin Scrollbars:** Every scrollable area must use the custom sleek `6px` dark scrollbar (`#323952` thumb on transparent track, `#57DCE0` / `#52D6DE` on hover). Use `.no-scrollbar` for horizontal filter/chip strips. **Never** allow default white/grey browser scrollbars to appear.

---

## 5. Bilingual Anti-AI-Slop & Fact-Lock (`ID` & `EN`)

### Voice & Tone Standards
- **Indonesian (`id`) — `apissaj/humanizer-id` style:**
  - Natural, crisp, KBBI-clean Indonesian—reads like a real Indonesian mechanical keyboard builder talking to a friend at a workshop bench.
  - Drop stiff machine-translation calques, filler hype, redundant adjectives, and awkward slang (`Mabar` -> `Main Bareng` / `Online/LAN`; `Petualangan` -> `Solo Endless`).
  - Keep action copy direct and scannable (e.g., *"Ketik cepat untuk memotong paket sebelum masuk zona kritis."*).
- **English (`en`) — `blader/humanizer` style:**
  - Punchy, plain, active-voice English with zero marketing fluff, fake urgency, or robotic boilerplate ("unleash", "elevate", "seamless", "dive into", "game-changing").
  - Match the workshop tone cleanly and concisely.

### Authentic Hardware Terms (Keep Untranslated in Both `ID` & `EN`)
Leave established keyboard-hobby and esports terms intact in both languages:
`Keyboard`, `Keycap`, `Switch`, `Deskmat`, `PCB`, `OLED`, `RGB`, `WPM`, `Linear`, `Tactile`, `Clicky`, `Buckling Spring`, `Gasket Mount`, `Tempest Tape Mod`, `Holee Mod`, `O-Ring`, `Krytox`, `Poron`, `Foil`, `Overclock`, `Rank`, `Ranked`, `Skin`.

### Fact-Lock: Strictly Separated Localized Badges & Names

Never leak an Indonesian badge inside English UI, or an English badge inside Indonesian UI.

| Concept | `id` (Indonesian) | `en` (English) |
| :--- | :--- | :--- |
| **Rarity** | `BIASA` · `JARANG` · `LANGKA` · `HYBRID` · `LEGENDARIS` | `COMMON` · `UNCOMMON` · `RARE` · `HYBRID` · `LEGENDARY` |
| **Skill / Shop Category** | `SWITCH` · `MOD PCB` · `AKSESORI` · `HYBRID` · `KATA` · `MOD KEYCAP` · `KLIP O-RING` · `HAPUS` | `SWITCH` · `PCB MOD` · `ACCESSORY` · `HYBRID` · `WORD` · `KEYCAP MOD` · `O-RING CLIP` · `TRIM` |
| **Deskmat Material** | `SEIMBANG` · `CEPAT` · `KENDALI` · `KOKOH` | `BALANCED` · `SPEED` · `CONTROL` · `HEAVY` |
| **Word-Pack Tiers** | `(pendek)` · `(sedang)` · `(sulit)` · `(raksasa)` · `(palindrom)` | `(short)` · `(standard)` · `(complex)` · `(giant)` · `(palindrome)` |
| **League Difficulty** | `PEMULA` · `MENENGAH` · `PRO` | `BEGINNER` · `STANDARD` · `PRO` |
| **Game Modes** | `Solo Endless` · `Duel Bot 1v1` · `Arena Tim 2v2` · `Ranked 1v1` · `Main Bareng` (`Online/LAN` on tight buttons) | `Solo Endless` · `1v1 Bot Duel` · `2v2 Team Arena` · `Ranked 1v1` · `Multiplayer` (`Online/LAN` on tight buttons) |
| **Rank Tiers** | `Membran` · `Outemu Perunggu` · `Cherry Perak` · `Gateron Emas` · `Artisan Zamrud` · `Endgame` | `Membrane` · `Outemu Bronze` · `Cherry Silver` · `Gateron Gold` · `Artisan Emerald` · `Endgame` |
| **Combo & Parry Banners** | `MEMBARA II` · `PECAH!` · `LAPIS 1 PECAH!` | `BLAZING II` · `SHATTERED!` · `LAYER 1 SHATTERED!` |
| **LAN Emotes** | `MANTAP!` · `GAS!` · `WADUH!` · `AWAS!` | `NICE!` · `LET'S GO!` · `WHOOPS!` · `WATCH OUT!` |
| **Keyboard Categories** | `Klasik & Kantor` · `Custom & Ergo` · `Mesin Tik & Unik` | `Classic & Office` · `Custom & Ergo` · `Vintage & Novelty` |

### Quick Pre-Commit Audit Checklist
- [ ] Zero off-theme RPG words (`Dungeon`, `Wizard`, `Gem`, `Stamina`, `Shark`, `Zombie`, `Ante`, `Tower`).
- [ ] Zero `6px–9px` text anywhere; zero `font-pixel` paragraphs on mobile; zero `...` card title truncation.
- [ ] Zero untranslated badges (`BIASA`/`JARANG`/`LANGKA`/`PEMULA`/`MEMBARA II`/`PECAH!` in EN; `(standard)`/`BEGINNER`/`BALANCED` in ID).
- [ ] Custom pixel SVGs use `#0D0E17` outer outlines, 3-tone shading, `1–2px` top-left specular highlights, and `shapeRendering="crispEdges"`.
- [ ] Dark thin `#323952` scrollbars preserved globally; no default white scrollbars.
- [ ] Protected gameplay hooks, Ranked 0%-stat fairness, Best-of-N LAN referee, mid-run gear switcher, and custom avatar upload remain intact.
- [ ] `npm run lint`, `npm run lex:check`, and `npm run build` pass with zero errors.
