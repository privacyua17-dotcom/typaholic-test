import { Language } from '../types/game';

export const APP_VERSION_TAG = 'v0.7.0 // KEYCAP SIEGE';

export interface ArenaI18nStrings {
  teamAqua: string;
  teamCoral: string;
  yourLane: string;
  partnerLane: string;
  teamCenterPcb: (hp: number) => string;
  rivalLeftLane: string;
  rivalCenterLane: string;
  rivalRightLane: string;
  coreReady: (count: number) => string;
  criticalParry: string;
  layerBadge: (layer: number) => string;
  ultBanner: string;
  comboBroken: string;
  comboWord: string;
  tabEmpty: string;
  clipTag: string;
  serangBtn: string;
  tangkisBtn: string;
  jurusBtn: string;
  rerollPrefix: string;
  readyBadge: string;
  player1You: string;
  partnerTag: string;
  liveTypingEmpty: string;
}

export const ARENA_I18N: Record<Language, ArenaI18nStrings> = {
  id: {
    teamAqua: 'TIM AQUA',
    teamCoral: 'TIM CORAL',
    yourLane: 'JALUR KAMU [P1]',
    partnerLane: 'JALUR PARTNER [P2]',
    teamCenterPcb: (hp: number) => `PCB UTAMA TIM (${hp} HP)`,
    rivalLeftLane: 'BLOK KIRI RIVAL',
    rivalCenterLane: 'PCB UTAMA RIVAL',
    rivalRightLane: 'BLOK KANAN RIVAL',
    coreReady: (count: number) => `INTI ${count}/2`,
    criticalParry: 'KRITIS! TANGKIS!',
    layerBadge: (layer: number) => `LAPIS ${layer}`,
    ultBanner: '[ENTER] JURUS!',
    comboBroken: 'PECAH!',
    comboWord: 'KOMBO',
    tabEmpty: 'TAB: Kosong',
    clipTag: 'KLIP',
    serangBtn: 'SERANG',
    tangkisBtn: 'TANGKIS',
    jurusBtn: 'JURUS',
    rerollPrefix: 'ACAK',
    readyBadge: 'SIAP!',
    player1You: 'PLAYER 1 (KAMU)',
    partnerTag: 'REKAN [P2]',
    liveTypingEmpty: 'Siap mengetik...',
  },
  en: {
    teamAqua: 'TEAM AQUA',
    teamCoral: 'TEAM CORAL',
    yourLane: 'YOUR LANE [P1]',
    partnerLane: 'PARTNER LANE [P2]',
    teamCenterPcb: (hp: number) => `TEAM CENTER PCB (${hp} HP)`,
    rivalLeftLane: 'RIVAL LEFT BLOCK',
    rivalCenterLane: 'RIVAL CENTER PCB',
    rivalRightLane: 'RIVAL RIGHT BLOCK',
    coreReady: (count: number) => `CORE ${count}/2`,
    criticalParry: 'CRITICAL! PARRY!',
    layerBadge: (layer: number) => `LAYER ${layer}`,
    ultBanner: '[ENTER] ULT!',
    comboBroken: 'BROKEN!',
    comboWord: 'COMBO',
    tabEmpty: 'TAB: Empty',
    clipTag: 'CLIP',
    serangBtn: 'ATTACK',
    tangkisBtn: 'PARRY',
    jurusBtn: 'ULT',
    rerollPrefix: 'REROLL',
    readyBadge: 'READY!',
    player1You: 'PLAYER 1 (YOU)',
    partnerTag: 'PARTNER [P2]',
    liveTypingEmpty: 'Standing by...',
  },
};

export interface MobileInputStrings {
  tapToOpenKeyboard: string;
  keyboardActive: string;
  tapToTestSwitch: string;
  quickAttack: string;
  quickParry: string;
  quickUlt: string;
  quickReroll: string;
  quickBuy: string;
  quickPause: string;
}

