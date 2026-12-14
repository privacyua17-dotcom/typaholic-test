import { Language, LeagueId, WordCard, WordEntry, WordTier } from '../types/game';

const makeEntries = (
  words: string[],
  tier: WordTier,
  tags: WordEntry['tags'] = []
): WordEntry[] =>
  words.map((w) => ({
    word: w.toUpperCase(),
    tier,
    tags,
  }));

// 100% real, complete, clean Indonesian KBBI & hardware words (3-10 letters, ASCII A-Z, NO fragments)
export const LEXICON_ID: WordEntry[] = [
  // Short (3-4 letters) — 17 starting letters with >=3 words each (~129 words)
  ...makeEntries(
    [
      'API', 'AIR', 'AMAN', 'ACAK', 'ATAP', 'AKAL', 'ARUS', 'ADIL', 'ASAP', 'AWAN', 'AYAM',
      'BATU', 'BAJA', 'BESI', 'BLOK', 'BAUT', 'BUKA', 'BEKU', 'BARU', 'BAJU', 'BUKU', 'BUMI', 'BOLA',
      'CUCI', 'CARI', 'CAT', 'CABE', 'CELA', 'CARA',
      'DATA', 'DAYA', 'DUA', 'DESA', 'DURI', 'DAUN', 'DANA',
      'EMAS', 'ELAK', 'EKOR', 'ENAK', 'EJA',
      'GULA', 'GIGI', 'GAYA', 'GUA', 'GEMA', 'GURU',
      'HALO', 'HATI', 'HARI', 'HIU', 'HULU',
      'JAGA', 'JARI', 'JEDA', 'JALA', 'JUAL', 'JUS', 'JAMU',
      'KAYU', 'KACA', 'KLIK', 'KODE', 'KILO', 'KAKI', 'KOTA', 'KOPI', 'KAIN', 'KATA', 'KUAT', 'KERA',
      'LAUT', 'LIMA', 'LADA', 'LAMA', 'LAGI', 'LUKA', 'LARI', 'LUAS',
      'MATA', 'MEJA', 'MAJU', 'MUR', 'MADU', 'MUKA', 'MUDA', 'MASA',
      'NASI', 'NADA', 'NAMA', 'NAIK', 'NAGA',
      'PAKU', 'PALU', 'PITA', 'PENA', 'PAS', 'PIN', 'PAGI', 'PIPA', 'PURA', 'PACU',
      'RASA', 'ROTI', 'RUAS', 'RAK', 'RAJA', 'RODA', 'RAPI', 'RUJI',
      'SATU', 'SIAP', 'SORE', 'SUKA', 'SUSU', 'SAPU', 'SENI', 'SISI',
      'TEPI', 'TIGA', 'TALI', 'TEH', 'TOPI', 'TUAS', 'TUA', 'TAMU', 'TOKO',
      'UBAH', 'ULAT', 'ULAR', 'UANG', 'UMUR', 'USIA',
      'VOLT', 'WATT', 'WALI', 'WAJA',
    ],
    'short',
    ['side', 'defense']
  ),
  // Standard (5-6 letters) — 17 starting letters with >=3 words each (~134 words)
  ...makeEntries(
    [
      'ABADI', 'AKURAT', 'ALIRAN', 'ANGIN', 'ANGKA', 'ANTENA', 'APOTEK', 'AROMA',
      'BADAI', 'BAHAN', 'BAKAR', 'BALAS', 'BALIK', 'BANTAL', 'BANTU', 'BATANG', 'BENAR', 'BENTUR',
      'CAHAYA', 'CEPAT', 'CERAH', 'CETAK', 'CICIL', 'CUACA', 'CUKUP',
      'DAERAH', 'DARAT', 'DERAS', 'DETIK', 'DINGIN', 'DOMPET', 'DUNIA',
      'EKSPOR', 'ELEMEN', 'EMPAT', 'ENERGI',
      'GARIS', 'GELAS', 'GERAK', 'GESIT', 'GUDANG', 'GUNTUR', 'GUNUNG',
      'HANTAM', 'HARGA', 'HARUM', 'HEBAT', 'HIDUP', 'HITUNG', 'HUJAN',
      'JAKET', 'JARING', 'JARUM', 'JATUH', 'JELAS', 'JENIS', 'JUMPA',
      'KABEL', 'KAMAR', 'KAMERA', 'KANTOR', 'KARANG', 'KASUR', 'KERAS', 'KETIK', 'KILAT', 'KILAU', 'KIPAS', 'KONTAK', 'KUNCI', 'KUNING', 'KURSOR',
      'LAMPU', 'LAYAR', 'LEDAK', 'LENTUR', 'LEPAS', 'LOMPAT', 'LUBANG', 'LURUS',
      'MAGNET', 'MAKAN', 'MANDI', 'MERAH', 'MESIN', 'MODUL', 'MUATAN', 'MUNDUR',
      'NAPAS', 'NOMOR', 'NORMA', 'NYALA', 'NYAMAN',
      'PADAT', 'PAGAR', 'PANAS', 'PANEL', 'PANTUL', 'PAPAN', 'PASANG', 'PERAK', 'PINTU', 'PIRING', 'PUKUL', 'PUTUS',
      'RANGKA', 'RAPAT', 'REKAM', 'ROKET', 'RUANG', 'RUMAH',
      'SENDOK', 'SEPATU', 'SERANG', 'SERBU', 'SIANG', 'SINAR', 'SINYAL', 'SOLDER', 'SOROT', 'SUMBER',
      'TAHAN', 'TAMENG', 'TANGKI', 'TARIK', 'TEKAN', 'TEMBAK', 'TEPAT', 'TIMAH', 'TOMBOL', 'TUTUP',
      'WAJAH', 'WAKTU', 'WARGA', 'WARNA', 'WARNET',
    ],
    'standard',
    ['tech', 'defense']
  ),
  // Complex (7-8 letters) — 16 starting letters with >=3 words each (~106 words, incl. SEKRING)
  ...makeEntries(
    [
      'AKURASI', 'ALAMIAH', 'ANALISIS', 'ANGKASA', 'ANUGERAH',
      'BATERAI', 'BENGKEL', 'BENTENG', 'BERHENTI', 'BERKILAU', 'BERSAMA', 'BIODATA', 'BUDIDAYA',
      'CAMILAN', 'CATATAN', 'CERAMAH', 'CERMINAN',
      'DIGITAL', 'DINAMIS', 'DOKUMEN', 'DORONGAN', 'DUKUNGAN',
      'EFEKTIF', 'EKONOMI', 'EKSTREM', 'ELEKTRON', 'EVALUASI',
      'GEMILANG', 'GERAKAN', 'GRAFIKA', 'GUNCANG',
      'HALAMAN', 'HAMBATAN', 'HARAPAN', 'HIBURAN', 'HUBUNGAN',
      'JAMINAN', 'JARINGAN', 'JAWABAN', 'JEMBATAN', 'JURUSAN',
      'KARAKTER', 'KEAMANAN', 'KEKUATAN', 'KENDALI', 'KOMPUTER', 'KONEKSI', 'KUNINGAN',
      'LANGKAH', 'LAYANAN', 'LEDAKAN', 'LINDUNG', 'LINTASAN', 'LISTRIK',
      'MAGNETIK', 'MANFAAT', 'MASALAH', 'MEKANIK', 'MENGIKAT', 'MONITOR', 'MOTIVASI',
      'NASIONAL', 'NELAYAN', 'NIKMATI', 'NYALAAN',
      'OKSIGEN', 'OPERASI', 'OPTIKAL', 'OPTIMAL',
      'PANDUAN', 'PASUKAN', 'PELUMAS', 'PENCETAK', 'PEREDAM', 'PERINTAH', 'PERISAI', 'PERKAKAS', 'PIKIRAN', 'PROGRAM',
      'RAHASIA', 'RANGKAI', 'REAKTOR', 'REKAMAN', 'RINGKAS',
      'SAHABAT', 'SAKELAR', 'SALURAN', 'SEKRING', 'SELAMAT', 'SEMANGAT', 'SEPIKER', 'SERANGAN', 'SINERGI', 'STRATEGI',
      'TAHANAN', 'TAMPILAN', 'TANGKIS', 'TEGANGAN', 'TEKANAN', 'TEKNISI', 'TEROBOS', 'TETIKUS',
    ],
    'complex',
    ['tech']
  ),
  // Giant (9-10 letters) — 14 starting letters with >=3 words each (~74 words, NO OVERCLOCK)
  ...makeEntries(
    [
      'AKSELERASI', 'AKTIVITAS', 'ALGORITMA', 'ALTERNATIF',
      'BANDINGAN', 'BERKENDARA', 'BERKUMPUL', 'BERTERIAK', 'BIMBINGAN',
      'DEKLARASI', 'DESKRIPSI', 'DIAGNOSIS', 'DIREKTORI',
      'EKOSISTEM', 'EKSPLORASI', 'ELEKTRONIK', 'EVALUATOR',
      'FREKUENSI', 'FORMULASI', 'FUNGSIKAN',
      'GELOMBANG', 'GENERATIF', 'GENERATOR',
      'HARMONIKA', 'HIDROLIKA', 'HIPOTESIS', 'HUBUNGKAN',
      'INFORMATIF', 'INSPIRASI', 'INSTRUMEN', 'INTEGRASI', 'INTENSITAS',
      'KALIBRASI', 'KAPASITOR', 'KEBERANIAN', 'KECEPATAN', 'KECERMATAN', 'KEMENANGAN', 'KOMBINASI', 'KOMPRESOR', 'KOMPUTASI', 'KONDUKTOR', 'KONSTRUKSI', 'KORSLETING',
      'LEGALITAS', 'LINGKUNGAN', 'LOGARITMA', 'LOKOMOTIF',
      'MANAJEMEN', 'MEKANISME', 'MEKATRONIK', 'MELINDUNGI', 'MODULATOR', 'MONITORING',
      'PELANTANG', 'PENGAMANAN', 'PENGETIKAN', 'PENYELAMAT', 'PERALATAN', 'PERBAIKAN', 'PERGERAKAN', 'PERHENTIAN', 'PERMAINAN', 'PERSATUAN', 'PERTAHANAN', 'PROTOTIPE',
      'REFERENSI', 'REGULATOR', 'RELAKSASI', 'RESONANSI', 'RESPIRASI',
      'SIMULATOR', 'STABILITAS', 'STRATEGIS', 'STRUKTURAL',
      'TANTANGAN', 'TEKNOLOGI', 'TERKENDALI', 'TRANSISTOR', 'TRANSMISI',
    ],
    'giant',
    ['tech']
  ),
  // Palindromes (4-6 letters, distinct from other tiers)
  ...makeEntries(
    ['KATAK', 'RADAR', 'MAKAM', 'MALAM', 'TAAT', 'KAYAK', 'KAKAK', 'KODOK', 'TAMAT', 'KAPAK'],
    'palindrome',
    ['palindrome']
  ),
];

