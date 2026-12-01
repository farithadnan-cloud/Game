// Master Question Bank & Game Data for Game Cuti Sekolah (Tahap 1: Tahun 1, 2, 3)
// Berpandukan Dokumen Standard Kurikulum & Pentaksiran (DSKP) KSSR Semakan & Buku Teks

const WORLDS = [
    { id: 'bahasa', name: 'Dunia Bahasa', subtitle: 'Bahasa Melayu & English', icon: '📚', color: '#ff7675', bg: 'linear-gradient(135deg, #ff7675, #fab1a0)' },
    { id: 'matematik', name: 'Dunia Matematik', subtitle: 'Operasi, Wang, Masa & Bentuk', icon: '🔢', color: '#0984e3', bg: 'linear-gradient(135deg, #74b9ff, #0984e3)' },
    { id: 'sains', name: 'Dunia Sains', subtitle: 'Haiwan, Tumbuhan & Tubuh Kita', icon: '🔬', color: '#00b894', bg: 'linear-gradient(135deg, #55efc4, #00b894)' },
    { id: 'sejarah', name: 'Dunia Sejarah & Geografi', subtitle: 'Malaysia, Peta, Bendera & Budaya', icon: '🌍', color: '#e17055', bg: 'linear-gradient(135deg, #ffeaa7, #e17055)' },
    { id: 'islam', name: 'Dunia Pendidikan Islam', subtitle: 'Adab, Doa, Sirah, Ibadah & KAFA', icon: '🕌', color: '#10ac84', bg: 'linear-gradient(135deg, #1dd1a1, #10ac84)' },
    { id: 'kreativiti', name: 'Dunia Kreativiti', subtitle: 'Seni Visual, Muzik & Irama', icon: '🎨', color: '#a29bfe', bg: 'linear-gradient(135deg, #fd79a8, #a29bfe)' },
    { id: 'digital', name: 'Dunia Digital', subtitle: 'Asas Komputer, Logik & Kod Cilik', icon: '💻', color: '#6c5ce7', bg: 'linear-gradient(135deg, #a29bfe, #6c5ce7)' },
    { id: 'genius', name: 'Dunia Genius', subtitle: 'Teka-Teki & Uji Minda Santai', icon: '💡', color: '#fdcb6e', bg: 'linear-gradient(135deg, #ffeaa7, #fdcb6e)' }
];