export const MOBILE_INPUT_I18N: Record<Language, MobileInputStrings> = {
  id: {
    tapToOpenKeyboard: '⌨️ KETUK UNTUK BUKA KEYBOARD HP',
    keyboardActive: '⌨️ KEYBOARD HP AKTIF · KETIK LANGSUNG',
    tapToTestSwitch: '⌨️ Ketuk keyboard untuk uji suara di HP',
    quickAttack: 'SERANG',
    quickParry: 'TANGKIS',
    quickUlt: 'JURUS',
    quickReroll: 'ACAK',
    quickBuy: 'BELI',
    quickPause: 'JEDA',
  },
  en: {
    tapToOpenKeyboard: '⌨️ TAP TO OPEN PHONE KEYBOARD',
    keyboardActive: '⌨️ PHONE KEYBOARD ACTIVE · TYPE NOW',
    tapToTestSwitch: '⌨️ Tap keyboard to test sound on mobile',
    quickAttack: 'ATTACK',
    quickParry: 'PARRY',
    quickUlt: 'ULT',
    quickReroll: 'REROLL',
    quickBuy: 'BUY',
    quickPause: 'PAUSE',
  },
};

export interface WelcomeStrings {
  badge: string;
  skipTop: string;
  joinInviteFast: (code: string) => string;
  stepCounter: (step: number, total: number) => string;
  prevBtn: string;
  nextBtn: string;
  stepTitles: [string, string, string, string];
  stepSubtitles: [string, string, string, string];
  // Step 1
  loopTitle: string;
  loopDesc: string;
  blocksTitle: string;
  blocksList: [string, string, string];
  workshopTitle: string;
  workshopDesc: string;
  modesBadge: string;
  // Step 2
  pcControlsTitle: string;
  pcRows: { keyLabel: string; action: string }[];
  mobileControlsTitle: string;
  mobileRows: { keyLabel: string; action: string }[];
  // Step 3
  guestTitle: string;
  guestDesc: string;
  cloudTitle: string;
  cloudDesc: string;
  saveCodeTitle: string;
  saveCodeDesc: string;
  authEmailLabel: string;
  authPassLabel: string;
  authLoginTab: string;
  authSignupTab: string;
  authLoginBtn: string;
  authSignupBtn: string;
  authGuestBtn: string;
  authConnectedAs: string;
  authSuccessSynced: string;
  authNeedConfirm: string;
  authErrorFallback: string;
  // Step 4
  readyTitle: string;
  readyDesc: string;
  ctaTutorial: string;
  ctaTutorialSub: string;
  ctaMenu: string;
  ctaMenuSub: string;
  reopenInfoBtn: string;
}

