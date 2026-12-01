# 🎒 Game Cuti Sekolah Pintar (Tahap 1: Tahun 1, 2 & 3)

Aplikasi permainan pendidikan interaktif berasaskan web yang direka khas untuk murid **Tahap 1 (Tahun 1, 2 dan 3)** berpandukan sukatan Dokumen Standard Kurikulum & Pentaksiran (DSKP) KSSR Semakan dan sukatan KAFA JAIS.

Dibina khas untuk dimainkan secara luar talian (offline) di PC, laptop atau tablet, serta sedia untuk dimuat naik ke **GitHub Pages** atau **Netlify**.

---

## 🌟 Ciri-Ciri Utama & Rujukan Gambar

Permainan ini merangkumi **8 Mod Permainan** dan **8 Dunia Subjek** berpandukan rujukan gambar yang diberikan:

### 🎮 8 Mod Permainan
1. **Quiz Master (Mod 1)**: Soalan objektif pelbagai pilihan (A, B, C, D) dengan pemasa 20 saat, kombo streak, dan audio membaca soalan (*Text-to-Speech*).
2. **Memory Match (Mod 2)**: Permainan membalik kad dan memadankan pasangan (Sifir matematik & hasil darab, haiwan & tabiat pemakanan, lawan kata BM/BI).
3. **Word Hunter (Mod 3)**: Menyusun huruf abjad berselerak berpandukan petunjuk gambar & perkataan bagi melatih kemahiran mengeja.
4. **Treasure Hunt (Mod 4)**: Ekspedisi merentasi 5 pulau misteri untuk menjawab soalan silang subjek dan membuka peti harta karun bagi mengumpul permata.
5. **Lucky Spin (Mod 5)**: Roda putaran rawak beranimasi dengan kesan bunyi untuk memilih ganjaran syiling, bintang bonus atau cabaran subjek pantas.
6. **Math Racing (Mod 6)**: Perlumbaan kereta Formula Cilik di mana setiap jawapan operasi matematik pantas (+, -, x, ÷) memecutkan kereta pemain menewaskan bot ke garisan penamat.
7. **Science Detective (Mod 7)**: Penyiasatan fail misteri sains di mana murid menganalisis petunjuk bertahap untuk mengenal pasti objek, haiwan dan tumbuhan.
8. **Escape Room (Mod 8)**: Menyelesaikan 5 misi teka-teki berperingkat bagi mengumpulkan 5 digit kod rahsia untuk membuka pintu gerbang makmal.

---

### 🌍 8 Dunia Subjek (KSSR Semakan Tahap 1)
1. **Dunia Bahasa**: Bahasa Melayu & English (Kata nama, kata kerja, penjodoh bilangan, simpulan bahasa, opposites, phonics & vocabulary).
2. **Dunia Matematik**: Operasi tambah, tolak, darab (sifir 2-10), bahagi, wang (sen & RM), masa & waktu, pecahan dan bentuk 2D/3D.
3. **Dunia Sains**: 5 deria manusia, haiwan herbivor/karnivor/omnivor, pembiakan, tumbuhan hijau & fotosintesis, magnet dan bayang-bayang.
4. **Dunia Sejarah & Geografi**: Bendera Jalur Gemilang, bunga raya, ibu negara Malaysia, mercu tanda dan budaya masyarakat majmuk.
5. **Dunia Pendidikan Islam & KAFA**: Rukun Islam, Rukun Iman, tertib wuduk, solat 5 waktu, adab harian dan sirah kelahiran Nabi Muhammad SAW.
6. **Dunia Kreativiti**: Pendidikan Seni Visual (warna asas primer & sekunder, bentuk) dan Pendidikan Muzik (tempo cepat/lambat, alat perkusi).
7. **Dunia Digital**: Asas teknologi komputer (tetikus, monitor, papan kekunci), algoritma langkah mudah dan keselamatan kata laluan.
8. **Dunia Genius**: Teka-teki alam, haiwan dan logik minda santai yang membina daya fikir kritis murid.

---