// Clean 100% real English Scrabble & Mechanical Keyboard words (3-10 letters, ASCII A-Z, NO fragments)
export const LEXICON_EN: WordEntry[] = [
  // Short (3-4 letters) — 17 starting letters with >=3 words each (~140 words)
  ...makeEntries(
    [
      'APEX', 'ARCH', 'AREA', 'ATOM', 'AXIS',
      'BANG', 'BASH', 'BEAM', 'BELL', 'BOLT', 'BOOK', 'BURN', 'BYTE',
      'CAP', 'CHIP', 'CLAP', 'CLIP', 'CODE', 'COIL', 'CORE', 'CURE',
      'DASH', 'DATA', 'DESK', 'DIAL', 'DOME', 'DROP', 'DUAL', 'DUSK',
      'ECHO', 'EDGE', 'EMIT', 'EPIC', 'EXIT',
      'FAST', 'FEND', 'FIRE', 'FLIP', 'FLOW', 'FLUX', 'FOAM', 'FUSE',
      'GATE', 'GEAR', 'GLOW', 'GOLD', 'GRID', 'GRIP',
      'HACK', 'HAND', 'HEAL', 'HEAT', 'HIT', 'HOLD', 'HULL',
      'ICON', 'IDLE', 'INK', 'IRON',
      'JACK', 'JAM', 'JOLT', 'JUMP',
      'KEEP', 'KEY', 'KICK', 'KILN', 'KNOT',
      'LAMP', 'LANE', 'LASH', 'LEAD', 'LEAF', 'LINK', 'LOCK', 'LOOP', 'LUBE',
      'MAIN', 'MASK', 'MEND', 'MESH', 'MINT', 'MODE', 'MOON',
      'NAIL', 'NEON', 'NODE', 'NOON', 'NOTE',
      'PACE', 'PACK', 'PEAK', 'PING', 'PINS', 'PIPE', 'PLUG', 'PORT', 'PURE', 'PUSH',
      'RAIN', 'RAMP', 'RING', 'ROAR', 'ROCK', 'RUNE', 'RUSH',
      'SAFE', 'SCAN', 'SEAL', 'SLOT', 'SNAP', 'SPAN', 'STAR', 'STEM', 'STUN', 'SYNC',
      'TACK', 'TAPE', 'TASK', 'TECH', 'TICK', 'TILE', 'TONE', 'TRIM', 'TUNE',
      'VOLT', 'WALL', 'WARD', 'WATT', 'WAVE', 'WIND', 'WIRE', 'ZAP',
    ],
    'short',
    ['side', 'defense']
  ),
  // Standard (5-6 letters) — 17 starting letters with >=3 words each (~146 words)
  ...makeEntries(
    [
      'ACTION', 'AEGIS', 'ANCHOR', 'ARCADE', 'ARMOR', 'ARROW', 'ASSIST',
      'BEACON', 'BINARY', 'BLAZE', 'BRASS', 'BREACH', 'BRIDGE', 'BRIGHT', 'BUFFER', 'BURST',
      'CARBON', 'CASTLE', 'CHARGE', 'CHROME', 'CIPHER', 'CLACK', 'CLEAN', 'COBALT', 'COFFEE', 'COPPER', 'CRUSH', 'CUSTOM',
      'DAMAGE', 'DEFEND', 'DESIGN', 'DEVICE', 'DIRECT', 'DRIVER',
      'EFFECT', 'ENERGY', 'ENGINE', 'ESCAPE', 'EXPERT',
      'FILTER', 'FINISH', 'FLASH', 'FORGE', 'FRAME', 'FROST',
      'GASKET', 'GLOBAL', 'GUARD', 'GUIDED', 'GUSTO',
      'HAMMER', 'HANDLE', 'HAZARD', 'IMPACT', 'IGNITE', 'INPUT',
      'KERNEL', 'KEYPAD', 'KNIGHT',
      'LASER', 'LAUNCH', 'LAYOUT', 'LINEAR', 'LOCKED', 'LOGIC',
      'MAGNET', 'MANUAL', 'MASTER', 'MATRIX', 'METAL', 'MODULE', 'MOTION',
      'NICKEL', 'NOZZLE', 'NUMBER',
      'OFFSET', 'ORBIT', 'ORIGIN', 'OUTPUT', 'OXYGEN',
      'PACKET', 'PARRY', 'PHOTON', 'PISTON', 'PIXEL', 'PLATEN', 'POWER', 'PRISM', 'PROTON', 'PULSE', 'PURGE',
      'QUARK', 'QUARTZ', 'QUICK',
      'RAMPED', 'RECORD', 'REPAIR', 'RESIST', 'RETRO', 'REVERB', 'RIBBON', 'ROCKET', 'ROUTER',
      'SAFETY', 'SENSOR', 'SENTRY', 'SHADER', 'SHIELD', 'SHOCK', 'SIGNAL', 'SILICA', 'SMOOTH', 'SOCKET', 'SOLDER', 'SPARK', 'SPRING', 'STATIC', 'STEADY', 'STREAM', 'STRIKE', 'SURGE', 'SWITCH',
      'TACTIC', 'TARGET', 'THRUST', 'TIMING', 'TITAN', 'TOGGLE', 'TREMOR', 'TURBO',
      'VECTOR', 'VELVET', 'VERTEX', 'VICTOR', 'VISUAL',
      'WARDEN', 'WEIGHT', 'WIDGET', 'WIRING', 'ZENITH',
    ],
    'standard',
    ['tech', 'defense']
  ),
  // Complex (7-8 letters) — 15 starting letters with >=3 words each (~113 words)
  ...makeEntries(
    [
      'ACCURATE', 'ACTIVATE', 'ADAPTERS', 'AMPERAGE', 'ANTISLIP', 'ARTISAN',
      'BACKLASH', 'BALANCED', 'BARRIER', 'BASTION', 'BATTERY', 'BRUSHED',
      'CADENCE', 'CARRIAGE', 'CATALYST', 'CHARGING', 'CHASSIS', 'CIRCUIT', 'CLIPPING', 'COMPACT', 'COUNTER', 'CURRENT',
      'DECRYPT', 'DEFENSE', 'DEFLECT', 'DIGITAL', 'DISRUPT', 'DYNAMIC',
      'ELECTRON', 'ELEMENT', 'EMITTER', 'ENCRYPT', 'ENHANCE',
      'FEEDBACK', 'FIREWALL', 'FORTIFY', 'FRICTION',
      'GRAPHITE', 'GROUNDED', 'GUARDIAN',
      'HARDWARE', 'HARMONIC', 'HEATSINK',
      'IMPULSES', 'INCOMING', 'ISOLATOR',
      'KEYBOARD', 'KEYPRESS', 'KINETIC',
      'LATCHING', 'LIGHTING', 'LIMITERS', 'LOCKDOWN',
      'MAGNETIC', 'MODULAR', 'MOMENTUM', 'MONITOR', 'MOUNTING',
      'OBSIDIAN', 'OVERHEAT', 'OVERLOAD',
      'PLATINUM', 'POLYMER', 'PORTABLE', 'POSITION', 'PRESSURE', 'PROTOCOL',
      'QUICKLY', 'QUIETLY', 'QUARTET',
      'REACTOR', 'REBOUND', 'REFLECT', 'RESONANT', 'RESONATE', 'RESPONSE', 'ROTATION',
      'SCRAMBLE', 'SECURITY', 'SENTINEL', 'SHIELDED', 'SHORTCUT', 'SILICONE', 'SPECTRUM', 'SPINNING', 'SWITCHES', 'SYNERGY',
      'TACTILE', 'TERMINAL', 'THERMAL', 'THROTTLE', 'TITANIUM', 'TRACKING', 'TRIGGERS', 'TYPEBAR',
      'UPGRADES', 'UTILITY', 'VELOCITY', 'VERTICAL', 'VOLTAGES',
    ],
    'complex',
    ['tech']
  ),
  // Giant (9-10 letters) — 16 starting letters with >=3 words each (~87 words)
  ...makeEntries(
    [
      'ACCELERATE', 'ACTIVATION', 'ADAPTATION', 'ALIGNMENT', 'AMPLITUDE',
      'BANDWIDTH', 'BLUETOOTH', 'BREAKDOWN',
      'CALIBRATE', 'CAPACITOR', 'CENTERING', 'CONDUCTION', 'CONNECTOR', 'CONTROLLER',
      'DEFLECTION', 'DESTROYER', 'DETECTION', 'DIMENSIONS', 'DISRUPTION',
      'EFFICIENCY', 'ELECTRICAL', 'ELECTRONIC', 'ERGONOMICS',
      'FILTRATION', 'FREQUENCY', 'FUNCTIONAL',
      'GENERATION', 'GROUNDING', 'GUIDELINES',
      'HARMONICS', 'HIGHLIGHT', 'HYPERDRIVE',
      'IMPEDANCE', 'INDICATOR', 'INDUCTION', 'INTERFACE',
      'KEYBOARDS', 'KILOWATTS', 'KEYSTROKE', 'KINEMATICS',
      'MECHANICAL', 'MECHANICS', 'MICROCHIP', 'MODULATION', 'MULTILAYER',
      'OPERATIONS', 'OSCILLATOR', 'OVERCLOCK', 'OVERDRIVE',
      'PERCUSSION', 'PRECISION', 'PROCESSOR', 'PROTECTION',
      'QUICKSTEP', 'QUOTATION', 'QUADRANT', /*8*/
      'REACTIONAL', 'REGULATION', 'RESISTANCE', 'RESONANCE', 'RESPONSIVE',
      'SHOCKPROOF', 'SHOCKWAVE', 'STABILIZE', 'STABILIZER', 'STRUCTURE', 'SUPPRESSOR',
      'TECHNOLOGY', 'THERMOSTAT', 'TRANSDUCER', 'TRANSISTOR', 'TURBULENCE', 'TYPEWRITER',
    ].filter((w) => w !== 'QUADRANT'),
    'giant',
    ['tech']
  ),
  // Palindromes (4-6 letters, distinct from other tiers)
  ...makeEntries(
    ['RADAR', 'LEVEL', 'ROTOR', 'KAYAK', 'CIVIC', 'STATS', 'TENET', 'REFER', 'MADAM', 'SOLOS', 'MINIM', 'SAGAS'],
    'palindrome',
    ['palindrome']
  ),
];

