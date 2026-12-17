import { Language, LearnedVocabWord, VocabPartOfSpeech } from '../types/game';
import { LEXICON_EN, LEXICON_ID } from './lexicon';

export interface VocabGlossEntry {
  pos: VocabPartOfSpeech;
  meaning: Record<Language, string>;
  translation: string;
}

/**
 * Curated Bilingual Vocabulary Glosses mapped 1:1 to real words inside LEXICON_ID & LEXICON_EN.
 * Used for post-match Word Vault discovery & Typing Practice Mode 6 (Kosa Kata & Arti).
 */
export const VOCAB_GLOSS: Record<string, VocabGlossEntry> = {
  // === SHARED / PALINDROME / TECH ===
  RADAR: {
    pos: 'n',
    meaning: {
      id: 'Sistem deteksi objek jarak jauh memakai gelombang radio.',
      en: 'Detection system using radio waves to find range and velocity.',
    },
    translation: 'Radar',
  },
  LEVEL: {
    pos: 'n',
    meaning: {
      id: 'Tingkatan posisi, tahap permainan, atau bidang datar sejajar.',
      en: 'A horizontal plane, degree of rank, or stage of progression.',
    },
    translation: 'Tingkat / Level',
  },
  ROTOR: {
    pos: 'n',
    meaning: {
      id: 'Bagian berputar pada mesin, turbin, atau motor listrik.',
      en: 'The rotating hub or moving assembly inside a motor or turbine.',
    },
    translation: 'Rotor / Pemutar',
  },
  KAYAK: {
    pos: 'n',
    meaning: {
      id: 'Perahu ramping bertutup yang digerakkan dayung bermata dua.',
      en: 'Narrow watercraft propelled with a double-bladed paddle.',
    },
    translation: 'Kayak',
  },
  MINIM: {
    pos: 'adj',
    meaning: {
      id: 'Sangat sedikit, terbatas, atau sekadar mencukupi batas terendah.',
      en: 'Extremely small, sparse, or barely sufficient in amount.',
    },
    translation: 'Minimal / Sedikit',
  },
  DIGITAL: {
    pos: 'adj',
    meaning: {
      id: 'Berhubungan dengan angka biner, data komputer, atau sinyal elektronik diskrit.',
      en: 'Representing or processing data as discrete binary electronic signals.',
    },
    translation: 'Digital',
  },
  DIAGRAM: {
    pos: 'n',
    meaning: {
      id: 'Gambar skematis untuk menjelaskan struktur, alur, atau hubungan data.',
      en: 'Simplified schematic drawing showing structure, steps, or data flow.',
    },
    translation: 'Diagram / Bagan',
  },
  DIPLOMA: {
    pos: 'n',
    meaning: {
      id: 'Sertifikat resmi kelulusan atau kualifikasi keahlian tertentu.',
      en: 'Official certificate recognizing completion of an academic or technical course.',
    },
    translation: 'Ijazah / Diploma',
  },
  DRAMA: {
    pos: 'n',
    meaning: {
      id: 'Kisah konflik emosional atau pertunjukan teater penuh ketegangan.',
      en: 'Theatrical play or intense situation filled with emotional conflict.',
    },
    translation: 'Drama / Sandiwara',
  },
  ELITE: {
    pos: 'adj',
    meaning: {
      id: 'Kelompok unggulan dengan keahlian atau performa di atas rata-rata.',
      en: 'Select high-tier group recognized for superior skill or performance.',
    },
    translation: 'Elit / Unggulan',
  },
  FESTIVAL: {
    pos: 'n',
    meaning: {
      id: 'Perayaan meriah atau pekan budaya yang digelar secara berkala.',
      en: 'Organized celebration or series of performances and cultural events.',
    },
    translation: 'Festival / Pesta Rakyat',
  },
  FORMULA: {
    pos: 'n',
    meaning: {
      id: 'Rumusan ringkas atau aturan baku untuk menghitung dan memecahkan masalah.',
      en: 'Established mathematical rule or precise recipe for a solution.',
    },
    translation: 'Rumus / Formula',
  },
  GLOBAL: {
    pos: 'adj',
    meaning: {
      id: 'Mencakup seluruh dunia atau berlaku menyeluruh tanpa batas lokal.',
      en: 'Relating to the entire world or applying across a whole system.',
    },
    translation: 'Global / Mendunia',
  },
  KARATE: {
    pos: 'n',
    meaning: {
      id: 'Seni bela diri asal Okinawa yang mengandalkan pukulan dan tangkisan tangan kosong.',
      en: 'Unarmed martial art focusing on precise strikes, blocks, and stance.',
    },
    translation: 'Karate',
  },
  MODULAR: {
    pos: 'adj',
    meaning: {
      id: 'Tersusun atas bagian terpisah yang mudah diganti atau dirakit ulang.',
      en: 'Constructed from standardized units for easy swapping or upgrades.',
    },
    translation: 'Modular / Terpasang Lepas',
  },
  MONITOR: {
    pos: 'n',
    meaning: {
      id: 'Layar penampil visual atau aktivitas memantau kondisi sistem secara langsung.',
      en: 'Display screen or device used to observe live system status.',
    },
    translation: 'Monitor / Pemantau',
  },
  PLATFORM: {
    pos: 'n',
    meaning: {
      id: 'Wadah dasar perangkat keras atau lunak tempat aplikasi berjalan.',
      en: 'Foundational hardware or software environment supporting applications.',
    },
    translation: 'Platform / Landasan',
  },
  ROBOT: {
    pos: 'n',
    meaning: {
      id: 'Mesin terprogram yang mampu menjalankan tugas fisik secara otomatis.',
      en: 'Programmable machine capable of carrying out automated tasks.',
    },
    translation: 'Robot',
  },
  ORBIT: {
    pos: 'n',
    meaning: {
      id: 'Lintasan melengkung benda langit atau satelit mengelilingi pusat gravitasi.',
      en: 'Curved gravitational path of an object around a planet or star.',
    },
    translation: 'Orbit / Garis Edar',
  },
  TRANSISTOR: {
    pos: 'n',
    meaning: {
      id: 'Komponen semikonduktor untuk memperkuat atau menyakelarkan sinyal listrik.',
      en: 'Semiconductor component used to amplify or switch electronic signals.',
    },
    translation: 'Transistor',
  },
  DIAGNOSIS: {
    pos: 'n',
    meaning: {
      id: 'Penentuan jenis gangguan atau penyakit berdasarkan pemeriksaan gejala.',
      en: 'Identification of the exact cause of a fault or illness by analysis.',
    },
    translation: 'Diagnosis / Penentuan Masalah',
  },

  // === INDONESIAN LEXICON ===
  ADAPTASI: {
    pos: 'n',
    meaning: {
      id: 'Penyesuaian diri terhadap lingkungan, aturan, atau tantangan baru.',
      en: 'Process of adjusting to new conditions, tools, or challenges.',
    },
    translation: 'Adaptation',
  },
  AKURASI: {
    pos: 'n',
    meaning: {
      id: 'Tingkat ketepatan dan kecermatan tanpa kesalahan dalam mengeksekusi tugas.',
      en: 'Degree of precision and correctness free of errors.',
    },
    translation: 'Accuracy',
  },
  ALFABET: {
    pos: 'n',
    meaning: {
      id: 'Sistem aksara tersusun dari urutan huruf standar suatu bahasa.',
      en: 'Standardized set of letters used to write a language.',
    },
    translation: 'Alphabet',
  },
  ANALISIS: {
    pos: 'n',
    meaning: {
      id: 'Penyelidikan mendalam terhadap suatu unsur untuk memahami pola dan penyebabnya.',
      en: 'Detailed examination of elements to uncover patterns and causes.',
    },
    translation: 'Analysis',
  },
  ANGGARAN: {
    pos: 'n',
    meaning: {
      id: 'Rencana alokasi dana dan perkiraan biaya untuk suatu kegiatan.',
      en: 'Planned estimate and allocation of funds for a period.',
    },
    translation: 'Budget',
  },
  ANGKASA: {
    pos: 'n',
    meaning: {
      id: 'Ruang luas di atas atmosfer bumi atau langit raya.',
      en: 'Vast sky or outer space beyond Earth’s atmosphere.',
    },
    translation: 'Sky / Outer Space',
  },
  ANUGERAH: {
    pos: 'n',
    meaning: {
      id: 'Pemberian berharga atau karunia istimewa dari pihak yang lebih tinggi.',
      en: 'Gracious gift, honor, or blessing bestowed upon someone.',
    },
    translation: 'Grace / Gift',
  },
  ARSITEK: {
    pos: 'n',
    meaning: {
      id: 'Ahli perancang struktur bangunan, tata ruang, atau sistem kompleks.',
      en: 'Specialist who designs buildings, spaces, or complex systems.',
    },
    translation: 'Architect',
  },
  ATMOSFER: {
    pos: 'n',
    meaning: {
      id: 'Lapisan gas pelindung planet atau suasana rasa di suatu ruangan.',
      en: 'Gaseous envelope surrounding a planet or prevailing mood of a place.',
    },
    translation: 'Atmosphere',
  },
  BATERAI: {
    pos: 'n',
    meaning: {
      id: 'Penyimpan energi kimia yang diubah menjadi arus listrik searah.',
      en: 'Cell or pack storing chemical energy to deliver electrical power.',
    },
    translation: 'Battery',
  },
  BENGKEL: {
    pos: 'n',
    meaning: {
      id: 'Tempat merakit, menyetel, dan memperbaiki perkakas atau perangkat.',
      en: 'Workshop where tools, machines, or keyboards are tuned and repaired.',
    },
    translation: 'Workshop',
  },
  BENTENG: {
    pos: 'n',
    meaning: {
      id: 'Bangunan pertahanan kokoh untuk menahan serangan musuh.',
      en: 'Fortified stronghold built to defend against attacks.',
    },
    translation: 'Fortress / Bastion',
  },
  CADANGAN: {
    pos: 'n',
    meaning: {
      id: 'Persediaan ekstra yang disimpan untuk keadaan darurat atau pengganti.',
      en: 'Backup stock held in reserve for emergencies or replacement.',
    },
    translation: 'Reserve / Backup',
  },
  DEFINISI: {
    pos: 'n',
    meaning: {
      id: 'Pernyataan ringkas yang menjelaskan batas makna sebuah istilah.',
      en: 'Exact statement explaining the meaning and scope of a term.',
    },
    translation: 'Definition',
  },
  DERAJAT: {
    pos: 'n',
    meaning: {
      id: 'Satuan ukur sudut, suhu, atau tingkatan martabat.',
      en: 'Unit of measurement for angles, temperature, or rank.',
    },
    translation: 'Degree',
  },
  DERMAWAN: {
    pos: 'adj',
    meaning: {
      id: 'Bersifat murah hati dan suka membantu sesama tanpa pamrih.',
      en: 'Generous and willing to give resources freely to others.',
    },
    translation: 'Generous',
  },
  DETEKSI: {
    pos: 'n',
    meaning: {
      id: 'Upaya menemukan atau menangkap sinyal keberadaan sesuatu yang tersembunyi.',
      en: 'Action of noticing or discovering hidden signals or faults.',
    },
    translation: 'Detection',
  },
  DIAMETER: {
    pos: 'n',
    meaning: {
      id: 'Garis lurus melintasi titik pusat yang menghubungkan dua sisi lingkaran.',
      en: 'Straight line passing through the center of a circle side to side.',
    },
    translation: 'Diameter',
  },
  DINAMIKA: {
    pos: 'n',
    meaning: {
      id: 'Gerak kekuatan yang terus berubah dan memicu perkembangan aktif.',
      en: 'Forces or patterns of constant change and energetic interaction.',
    },
    translation: 'Dynamics',
  },
  DINAMIS: {
    pos: 'adj',
    meaning: {
      id: 'Penuh semangat, lincah, dan cepat menyesuaikan diri terhadap perubahan.',
      en: 'Characterized by continuous energy, motion, and adaptability.',
    },
    translation: 'Dynamic',
  },
  DISIPLIN: {
    pos: 'n',
    meaning: {
      id: 'Kepatuhan konsisten terhadap aturan, latihan, dan pengendalian diri.',
      en: 'Consistent self-control and adherence to structured practice.',
    },
    translation: 'Discipline',
  },
  DOKUMEN: {
    pos: 'n',
    meaning: {
      id: 'Catatan tertulis atau berkas digital resmi sebagai bukti dan referensi.',
      en: 'Written or digital record providing official proof or information.',
    },
    translation: 'Document',
  },
  DOMINAN: {
    pos: 'adj',
    meaning: {
      id: 'Paling menonjol, kuat, dan berpengaruh di antara unsur lainnya.',
      en: 'Most influential, prominent, or commanding within a group.',
    },
    translation: 'Dominant',
  },
  EFEKTIF: {
    pos: 'adj',
    meaning: {
      id: 'Mampu membawa hasil sesuai sasaran yang diinginkan secara nyata.',
      en: 'Successful in producing the intended or desired result.',
    },
    translation: 'Effective',
  },
  EFISIEN: {
    pos: 'adj',
    meaning: {
      id: 'Tepat guna tanpa membuang waktu, tenaga, maupun biaya berlebih.',
      en: 'Achieving maximum output with minimum wasted time or effort.',
    },
    translation: 'Efficient',
  },
  EKONOMI: {
    pos: 'n',
    meaning: {
      id: 'Pengaturan produksi, distribusi, dan pemanfaatan sumber daya serta dana.',
      en: 'Management and system of producing, trading, and allocating wealth.',
    },
    translation: 'Economy',
  },
  EKSPRESI: {
    pos: 'n',
    meaning: {
      id: 'Pengungkapan pikiran atau perasaan lewat raut wajah, kata, atau karya.',
      en: 'Conveyance of thought or emotion through words, tone, or art.',
    },
    translation: 'Expression',
  },
  ELEKTRON: {
    pos: 'n',
    meaning: {
      id: 'Partikel subatom bermuatan listrik negatif yang mengalirkan arus.',
      en: 'Negatively charged subatomic particle carrying electric current.',
    },
    translation: 'Electron',
  },
  ELEVASI: {
    pos: 'n',
    meaning: {
      id: 'Ketinggian suatu titik di atas permukaan laut atau sudut kemiringan.',
      en: 'Height above a reference level or vertical tilt angle.',
    },
    translation: 'Elevation',
  },
  ESENSIAL: {
    pos: 'adj',
    meaning: {
      id: 'Sangat mendasar dan mutlak diperlukan agar sistem berfungsi.',
      en: 'Absolutely necessary; forming the core essence of something.',
    },
    translation: 'Essential',
  },
  ESTETIKA: {
    pos: 'n',
    meaning: {
      id: 'Nilai keindahan visual, harmoni warna, dan kepekaan rasa seni.',
      en: 'Principles concerned with visual beauty, taste, and harmony.',
    },
    translation: 'Aesthetics',
  },
  EVALUASI: {
    pos: 'n',
    meaning: {
      id: 'Penilaian menyeluruh terhadap hasil kerja guna perbaikan berikutnya.',
      en: 'Systematic assessment of results to guide future improvement.',
    },
    translation: 'Evaluation',
  },
  EVOLUSI: {
    pos: 'n',
    meaning: {
      id: 'Perubahan dan penyempurnaan bertahap dari generasi ke generasi.',
      en: 'Gradual development and refinement over successive stages.',
    },
    translation: 'Evolution',
  },
  FENOMENA: {
    pos: 'n',
    meaning: {
      id: 'Gejala atau kejadian luar biasa yang dapat diamati secara nyata.',
      en: 'Observable occurrence or remarkable event worthy of study.',
    },
    translation: 'Phenomenon',
  },
  FILSAFAT: {
    pos: 'n',
    meaning: {
      id: 'Kajian mendalam tentang hakikat pengetahuan, kebenaran, dan nilai hidup.',
      en: 'Deep inquiry into fundamental truths, knowledge, and reasoning.',
    },
    translation: 'Philosophy',
  },
  GALAKSI: {
    pos: 'n',
    meaning: {
      id: 'Gugusan raksasa miliaran bintang, debu kosmik, dan gravitasi.',
      en: 'Vast gravitationally bound system of billions of stars and dust.',
    },
    translation: 'Galaxy',
  },
  GARANSI: {
    pos: 'n',
    meaning: {
      id: 'Jaminan resmi perbaikan atau penggantian produk bila terjadi cacat.',
      en: 'Written assurance guaranteeing repair or replacement if faulty.',
    },
    translation: 'Warranty',
  },
  GEMILANG: {
    pos: 'adj',
    meaning: {
      id: 'Bercahaya terang atau meraih pencapaian yang sangat cemerlang.',
      en: 'Radiant, splendid, or marked by outstanding triumph.',
    },
    translation: 'Brilliant / Glorious',
  },
  GENERASI: {
    pos: 'n',
    meaning: {
      id: 'Angkatan seangkatan usia atau versi pembaruan perangkat keras.',
      en: 'Cohort born around the same era or a hardware iteration tier.',
    },
    translation: 'Generation',
  },
  GEOGRAFI: {
    pos: 'n',
    meaning: {
      id: 'Ilmu yang mempelajari bentang alam, iklim, dan persebaran wilayah.',
      en: 'Study of physical landforms, climate, and spatial regions.',
    },
    translation: 'Geography',
  },
  GEOLOGI: {
    pos: 'n',
    meaning: {
      id: 'Ilmu tentang komposisi batuan, lapisan tanah, dan sejarah kerak bumi.',
      en: 'Science examining Earth’s solid rocks, strata, and mineral history.',
    },
    translation: 'Geology',
  },
  HARMONI: {
    pos: 'n',
    meaning: {
      id: 'Keselarasan paduan nada, warna, atau unsur yang terasa nyaman.',
      en: 'Pleasing agreement and balance among sounds, colors, or parts.',
    },
    translation: 'Harmony',
  },
  HISTORIS: {
    pos: 'adj',
    meaning: {
      id: 'Bersifat penting dan bernilai sejarah panjang untuk dikenang.',
      en: 'Having great significance in recorded history.',
    },
    translation: 'Historic',
  },
  IMAJINER: {
    pos: 'adj',
    meaning: {
      id: 'Hanya ada dalam bayangan pikiran atau rancangan konseptual.',
      en: 'Existing solely in the mind or conceptual imagination.',
    },
    translation: 'Imaginary',
  },
  INDIKASI: {
    pos: 'n',
    meaning: {
      id: 'Petunjuk awal atau tanda yang mengarah pada suatu kesimpulan.',
      en: 'Early sign or signal pointing toward a condition or outcome.',
    },
    translation: 'Indication',
  },
  INDIVIDU: {
    pos: 'n',
    meaning: {
      id: 'Satu pribadi tunggal atau satuan terkecil yang berdiri sendiri.',
      en: 'Single distinct person or standalone unit.',
    },
    translation: 'Individual',
  },
  INOVASI: {
    pos: 'n',
    meaning: {
      id: 'Penciptaan ide, metode, atau perangkat baru yang lebih efektif.',
      en: 'Introduction of original ideas, methods, or improved devices.',
    },
    translation: 'Innovation',
  },
  INOVATIF: {
    pos: 'adj',
    meaning: {
      id: 'Bersifat memelopori pembaruan kreatif dan solusi segar.',
      en: 'Featuring new, creative methods or original solutions.',
    },
    translation: 'Innovative',
  },
  INSPEKSI: {
    pos: 'n',
    meaning: {
      id: 'Pemeriksaan teliti untuk memastikan mutu dan kelayakan kerja.',
      en: 'Careful examination to verify quality and safety standards.',
    },
    translation: 'Inspection',
  },
  INSTING: {
    pos: 'n',
    meaning: {
      id: 'Naluri alami atau reaksi refleks cepat tanpa berpikir panjang.',
      en: 'Innate impulse or rapid intuitive response without hesitation.',
    },
    translation: 'Instinct',
  },
  INTENSIF: {
    pos: 'adj',
    meaning: {
      id: 'Dilakukan dengan konsentrasi penuh, bersungguh-sungguh, dan beruntun.',
      en: 'Concentrated, thorough, and sustained at high effort.',
    },
    translation: 'Intensive',
  },
  INTUISI: {
    pos: 'n',
    meaning: {
      id: 'Kemampuan memahami sesuatu secara cepat lewat kepekaan batin.',
      en: 'Immediate understanding gained instinctively without conscious proof.',
    },
    translation: 'Intuition',
  },
  ISOLASI: {
    pos: 'n',
    meaning: {
      id: 'Pemisahan atau penyekatan untuk meredam getaran, suara, atau arus.',
      en: 'Separation or shielding to block noise, heat, or electrical contact.',
    },
    translation: 'Isolation / Insulation',
  },
  ISYARAT: {
    pos: 'n',
    meaning: {
      id: 'Tanda pengenal berupa bunyi, kedipan lampu, atau gerak tangan.',
      en: 'Signal conveyed by gesture, sound pulse, or indicator light.',
    },
    translation: 'Signal / Cue',
  },
  JARINGAN: {
    pos: 'n',
    meaning: {
      id: 'Sistem tautan antarsimpul untuk mengalirkan data atau komunikasi.',
      en: 'Interconnected web of nodes exchanging data or signals.',
    },
    translation: 'Network',
  },
  KARAKTER: {
    pos: 'n',
    meaning: {
      id: 'Sifat khas, watak pribadi, atau simbol huruf pada layar.',
      en: 'Distinctive traits of personality or a printed letter symbol.',
    },
    translation: 'Character',
  },
  KARISMA: {
    pos: 'n',
    meaning: {
      id: 'Daya tarik wibawa alami yang memikat perhatian banyak orang.',
      en: 'Compelling personal charm that inspires respect and loyalty.',
    },
    translation: 'Charisma',
  },
  KATEGORI: {
    pos: 'n',
    meaning: {
      id: 'Kelompok penggolongan menurut ciri atau fungsi yang sejenis.',
      en: 'Class or division grouping items with shared traits.',
    },
    translation: 'Category',
  },
  KEAHLIAN: {
    pos: 'n',
    meaning: {
      id: 'Kemahiran khusus hasil latihan tekun dan pengalaman lapangan.',
      en: 'Mastery or specialized skill sharpened through practice.',
    },
    translation: 'Expertise',
  },
  KENDALI: {
    pos: 'n',
    meaning: {
      id: 'Kemampuan mengatur arah, kecepatan, dan kestabilan sistem.',
      en: 'Authority and precision to steer or regulate a system.',
    },
    translation: 'Control',
  },
  KERANGKA: {
    pos: 'n',
    meaning: {
      id: 'Rancangan garis besar atau rangka penyangga utama sebuah struktur.',
      en: 'Supporting chassis or structural outline holding parts together.',
    },
    translation: 'Framework / Chassis',
  },
  KHASIAT: {
    pos: 'n',
    meaning: {
      id: 'Manfaat khusus atau daya guna penyembuh pada suatu bahan.',
      en: 'Beneficial property or restorative potency of a substance.',
    },
    translation: 'Efficacy / Benefit',
  },
  KOLEKTIF: {
    pos: 'adj',
    meaning: {
      id: 'Dilakukan bersama-sama sebagai satu tim atau gabungan kekuatan.',
      en: 'Done jointly by people acting together as a unified team.',
    },
    translation: 'Collective',
  },
  KOMPETEN: {
    pos: 'adj',
    meaning: {
      id: 'Memiliki kecakapan memadai dan layak dipercaya menangani tugas.',
      en: 'Having the necessary skill and knowledge to perform reliably.',
    },
    translation: 'Competent',
  },
  KOMPLEKS: {
    pos: 'adj',
    meaning: {
      id: 'Terdiri atas banyak komponen yang saling terhubung secara rumit.',
      en: 'Consisting of many interconnected and intricate parts.',
    },
    translation: 'Complex',
  },
  KOMPONEN: {
    pos: 'n',
    meaning: {
      id: 'Bagian penyusun penting yang membentuk satu perangkat utuh.',
      en: 'Essential constituent part of a larger machine or system.',
    },
    translation: 'Component',
  },
  KOMPUTER: {
    pos: 'n',
    meaning: {
      id: 'Mesin pengolah data digital yang menjalankan instruksi terprogram.',
      en: 'Electronic device that processes data according to instructions.',
    },
    translation: 'Computer',
  },
  KONEKSI: {
    pos: 'n',
    meaning: {
      id: 'Hubungan tautan kabel maupun nirkabel antarperangkat.',
      en: 'Link or bond joining devices, networks, or ideas.',
    },
    translation: 'Connection',
  },
  KONKRIT: {
    pos: 'adj',
    meaning: {
      id: 'Nyata, terukur jelas, dan dapat dirasakan langsung oleh indra.',
      en: 'Tangible, specific, and grounded in observable reality.',
    },
    translation: 'Concrete / Tangible',
  },
  KONTEKS: {
    pos: 'n',
    meaning: {
      id: 'Situasi latar yang membantu menjelaskan makna tepat suatu kata.',
      en: 'Surrounding circumstances that clarify the exact meaning.',
    },
    translation: 'Context',
  },
  KONTINU: {
    pos: 'adj',
    meaning: {
      id: 'Berlangsung terus-menerus secara berkesinambungan tanpa terputus.',
      en: 'Continuing steadily without interruption or sudden breaks.',
    },
    translation: 'Continuous',
  },
  KONTRAK: {
    pos: 'n',
    meaning: {
      id: 'Perjanjian mengikat antara dua pihak dengan syarat dan imbalan.',
      en: 'Binding agreement defining mutual obligations and rewards.',
    },
    translation: 'Contract',
  },
  KONTROL: {
    pos: 'n',
    meaning: {
      id: 'Pengawasan dan pengaturan presisi agar performa tetap terjaga.',
      en: 'Regulation and steady oversight over speed or accuracy.',
    },
    translation: 'Control',
  },
  KREATIF: {
    pos: 'adj',
    meaning: {
      id: 'Memiliki daya cipta tinggi untuk melahirkan kombinasi baru.',
      en: 'Skilled at generating original ideas and inventive solutions.',
    },
    translation: 'Creative',
  },
  KRITERIA: {
    pos: 'n',
    meaning: {
      id: 'Ukuran standar yang menjadi dasar penilaian atau seleksi.',
      en: 'Standard principle by which something is judged or selected.',
    },
    translation: 'Criteria',
  },
  KUALITAS: {
    pos: 'n',
    meaning: {
      id: 'Tingkat mutu, ketahanan, dan keunggulan suatu barang atau hasil.',
      en: 'Standard of excellence, durability, and craftsmanship.',
    },
    translation: 'Quality',
  },
  LANDASAN: {
    pos: 'n',
    meaning: {
      id: 'Dasar pijakan kuat yang menopang seluruh sistem atau prinsip.',
      en: 'Solid base or runway supporting operations and principles.',
    },
    translation: 'Foundation',
  },
  LELUASA: {
    pos: 'adj',
    meaning: {
      id: 'Bebas bergerak leluasa tanpa hambatan sempit.',
      en: 'Unrestricted, spacious, and free to move with ease.',
    },
    translation: 'Unrestricted / Free',
  },
  LESTARI: {
    pos: 'adj',
    meaning: {
      id: 'Tetap terpelihara baik dan bertahan awet dalam jangka panjang.',
      en: 'Enduring, well-preserved, and sustainable over time.',
    },
    translation: 'Sustainable / Enduring',
  },
  MAESTRO: {
    pos: 'n',
    meaning: {
      id: 'Empu atau ahli papan atas dengan penguasaan teknik luar biasa.',
      en: 'Distinguished master of an art or demanding technical craft.',
    },
    translation: 'Maestro / Master',
  },
  MAGNETIK: {
    pos: 'adj',
    meaning: {
      id: 'Memiliki sifat medan magnet untuk menarik atau mendeteksi gerak switch.',
      en: 'Operating via magnetic fields, as in Hall-effect switches.',
    },
    translation: 'Magnetic',
  },
  MAJEMUK: {
    pos: 'adj',
    meaning: {
      id: 'Terdiri atas beragam unsur berbeda yang berpadu menjadi satu.',
      en: 'Composed of multiple varied elements forming a rich whole.',
    },
    translation: 'Compound / Plural',
  },
  MANDIRI: {
    pos: 'adj',
    meaning: {
      id: 'Mampu berdiri dan mengambil keputusan sendiri tanpa bergantung.',
      en: 'Self-reliant and capable of operating independently.',
    },
    translation: 'Independent',
  },
  MARTABAT: {
    pos: 'n',
    meaning: {
      id: 'Harga diri dan kehormatan yang dijaga melalui sikap terpuji.',
      en: 'Inherent dignity and honor upheld through integrity.',
    },
    translation: 'Dignity',
  },
  MATERIAL: {
    pos: 'n',
    meaning: {
      id: 'Bahan baku pembentuk fisik seperti aluminium, resin, atau kain.',
      en: 'Physical matter or substance from which hardware is built.',
    },
    translation: 'Material',
  },
  MEKANIK: {
    pos: 'n',
    meaning: {
      id: 'Teknisi ahli perakitan mesin maupun sistem mekanis presisi.',
      en: 'Skilled technician who builds, tunes, and repairs mechanical gear.',
    },
    translation: 'Mechanic',
  },
  MOTIVASI: {
    pos: 'n',
    meaning: {
      id: 'Dorongan kuat dari dalam diri untuk meraih target dan berprestasi.',
      en: 'Internal drive or enthusiasm pushing toward a goal.',
    },
    translation: 'Motivation',
  },
  NAVIGASI: {
    pos: 'n',
    meaning: {
      id: 'Teknik menentukan posisi dan mengarahkan lintasan menuju tujuan.',
      en: 'Process of determining position and plotting a clear course.',
    },
    translation: 'Navigation',
  },
  OKSIGEN: {
    pos: 'n',
    meaning: {
      id: 'Unsur gas vital penopang pernapasan dan pembakaran energi.',
      en: 'Essential chemical element sustaining respiration and energy.',
    },
    translation: 'Oxygen',
  },
  OPTIMAL: {
    pos: 'adj',
    meaning: {
      id: 'Paling baik, paling menguntungkan, dan mencapai titik puncak performa.',
      en: 'Best or most favorable level of efficiency and output.',
    },
    translation: 'Optimal',
  },
  OTOMATIS: {
    pos: 'adj',
    meaning: {
      id: 'Bekerja sendiri mengikuti mekanisme tanpa kendali manual terus-menerus.',
      en: 'Operating independently via preset logic without manual control.',
    },
    translation: 'Automatic',
  },
  PARALEL: {
    pos: 'adj',
    meaning: {
      id: 'Sejajar berdampingan atau berjalan serentak pada waktu yang sama.',
      en: 'Side-by-side in alignment or executing simultaneously.',
    },
    translation: 'Parallel',
  },
  PARTIKEL: {
    pos: 'n',
    meaning: {
      id: 'Butiran materi sangat kecil yang menyusun benda atau percikan visual.',
      en: 'Tiny localized speck of matter or glowing visual spark.',
    },
    translation: 'Particle',
  },
  PEDOMAN: {
    pos: 'n',
    meaning: {
      id: 'Kumpulan petunjuk acuan agar langkah tetap terarah dan benar.',
      en: 'Reference guide or compass setting the right standard.',
    },
    translation: 'Guideline / Handbook',
  },
  PELOPOR: {
    pos: 'n',
    meaning: {
      id: 'Perintis jalan yang membuka terobosan pertama di bidangnya.',
      en: 'Pioneer who breaks new ground ahead of others.',
    },
    translation: 'Pioneer',
  },
  PELUANG: {
    pos: 'n',
    meaning: {
      id: 'Kesempatan emas atau celah strategis untuk meraih keunggulan.',
      en: 'Favorable opening or probability of achieving success.',
    },
    translation: 'Opportunity',
  },
  PEREDAM: {
    pos: 'n',
    meaning: {
      id: 'Lapisan busa atau karet untuk melembutkan pantulan suara dan getaran.',
      en: 'Foam or acoustic layer engineered to dampen harsh vibration.',
    },
    translation: 'Dampener',
  },
  PERISAI: {
    pos: 'n',
    meaning: {
      id: 'Pelindung tangguh yang menangkis serangan atau kerusakan langsung.',
      en: 'Protective barrier that absorbs or deflects incoming hits.',
    },
    translation: 'Shield',
  },
  PERKAKAS: {
    pos: 'n',
    meaning: {
      id: 'Alat kerja seperti obeng, pinset, dan pencabut switch untuk merakit.',
      en: 'Hand tools and implements used for building and maintenance.',
    },
    translation: 'Tools / Hardware',
  },
  PIRANTI: {
    pos: 'n',
    meaning: {
      id: 'Perangkat atau instrumen pendukung untuk menyelesaikan suatu operasi.',
      en: 'Instrument, module, or utility designed for a task.',
    },
    translation: 'Apparatus / Device',
  },
  POTENSI: {
    pos: 'n',
    meaning: {
      id: 'Kemampuan terpendam yang siap dikembangkan menjadi kekuatan nyata.',
      en: 'Latent capability ready to be developed into real output.',
    },
    translation: 'Potential',
  },
  PREDIKSI: {
    pos: 'n',
    meaning: {
      id: 'Perkiraan cermat mengenai kejadian berikutnya berdasar pola data.',
      en: 'Informed forecast of future outcomes based on patterns.',
    },
    translation: 'Prediction',
  },
  PRESTASI: {
    pos: 'n',
    meaning: {
      id: 'Hasil pencapaian membanggakan dari ketekunan dan keahlian.',
      en: 'Notable achievement earned through skill and persistence.',
    },
    translation: 'Achievement',
  },
  PRINSIP: {
    pos: 'n',
    meaning: {
      id: 'Kebenaran pokok yang menjadi pegangan dasar dalam bertindak.',
      en: 'Fundamental rule or belief guiding sound decisions.',
    },
    translation: 'Principle',
  },
  PROGRAM: {
    pos: 'n',
    meaning: {
      id: 'Susunan instruksi terstruktur untuk dijalankan oleh komputer.',
      en: 'Structured sequence of instructions executed by a computer.',
    },
    translation: 'Program',
  },
  PROGRES: {
    pos: 'n',
    meaning: {
      id: 'Gerak maju atau peningkatan bertahap menuju sasaran.',
      en: 'Forward movement and measurable improvement over time.',
    },
    translation: 'Progress',
  },
  PROSEDUR: {
    pos: 'n',
    meaning: {
      id: 'Urutan langkah baku untuk menuntaskan pekerjaan dengan aman.',
      en: 'Established step-by-step method for performing an operation.',
    },
    translation: 'Procedure',
  },
  PROSESOR: {
    pos: 'n',
    meaning: {
      id: 'Otak chip komputer yang mengeksekusi perhitungan secara cepat.',
      en: 'Central integrated chip executing logic and calculations.',
    },
    translation: 'Processor',
  },
  PROTEKSI: {
    pos: 'n',
    meaning: {
      id: 'Perlindungan berlapis guna menjaga sistem tetap aman dari gangguan.',
      en: 'Protective safeguard defending a system against damage.',
    },
    translation: 'Protection',
  },
  REAKTOR: {
    pos: 'n',
    meaning: {
      id: 'Ruang pemacu reaksi terkendali yang membangkitkan tenaga besar.',
      en: 'Containment core generating controlled high-density energy.',
    },
    translation: 'Reactor',
  },
  REFLEKS: {
    pos: 'n',
    meaning: {
      id: 'Gerak tanggap seketika yang muncul otomatis dalam sepersekian detik.',
      en: 'Instant automatic response triggered without conscious delay.',
    },
    translation: 'Reflex',
  },
  RELEVAN: {
    pos: 'adj',
    meaning: {
      id: 'Saling berkaitan erat dan berguna langsung bagi persoalan yang dihadapi.',
      en: 'Closely connected and directly helpful to the matter at hand.',
    },
    translation: 'Relevant',
  },
  SAKELAR: {
    pos: 'n',
    meaning: {
      id: 'Komponen mekanis pemutus dan penyambung kontak sirkuit tiap tombol.',
      en: 'Mechanical switch that opens or closes an electrical circuit.',
    },
    translation: 'Switch',
  },
  SAKSAMA: {
    pos: 'adj',
    meaning: {
      id: 'Dilakukan dengan sangat teliti, cermat, dan penuh kehati-hatian.',
      en: 'Carried out with meticulous care and close attention.',
    },
    translation: 'Meticulous / Thorough',
  },
  SATELIT: {
    pos: 'n',
    meaning: {
      id: 'Wahana antariksa pengorbit bumi yang memancarkan sinyal navigasi dan data.',
      en: 'Orbital spacecraft relaying communications and telemetry.',
    },
    translation: 'Satellite',
  },
  SEKRING: {
    pos: 'n',
    meaning: {
      id: 'Pengaman arus listrik yang memutus rangkaian saat beban berlebih.',
      en: 'Safety fuse designed to break an overloaded electrical circuit.',
    },
    translation: 'Fuse',
  },
  SELARAS: {
    pos: 'adj',
    meaning: {
      id: 'Serasi, seimbang, dan berjalan beriringan tanpa benturan.',
      en: 'Harmonious, aligned, and moving together smoothly.',
    },
    translation: 'Aligned / Harmonious',
  },
  SINERGI: {
    pos: 'n',
    meaning: {
      id: 'Gabungan dua unsur atau lebih yang menghasilkan daya berlipat ganda.',
      en: 'Combined interaction producing an effect greater than the sum of parts.',
    },
    translation: 'Synergy',
  },
  SINKRON: {
    pos: 'adj',
    meaning: {
      id: 'Berjalan serempak dalam tempo dan waktu yang persis bersamaan.',
      en: 'Operating at the exact same rate, phase, or timing.',
    },
    translation: 'Synchronous',
  },
  SIRKUIT: {
    pos: 'n',
    meaning: {
      id: 'Jalur lintasan tertutup tempat arus listrik dan sinyal PCB mengalir.',
      en: 'Closed electrical path routing signals across a PCB.',
    },
    translation: 'Circuit',
  },
  STAMINA: {
    pos: 'n',
    meaning: {
      id: 'Daya tahan fisik dan fokus mental untuk terus bertarung dalam durasi lama.',
      en: 'Endurance allowing sustained focus and effort over time.',
    },
    translation: 'Stamina',
  },
  STRATEGI: {
    pos: 'n',
    meaning: {
      id: 'Rencana taktis jangka panjang untuk mengungguli lawan secara cerdas.',
      en: 'Carefully crafted plan designed to achieve a decisive win.',
    },
    translation: 'Strategy',
  },
  TALENTA: {
    pos: 'n',
    meaning: {
      id: 'Bakat istimewa alami yang berpotensi berkembang menjadi keahlian tinggi.',
      en: 'Natural aptitude or gift ready to be refined into mastery.',
    },
    translation: 'Talent',
  },
  TANGGUH: {
    pos: 'adj',
    meaning: {
      id: 'Kuat menghadapi tekanan berat, kokoh, dan sukar dikalahkan.',
      en: 'Resilient, tough, and difficult to break under pressure.',
    },
    translation: 'Resilient / Tough',
  },
  TANGKIS: {
    pos: 'v',
    meaning: {
      id: 'Menahan atau membelokkan serangan lawan agar tidak melukai inti.',
      en: 'Parry or deflect an incoming attack away from your core.',
    },
    translation: 'Parry / Deflect',
  },
  TEGANGAN: {
    pos: 'n',
    meaning: {
      id: 'Beda potensial listrik penggerak arus atau tarikan gaya mekanik.',
      en: 'Electrical potential difference driving current or mechanical tension.',
    },
    translation: 'Voltage / Tension',
  },
  TEKNISI: {
    pos: 'n',
    meaning: {
      id: 'Ahli terampil dalam merawat, menguji, dan membetulkan alat elektronik.',
      en: 'Trained specialist maintaining and troubleshooting technical gear.',
    },
    translation: 'Technician',
  },
  TEKSTUR: {
    pos: 'n',
    meaning: {
      id: 'Kesan raba permukaan halus atau kasar pada keycap maupun deskmat.',
      en: 'Tactile surface feel and weave of a keycap or deskmat.',
    },
    translation: 'Texture',
  },
  TELADAN: {
    pos: 'n',
    meaning: {
      id: 'Perbuatan atau tokoh terpuji yang pantas ditiru dan diikuti.',
      en: 'Exemplary model or standard worthy of imitation.',
    },
    translation: 'Role Model / Example',
  },
  TEOREMA: {
    pos: 'n',
    meaning: {
      id: 'Pernyataan matematis yang kebenarannya telah dibuktikan secara logis.',
      en: 'Mathematical proposition proven through formal deductive reasoning.',
    },
    translation: 'Theorem',
  },
  TERMINAL: {
    pos: 'n',
    meaning: {
      id: 'Antarmuka perintah teks atau titik sambungan akhir jalur daya.',
      en: 'Command-line interface or endpoint connector of an electrical circuit.',
    },
    translation: 'Terminal',
  },
  TETIKUS: {
    pos: 'n',
    meaning: {
      id: 'Perangkat penunjuk kursor di meja komputer (padanan baku kata mouse).',
      en: 'Standard Indonesian term for a computer pointing mouse.',
    },
    translation: 'Computer Mouse',
  },
  VIBRASI: {
    pos: 'n',
    meaning: {
      id: 'Getaran halus berulang yang memengaruhi suara akustik keyboard.',
      en: 'Rapid back-and-forth oscillation shaping acoustic resonance.',
    },
    translation: 'Vibration',
  },
  VOLTASE: {
    pos: 'n',
    meaning: {
      id: 'Besaran daya dorong listrik yang diukur dalam satuan volt.',
      en: 'Electromotive force measured in volts across a circuit.',
    },
    translation: 'Voltage',
  },
  WAWASAN: {
    pos: 'n',
    meaning: {
      id: 'Pemahaman luas dan sudut pandang tajam terhadap suatu bidang.',
      en: 'Deep insight and broad understanding of a subject.',
    },
    translation: 'Insight',
  },
  AKSELERASI: {
    pos: 'n',
    meaning: {
      id: 'Percepatan laju gerakan atau peningkatan ritme ketikan tiap detik.',
      en: 'Rate of increase in speed or typing cadence.',
    },
    translation: 'Acceleration',
  },
  ALGORITMA: {
    pos: 'n',
    meaning: {
      id: 'Urutan langkah logis sistematis untuk menyelesaikan komputasi.',
      en: 'Finite sequence of logical instructions solving a computation.',
    },
    translation: 'Algorithm',
  },
  ARSITEKTUR: {
    pos: 'n',
    meaning: {
      id: 'Rancangan struktur menyeluruh baik pada bangunan maupun sirkuit sistem.',
      en: 'Comprehensive structural design of a building or system.',
    },
    translation: 'Architecture',
  },
  EKOSISTEM: {
    pos: 'n',
    meaning: {
      id: 'Tatanan kesatuan timbal balik antara komponen yang saling mendukung.',
      en: 'Interdependent network of mutually supporting parts.',
    },
    translation: 'Ecosystem',
  },
  EKSPERIMEN: {
    pos: 'n',
    meaning: {
      id: 'Percobaan terukur untuk menguji hipotesis atau racikan switch baru.',
      en: 'Controlled test performed to verify a hypothesis or new build.',
    },
    translation: 'Experiment',
  },
  FLEKSIBEL: {
    pos: 'adj',
    meaning: {
      id: 'Lentur, mudah disesuaikan, dan nyaman menahan tekanan jari.',
      en: 'Supple, adaptable, and able to flex cleanly under pressure.',
    },
    translation: 'Flexible',
  },
  FREKUENSI: {
    pos: 'n',
    meaning: {
      id: 'Jumlah getaran atau kemunculan suatu gelombang dalam satu detik.',
      en: 'Number of wave oscillations or events occurring per second.',
    },
    translation: 'Frequency',
  },
  GELOMBANG: {
    pos: 'n',
    meaning: {
      id: 'Rambatan getaran energi atau serbuan paket musuh beruntun.',
      en: 'Propagating oscillation of energy or a surging attack wave.',
    },
    translation: 'Wave',
  },
  GRAVITASI: {
    pos: 'n',
    meaning: {
      id: 'Gaya tarik alami antarbenda bermassa yang menambatkan planet.',
      en: 'Fundamental attractive force pulling physical masses together.',
    },
    translation: 'Gravity',
  },
  HIPOTESIS: {
    pos: 'n',
    meaning: {
      id: 'Dugaan ilmiah sementara yang masih perlu dibuktikan melalui uji coba.',
      en: 'Proposed explanation made as a starting point for testing.',
    },
    translation: 'Hypothesis',
  },
  INTEGRASI: {
    pos: 'n',
    meaning: {
      id: 'Penggabungan berbagai modul menjadi satu kesatuan sistem yang utuh.',
      en: 'Combining distinct modules into one unified working whole.',
    },
    translation: 'Integration',
  },
  KALIBRASI: {
    pos: 'n',
    meaning: {
      id: 'Penyetelan ulang alat ukur agar pembacaan sinyal tetap tepat.',
      en: 'Fine adjustment of an instrument to ensure accurate output.',
    },
    translation: 'Calibration',
  },
  KAPASITAS: {
    pos: 'n',
    meaning: {
      id: 'Daya tampung maksimal energi, ruang, atau kemampuan pemrosesan.',
      en: 'Maximum volume, energy, or workload a system can handle.',
    },
    translation: 'Capacity',
  },
  KAPASITOR: {
    pos: 'n',
    meaning: {
      id: 'Komponen elektronik penyimpan muatan listrik dalam medan elektrostatis.',
      en: 'Electronic component storing electric charge in a field.',
    },
    translation: 'Capacitor',
  },
  KOLABORASI: {
    pos: 'n',
    meaning: {
      id: 'Kerja sama aktif antarpihak untuk mencapai tujuan bersama.',
      en: 'Joint effort between partners working toward a shared goal.',
    },
    translation: 'Collaboration',
  },
  KOMBINASI: {
    pos: 'n',
    meaning: {
      id: 'Perpaduan beberapa unsur berbeda yang membentuk sinergi baru.',
      en: 'Arrangement of separate items joined to form a new effect.',
    },
    translation: 'Combination',
  },
  KOMUNIKASI: {
    pos: 'n',
    meaning: {
      id: 'Pertukaran pesan dan informasi secara jelas antarindividu atau sistem.',
      en: 'Exchange of clear signals or information between parties.',
    },
    translation: 'Communication',
  },
  KONDUKTOR: {
    pos: 'n',
    meaning: {
      id: 'Bahan logam penghantar arus listrik atau panas dengan hambatan rendah.',
      en: 'Material allowing electric current or heat to flow freely.',
    },
    translation: 'Conductor',
  },
  KONSISTEN: {
    pos: 'adj',
    meaning: {
      id: 'Tetap teguh dan stabil mempertahankan irama serta mutu dari waktu ke waktu.',
      en: 'Unchanging in rhythm, accuracy, and quality over time.',
    },
    translation: 'Consistent',
  },
  KORSLETING: {
    pos: 'n',
    meaning: {
      id: 'Hubungan pendek arus listrik akibat jalur positif-negatif bersentuhan langsung.',
      en: 'Electrical short circuit causing a sudden dangerous power surge.',
    },
    translation: 'Short Circuit',
  },
  MEKANISME: {
    pos: 'n',
    meaning: {
      id: 'Cara kerja rangkaian komponen bergerak dalam menjalankan fungsinya.',
      en: 'System of interlocking moving parts executing an action.',
    },
    translation: 'Mechanism',
  },
  OBSERVASI: {
    pos: 'n',
    meaning: {
      id: 'Pengamatan cermat untuk mencatat detail pola serta perubahan.',
      en: 'Attentive monitoring of details to gather accurate evidence.',
    },
    translation: 'Observation',
  },
  PARADIGMA: {
    pos: 'n',
    meaning: {
      id: 'Kerangka pola pikir mendasar yang membentuk cara melihat suatu masalah.',
      en: 'Distinct conceptual model or pattern shaping how problems are solved.',
    },
    translation: 'Paradigm',
  },
  PROTOTIPE: {
    pos: 'n',
    meaning: {
      id: 'Model rintisan awal untuk menguji desain sebelum diproduksi massal.',
      en: 'First working model built to test a design before full production.',
    },
    translation: 'Prototype',
  },
  RESONANSI: {
    pos: 'n',
    meaning: {
      id: 'Getaran balik penguat bunyi yang memberi karakter suara khas.',
      en: 'Amplified sympathetic vibration giving hardware its acoustic tone.',
    },
    translation: 'Resonance',
  },
  STABILITAS: {
    pos: 'n',
    meaning: {
      id: 'Keadaan seimbang dan mantap yang tidak mudah goyah oleh guncangan.',
      en: 'State of firm balance resistant to wobbling or failure.',
    },
    translation: 'Stability',
  },
  TEKNOLOGI: {
    pos: 'n',
    meaning: {
      id: 'Penerapan ilmu pengetahuan untuk merancang alat pemecah masalah praktis.',
      en: 'Practical application of science to engineer tools and systems.',
    },
    translation: 'Technology',
  },
  VERIFIKASI: {
    pos: 'n',
    meaning: {
      id: 'Pemeriksaan kebenaran data atau keaslian sinyal guna memastikan akurasi.',
      en: 'Process of confirming truth, validity, or exact accuracy.',
    },
    translation: 'Verification',
  },

  // === ENGLISH LEXICON (COMPLEX & GIANT) ===
  ACCURATE: {
    pos: 'adj',
    meaning: {
      id: 'Bebas dari kesalahan dan tepat mengenai sasaran.',
      en: 'Free from error and faithful to an exact target.',
    },
    translation: 'Akurat / Tepat',
  },
  ACTIVATE: {
    pos: 'v',
    meaning: {
      id: 'Menyalakan atau memicu fungsi sistem agar mulai bekerja.',
      en: 'Make a mechanism, circuit, or ability operational.',
    },
    translation: 'Mengaktifkan',
  },
  ALLIANCE: {
    pos: 'n',
    meaning: {
      id: 'Persekutuan tim atau rekan kerja yang saling melindungi.',
      en: 'Union formed between partners for mutual defense and benefit.',
    },
    translation: 'Aliansi / Persekutuan',
  },
  APPROACH: {
    pos: 'n',
    meaning: {
      id: 'Cara pendekatan strategis atau langkah mendekati titik sasaran.',
      en: 'Way of dealing with a problem or moving closer to a target.',
    },
    translation: 'Pendekatan',
  },
  ARTISAN: {
    pos: 'n',
    meaning: {
      id: 'Perajin ahli yang membuat keycap atau karya tangan bernilai seni tinggi.',
      en: 'Skilled craftsperson creating detailed handmade work or keycaps.',
    },
    translation: 'Perajin Ahli / Artisan',
  },
  ASSEMBLY: {
    pos: 'n',
    meaning: {
      id: 'Proses merangkai komponen-komponen terpisah menjadi satu unit utuh.',
      en: 'Fitting together of manufactured parts into a complete unit.',
    },
    translation: 'Perakitan',
  },
  AUTONOMY: {
    pos: 'n',
    meaning: {
      id: 'Kemampuan mengatur dan menjalankan operasi secara mandiri.',
      en: 'Right or capacity for self-government and independent operation.',
    },
    translation: 'Otonomi / Kemandirian',
  },
  BACKBONE: {
    pos: 'n',
    meaning: {
      id: 'Tulang punggung atau jalur utama penopang seluruh kekuatan jaringan.',
      en: 'Chief structural support or high-capacity trunk of a network.',
    },
    translation: 'Tulang Punggung / Jalur Utama',
  },
  BASELINE: {
    pos: 'n',
    meaning: {
      id: 'Patokan dasar minimum sebagai pembanding peningkatan performa.',
      en: 'Minimum starting benchmark used for measuring improvement.',
    },
    translation: 'Garis Dasar / Patokan',
  },
  BASTION: {
    pos: 'n',
    meaning: {
      id: 'Benteng pertahanan kokoh yang menjaga garis depan tetap utuh.',
      en: 'Projecting stronghold defending a fortified line against siege.',
    },
    translation: 'Benteng Pertahanan',
  },
  BATTERY: {
    pos: 'n',
    meaning: {
      id: 'Sumber daya penyimpan listrik portabel bagi perangkat nirkabel.',
      en: 'Device storing chemical energy to power electronics reliably.',
    },
    translation: 'Baterai',
  },
  BEDROCK: {
    pos: 'n',
    meaning: {
      id: 'Lapisan batu dasar kokoh atau prinsip paling fundamental.',
      en: 'Solid rock underlying surface layers or fundamental core facts.',
    },
    translation: 'Dasar Kokoh',
  },
  BOUNDARY: {
    pos: 'n',
    meaning: {
      id: 'Garis batas pemisah wilayah atau ambang limit pengoperasian.',
      en: 'Line marking the outer limit of an area or operating range.',
    },
    translation: 'Garis Batas',
  },
  CADENCE: {
    pos: 'n',
    meaning: {
      id: 'Irama ketukan mengetik yang beraturan, mengalir, dan konsisten.',
      en: 'Rhythmic flow or measured beat of continuous keystrokes.',
    },
    translation: 'Irama / Ritme',
  },
  CAPACITY: {
    pos: 'n',
    meaning: {
      id: 'Daya tampung maksimal energi atau beban kerja yang sanggup ditahan.',
      en: 'Maximum amount a container, buffer, or circuit can hold.',
    },
    translation: 'Kapasitas',
  },
  CASCADE: {
    pos: 'n',
    meaning: {
      id: 'Rangkaian efek berantai yang memicu reaksi beruntun dari atas ke bawah.',
      en: 'Succession of stages or waterfall chain where each triggers the next.',
    },
    translation: 'Riam / Efek Berantai',
  },
  CATALYST: {
    pos: 'n',
    meaning: {
      id: 'Pemicu cepat yang memperderas reaksi tanpa ikut habis terpakai.',
      en: 'Agent that accelerates a reaction or sparks major change.',
    },
    translation: 'Katalis / Pemicu',
  },
  CATHODE: {
    pos: 'n',
    meaning: {
      id: 'Elektroda bermuatan tempat arus listrik keluar menuju sirkuit.',
      en: 'Electrode from which conventional current leaves a polarized device.',
    },
    translation: 'Katoda',
  },
  CAUTION: {
    pos: 'n',
    meaning: {
      id: 'Sikap waspada dan hati-hati guna mencegah kesalahan fatal.',
      en: 'Care taken to avoid danger, typos, or costly mistakes.',
    },
    translation: 'Kewaspadaan',
  },
  CERAMIC: {
    pos: 'adj',
    meaning: {
      id: 'Terbuat dari keramik bakar padat dengan bunyi klik yang bersih dan berat.',
      en: 'Made of fired clay material known for dense, crisp acoustics.',
    },
    translation: 'Keramik',
  },
  CHASSIS: {
    pos: 'n',
    meaning: {
      id: 'Rangka dudukan utama tempat PCB, pelat, dan switch keyboard terpasang.',
      en: 'Base structural frame housing the PCB, plate, and switches.',
    },
    translation: 'Rangka / Sasis',
  },
  CIRCUIT: {
    pos: 'n',
    meaning: {
      id: 'Rangkaian jalur penghantar sinyal listrik tertutup pada papan PCB.',
      en: 'Complete closed path around which electric current can flow.',
    },
    translation: 'Sirkuit / Rangkaian',
  },
  CLARITY: {
    pos: 'n',
    meaning: {
      id: 'Kejernihan tampilan, ketegasan suara, dan kejelasan informasi.',
      en: 'Quality of being clear, coherent, and effortless to perceive.',
    },
    translation: 'Kejernihan / Kejelasan',
  },
  CLUSTER: {
    pos: 'n',
    meaning: {
      id: 'Gugusan beberapa tombol atau node yang berdekatan secara rapat.',
      en: 'Tightly grouped set of switches, keys, or compute nodes.',
    },
    translation: 'Gugusan / Klaster',
  },
  COAXIAL: {
    pos: 'adj',
    meaning: {
      id: 'Memiliki sumbu sepusat seperti kabel berpelindung ganda berkecepatan tinggi.',
      en: 'Sharing a common axis, as in shielded high-frequency cables.',
    },
    translation: 'Koaksial',
  },
  COLLAPSE: {
    pos: 'v',
    meaning: {
      id: 'Runtuh mendadak akibat tak lagi sanggup menopang tekanan.',
      en: 'Fall down or give way suddenly under overwhelming pressure.',
    },
    translation: 'Runtuh / Ambruk',
  },
  COMPILE: {
    pos: 'v',
    meaning: {
      id: 'Menghimpun data atau menerjemahkan kode sumber menjadi program siap jalan.',
      en: 'Assemble gathered items or translate source code into machine code.',
    },
    translation: 'Mengompilasi / Menghimpun',
  },
  CONCEPT: {
    pos: 'n',
    meaning: {
      id: 'Gagasan rancangan abstrak yang menjadi cikal bakal desain nyata.',
      en: 'Abstract idea or general plan underlying a design.',
    },
    translation: 'Konsep / Gagasan',
  },
  CONDUIT: {
    pos: 'n',
    meaning: {
      id: 'Saluran pelindung pengarah kabel, sinyal, maupun aliran energi.',
      en: 'Channel or protective tube conveying wires, signals, or energy.',
    },
    translation: 'Saluran / Pipa Kabel',
  },
  CONSERVE: {
    pos: 'v',
    meaning: {
      id: 'Menghemat dan melindungi sumber daya agar tidak terbuang sia-sia.',
      en: 'Protect and preserve resources from waste or damage.',
    },
    translation: 'Menghemat / Melestarikan',
  },
  CONSTANT: {
    pos: 'adj',
    meaning: {
      id: 'Tetap bernilai sama dan berlangsung stabil tanpa fluktuasi.',
      en: 'Occurring continuously or remaining fixed in value.',
    },
    translation: 'Konstan / Tetap',
  },
  CONTRAST: {
    pos: 'n',
    meaning: {
      id: 'Perbedaan mencolok warna atau cahaya agar elemen mudah dibaca.',
      en: 'Striking difference between tones making elements easy to spot.',
    },
    translation: 'Kontras',
  },
  CONVERGE: {
    pos: 'v',
    meaning: {
      id: 'Menyatu mendekat dari berbagai arah ke satu titik fokus yang sama.',
      en: 'Come together from different directions toward a single point.',
    },
    translation: 'Menyatu / Memusat',
  },
  COOLANT: {
    pos: 'n',
    meaning: {
      id: 'Cairan pendingin untuk menyerap panas berlebih pada mesin atau CPU.',
      en: 'Fluid circulated to draw excess heat away from hardware.',
    },
    translation: 'Cairan Pendingin',
  },
  CORDLESS: {
    pos: 'adj',
    meaning: {
      id: 'Beroperasi secara nirkabel menggunakan baterai tanpa terikat kabel.',
      en: 'Powered by an internal battery without an attached power cord.',
    },
    translation: 'Nirkabel / Tanpa Kabel',
  },
  CRUCIAL: {
    pos: 'adj',
    meaning: {
      id: 'Sangat menentukan berhasil tidaknya suatu fase krusial.',
      en: 'Decisive or critically important to the final outcome.',
    },
    translation: 'Krusial / Sangat Penting',
  },
  CRYSTAL: {
    pos: 'n',
    meaning: {
      id: 'Bentuk padat bening berstruktur atom simetris atau osilator pewaktu chip.',
      en: 'Clear symmetrical solid or quartz oscillator timing a circuit.',
    },
    translation: 'Kristal',
  },
  CURRENT: {
    pos: 'n',
    meaning: {
      id: 'Aliran muatan listrik per detik atau kondisi terbaru saat ini.',
      en: 'Flow of electric charge through a conductor, or happening now.',
    },
    translation: 'Arus Listrik / Terkini',
  },
  DAMPENER: {
    pos: 'n',
    meaning: {
      id: 'Bantalan peredam untuk membuang gaung logam dan bunyi nyaring.',
      en: 'Material installed to soften shock, noise, or hollow ping.',
    },
    translation: 'Peredam',
  },
  DATABASE: {
    pos: 'n',
    meaning: {
      id: 'Kumpulan data terstruktur yang tersimpan rapi agar cepat dicari.',
      en: 'Organized collection of structured data stored for fast lookup.',
    },
    translation: 'Basis Data',
  },
  DEADLOCK: {
    pos: 'n',
    meaning: {
      id: 'Kebuntuan sistem saat dua proses saling menunggu tanpa bisa maju.',
      en: 'Stalemate where two competing processes block each other’s progress.',
    },
    translation: 'Kebuntuan / Deadlock',
  },
  DECISION: {
    pos: 'n',
    meaning: {
      id: 'Keputusan tegas yang diambil setelah menimbang beberapa opsi.',
      en: 'Conclusion or strategic choice reached after consideration.',
    },
    translation: 'Keputusan',
  },
  DECODER: {
    pos: 'n',
    meaning: {
      id: 'Perangkat pengubah sinyal sandi kembali menjadi data terbaca.',
      en: 'Circuit or module translating encoded signals back into plain data.',
    },
    translation: 'Dekoder / Pengurai Sandi',
  },
  DECRYPT: {
    pos: 'v',
    meaning: {
      id: 'Membuka kembali pesan terenkripsi agar dapat dibaca normal.',
      en: 'Convert encrypted data back into readable plain text.',
    },
    translation: 'Mendekripsi',
  },
  DEFENSE: {
    pos: 'n',
    meaning: {
      id: 'Pertahanan dan kesiagaan menahan serangan yang mengarah ke inti.',
      en: 'Action or shield protecting a system from incoming strikes.',
    },
    translation: 'Pertahanan',
  },
  DEFLECT: {
    pos: 'v',
    meaning: {
      id: 'Menangkis dan memantulkan arah serangan ke samping.',
      en: 'Cause an incoming projectile or blow to change direction.',
    },
    translation: 'Menangkis / Membelokkan',
  },
  DENSITY: {
    pos: 'n',
    meaning: {
      id: 'Kerapatan massa partikel per satuan ruang atau bobot keycap tebal.',
      en: 'Degree of compactness or mass packed per unit volume.',
    },
    translation: 'Kepadatan / Densitas',
  },
  DEVELOP: {
    pos: 'v',
    meaning: {
      id: 'Mengembangkan dan menyempurnakan kemampuan atau perangkat lunak.',
      en: 'Grow, build, or mature a skill or system over time.',
    },
    translation: 'Mengembangkan',
  },
  DIAMOND: {
    pos: 'n',
    meaning: {
      id: 'Batu permata karbon terkeras dengan kilau tajam.',
      en: 'Hardest crystalline carbon gemstone or four-sided geometric shape.',
    },
    translation: 'Berlian / Intan',
  },
  DILEMMA: {
    pos: 'n',
    meaning: {
      id: 'Situasi sulit ketika harus memilih di antara dua pilihan berisiko.',
      en: 'Difficult situation requiring a choice between equally tough options.',
    },
    translation: 'Dilema',
  },
  DISCERN: {
    pos: 'v',
    meaning: {
      id: 'Memilah serta mengenali perbedaan halus secara tajam.',
      en: 'Perceive or distinguish subtle differences clearly.',
    },
    translation: 'Memilah / Mengenali',
  },
  DISPATCH: {
    pos: 'v',
    meaning: {
      id: 'Mengirimkan paket atau utusan secara cepat menuju sasaran.',
      en: 'Send off promptly toward a destination or clear an incoming threat.',
    },
    translation: 'Mengirim Cepat',
  },
  DISRUPT: {
    pos: 'v',
    meaning: {
      id: 'Mengacaukan ritme atau menghentikan kelancaran aliran lawan.',
      en: 'Interrupt the normal course or rhythm of an opponent’s process.',
    },
    translation: 'Mengganggu / Mengacaukan',
  },
  DISTINCT: {
    pos: 'adj',
    meaning: {
      id: 'Berbeda tegas dan mudah dikenali keunikannya.',
      en: 'Recognizably different and clearly separate in character.',
    },
    translation: 'Berbeda Jelas / Unik',
  },
  DYNAMIC: {
    pos: 'adj',
    meaning: {
      id: 'Terus bergerak aktif, bertenaga, dan penuh perubahan cepat.',
      en: 'Marked by continuous activity, force, and rapid adaptation.',
    },
    translation: 'Dinamis',
  },
  ECLIPSE: {
    pos: 'n',
    meaning: {
      id: 'Gerhana saat satu benda langit menutupi cahaya benda langit lainnya.',
      en: 'Obscuring of light from one celestial body by another.',
    },
    translation: 'Gerhana',
  },
  ELASTIC: {
    pos: 'adj',
    meaning: {
      id: 'Elastis, lentur membal kembali ke bentuk awal setelah ditekan.',
      en: 'Able to resume normal shape spontaneously after stretching.',
    },
    translation: 'Elastis / Lentur',
  },
  ELEVATE: {
    pos: 'v',
    meaning: {
      id: 'Mengangkat ke posisi lebih tinggi atau meningkatkan kualitas.',
      en: 'Raise to a higher physical position or superior level.',
    },
    translation: 'Menaikkan / Mengangkat',
  },
  EMITTER: {
    pos: 'n',
    meaning: {
      id: 'Komponen pemancar cahaya LED, sinyal, atau pancaran gelombang.',
      en: 'Device or electrode that sends out light, electrons, or waves.',
    },
    translation: 'Pemancar',
  },
  ENCODER: {
    pos: 'n',
    meaning: {
      id: 'Kenop putar atau modul pengubah gerakan fisik menjadi sinyal digital.',
      en: 'Rotary knob or circuit converting motion or data into coded signals.',
    },
    translation: 'Enkoder / Kenop Putar',
  },
  ENCRYPT: {
    pos: 'v',
    meaning: {
      id: 'Mengacak data memakai sandi agar aman dari penyadapan.',
      en: 'Convert plain data into secret code to prevent unauthorized reading.',
    },
    translation: 'Mengenkripsi',
  },
  ENHANCE: {
    pos: 'v',
    meaning: {
      id: 'Meningkatkan daya, kilau, atau kualitas performa menjadi lebih unggul.',
      en: 'Intensify or further improve the quality and value of something.',
    },
    translation: 'Memperkuat / Meningkatkan',
  },
  ENVELOPE: {
    pos: 'n',
    meaning: {
      id: 'Selubung pelindung atau kurva dinamika naik-turunnya gelombang suara.',
      en: 'Outer wrapping or the amplitude curve shaping a synthesized tone.',
    },
    translation: 'Amplop / Selubung',
  },
  EQUATION: {
    pos: 'n',
    meaning: {
      id: 'Persamaan matematis yang menyetarakan dua ekspresi bernilai sama.',
      en: 'Mathematical statement asserting the equality of two expressions.',
    },
    translation: 'Persamaan',
  },
  ESSENCE: {
    pos: 'n',
    meaning: {
      id: 'Inti sari terdalam yang menentukan sifat sejati sesuatu.',
      en: 'Intrinsic nature or indispensable core quality of something.',
    },
    translation: 'Inti Sari / Esensi',
  },
  EVALUATE: {
    pos: 'v',
    meaning: {
      id: 'Menilai dan menghitung bobot hasil secara menyeluruh.',
      en: 'Form a careful judgment of the value or quality of something.',
    },
    translation: 'Mengevaluasi',
  },
  EXECUTE: {
    pos: 'v',
    meaning: {
      id: 'Menjalankan perintah program atau menuntaskan aksi dengan presisi.',
      en: 'Carry out a plan, command, or programmed instruction.',
    },
    translation: 'Mengeksekusi / Menjalankan',
  },
  FEEDBACK: {
    pos: 'n',
    meaning: {
      id: 'Umpan balik pantulan tombol atau masukan informasi hasil kinerja.',
      en: 'Tactile response from a keystroke or information returned on output.',
    },
    translation: 'Umpan Balik',
  },
  FIREWALL: {
    pos: 'n',
    meaning: {
      id: 'Dinding pengaman jaringan penyaring lalu lintas berbahaya.',
      en: 'Network security barrier monitoring and blocking unauthorized traffic.',
    },
    translation: 'Tembok Api / Firewall',
  },
  FORTIFY: {
    pos: 'v',
    meaning: {
      id: 'Memperkokoh pertahanan atau memperkuat struktur agar tahan gempuran.',
      en: 'Strengthen defenses or structure against incoming attacks.',
    },
    translation: 'Memperkokoh',
  },
  FRICTION: {
    pos: 'n',
    meaning: {
      id: 'Gaya gesek antarpermukaan batang switch saat ditekan turun.',
      en: 'Resistance encountered when two surfaces rub past one another.',
    },
    translation: 'Gesekan',
  },
  GRAPHITE: {
    pos: 'n',
    meaning: {
      id: 'Bentuk karbon gelap berlapis licin untuk pelumas kering dan elektroda.',
      en: 'Crystalline carbon form valued for smooth dry lubrication.',
    },
    translation: 'Grafit',
  },
  GUARDIAN: {
    pos: 'n',
    meaning: {
      id: 'Penjaga setia yang melindungi inti pertahanan dari ancaman.',
      en: 'Defender tasked with protecting a core system or ally.',
    },
    translation: 'Penjaga / Pelindung',
  },
  HARDWARE: {
    pos: 'n',
    meaning: {
      id: 'Perangkat keras fisik komputer seperti keyboard, PCB, dan prosesor.',
      en: 'Physical tools, machinery, and electronic components of a computer.',
    },
    translation: 'Perangkat Keras',
  },
  HEATSINK: {
    pos: 'n',
    meaning: {
      id: 'Logam bersirip penyerap dan pembuang panas dari komponen elektronik.',
      en: 'Metallic fin assembly absorbing and dissipating excess heat.',
    },
    translation: 'Pendingin Logam',
  },
  IMPULSE: {
    pos: 'n',
    meaning: {
      id: 'Denyut gaya dorong singkat atau sinyal pemicu listrik mendadak.',
      en: 'Sudden brief surge of force, nerve signal, or electrical charge.',
    },
    translation: 'Impuls / Dorongan',
  },
  ISOLATOR: {
    pos: 'n',
    meaning: {
      id: 'Penyekat yang mencegah hantaran arus atau getaran merembet.',
      en: 'Component that separates circuits or dampens vibration transfer.',
    },
    translation: 'Isolator / Penyekat',
  },
  KEYBOARD: {
    pos: 'n',
    meaning: {
      id: 'Papan ketik tombol mekanis maupun membran untuk memasukkan huruf.',
      en: 'Panel of tactile keys arranged for typing text and commands.',
    },
    translation: 'Papan Ketik / Keyboard',
  },
  KEYPRESS: {
    pos: 'n',
    meaning: {
      id: 'Satu kali penekanan tombol yang mendaftarkan sinyal aktuasi.',
      en: 'Single physical depression of a key registering an input event.',
    },
    translation: 'Tekanan Tombol',
  },
  KINETIC: {
    pos: 'adj',
    meaning: {
      id: 'Berkaitan dengan energi gerak dan tumbukan benda yang melaju.',
      en: 'Relating to motion and the energy of moving bodies.',
    },
    translation: 'Kinetik / Gerak',
  },
  MAGNETIC: {
    pos: 'adj',
    meaning: {
      id: 'Mengandalkan gaya tarik medan magnet seperti switch Hall-effect.',
      en: 'Operating via magnetic attraction or Hall-effect sensing.',
    },
    translation: 'Magnetis',
  },
  MOMENTUM: {
    pos: 'n',
    meaning: {
      id: 'Dorongan gerak berkelanjutan yang makin sulit dihentikan saat melaju.',
      en: 'Quantity of motion driving steady unstoppable forward flow.',
    },
    translation: 'Momentum',
  },
  OBSIDIAN: {
    pos: 'n',
    meaning: {
      id: 'Kaca vulkanik hitam legam yang terbentuk dari pendinginan lava cepat.',
      en: 'Dark natural volcanic glass formed by rapidly cooled lava.',
    },
    translation: 'Batu Obsidian',
  },
  OVERHEAT: {
    pos: 'v',
    meaning: {
      id: 'Memanas melampaui batas aman hingga mengganggu stabilitas kerja.',
      en: 'Become dangerously hot beyond normal operating limits.',
    },
    translation: 'Panas Berlebih',
  },
  OVERLOAD: {
    pos: 'n',
    meaning: {
      id: 'Beban arus atau jumlah tugas berlebih yang melampaui kapasitas.',
      en: 'Excessive load or current exceeding safe capacity.',
    },
    translation: 'Beban Berlebih',
  },
  POLYMER: {
    pos: 'n',
    meaning: {
      id: 'Senyawa rantai molekul panjang bahan dasar plastik PBT atau POM.',
      en: 'Long-chain molecular material forming PBT, ABS, and POM keycaps.',
    },
    translation: 'Polimer',
  },
  PRESSURE: {
    pos: 'n',
    meaning: {
      id: 'Tekanan gaya berkelanjutan per satuan luas atau desakan tempo duel.',
      en: 'Continuous physical force or urgent tactical stress.',
    },
    translation: 'Tekanan',
  },
  PROTOCOL: {
    pos: 'n',
    meaning: {
      id: 'Aturan baku pertukaran sinyal data agar dua perangkat saling mengerti.',
      en: 'Official rules governing how systems format and exchange data.',
    },
    translation: 'Protokol',
  },
  QUOTIENT: {
    pos: 'n',
    meaning: {
      id: 'Hasil pembagian suatu bilangan atau indeks ukuran rasio.',
      en: 'Result obtained by dividing one quantity by another.',
    },
    translation: 'Hasil Bagi / Indeks',
  },
  REACTOR: {
    pos: 'n',
    meaning: {
      id: 'Inti pembangkit daya yang mengendalikan pelepasan energi tinggi.',
      en: 'Core vessel generating high energy in a controlled reaction.',
    },
    translation: 'Reaktor',
  },
  REBOUND: {
    pos: 'v',
    meaning: {
      id: 'Memantul balik ke posisi semula dengan cepat setelah benturan.',
      en: 'Bounce back into shape or recover rapidly after an impact.',
    },
    translation: 'Memantul Balik',
  },
  RESONANT: {
    pos: 'adj',
    meaning: {
      id: 'Bergema dalam dan penuh pantulan akustik yang jernih.',
      en: 'Deep, clear, and continuing to sound through sympathetic vibration.',
    },
    translation: 'Bergema / Beresonansi',
  },
  ROTATION: {
    pos: 'n',
    meaning: {
      id: 'Gerak perputaran pada poros atau pergiliran giliran secara teratur.',
      en: 'Circular movement around an axis or regular cycle of turns.',
    },
    translation: 'Rotasi / Putaran',
  },
  SECURITY: {
    pos: 'n',
    meaning: {
      id: 'Keamanan sistem dari serangan luar, kerusakan, atau kebocoran.',
      en: 'State of being protected from danger, intrusion, or loss.',
    },
    translation: 'Keamanan',
  },
  SENTINEL: {
    pos: 'n',
    meaning: {
      id: 'Pengawal siaga yang memantau perbatasan dan menangkal penyusup.',
      en: 'Watchful guard stationed to detect and stop incoming threats.',
    },
    translation: 'Pengawal Siaga',
  },
  SHORTCUT: {
    pos: 'n',
    meaning: {
      id: 'Pintasan kombinasi tombol cepat untuk memicu perintah seketika.',
      en: 'Key combination or faster route triggering an action immediately.',
    },
    translation: 'Pintasan',
  },
  SILICONE: {
    pos: 'n',
    meaning: {
      id: 'Polimer elastis tahan panas untuk bantalan peredam gasket dan pelumas.',
      en: 'Flexible heat-resistant polymer used in gaskets and dampeners.',
    },
    translation: 'Silikon',
  },
  SPECTRUM: {
    pos: 'n',
    meaning: {
      id: 'Bentangan lengkap pita warna cahaya RGB atau rentang frekuensi gelombang.',
      en: 'Full band of visible RGB colors or electromagnetic frequencies.',
    },
    translation: 'Spektrum',
  },
  SYNERGY: {
    pos: 'n',
    meaning: {
      id: 'Kerja padu dua efek sehingga menghasilkan dampak yang berlipat ganda.',
      en: 'Cooperation of elements creating an amplified combined result.',
    },
    translation: 'Sinergi',
  },
  TACTILE: {
    pos: 'adj',
    meaning: {
      id: 'Memiliki benjolan umpan balik raba yang terasa mantap di ujung jari.',
      en: 'Designed with a crisp physical bump felt upon key actuation.',
    },
    translation: 'Taktil / Terasa Sentuhan',
  },
  THERMAL: {
    pos: 'adj',
    meaning: {
      id: 'Berkaitan dengan suhu panas serta perpindahan energi kalor.',
      en: 'Relating to heat, temperature, and thermal dissipation.',
    },
    translation: 'Termal / Suhu Panas',
  },
  THROTTLE: {
    pos: 'v',
    meaning: {
      id: 'Membatasi laju kecepatan prosesor atau mengendalikan aliran tenaga.',
      en: 'Regulate flow or cap processing speed to prevent overheating.',
    },
    translation: 'Menahan Laju / Pengatur Gas',
  },
  TITANIUM: {
    pos: 'n',
    meaning: {
      id: 'Logam ringan super kuat dan tahan karat untuk pelat keyboard premium.',
      en: 'Lightweight, corrosion-resistant metal of exceptional strength.',
    },
    translation: 'Titanium',
  },
  TYPEBAR: {
    pos: 'n',
    meaning: {
      id: 'Tuas besi pemukul pita tinta pada mesin ketik klasik.',
      en: 'Pivoting metal lever that strikes ink ribbon onto paper.',
    },
    translation: 'Tuas Huruf Mesin Ketik',
  },
  VELOCITY: {
    pos: 'n',
    meaning: {
      id: 'Kecepatan gerak sekaligus arah laju proyektil maupun ketukan jari.',
      en: 'Speed of an object or keystroke in a specified direction.',
    },
    translation: 'Kecepatan Berarah',
  },
  ACCELERATE: {
    pos: 'v',
    meaning: {
      id: 'Mempercepat laju ketikan dan meningkatkan intensitas serangan.',
      en: 'Increase speed, momentum, or rate of progress.',
    },
    translation: 'Mempercepat',
  },
  ALGORITHM: {
    pos: 'n',
    meaning: {
      id: 'Langkah komputasi sistematis untuk memecahkan persoalan secara tepat.',
      en: 'Step-by-step logical procedure for solving a computation.',
    },
    translation: 'Algoritma',
  },
  ALIGNMENT: {
    pos: 'n',
    meaning: {
      id: 'Kesejajaran posisi tombol dan pin agar mulus tanpa miring.',
      en: 'Proper arrangement into a straight line or harmonious agreement.',
    },
    translation: 'Kesejajaran / Penyelarasan',
  },
  AMPLIFIER: {
    pos: 'n',
    meaning: {
      id: 'Penguat sinyal lemah menjadi gelombang bertenaga tinggi.',
      en: 'Electronic device boosting a weak signal into stronger output.',
    },
    translation: 'Penguat Sinyal',
  },
  ARCHITECT: {
    pos: 'n',
    meaning: {
      id: 'Perancang struktur utama bangunan maupun sistem perangkat lunak.',
      en: 'Master planner designing complex structures or software systems.',
    },
    translation: 'Arsitek',
  },
  BANDWIDTH: {
    pos: 'n',
    meaning: {
      id: 'Kapasitas maksimum lalu lintas data yang bisa dikirim per detik.',
      en: 'Maximum rate of data transfer across a communication channel.',
    },
    translation: 'Lebar Pita Data',
  },
  BENCHMARK: {
    pos: 'n',
    meaning: {
      id: 'Standar tolok ukur uji performa untuk membandingkan kecepatan.',
      en: 'Standardized test measuring and comparing system performance.',
    },
    translation: 'Tolok Ukur',
  },
  BLUEPRINT: {
    pos: 'n',
    meaning: {
      id: 'Cetak biru rancangan teknis terperinci sebelum perakitan dimulai.',
      en: 'Detailed technical drawing guiding how hardware is built.',
    },
    translation: 'Cetak Biru',
  },
  CALIBRATE: {
    pos: 'v',
    meaning: {
      id: 'Mengukur dan menyetel ulang titik aktuasi agar presisi 100%.',
      en: 'Adjust an instrument precisely against a known standard.',
    },
    translation: 'Mengkalibrasi',
  },
  CAPACITOR: {
    pos: 'n',
    meaning: {
      id: 'Komponen penyimpan muatan listrik penstabil tegangan PCB.',
      en: 'Passive component storing electrical energy in a circuit.',
    },
    translation: 'Kapasitor',
  },
  CLOCKWORK: {
    pos: 'n',
    meaning: {
      id: 'Mekanisme roda gigi presisi tinggi yang berdetak sangat teratur.',
      en: 'Precision spring-and-gear mechanism running with exact regularity.',
    },
    translation: 'Mekanisme Jam Presisi',
  },
  COMPONENT: {
    pos: 'n',
    meaning: {
      id: 'Suku cadang atau bagian fungsional di dalam perangkat elektronik.',
      en: 'Distinct functional part integrated into a larger system.',
    },
    translation: 'Komponen',
  },
  CONSTRUCT: {
    pos: 'v',
    meaning: {
      id: 'Membangun atau merakit bagian-bagian menjadi struktur utuh.',
      en: 'Build or assemble smaller units into a coherent whole.',
    },
    translation: 'Membangun / Merakit',
  },
  CONVERTER: {
    pos: 'n',
    meaning: {
      id: 'Alat pengubah jenis arus, sinyal, atau protokol ke format lain.',
      en: 'Device changing electrical power or signal formats.',
    },
    translation: 'Konverter / Pengubah',
  },
  DETACHABLE: {
    pos: 'adj',
    meaning: {
      id: 'Dapat dilepas-pasang dengan praktis seperti kabel USB-C modular.',
      en: 'Engineered to be unfastened and removed cleanly when needed.',
    },
    translation: 'Dapat Dilepas',
  },
  DISCIPLINE: {
    pos: 'n',
    meaning: {
      id: 'Ketekunan terlatih menjaga posisi 10 jari tetap akurat tanpa melihat.',
      en: 'Controlled training keeping focus and technique consistent.',
    },
    translation: 'Disiplin',
  },
  EFFICIENCY: {
    pos: 'n',
    meaning: {
      id: 'Rasio hasil maksimal yang dicapai dengan pemborosan energi minimal.',
      en: 'Ratio of useful output achieved relative to wasted effort.',
    },
    translation: 'Efisiensi',
  },
  ERGONOMICS: {
    pos: 'n',
    meaning: {
      id: 'Ilmu merancang sudut keyboard agar pergelangan tangan nyaman dan bebas cedera.',
      en: 'Design of workspaces and split boards for natural human comfort.',
    },
    translation: 'Ergonomi',
  },
  FILTRATION: {
    pos: 'n',
    meaning: {
      id: 'Proses penyaringan gangguan atau partikel pengotor dari aliran utama.',
      en: 'Process of separating impurities or noise from a clean stream.',
    },
    translation: 'Filtrasi / Penyaringan',
  },
  FREQUENCY: {
    pos: 'n',
    meaning: {
      id: 'Tingkat kekerapan getaran suara atau siklus pemindaian tombol per detik.',
      en: 'Rate of repeating cycles or polling events per second.',
    },
    translation: 'Frekuensi',
  },
  IMPEDANCE: {
    pos: 'n',
    meaning: {
      id: 'Hambatan total rangkaian terhadap aliran arus bolak-balik.',
      en: 'Effective opposition a circuit presents to alternating current.',
    },
    translation: 'Impedansi / Hambatan Arus',
  },
  INTERFACE: {
    pos: 'n',
    meaning: {
      id: 'Titik temu interaksi antara pengguna dan mesin melalui layar maupun tombol.',
      en: 'Shared boundary where user and machine exchange controls.',
    },
    translation: 'Antarmuka',
  },
  KEYSTROKE: {
    pos: 'n',
    meaning: {
      id: 'Satu ketukan jari pada tombol yang mengirimkan karakter ke layar.',
      en: 'Single press of a key sending a character or command.',
    },
    translation: 'Ketukan Tombol',
  },
  MECHANICAL: {
    pos: 'adj',
    meaning: {
      id: 'Menggunakan pegas dan kontak fisik tersendiri di tiap tombol keyboard.',
      en: 'Driven by physical switches and springs rather than soft domes.',
    },
    translation: 'Mekanis',
  },
  MICROCHIP: {
    pos: 'n',
    meaning: {
      id: 'Keping silikon mini berisi jutaan sirkuit terpadu pemroses input.',
      en: 'Tiny silicon wafer holding integrated logic circuits.',
    },
    translation: 'Mikrocip',
  },
  MODULATION: {
    pos: 'n',
    meaning: {
      id: 'Pengaturan variasi amplitudo atau frekuensi gelombang pembawa sinyal.',
      en: 'Controlled variation of a wave’s pitch, tone, or strength.',
    },
    translation: 'Modulasi',
  },
  OSCILLATOR: {
    pos: 'n',
    meaning: {
      id: 'Rangkaian pembangkit gelombang periodik konstan untuk audio dan pewaktuan.',
      en: 'Circuit or synthesizer generating steady repeating waveforms.',
    },
    translation: 'Osilator',
  },
  OVERCLOCK: {
    pos: 'v',
    meaning: {
      id: 'Memacu kecepatan chip melampaui setelan pabrik demi performa puncak.',
      en: 'Run a processor above its factory clock rate for higher speed.',
    },
    translation: 'Overclock / Pacu Kecepatan',
  },
  OVERDRIVE: {
    pos: 'n',
    meaning: {
      id: 'Mode daya puncak berkecepatan tinggi saat energi Jurus penuh terisi.',
      en: 'High-output gear state pushing performance beyond standard bounds.',
    },
    translation: 'Mode Pacu Penuh',
  },
  PRECISION: {
    pos: 'n',
    meaning: {
      id: 'Ketelitian tinggi tanpa meleset dalam setiap penekanan huruf.',
      en: 'Exactness and repeatability free of sloppy deviation.',
    },
    translation: 'Presisi / Ketepatan',
  },
  PROCESSOR: {
    pos: 'n',
    meaning: {
      id: 'Unit pengolah inti yang mengeksekusi logika instruksi dalam milidetik.',
      en: 'Microcontroller or CPU executing logic in milliseconds.',
    },
    translation: 'Prosesor',
  },
  RESISTANCE: {
    pos: 'n',
    meaning: {
      id: 'Hambatan listrik atau ketahanan menahan tekanan berat perlawanan.',
      en: 'Opposition to electrical flow or ability to withstand force.',
    },
    translation: 'Hambatan / Ketahanan',
  },
  RESONANCE: {
    pos: 'n',
    meaning: {
      id: 'Gaung getaran harmonis yang memperkaya suara thock keyboard.',
      en: 'Reinforced vibration shaping a keyboard’s deep acoustic voice.',
    },
    translation: 'Resonansi / Gema',
  },
  RESPONSIVE: {
    pos: 'adj',
    meaning: {
      id: 'Bereaksi seketika nyaris tanpa jeda saat tombol disentuh.',
      en: 'Reacting instantaneously and smoothly to user input.',
    },
    translation: 'Responsif / Tanggap',
  },
  SHOCKPROOF: {
    pos: 'adj',
    meaning: {
      id: 'Tahan guncangan keras sehingga komponen internal tetap aman.',
      en: 'Engineered to absorb heavy impact without internal damage.',
    },
    translation: 'Tahan Guncangan',
  },
  STABILIZER: {
    pos: 'n',
    meaning: {
      id: 'Kawat penyeimbang di bawah tombol panjang seperti Spasi agar rata saat ditekan.',
      en: 'Wire balance mechanism under long keys like Spacebar to stop rattle.',
    },
    translation: 'Penyeimbang Tombol',
  },
  SUPPRESSOR: {
    pos: 'n',
    meaning: {
      id: 'Peredam lonjakan tegangan atau kebisingan suara berlebih.',
      en: 'Component suppressing voltage spikes or unwanted acoustic noise.',
    },
    translation: 'Peredam',
  },
  THERMOSTAT: {
    pos: 'n',
    meaning: {
      id: 'Pengatur suhu otomatis yang menjaga komponen tetap di temperatur ideal.',
      en: 'Sensor-driven switch regulating heat at an ideal setpoint.',
    },
    translation: 'Termostat / Pengatur Suhu',
  },
  TRANSDUCER: {
    pos: 'n',
    meaning: {
      id: 'Alat pengubah satu bentuk energi menjadi bentuk lain seperti suara ke sinyal.',
      en: 'Device converting one form of energy or signal into another.',
    },
    translation: 'Transduser',
  },
  TURBULENCE: {
    pos: 'n',
    meaning: {
      id: 'Aliran bergejolak tidak beraturan yang menguji kestabilan kendali.',
      en: 'Chaotic swirling flow testing control and composure.',
    },
    translation: 'Turbulensi / Gejolak',
  },
  TYPEWRITER: {
    pos: 'n',
    meaning: {
      id: 'Mesin ketik mekanis klasik pendahulu keyboard komputer modern.',
      en: 'Classic mechanical machine striking inked characters directly onto paper.',
    },
    translation: 'Mesin Ketik',
  },
};

export function getVocabGloss(word: string): LearnedVocabWord | null {
  const key = word.trim().toUpperCase();
  const entry = VOCAB_GLOSS[key];
  if (!entry) return null;
  return {
    word: key,
    pos: entry.pos,
    meaning: entry.meaning,
    translation: entry.translation,
  };
}

export function getPosLabel(pos: VocabPartOfSpeech, lang: Language): string {
  if (pos === 'n') return lang === 'id' ? 'Kata Benda' : 'Noun';
  if (pos === 'v') return lang === 'id' ? 'Kata Kerja' : 'Verb';
  return lang === 'id' ? 'Kata Sifat' : 'Adj';
}

export function getGlossedLexiconWords(lang: Language): LearnedVocabWord[] {
  const lex = lang === 'id' ? LEXICON_ID : LEXICON_EN;
  const seen = new Set<string>();
  const out: LearnedVocabWord[] = [];
  for (const entry of lex) {
    const key = entry.word.toUpperCase();
    if (seen.has(key)) continue;
    const gloss = VOCAB_GLOSS[key];
    if (!gloss) continue;
    seen.add(key);
    out.push({
      word: key,
      pos: gloss.pos,
      meaning: gloss.meaning,
      translation: gloss.translation,
    });
  }
  return out;
}