// 1. QUIZ MASTER QUESTIONS (Filtered by World / Year)
const QUIZ_QUESTIONS = [
    // DUNIA BAHASA
    {
        world: 'bahasa',
        year: 'Tahun 1',
        question: 'Pilih kata nama am bagi objek di dalam bilik darjah:',
        options: ['Kerusi', 'Ali', 'Sang Kancil', 'Kuala Lumpur'],
        answer: 0,
        explanation: 'Kerusi ialah kata nama am untuk benda konkrit dalam bilik darjah.',
        imageIcon: '🪑'
    },
    {
        world: 'bahasa',
        year: 'Tahun 1',
        question: 'Lengkapkan ayat: Pak Abu membeli dua ______ pisang di pasar.',
        options: ['biji', 'sikat', 'utas', 'pintu'],
        answer: 1,
        explanation: 'Penjodoh bilangan untuk segugus pisang ialah "sikat" atau "sisir".',
        imageIcon: '🍌'
    },
    {
        world: 'bahasa',
        year: 'Tahun 2',
        question: 'Apakah maksud simpulan bahasa "ulat buku"?',
        options: ['Orang yang malas membaca', 'Orang yang sangat suka membaca buku', 'Buku yang dimakan serangga', 'Orang yang menjual buku'],
        answer: 1,
        explanation: 'Ulat buku bermaksud orang yang sangat rajin dan gemar membaca buku.',
        imageIcon: '📖'
    },
    {
        world: 'bahasa',
        year: 'Tahun 2',
        question: 'What is the opposite of the word "HOT"?',
        options: ['Warm', 'Cold', 'Big', 'Fast'],
        answer: 1,
        explanation: 'The antonym / opposite of "hot" is "cold".',
        imageIcon: '❄️'
    },
    {
        world: 'bahasa',
        year: 'Tahun 3',
        question: 'Choose the correct plural form: "There are three ______ swimming in the pond."',
        options: ['duck', 'ducks', 'duckes', 'ducking'],
        answer: 1,
        explanation: 'Plural of duck is "ducks" (+s).',
        imageIcon: '🦆'
    },
    {
        world: 'bahasa',
        year: 'Tahun 3',
        question: 'Pilih ayat yang menggunakan kata ganti nama diri pertama yang betul:',
        options: ['"Saya akan menyiapkan kerja sekolah ini," kata Amir.', '"Awak mesti dengar cakap saya," kata cikgu.', '"Mereka seorang yang baik hati."', '"Beliau sedang menangis."'],
        answer: 0,
        explanation: '"Saya" merujuk kepada diri orang yang sedang bercakap.',
        imageIcon: '🙋‍♂️'
    },

    // DUNIA MATEMATIK
    {
        world: 'matematik',
        year: 'Tahun 1',
        question: 'Kira hasil tambah: 14 + 5 = ?',
        options: ['18', '19', '20', '15'],
        answer: 1,
        explanation: '14 + 5 = 19.',
        imageIcon: '➕'
    },
    {
        world: 'matematik',
        year: 'Tahun 1',
        question: 'Berapakah bilangan sisi sebuah segi tiga?',
        options: ['2', '3', '4', '5'],
        answer: 1,
        explanation: 'Bentuk segi tiga mempunyai 3 sisi lurus dan 3 bucu.',
        imageIcon: '🔺'
    },
    {
        world: 'matematik',
        year: 'Tahun 2',
        question: 'Apakah hasil darab sifir ini: 4 x 5 = ?',
        options: ['15', '20', '25', '18'],
        answer: 1,
        explanation: '4 didarabkan dengan 5 bersamaan 20.',
        imageIcon: '✖️'
    },
    {
        world: 'matematik',
        year: 'Tahun 2',
        question: 'Aiman ada RM10. Dia beli buku berharga RM6. Berapakah baki wangnya?',
        options: ['RM2', 'RM3', 'RM4', 'RM5'],
        answer: 2,
        explanation: 'RM10 - RM6 = RM4.',
        imageIcon: '💵'
    },
    {
        world: 'matematik',
        year: 'Tahun 3',
        question: 'Jarum panjang jam menunjukkan angka 6. Waktu tersebut menunjukkan...',
        options: ['Suku jam', 'Setengah jam', 'Tiga suku jam', 'Tepat'],
        answer: 1,
        explanation: 'Angka 6 mewakili 30 minit iaitu setengah jam.',
        imageIcon: '⏰'
    },
    {
        world: 'matematik',
        year: 'Tahun 3',
        question: 'Kira: 240 + 360 = ?',
        options: ['500', '600', '700', '580'],
        answer: 1,
        explanation: '240 + 360 = 600.',
        imageIcon: '🧮'
    },

    // DUNIA SAINS
    {
        world: 'sains',
        year: 'Tahun 1',
        question: 'Manakah antara berikut organ deria untuk merasa makanan?',
        options: ['Hidung', 'Mata', 'Lidah', 'Telinga'],
        answer: 2,
        explanation: 'Lidah mempunyai tunas rasa untuk mengesan manis, masin, masam dan pahit.',
        imageIcon: '👅'
    },
    {
        world: 'sains',
        year: 'Tahun 1',
        question: 'Benda manakah yang boleh ditarik oleh magnet?',
        options: ['Pembaris plastik', 'Klip kertas besi', 'Pemadam getah', 'Kertas lukisan'],
        answer: 1,
        explanation: 'Klip kertas besi ialah bahan bermagnet yang ditarik oleh magnet.',
        imageIcon: '🧲'
    },
    {
        world: 'sains',
        year: 'Tahun 2',
        question: 'Haiwan manakah yang membiak dengan cara melahirkan anak?',
        options: ['Kucing', 'Ayam', 'Katak', 'Penyu'],
        answer: 0,
        explanation: 'Kucing melahirkan anak, manakala ayam, katak dan penyu bertelur.',
        imageIcon: '🐈'
    },
    {
        world: 'sains',
        year: 'Tahun 2',
        question: 'Apakah keperluan asas untuk biji benih bercambah?',
        options: ['Air, udara dan suhu yang sesuai', 'Minyak dan sabun', 'Gula dan garam', 'Cahaya lampu sahaja'],
        answer: 0,
        explanation: 'Biji benih memerlukan air, udara dan suhu yang sesuai untuk bercambah.',
        imageIcon: '🌱'
    },
    {
        world: 'sains',
        year: 'Tahun 3',
        question: 'Haiwan yang hanya makan daging dinamakan...',
        options: ['Herbivor', 'Karnivor', 'Omnivor', 'Insektivor'],
        answer: 1,
        explanation: 'Karnivor ialah haiwan yang memakan daging sahaja seperti harimau dan singa.',
        imageIcon: '🐅'
    },
    {
        world: 'sains',
        year: 'Tahun 3',
        question: 'Gigi manakah yang berfungsi untuk memotong makanan?',
        options: ['Gigi kacip', 'Gigi taring', 'Gigi geraham', 'Gigi bongsu'],
        answer: 0,
        explanation: 'Gigi kacip berbentuk pipih berfungsi untuk memotong makanan.',
        imageIcon: '🦷'
    },

    // DUNIA SEJARAH & GEOGRAFI
    {
        world: 'sejarah',
        year: 'Tahun 1',
        question: 'Apakah bunga kebangsaan bagi negara Malaysia?',
        options: ['Bunga Mawar', 'Bunga Raya', 'Bunga Melur', 'Bunga Matahari'],
        answer: 1,
        explanation: 'Bunga raya (Hibiscus) mempunyai 5 kelopak melambangkan 5 prinsip Rukun Negara.',
        imageIcon: '🌺'
    },
    {
        world: 'sejarah',
        year: 'Tahun 2',
        question: 'Berapakah bilangan jalur pada bendera Jalur Gemilang?',
        options: ['12 jalur', '13 jalur', '14 jalur', '15 jalur'],
        answer: 2,
        explanation: 'Terdapat 14 jalur merah dan putih melambangkan 13 negeri dan sebuah Wilayah Persekutuan.',
        imageIcon: '🇲🇾'
    },
    {
        world: 'sejarah',
        year: 'Tahun 3',
        question: 'Apakah nama ibu negara bagi Malaysia?',
        options: ['Johor Bahru', 'George Town', 'Kuala Lumpur', 'Kuching'],
        answer: 2,
        explanation: 'Kuala Lumpur ialah ibu negara persekutuan Malaysia.',
        imageIcon: '🏙️'
    },
    {
        world: 'sejarah',
        year: 'Tahun 3',
        question: 'Warna kuning pada lambang jata dan bendera melambangkan kedaulatan...',
        options: ['Raja-raja Melayu', 'Rakyat jelata', 'Tentera laut', 'Menteri'],
        answer: 0,
        explanation: 'Warna kuning diraja melambangkan kedaulatan Raja-raja Melayu / Yang di-Pertuan Agong.',
        imageIcon: '👑'
    },

    // DUNIA PENDIDIKAN ISLAM & KAFA
    {
        world: 'islam',
        year: 'Tahun 1',
        question: 'Berapakah bilangan Rukun Islam?',
        options: ['4', '5', '6', '7'],
        answer: 1,
        explanation: 'Rukun Islam ada 5: Syahadah, Solat, Puasa, Zakat dan Haji.',
        imageIcon: '🕌'
    },
    {
        world: 'islam',
        year: 'Tahun 1',
        question: 'Sebelum makan, kita disunatkan membaca...',
        options: ['Doa makan dan membaca Bismillah', 'Doa tidur', 'Doa keluar rumah', 'Menelefon kawan'],
        answer: 0,
        explanation: 'Adab makan adalah membaca Basmalah dan doa makan dengan tangan kanan.',
        imageIcon: '🍽️'
    },
    {
        world: 'islam',
        year: 'Tahun 2',
        question: 'Solat fardhu yang mempunyai 3 rakaat ialah solat...',
        options: ['Subuh', 'Zohor', 'Maghrib', 'Isyak'],
        answer: 2,
        explanation: 'Solat Maghrib mempunyai 3 rakaat.',
        imageIcon: '🌙'
    },
    {
        world: 'islam',
        year: 'Tahun 2',
        question: 'Siapakah nama bapa kepada Nabi Muhammad SAW?',
        options: ['Abdullah', 'Abu Talib', 'Abdul Mutalib', 'Hamzah'],
        answer: 0,
        explanation: 'Bapa Nabi Muhammad SAW bernama Abdullah bin Abdul Mutalib.',
        imageIcon: '📖'
    },
    {
        world: 'islam',
        year: 'Tahun 3',
        question: 'Antara anggota wuduk fardhu ialah membasuh kedua belah tangan hingga ke...',
        options: ['Pergelangan tangan', 'Siku', 'Bahu', 'Jari sahaja'],
        answer: 1,
        explanation: 'Fardhu wuduk ialah membasuh kedua-dua tangan hingga ke siku.',
        imageIcon: '💧'
    },

    // DUNIA KREATIVITI & SENI
    {
        world: 'kreativiti',
        year: 'Tahun 1',
        question: 'Manakah antara berikut merupakan warna asas (primer)?',
        options: ['Merah, Biru dan Kuning', 'Hijau, Jingga dan Ungu', 'Hitam, Putih dan Kelabu', 'Coklat dan Emas'],
        answer: 0,
        explanation: 'Warna asas ialah Merah, Biru, dan Kuning.',
        imageIcon: '🎨'
    },
    {
        world: 'kreativiti',
        year: 'Tahun 2',
        question: 'Campuran warna Merah dan Kuning akan menghasilkan warna apa?',
        options: ['Hijau', 'Jingga (Oren)', 'Ungu', 'Coklat'],
        answer: 1,
        explanation: 'Merah + Kuning = Jingga (warna sekunder).',
        imageIcon: '🍊'
    },
    {
        world: 'kreativiti',
        year: 'Tahun 3',
        question: 'Alat muzik manakah yang dimainkan dengan cara memukul atau mengetuk?',
        options: ['Kompang & Kerincing', 'Seruling', 'Gitar', 'Biola'],
        answer: 0,
        explanation: 'Kompang dan kerincing ialah alat muzik perkusi yang dipukul.',
        imageIcon: '🥁'
    },

    // DUNIA DIGITAL & LOGIK
    {
        world: 'digital',
        year: 'Tahun 1',
        question: 'Apakah fungsi peranti "Tetikus" (Mouse)?',
        options: ['Menggerakkan penunjuk dan klik objek di skrin', 'Mendengar bunyi lagu', 'Mencetak atas kertas', 'Menyejukkan bilik'],
        answer: 0,
        explanation: 'Tetikus digunakan untuk menggerakkan kursor dan memilih ikon pada skrin komputer.',
        imageIcon: '🖱️'
    },
    {
        world: 'digital',
        year: 'Tahun 2',
        question: 'Urutan langkah-langkah tersusun untuk menyelesaikan sesuatu tugas dinamakan...',
        options: ['Algoritma', 'Skrin', 'Kamera', 'Bateri'],
        answer: 0,
        explanation: 'Algoritma ialah satu siri langkah teratur untuk menyelesaikan masalah.',
        imageIcon: '🧩'
    },
    {
        world: 'digital',
        year: 'Tahun 3',
        question: 'Bolehkah kita memberitahu kata laluan (password) kepada orang asing di internet?',
        options: ['Boleh, beritahu semua orang', 'Tidak boleh, ia adalah rahsia peribadi', 'Boleh jika mereka minta', 'Hanya di media sosial'],
        answer: 1,
        explanation: 'Kata laluan mestilah dirahsiakan untuk menjaga keselamatan akaun.',
        imageIcon: '🔒'
    },

    // DUNIA GENIUS & TEKA-TEKI
    {
        world: 'genius',
        year: 'Tahun 1',
        question: 'Teka-Teki: Leher saya panjang tinggi di awan, makan daun di pokok idaman. Siapakah saya?',
        options: ['Gajah', 'Zirafah', 'Kancil', 'Harimau'],
        answer: 1,
        explanation: 'Zirafah adalah haiwan darat tertinggi dengan leher yang sangat panjang!',
        imageIcon: '🦒'
    },
    {
        world: 'genius',
        year: 'Tahun 2',
        question: 'Teka-Teki: Ada gigi tetapi tidak boleh makan, digunakan untuk merapikan rambut. Apakah saya?',
        options: ['Sikat', 'Garpu', 'Gergaji', 'Pensel'],
        answer: 0,
        explanation: 'Sikat mempunyai "gigi" untuk menyikat dan merapikan rambut.',
        imageIcon: '🪮'
    },
    {
        world: 'genius',
        year: 'Tahun 3',
        question: 'Teka-Teki: Bila hujan turun saya dibuka, bila panas terik saya berguna. Apakah saya?',
        options: ['Baju hujan', 'Payung', 'Kasut', 'Topi keledar'],
        answer: 1,
        explanation: 'Payung dibuka untuk melindungi kita daripada hujan dan terik matahari.',
        imageIcon: '☂️'
    }
];