### 🏆 Gamifikasi & Mesra Kanak-Kanak
- **Profil Murid**: Boleh menukar nama, memilih darjah persekolahan (Tahun 1, 2, 3 atau Campuran), dan memilih avatar comel (🐱 🦁 🐼 🚀 🤖 🦄 🏎️ 🎓).
- **Ganjaran & Papan Markah**: Mengumpul **Syiling Emas 🪙**, **Bintang ⭐**, dan **Trofi Pencapaian 🏆** (disimpan secara automatik dalam *Local Storage* peranti).
- **Sintesis Audio & Bantuan Suara (TTS)**: Kesan bunyi interaktif sepenuhnya (betul, salah, boost kereta, putaran roda, peti dibuka, fanfare kemenangan) menggunakan Web Audio API tanpa memerlukan fail audio luaran yang berat, serta butang bacaan soalan (🔊) untuk membantu murid yang baru belajar membaca.
- **Animasi Letupan Confetti**: Raikan kejayaan murid setiap kali menamatkan cabaran atau membuka pintu bilik rahsia!

---

## 🖥️ Cara Menguji di PC (Luar Talian / Offline)

Anda boleh menguji permainan ini di komputer dengan sangat mudah melalui mana-mana cara berikut:

### Cara 1: Buka Terus (Paling Mudah)
1. Klik dua kali (double-click) pada fail **`index.html`** di dalam folder ini.
2. Permainan akan terus dibuka dalam pelayar web anda (Google Chrome, Microsoft Edge, Mozilla Firefox, dll).

### Cara 2: Gunakan Fail Skrip `Mula-Game.bat`
1. Klik dua kali pada fail **`Mula-Game.bat`**.
2. Pelayar web anda akan dilancarkan secara automatik.

### Cara 3: Gunakan Python Local Server (Pilihan)
Buka terminal / PowerShell di dalam folder ini dan jalankan:
```bash
python -m http.server 8000
```
Kemudian buka pelayar anda dan layari: `http://localhost:8000`

---

## 🚀 Panduan Memuat Naik ke GitHub & GitHub Pages

Apabila anda berpuas hati selepas menguji di PC, ikuti langkah mudah ini untuk memuat naik ke GitHub:

> **Nota Penting**: Fail `.gitignore` telah disediakan khas supaya folder PDF buku teks yang bersaiz besar (~15GB) dikecualikan secara automatik, memastikan repositori GitHub anda ringan (<1MB) dan tidak disekat oleh had saiz fail GitHub.

### Langkah-langkah:
1. Buka PowerShell / Terminal di folder ini:
   ```bash
   git init
   git add .
   git commit -m "Pelancaran awal Game Cuti Sekolah Tahap 1"
   ```
2. Cipta repositori baharu di akaun [GitHub](https://github.com/new) (cth: `game-cuti-sekolah`).
3. Sambungkan dan hantar (*push*) ke GitHub:
   ```bash
   git branch -M main
   git remote add origin https://github.com/USERNAME-ANDA/game-cuti-sekolah.git
   git push -u origin main
   ```
4. **Aktifkan GitHub Pages**:
   - Di laman GitHub repositori anda, klik **Settings** > **Pages**.
   - Di bawah **Branch**, pilih **main** dan folder **/(root)**, kemudian klik **Save**.
   - Dalam masa 1-2 minit, permainan anda boleh diakses di seluruh dunia melalui pautan: `https://USERNAME-ANDA.github.io/game-cuti-sekolah/`!

---

## 📁 Struktur Fail Projek

```text
Game Cuti Sekolah/
├── index.html                 # Halaman utama permainan
├── Mula-Game.bat              # Skrip pelancar pantas untuk PC
├── .gitignore                 # Mengecualikan fail PDF 15GB daripada git
├── README.md                  # Dokumentasi lengkap
├── css/
│   └── style.css              # Rekaan visual kartun ceria & responsif
└── js/
    ├── audio.js               # Enjin bunyi Web Audio API & pembaca suara TTS
    ├── storage.js             # Pengurus profil, syiling, bintang & trofi
    ├── data.js                # Bank soalan 8 Dunia & silibus DSKP Tahap 1
    ├── app.js                 # Pengawal navigasi skrin, modal & confetti
    └── games/
        ├── quiz.js            # Mod 1: Quiz Master
        ├── memory.js          # Mod 2: Memory Match
        ├── wordhunter.js      # Mod 3: Word Hunter
        ├── mathrace.js        # Mod 6: Math Racing
        ├── sciencedetective.js# Mod 7: Science Detective
        ├── luckyspin.js       # Mod 5: Lucky Spin
        ├── treasurehunt.js    # Mod 4: Treasure Hunt
        └── escaperoom.js      # Mod 8: Escape Room
```