export function getLexicon(lang: Language, league: LeagueId = 'standard'): WordEntry[] {
  const base = lang === 'id' ? LEXICON_ID : LEXICON_EN;
  if (league === 'beginner') {
    return base.filter((w) => w.word.length >= 3 && w.word.length <= 5);
  }
  if (league === 'standard') {
    return base.filter((w) => w.word.length >= 4 && w.word.length <= 7);
  }
  return base;
}

let uidCounter = 1;
export function nextCardUid(): string {
  uidCounter += 1;
  return `wc_${Date.now().toString(36)}_${uidCounter}`;
}

function pickUnique(
  pool: WordEntry[],
  count: number,
  exclude: Set<string>,
  rng: () => number = Math.random
): WordEntry[] {
  const available = pool.filter((e) => !exclude.has(e.word));
  const shuffled = [...available];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const picked: WordEntry[] = [];
  for (const item of shuffled) {
    if (picked.length >= count) break;
    exclude.add(item.word);
    picked.push(item);
  }
  return picked;
}

/**
 * Starter Deck Composition (18 Cards) scaled strictly by League word-length bounds
 */
export function buildStarterDeck(
  lang: Language,
  league: LeagueId = 'standard',
  rng: () => number = Math.random
): WordCard[] {
  const pool = getLexicon(lang, league);
  const used = new Set<string>();

  if (league === 'beginner') {
    const shorts = pickUnique(
      pool.filter((w) => w.tier === 'short'),
      11,
      used,
      rng
    );
    const fiveLetters = pickUnique(
      pool.filter((w) => w.tier === 'standard' && w.word.length <= 5),
      6,
      used,
      rng
    );
    const palindromes = pickUnique(
      pool.filter((w) => w.tier === 'palindrome' && w.word.length <= 5),
      1,
      used,
      rng
    );
    return [...shorts, ...fiveLetters, ...palindromes].map((entry) => ({
      uid: nextCardUid(),
      word: entry.word,
      tier: entry.tier,
      enhancement: null,
      clip: null,
    }));
  }

  if (league === 'standard') {
    const shorts = pickUnique(
      pool.filter((w) => w.tier === 'short'),
      6,
      used,
      rng
    );
    const standards = pickUnique(
      pool.filter((w) => w.tier === 'standard'),
      8,
      used,
      rng
    );
    const complexes = pickUnique(
      pool.filter((w) => w.tier === 'complex'),
      3,
      used,
      rng
    );
    const palindromes = pickUnique(
      pool.filter((w) => w.tier === 'palindrome'),
      1,
      used,
      rng
    );
    return [...shorts, ...standards, ...complexes, ...palindromes].map((entry) => ({
      uid: nextCardUid(),
      word: entry.word,
      tier: entry.tier,
      enhancement: null,
      clip: null,
    }));
  }

  // Pro League
  const shorts = pickUnique(
    pool.filter((w) => w.tier === 'short'),
    5,
    used,
    rng
  );
  const standards = pickUnique(
    pool.filter((w) => w.tier === 'standard'),
    6,
    used,
    rng
  );
  const complexes = pickUnique(
    pool.filter((w) => w.tier === 'complex' || w.tier === 'giant'),
    6,
    used,
    rng
  );
  const palindromes = pickUnique(
    pool.filter((w) => w.tier === 'palindrome'),
    1,
    used,
    rng
  );

  return [...shorts, ...standards, ...complexes, ...palindromes].map((entry) => ({
    uid: nextCardUid(),
    word: entry.word,
    tier: entry.tier,
    enhancement: null,
    clip: null,
  }));
}

export function drawRandomCuratedWords(
  lang: Language,
  count: number,
  excludeWords: string[] = [],
  league: LeagueId = 'standard',
  rng: () => number = Math.random
): WordCard[] {
  const pool = getLexicon(lang, league);
  const exclude = new Set(excludeWords);
  const candidates =
    league === 'beginner'
      ? pool
      : pool.filter(
          (w) =>
            w.tier === 'complex' ||
            w.tier === 'giant' ||
            w.tier === 'palindrome' ||
            w.tier === 'standard'
        );
  const picked = pickUnique(candidates.length > 0 ? candidates : pool, count, exclude, rng);
  return picked.map((entry) => ({
    uid: nextCardUid(),
    word: entry.word,
    tier: entry.tier,
    enhancement: null,
    clip: null,
  }));
}