export const WELCOME_I18N: Record<Language, WelcomeStrings> = {
  id: {
    badge: 'PANDUAN AWAL // TYPAHOLIC',
    skipTop: 'Lewati / Sudah Pernah Main →',
    joinInviteFast: (code: string) => `Masuk Room ${code} →`,
    stepCounter: (step: number, total: number) => `LANGKAH ${step}/${total}`,
    prevBtn: '← Sebelumnya',
    nextBtn: 'Lanjut →',
    stepTitles: [
      'Apa Itu TYPAHOLIC?',
      'Kontrol PC & HP/Android',
      'Akun, Login & Keamanan Save Data',
      'Siap Masuk ke Arena!',
    ],
    stepSubtitles: [
      'Duel mengetik taktis bertahan hidup dengan tema keyboard mekanikal.',
      'Kuasai tombol singkat di desktop maupun sentuhan cepat di ponsel.',
      'Pilih main langsung sebagai Tamu atau masuk Akun Cloud lintas perangkat.',
      'Pilih cara memulai pertamamu — tutorial singkat atau langsung bertanding.',
    ],
    loopTitle: 'Alur Pertarungan',
    loopDesc:
      'Paket kata musuh melaju di 3 baris lintasan. Ketik huruf kata yang muncul secara langsung (tanpa Enter!) untuk menghancurkannya sebelum menabrak keyboard-mu, lalu tembak balik ke lawan.',
    blocksTitle: 'Lindungi 3 Blok Keyboard',
    blocksList: [
      'Blok Kiri (Pelindung sisi kiri)',
      'PCB Utama (Jantung keyboard — jika 0 HP, kamu kalah!)',
      'Blok Kanan (Pelindung sisi kanan)',
    ],
    workshopTitle: 'Bengkel Melayang & Kombo Skill',
    workshopDesc:
      'Setiap 45 detik tempur diikuti 20 detik Fase Belanja. Rakit hingga 4 Skill Card (Switch, Mod PCB, Aksesori, Mod Keycap) dan gabungkan bahan cocok untuk membuka kartu Hybrid!',
    modesBadge: '0% Pay-to-Win · Skin murni kosmetik · Ranked FT2, Solo Endless, & Online 1v1/2v2',
    pcControlsTitle: 'Kontrol Keyboard PC / Laptop',
    pcRows: [
      { keyLabel: 'A – Z', action: 'Ketik kata sasaran langsung (otomatis membidik awalan unik)' },
      { keyLabel: '1 / 2', action: 'Fokus paksa aksi [1] SERANG atau [2] TANGKIS' },
      { keyLabel: 'SPASI', action: 'Acak Kata / Segarkan kartu aksi saat terdesak' },
      { keyLabel: 'ENTER', action: 'Lepaskan Jurus Pamungkas seketika saat Bar Jurus 100%' },
      { keyLabel: 'TAB', action: 'Quickbuy item yang sudah disematkan di tengah duel' },
      { keyLabel: 'ESC', action: 'Jeda pertempuran atau Menyerah Aman (hadiah tetap masuk!)' },
    ],
    mobileControlsTitle: 'Kontrol HP / Android (Layar Sentuh)',
    mobileRows: [
      { keyLabel: 'KETUK PILL', action: 'Ketuk tombol [⌨️ KETUK UNTUK BUKA KEYBOARD HP] atau lintasan untuk memunculkan keyboard virtual Android/iOS' },
      { keyLabel: 'Gboard / SwiftKey', action: 'Mendukung ketuk huruf satu-per-satu maupun geser/prediktif A–Z' },
      { keyLabel: 'TOMBOL SENTUH', action: 'Tombol cepat [SERANG], [TANGKIS], [JURUS], [ACAK], [BELI], & [JEDA] tersedia di layar' },
    ],
    guestTitle: 'Main Sebagai Tamu (Langsung)',
    guestDesc:
      'Progres tersimpan otomatis di penyimpanan lokal browser perangkat ini (localStorage) tanpa perlu daftar.',
    cloudTitle: 'Akun Cloud (Gratis & Lintas Perangkat)',
    cloudDesc:
      'Daftar atau masuk untuk menyinkronkan Level, Koin Bengkel, Rank RP, Karakter, Skin, Deskmat, dan Buku Montir antara PC & HP Android!',
    saveCodeTitle: 'Kode Save Portabel (TYPA1:) & .JSON',
    saveCodeDesc:
      'Kapan saja di halaman Profil, kamu juga bisa menyalin Kode Save TYPA1: atau mengunduh cadangan file .json secara manual.',
    authEmailLabel: 'Email',
    authPassLabel: 'Kata Sandi',
    authLoginTab: 'Masuk Akun',
    authSignupTab: 'Daftar Baru',
    authLoginBtn: 'Masuk & Sinkronkan',
    authSignupBtn: 'Daftar & Simpan Progres',
    authGuestBtn: 'Lanjut sebagai Tamu →',
    authConnectedAs: 'Terhubung sebagai:',
    authSuccessSynced: 'Berhasil masuk! Progres Cloud & lokal telah digabungkan.',
    authNeedConfirm: 'Akun dibuat! Cek email konfirmasi bila diminta, lalu lanjutkan.',
    authErrorFallback: 'Gagal memproses akun. Cek email/kata sandi atau lanjut sebagai Tamu.',
    readyTitle: 'Pilih Langkah Pertamamu',
    readyDesc:
      'Semua pengaturan tombol, profil, dan panduan awal ini bisa dibuka lagi kapan saja dari Menu Utama atau Pengaturan.',
    ctaTutorial: '[1] Lanjut ke Tutorial Interaktif (Disarankan Pemula)',
    ctaTutorialSub: 'Latihan langsung 6 langkah singkat mencoba serangan, tangkis balik, jurus, & merge.',
    ctaMenu: '[2] Langsung ke Menu Utama (Sudah Paham)',
    ctaMenuSub: 'Buka dek bengkel penuh untuk langsung Ranked 1v1, Solo Endless, atau Main Bareng.',
    reopenInfoBtn: '[?] Info Awal & Akun',
  },
  en: {
    badge: 'WELCOME GUIDE // TYPAHOLIC',
    skipTop: 'Skip / Returning Player →',
    joinInviteFast: (code: string) => `Join Room ${code} →`,
    stepCounter: (step: number, total: number) => `STEP ${step}/${total}`,
    prevBtn: '← Back',
    nextBtn: 'Next →',
    stepTitles: [
      'What Is TYPAHOLIC?',
      'PC & Mobile/Android Controls',
      'Account, Login & Save Safety',
      'Ready to Enter the Arena!',
    ],
    stepSubtitles: [
      'Tactical mechanical-keyboard typing duels with roguelike workshop builds.',
      'Master keyboard hotkeys on desktop or fast touch controls on your phone.',
      'Play immediately as a Guest or sign in with a free Cloud Account across devices.',
      'Pick how you want to start — guided drill or straight into the main hub.',
    ],
    loopTitle: 'Core Combat Loop',
    loopDesc:
      'Enemy word packets race across 3 horizontal tracks. Type the highlighted letters directly (no Enter needed!) to shatter packets before impact and fire counter-shots back.',
    blocksTitle: 'Defend 3 Keyboard Blocks',
    blocksList: [
      'Left Block (Protects left flank)',
      'Main PCB (Your core — hitting 0 HP means defeat!)',
      'Right Block (Protects right flank)',
    ],
    workshopTitle: 'Hover Workshop & Skill Combos',
    workshopDesc:
      'Every 45s combat phase leads into a 20s Shop Phase. Equip up to 4 Skill Cards (Switch, PCB Mod, Accessory, Keycap Mod) and fuse matching recipes into Hybrid cards!',
    modesBadge: '0% Pay-to-Win · Purely cosmetic skins · Ranked FT2, Solo Endless, & Online 1v1/2v2',
    pcControlsTitle: 'PC / Laptop Keyboard Controls',
    pcRows: [
      { keyLabel: 'A – Z', action: 'Type active words directly (auto-targets unique starting letters)' },
      { keyLabel: '1 / 2', action: 'Force-focus [1] ATTACK or [2] PARRY action slot' },
      { keyLabel: 'SPACE', action: 'Reroll / Refresh action words when cornered' },
      { keyLabel: 'ENTER', action: 'Unleash Ultimate Sweep instantly at 100% Ult Bar' },
      { keyLabel: 'TAB', action: 'Quickbuy your pinned workshop item mid-duel' },
      { keyLabel: 'ESC', action: 'Pause duel or Safe Surrender (keeps earned rewards!)' },
    ],
    mobileControlsTitle: 'Phone / Android Touch Controls',
    mobileRows: [
      { keyLabel: 'TAP PILL', action: 'Tap [⌨️ TAP TO OPEN PHONE KEYBOARD] or the stage to pop up Android/iOS soft keyboard' },
      { keyLabel: 'Gboard / SwiftKey', action: 'Supports both single-tap typing and swipe/predictive A–Z input' },
      { keyLabel: 'TOUCH BUTTONS', action: 'Dedicated touch buttons for [ATTACK], [PARRY], [ULT], [REROLL], [BUY], & [PAUSE]' },
    ],
    guestTitle: 'Play as Guest (Instant)',
    guestDesc:
      'Progress saves automatically in your browser storage (localStorage) on this device with zero sign-up.',
    cloudTitle: 'Cloud Account (Free Cross-Device Sync)',
    cloudDesc:
      'Sign up or log in to sync Level, Workshop Coins, Rank RP, Characters, Skins, Deskmats, and Compendium between PC & Android!',
    saveCodeTitle: 'Portable Save Codes (TYPA1:) & .JSON',
    saveCodeDesc:
      'Anytime in Profile, you can copy a TYPA1: Save Code or download/restore a manual .json backup file.',
    authEmailLabel: 'Email',
    authPassLabel: 'Password',
    authLoginTab: 'Sign In',
    authSignupTab: 'Sign Up',
    authLoginBtn: 'Sign In & Sync',
    authSignupBtn: 'Create Account & Save',
    authGuestBtn: 'Continue as Guest →',
    authConnectedAs: 'Signed in as:',
    authSuccessSynced: 'Signed in! Cloud & local progress merged cleanly.',
    authNeedConfirm: 'Account created! Check email confirmation if prompted, then continue.',
    authErrorFallback: 'Could not complete auth. Check credentials or continue as Guest.',
    readyTitle: 'Choose Your Starting Path',
    readyDesc:
      'You can reopen this welcome guide and account panel anytime from Main Menu or Settings.',
    ctaTutorial: '[1] Start Interactive Tutorial (Recommended)',
    ctaTutorialSub: 'Quick 6-step hands-on drill for attacks, parries, ultimates, & workshop merges.',
    ctaMenu: '[2] Go Straight to Main Menu (I Know the Ropes)',
    ctaMenuSub: 'Jump into the full workshop hub for Ranked 1v1, Solo Endless, or Multiplayer.',
    reopenInfoBtn: '[?] Welcome & Account',
  },
};