// 2. MEMORY MATCH CARDS
const MEMORY_DECKS = {
    sifir: [
        { id: 1, pairId: 'a', text: '2 x 3', emoji: '✖️' },
        { id: 2, pairId: 'a', text: '6', emoji: '🎯' },
        { id: 3, pairId: 'b', text: '3 x 4', emoji: '✖️' },
        { id: 4, pairId: 'b', text: '12', emoji: '🎯' },
        { id: 5, pairId: 'c', text: '5 x 5', emoji: '✖️' },
        { id: 6, pairId: 'c', text: '25', emoji: '🎯' },
        { id: 7, pairId: 'd', text: '4 x 2', emoji: '✖️' },
        { id: 8, pairId: 'd', text: '8', emoji: '🎯' },
        { id: 9, pairId: 'e', text: '10 x 3', emoji: '✖️' },
        { id: 10, pairId: 'e', text: '30', emoji: '🎯' },
        { id: 11, pairId: 'f', text: '5 x 2', emoji: '✖️' },
        { id: 12, pairId: 'f', text: '10', emoji: '🎯' }
    ],
    haiwan: [
        { id: 1, pairId: 'a', text: 'Singa', emoji: '🦁' },
        { id: 2, pairId: 'a', text: 'Karnivor (Daging)', emoji: '🥩' },
        { id: 3, pairId: 'b', text: 'Lembu', emoji: '🐄' },
        { id: 4, pairId: 'b', text: 'Herbivor (Rumput)', emoji: '🌿' },
        { id: 5, pairId: 'c', text: 'Ayam', emoji: '🐔' },
        { id: 6, pairId: 'c', text: 'Omnivor (Semua)', emoji: '🌾' },
        { id: 7, pairId: 'd', text: 'Ikan', emoji: '🐟' },
        { id: 8, pairId: 'd', text: 'Bernafas Insang', emoji: '🌊' },
        { id: 9, pairId: 'e', text: 'Burung', emoji: '🦜' },
        { id: 10, pairId: 'e', text: 'Ada Sayap & Paruh', emoji: '🪶' },
        { id: 11, pairId: 'f', text: 'Kura-kura', emoji: '🐢' },
        { id: 12, pairId: 'f', text: 'Cangkerang Keras', emoji: '🛡️' }
    ],
    bahasa: [
        { id: 1, pairId: 'a', text: 'Big (Besar)', emoji: '🐘' },
        { id: 2, pairId: 'a', text: 'Small (Kecil)', emoji: '🐜' },
        { id: 3, pairId: 'b', text: 'Fast (Laju)', emoji: '🏎️' },
        { id: 4, pairId: 'b', text: 'Slow (Perlahan)', emoji: '🐌' },
        { id: 5, pairId: 'c', text: 'Hot (Panas)', emoji: '☀️' },
        { id: 6, pairId: 'c', text: 'Cold (Sejuk)', emoji: '🧊' },
        { id: 7, pairId: 'd', text: 'Up (Atas)', emoji: '⬆️' },
        { id: 8, pairId: 'd', text: 'Down (Bawah)', emoji: '⬇️' },
        { id: 9, pairId: 'e', text: 'Happy (Gembira)', emoji: '😊' },
        { id: 10, pairId: 'e', text: 'Sad (Sedih)', emoji: '😢' },
        { id: 11, pairId: 'f', text: 'Day (Siang)', emoji: '🌞' },
        { id: 12, pairId: 'f', text: 'Night (Malam)', emoji: '🌙' }
    ]
};

// 3. WORD HUNTER (Susun Huruf / Spelling)
const WORD_HUNTER_ITEMS = [
    { word: 'SEKOLAH', clue: 'Tempat kita belajar dan menuntut ilmu', emoji: '🏫', subject: 'Bahasa Melayu' },
    { word: 'KERETA', clue: 'Kenderaan beroda empat di jalan raya', emoji: '🚗', subject: 'Bahasa Melayu' },
    { word: 'BUNGA', clue: 'Tumbuhan cantik yang harum baunya', emoji: '🌸', subject: 'Sains' },
    { word: 'BINTANG', clue: 'Kelip-kelip bercahaya di langit malam', emoji: '⭐', subject: 'Sains' },
    { word: 'ANIMAL', clue: 'Living creatures that move and eat', emoji: '🐾', subject: 'English' },
    { word: 'DOCTOR', clue: 'A person who helps sick people get well', emoji: '👨‍⚕️', subject: 'English' },
    { word: 'SOLAT', clue: 'Tiang agama Islam, 5 waktu sehari semalam', emoji: '🕌', subject: 'Pendidikan Islam' },
    { word: 'WARNA', clue: 'Merah, kuning, biru adalah asas...', emoji: '🎨', subject: 'Kesenian' },
    { word: 'KOMPUTER', clue: 'Mesin digital ada skrin dan papan kekunci', emoji: '💻', subject: 'Teknologi Digital' },
    { word: 'MALAYSIA', clue: 'Tanah air tercinta dengan bendera Jalur Gemilang', emoji: '🇲🇾', subject: 'Sejarah' }
];

// 4. MATH RACING QUESTIONS
const MATH_RACE_PROBLEMS = [
    { q: '3 + 4 = ?', options: ['7', '8', '6'], ans: 0 },
    { q: '9 - 5 = ?', options: ['3', '4', '5'], ans: 1 },
    { q: '6 + 8 = ?', options: ['14', '13', '15'], ans: 0 },
    { q: '15 - 7 = ?', options: ['9', '7', '8'], ans: 2 },
    { q: '2 x 6 = ?', options: ['12', '14', '10'], ans: 0 },
    { q: '5 x 4 = ?', options: ['20', '24', '15'], ans: 0 },
    { q: '3 x 3 = ?', options: ['6', '9', '12'], ans: 1 },
    { q: '10 + 25 = ?', options: ['35', '30', '40'], ans: 0 },
    { q: '50 - 20 = ?', options: ['25', '30', '35'], ans: 1 },
    { q: '4 x 4 = ?', options: ['12', '18', '16'], ans: 2 },
    { q: '10 x 5 = ?', options: ['45', '50', '55'], ans: 1 },
    { q: '18 ÷ 2 = ?', options: ['8', '9', '7'], ans: 1 },
    { q: '7 + 9 = ?', options: ['16', '15', '17'], ans: 0 },
    { q: '100 - 40 = ?', options: ['50', '60', '70'], ans: 1 },
    { q: '5 x 6 = ?', options: ['30', '35', '25'], ans: 0 }
];

// 5. SCIENCE DETECTIVE CASES
const SCIENCE_CASES = [
    {
        caseTitle: 'Misteri Objek Menempel',
        clues: [
            'Petunjuk 1: Benda ini mempunyai dua kutub, iaitu Kutub Utara dan Kutub Selatan.',
            'Petunjuk 2: Ia boleh menarik paku besi, klip kertas dan jarum.',
            'Petunjuk 3: Jika dua kutub yang sama didekatkan, mereka akan tolak-menolak.'
        ],
        options: ['Kayu Ranting', 'Magnet', 'Plastik Mainan', 'Kain Selimut'],
        answer: 1,
        revealInfo: 'Tepat sekali! Magnet mempunyai medan magnet yang menarik bahan bermagnet seperti besi.'
    },
    {
        caseTitle: 'Misteri Haiwan Di Rimba',
        clues: [
            'Petunjuk 1: Haiwan ini mempunyai bulu belang hitam dan oren yang garang.',
            'Petunjuk 2: Giginya mempunyai taring tajam untuk mengoyak daging mangsa.',
            'Petunjuk 3: Ia tergolong dalam kumpulan haiwan Karnivor dan melahirkan anak.'
        ],
        options: ['Gajah', 'Harimau', 'Arnab', 'Kambing'],
        answer: 1,
        revealInfo: 'Hebat Detektif! Harimau ialah karnivor pemangsa dengan taring tajam dan gigi geraham tajam.'
    },
    {
        caseTitle: 'Misteri Keperluan Hijau',
        clues: [
            'Petunjuk 1: Ia bermula daripada biji benih kecil di dalam tanah.',
            'Petunjuk 2: Daunnya berwarna hijau dan berurat jejala menyerap cahaya matahari.',
            'Petunjuk 3: Ia memerlukan air, udara dan cahaya matahari untuk membuat makanannya sendiri.'
        ],
        options: ['Batu Kerikil', 'Tumbuhan Hijau', 'Awan Hujan', 'Kereta Mainan'],
        answer: 1,
        revealInfo: 'Kagum! Tumbuhan menghasilkan makanan melalui proses fotosintesis dengan bantuan klorofil dan cahaya matahari.'
    },
    {
        caseTitle: 'Misteri Deria Ajaib',
        clues: [
            'Petunjuk 1: Organ ini terletak di dalam mulut kita.',
            'Petunjuk 2: Boleh mengesan rasa aiskrim manis, garam masin, dan ubat yang pahit.',
            'Petunjuk 3: Tanpanya kita tidak dapat merasa keenakan makanan sewaktu makan.'
        ],
        options: ['Telinga', 'Lidah', 'Hidung', 'Kulit'],
        answer: 1,
        revealInfo: 'Bijak! Lidah ialah organ deria rasa yang dipenuhi tunas rasa di permukaannya.'
    }
];

// 6. LUCKY SPIN SECTORS
const SPIN_SECTORS = [
    { label: '+50 Syiling', color: '#ff7675', rewardType: 'coins', amount: 50, icon: '🪙' },
    { label: 'Cabaran Sains', color: '#00b894', rewardType: 'quiz_sains', amount: 0, icon: '🔬' },
    { label: '+3 Bintang ⭐', color: '#fdcb6e', rewardType: 'stars', amount: 3, icon: '⭐' },
    { label: 'Cabaran BM', color: '#e17055', rewardType: 'quiz_bm', amount: 0, icon: '📚' },
    { label: 'Bonus Ekstra +100', color: '#6c5ce7', rewardType: 'coins', amount: 100, icon: '💎' },
    { label: 'Cabaran Sifir', color: '#0984e3', rewardType: 'quiz_math', amount: 0, icon: '🔢' },
    { label: '+5 Bintang ⭐', color: '#e84393', rewardType: 'stars', amount: 5, icon: '🌟' },
    { label: 'Teka-Teki Genius', color: '#10ac84', rewardType: 'quiz_genius', amount: 0, icon: '💡' }
];

// 7. TREASURE HUNT ISLANDS
const TREASURE_ISLANDS = [
    {
        id: 1,
        title: 'Teluk Bahasa',
        icon: '🏝️',
        desc: 'Buka peti pertama dengan ilmu Bahasa!',
        question: 'Apakah penjodoh bilangan yang sesuai untuk sebilah gunting?',
        options: ['Bilah', 'Biji', 'Keping', 'Ekor'],
        ans: 0,
        rewardText: 'Permata Bahasa Biru Diraja (+40 Koin, +2 Bintang)!'
    },
    {
        id: 2,
        title: 'Lembah Nombor Emas',
        icon: '🪙',
        desc: 'Selesaikan kira-kira wang untuk kunci kedua!',
        question: 'Dua keping RM5 dan satu keping RM10 berjumlah berapa ringgit?',
        options: ['RM15', 'RM20', 'RM25', 'RM30'],
        ans: 1,
        rewardText: 'Syiling Emas Purba (+40 Koin, +2 Bintang)!'
    },
    {
        id: 3,
        title: 'Hutan Belantara Sains',
        icon: '🌴',
        desc: 'Kenal pasti hidupan alam semulajadi!',
        question: 'Katak bernafas melalui paru-paru di darat dan melalui apa semasa di dalam air?',
        options: ['Kulit lembap', 'Insang', 'Sayap', 'Ekor'],
        ans: 0,
        rewardText: 'Zamrud Hutan Hijau (+40 Koin, +2 Bintang)!'
    },
    {
        id: 4,
        title: 'Kota Bersejarah',
        icon: '🏰',
        desc: 'Uji pengetahuan tentang tanah air Malaysia!',
        question: 'Bulan sabit pada bendera Malaysia melambangkan agama apa sebagai agama Persekutuan?',
        options: ['Islam', 'Kristian', 'Buddha', 'Hindu'],
        ans: 0,
        rewardText: 'Mahkota Sejarah Purba (+40 Koin, +2 Bintang)!'
    },
    {
        id: 5,
        title: 'Gua Harta Karun Utama',
        icon: '💎',
        desc: 'Cabaran akhir peti rahsia kapten lanun!',
        question: 'Apakah rukun iman yang pertama bagi orang Islam?',
        options: ['Percaya kepada Malaikat', 'Percaya kepada Allah', 'Percaya kepada Hari Kiamat', 'Percaya kepada Kitab'],
        ans: 1,
        rewardText: 'Peti Harta Karun Agung Dibuka! (+100 Koin, +5 Bintang, Trofi Penjelajah)!'
    }
];

// 8. ESCAPE ROOM MISSIONS
const ESCAPE_ROOM_DATA = {
    theme: 'Misi Melepaskan Diri: Makmal Genius Cuti Sekolah',
    description: 'Pintu makmal telah terkunci secara automatik! Selesaikan 5 teka-teki rahsia untuk mengumpulkan 5 digit kod rahsia bagi membuka pintu utama!',
    missions: [
        {
            num: 1,
            title: 'Misi 1: Kod Operasi Matematik',
            riddle: 'Digit Pertama: Kira (2 x 3) + 1 = ?',
            codeDigit: '7',
            options: ['5', '6', '7', '8'],
            ans: 2,
            hint: 'Kira hasil darab 2 dengan 3 dahulu, kemudian tambah 1.'
        },
        {
            num: 2,
            title: 'Misi 2: Kod Warna Bendera',
            riddle: 'Digit Kedua: Berapakah bilangan warna utama yang ada pada bendera Jalur Gemilang? (Merah, Putih, Biru, Kuning)',
            codeDigit: '4',
            options: ['3', '4', '5', '6'],
            ans: 1,
            hint: 'Merah, putih, biru tua dan kuning.'
        },
        {
            num: 3,
            title: 'Misi 3: Kod Sains Pembiakan',
            riddle: 'Digit Ketiga: Berapakah bilangan kaki bagi seekor burung helang?',
            codeDigit: '2',
            options: ['2', '4', '6', '8'],
            ans: 0,
            hint: 'Burung mempunyai sepasang kaki.'
        },
        {
            num: 4,
            title: 'Misi 4: Kod Sifir Nombor',
            riddle: 'Digit Keempat: Nilai digit 9 dalam nombor 90 ialah puluh. Jika 3 x 3, berapakah jawapannya?',
            codeDigit: '9',
            options: ['6', '8', '9', '12'],
            ans: 2,
            hint: '3 didarabkan dengan 3.'
        },
        {
            num: 5,
            title: 'Misi 5: Kod Huruf Alif',
            riddle: 'Digit Kelima: Huruf pertama dalam huruf Hijaiyah ialah Alif. Ia berbentuk sebatang nombor apa?',
            codeDigit: '1',
            options: ['1', '0', '7', '9'],
            ans: 0,
            hint: 'Alif berbentuk tegak seperti angka satu.'
        }
    ]
};

// ============================================================================
// 9. BANK SOALAN ARKED BERCAMPUR TANPA ULANGAN (KHAS TAHAP 1 / DARJAH 3)
// Merangkumi Matematik, Bahasa Melayu, English, Sains, Islam/KAFA & Dunia
// ============================================================================
const ARCADE_QUESTION_BANK = [
    // MATEMATIK DARJAH 3
    { sub: 'Matematik', q: 'Kira: 12 + 8 = ?', correct: '20', wrong: ['18', '22', '19'] },
    { sub: 'Matematik', q: 'Kira: 25 + 15 = ?', correct: '40', wrong: ['35', '45', '30'] },
    { sub: 'Matematik', q: 'Kira baki: 30 - 12 = ?', correct: '18', wrong: ['16', '20', '17'] },
    { sub: 'Matematik', q: 'Kira baki: 50 - 25 = ?', correct: '25', wrong: ['20', '30', '15'] },
    { sub: 'Matematik', q: 'Sifir: 3 x 4 = ?', correct: '12', wrong: ['9', '15', '16'] },
    { sub: 'Matematik', q: 'Sifir: 5 x 5 = ?', correct: '25', wrong: ['20', '30', '15'] },
    { sub: 'Matematik', q: 'Sifir: 4 x 4 = ?', correct: '16', wrong: ['12', '20', '14'] },
    { sub: 'Matematik', q: 'Sifir: 6 x 2 = ?', correct: '12', wrong: ['10', '14', '8'] },
    { sub: 'Matematik', q: 'Sifir: 7 x 2 = ?', correct: '14', wrong: ['12', '16', '18'] },
    { sub: 'Matematik', q: 'Bahagi: 18 ÷ 2 = ?', correct: '9', wrong: ['8', '7', '6'] },
    { sub: 'Matematik', q: 'Bahagi: 20 ÷ 5 = ?', correct: '4', wrong: ['5', '3', '6'] },
    { sub: 'Matematik', q: 'Bilangan sisi segi tiga:', correct: '3', wrong: ['4', '5', '6'] },
    { sub: 'Matematik', q: 'Bilangan sisi segi empat:', correct: '4', wrong: ['3', '5', '6'] },
    { sub: 'Matematik', q: '1 jam ada berapa minit?', correct: '60', wrong: ['30', '50', '100'] },
    { sub: 'Matematik', q: 'RM5 + RM5 = ?', correct: 'RM10', wrong: ['RM8', 'RM15', 'RM12'] },
    { sub: 'Matematik', q: 'Nombor GENAP di bawah:', correct: '14', wrong: ['13', '15', '17'] },
    { sub: 'Matematik', q: 'Nombor GANJIL di bawah:', correct: '11', wrong: ['10', '12', '14'] },

    // BAHASA MELAYU
    { sub: 'Bahasa Melayu', q: 'Lawan bagi perkataan "BESAR":', correct: 'Kecil', wrong: ['Tinggi', 'Panjang', 'Luas'] },
    { sub: 'Bahasa Melayu', q: 'Lawan bagi perkataan "TINGGI":', correct: 'Rendah', wrong: ['Besar', 'Jauh', 'Laju'] },
    { sub: 'Bahasa Melayu', q: 'Lawan bagi perkataan "SEJUK":', correct: 'Panas', wrong: ['Basah', 'Kering', 'Manis'] },
    { sub: 'Bahasa Melayu', q: 'Lawan bagi perkataan "LAJU":', correct: 'Perlahan', wrong: ['Cepat', 'Tinggi', 'Kuat'] },
    { sub: 'Bahasa Melayu', q: 'Pilih KATA KERJA:', correct: 'Berlari', wrong: ['Meja', 'Kerusi', 'Biru'] },
    { sub: 'Bahasa Melayu', q: 'Pilih KATA SIFAT:', correct: 'Cantik', wrong: ['Makan', 'Buku', 'Pintu'] },
    { sub: 'Bahasa Melayu', q: 'Pilih KATA NAMA AM:', correct: 'Sekolah', wrong: ['Ali', 'Tidur', 'Sihat'] },
    { sub: 'Bahasa Melayu', q: 'Penjodoh bilangan untuk pisang:', correct: 'Sikat', wrong: ['Biji', 'Utas', 'Keping'] },
    { sub: 'Bahasa Melayu', q: 'Penjodoh bilangan untuk buku:', correct: 'Buah', wrong: ['Batang', 'Helai', 'Ekor'] },
    { sub: 'Bahasa Melayu', q: 'Penjodoh bilangan untuk kucing:', correct: 'Ekor', wrong: ['Biji', 'Buah', 'Kaki'] },
    { sub: 'Bahasa Melayu', q: '"Ulat buku" bermaksud rajin:', correct: 'Membaca', wrong: ['Tidur', 'Makan', 'Main'] },
    { sub: 'Bahasa Melayu', q: '"Ringan tulang" bermaksud:', correct: 'Rajin', wrong: ['Malas', 'Pendek', 'Kurus'] },

    // ENGLISH YEAR 3
    { sub: 'English', q: 'Opposite of "HOT":', correct: 'Cold', wrong: ['Warm', 'Big', 'Fast'] },
    { sub: 'English', q: 'Opposite of "BIG":', correct: 'Small', wrong: ['Tall', 'Long', 'Fast'] },
    { sub: 'English', q: 'Opposite of "HAPPY":', correct: 'Sad', wrong: ['Glad', 'Good', 'Nice'] },
    { sub: 'English', q: 'Opposite of "DAY":', correct: 'Night', wrong: ['Sun', 'Moon', 'Star'] },
    { sub: 'English', q: 'English for "KUCING":', correct: 'Cat', wrong: ['Dog', 'Bird', 'Fish'] },
    { sub: 'English', q: 'English for "BUKU":', correct: 'Book', wrong: ['Pen', 'Bag', 'Desk'] },
    { sub: 'English', q: 'English for "MERAH":', correct: 'Red', wrong: ['Blue', 'Green', 'Pink'] },
    { sub: 'English', q: 'English for "MATAHARI":', correct: 'Sun', wrong: ['Moon', 'Star', 'Sky'] },
    { sub: 'English', q: 'English for "EPAL":', correct: 'Apple', wrong: ['Orange', 'Banana', 'Grape'] },
    { sub: 'English', q: 'How many legs does a cat have?', correct: '4', wrong: ['2', '6', '8'] },

    // SAINS TAHAP 1
    { sub: 'Sains', q: 'Organ untuk MELIHAT:', correct: 'Mata', wrong: ['Hidung', 'Telinga', 'Mulut'] },
    { sub: 'Sains', q: 'Organ untuk MENDENGAR:', correct: 'Telinga', wrong: ['Mata', 'Hidung', 'Lidah'] },
    { sub: 'Sains', q: 'Organ untuk MENGHIDU bau:', correct: 'Hidung', wrong: ['Mata', 'Mulut', 'Tangan'] },
    { sub: 'Sains', q: 'Organ untuk MERASA makanan:', correct: 'Lidah', wrong: ['Telinga', 'Hidung', 'Mata'] },
    { sub: 'Sains', q: 'Bahagian pokok di dalam tanah:', correct: 'Akar', wrong: ['Daun', 'Bunga', 'Buah'] },
    { sub: 'Sains', q: 'Haiwan yang makan daging sahaja:', correct: 'Singa', wrong: ['Lembu', 'Kambing', 'Arnab'] },
    { sub: 'Sains', q: 'Haiwan yang makan tumbuhan:', correct: 'Lembu', wrong: ['Harimau', 'Singa', 'Buaya'] },
    { sub: 'Sains', q: 'Haiwan yang BERTELUR:', correct: 'Penyu', wrong: ['Kucing', 'Kambing', 'Kuda'] },
    { sub: 'Sains', q: 'Haiwan yang BERANAK:', correct: 'Kucing', wrong: ['Ayam', 'Itik', 'Penyu'] },
    { sub: 'Sains', q: 'Benda yang ditarik MAGNET:', correct: 'Paku Besi', wrong: ['Kayu', 'Plastik', 'Getah'] },
    { sub: 'Sains', q: 'Sumber cahaya semula jadi:', correct: 'Matahari', wrong: ['Batu', 'Kayu', 'Kertas'] },

    // PENDIDIKAN ISLAM & KAFA
    { sub: 'Pendidikan Islam', q: 'Bilangan Rukun Islam:', correct: '5', wrong: ['4', '6', '7'] },
    { sub: 'Pendidikan Islam', q: 'Bilangan Rukun Iman:', correct: '6', wrong: ['5', '4', '7'] },
    { sub: 'Pendidikan Islam', q: 'Rukun Islam yang ke-2:', correct: 'Solat', wrong: ['Puasa', 'Zakat', 'Haji'] },
    { sub: 'Pendidikan Islam', q: 'Solat fardu sehari semalam:', correct: '5 Waktu', wrong: ['3 Waktu', '4 Waktu', '6 Waktu'] },
    { sub: 'Pendidikan Islam', q: 'Bilangan rakaat solat Subuh:', correct: '2 Rakaat', wrong: ['3 Rakaat', '4 Rakaat', '1 Rakaat'] },
    { sub: 'Pendidikan Islam', q: 'Bilangan rakaat solat Maghrib:', correct: '3 Rakaat', wrong: ['2 Rakaat', '4 Rakaat', '5 Rakaat'] },
    { sub: 'Pendidikan Islam', q: 'Bulan umat Islam berpuasa:', correct: 'Ramadan', wrong: ['Syawal', 'Muharam', 'Rejab'] },
    { sub: 'Pendidikan Islam', q: 'Kitab suci umat Islam:', correct: 'Al-Quran', wrong: ['Taurat', 'Injil', 'Zabur'] },

    // DUNIA, SEJARAH & KREATIVITI
    { sub: 'Dunia & Malaysia', q: 'Ibu negara Malaysia:', correct: 'Kuala Lumpur', wrong: ['Melaka', 'Ipoh', 'Kuching'] },
    { sub: 'Dunia & Malaysia', q: 'Bunga kebangsaan Malaysia:', correct: 'Bunga Raya', wrong: ['Mawar', 'Melur', 'Orkid'] },
    { sub: 'Dunia & Malaysia', q: 'Warna utama bendera Malaysia:', correct: '4 Warna', wrong: ['3 Warna', '5 Warna', '2 Warna'] },
    { sub: 'Dunia & Malaysia', q: 'Planet tempat tinggal kita:', correct: 'Bumi', wrong: ['Marikh', 'Utarid', 'Zuhal'] },
    { sub: 'Dunia & Malaysia', q: 'Hari dalam satu minggu:', correct: '7 Hari', wrong: ['5 Hari', '6 Hari', '8 Hari'] },
    { sub: 'Kreativiti', q: 'Warna ASAS (Primer):', correct: 'Merah', wrong: ['Hijau', 'Ungu', 'Jingga'] },
    { sub: 'Digital', q: 'Alat untuk menggerakkan kursor:', correct: 'Tetikus', wrong: ['Skrin', 'Pencetak', 'Pembesar Suara'] }
];

const ArcadeQuestionManager = {
    _deck: [],

    _refillDeck() {
        const indices = ARCADE_QUESTION_BANK.map((_, i) => i);
        // Fisher-Yates shuffle supaya benar-benar bercampur semua subjek
        for (let i = indices.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [indices[i], indices[j]] = [indices[j], indices[i]];
        }
        this._deck = indices;
    },

    _drawRaw() {
        if (this._deck.length === 0) {
            this._refillDeck();
        }
        const idx = this._deck.pop();
        return ARCADE_QUESTION_BANK[idx];
    },

    /**
     * Ambil 1 soalan unik bercampur subjek tanpa ulangan.
     * wrongCount: bilangan jawapan salah yang diperlukan (cth: 2 atau 3)
     */
    next(wrongCount = 2) {
        const item = this._drawRaw();
        const shuffledWrong = [...item.wrong].sort(() => Math.random() - 0.5).slice(0, wrongCount);
        const options = [item.correct, ...shuffledWrong].sort(() => Math.random() - 0.5);
        const ans = options.indexOf(item.correct);

        return {
            sub: item.sub,
            q: item.q,
            correct: item.correct,
            wrong: shuffledWrong,
            options,
            ans
        };
    },

    /**
     * Format khas 2 pintu untuk Roblox Obby
     */
    nextDoors() {
        const item = this.next(1);
        const colors = ['#2ecc71', '#3498db', '#f39c12', '#9b59b6', '#00cec9', '#e74c3c'];
        const c1 = colors[Math.floor(Math.random() * colors.length)];
        let c2 = colors[Math.floor(Math.random() * colors.length)];
        if (c2 === c1) c2 = '#e74c3c';

        const correctFirst = Math.random() > 0.5;
        const doors = correctFirst
            ? [
                { label: 'A', text: item.correct, correct: true, color: c1 },
                { label: 'B', text: item.wrong[0], correct: false, color: c2 }
            ]
            : [
                { label: 'A', text: item.wrong[0], correct: false, color: c1 },
                { label: 'B', text: item.correct, correct: true, color: c2 }
            ];

        return {
            sub: item.sub,
            q: item.q,
            doors
        };
    }
};
