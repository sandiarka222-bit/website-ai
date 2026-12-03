# PRD — "AI Room": Website Edukasi Artificial Intelligence

> **Dokumen untuk AI coding agent.** Baca seluruh dokumen sebelum menulis kode. Bagian 0 adalah aturan kerja, Bagian 12 adalah konten materi (sumber kebenaran), Bagian 14 adalah checklist penerimaan.

---

## 0. Instruksi untuk AI Agent (WAJIB DIBACA)

1. **Output akhir:** satu proyek statis tanpa backend. Pilihan default: `index.html` + `styles.css` + `app.js` + `content.js` (vanilla HTML/CSS/JS, tanpa build step). Jika diminta, boleh versi single-file.
2. **Konten dipisah dari tampilan.** Seluruh materi berada di `content.js` (lihat §12). Jangan menulis materi langsung di HTML. Mengubah isi materi harus cukup dengan mengedit `content.js`.
3. **Jangan mengubah isi materi.** Teks di §12 berasal dari dokumen kelompok. Boleh dirapikan formatnya, tidak boleh diubah maknanya.
4. **Kerjakan bertahap sesuai milestone (§13).** Selesaikan M1 sampai berfungsi penuh sebelum M2. Jangan melompat ke efek 3D sebelum accordion berfungsi.
5. **Tidak ada dependensi eksternal selain Google Fonts.** Tanpa framework, tanpa library animasi. Semua animasi memakai CSS transition atau satu loop `requestAnimationFrame`.
6. **Aksesibilitas bukan opsional** (§9). Semua interaksi harus bisa dipakai dengan keyboard dan menghormati `prefers-reduced-motion`.
7. **Jika ada hal yang ambigu**, pilih opsi paling sederhana yang memenuhi kriteria penerimaan, lalu catat di `README.md` bagian "Keputusan".
8. Bahasa antarmuka dan konten: **Bahasa Indonesia**.

---

## 1. Ringkasan Produk

| Item | Isi |
|---|---|
| Nama kerja | **AI Room** (boleh diganti; simpan di satu konstanta `SITE_NAME`) |
| Jenis | Website edukasi satu halaman, mode baca |
| Tujuan | Menyajikan materi tugas kuliah "Artificial Intelligence (AI): Peluang, Tantangan, dan Pengaruhnya terhadap Kehidupan Manusia" secara interaktif dan menarik |
| Pengguna utama | Dosen penilai dan mahasiswa/teman sekelas |
| Pengguna | Kelompok 5 orang (lihat §12.1) |
| Status | Konsep awal. Fokus pada tampilan, interaksi, dan keterbacaan materi |

**Konsep inti:** satu halaman dengan judul materi di tengah, di bawahnya daftar bab. Klik bab → bab itu terbuka sebagai dropdown berisi materi. Bab lain tertutup, atau bergeser ke bawah ketika ada bab yang terbuka. Estetika mengikuti referensi *Folio Room* (kertas hangat, tipografi Inter Tight, pill UI, buku 3D, fisika pegas).

---

## 2. Tujuan dan Non-Tujuan

### Tujuan
- **G1.** Materi enam bab terbaca nyaman dan mudah dinavigasi.
- **G2.** Tampilan terasa premium dan konsisten dengan referensi desain.
- **G3.** Interaksi akordeon terasa halus (spring), tanpa lonjakan layout.
- **G4.** Berjalan baik di ponsel dan desktop, tanpa instalasi.
- **G5.** Mudah dikerjakan kelompok: konten mudah diedit oleh anggota non-programmer.

### Non-Tujuan (jangan dibangun)
- Login, akun, database, komentar, atau backend apa pun.
- CMS atau panel admin.
- Mode multi-bahasa.
- Kuis berskor yang disimpan ke server (kuis lokal opsional ada di M4).

---

## 3. Adaptasi Referensi Desain (Folio Room → AI Room)

Referensi di brief adalah hero 3D yang sangat kompleks. Berikut pemetaannya ke kebutuhan edukasi. Elemen yang tidak relevan dibuang, elemen yang relevan dipertahankan.

| Folio Room (referensi) | AI Room (adaptasi) | Fase |
|---|---|---|
| Kertas hangat `#f4f1ea` + grain noise | **Sama persis** | M1 |
| Font Inter Tight + Inter | **Sama persis** | M1 |
| Wordmark bertumpuk di tengah atas | Wordmark "AI / Room" bertumpuk, di tengah atas | M1 |
| Pill search "Search 2,400 design books" | Pill search "Cari materi, istilah, atau bab" (mencari di seluruh konten) | M3 |
| Counter kiri atas "2,400 books · 186 curators" | "6 bab · 5 penyusun" | M1 |
| Pill "My Shelf" kanan atas | Pill **"Progres"**: jumlah bab yang sudah dibaca (mis. "2/6") | M3 |
| Headline "One Shelf for Every [mini book] Curious Mind." | **Judul materi** di tengah: "Artificial Intelligence" + mini buku 3D inline | M1 / M2 |
| Subline abu-abu | "Peluang, Tantangan, dan Pengaruhnya terhadap Kehidupan Manusia" | M1 |
| CTA hitam "View Collections" | CTA hitam "Mulai Membaca" (membuka Bab 1 & scroll) | M1 |
| 4 chip kategori | 6 chip bab sebagai pintasan, atau chip tema: *Dasar, Penerapan, Dampak, Etika* | M3 |
| 12 buku 3D mengorbit headline | **6 buku 3D (satu per bab)** mengorbit pelan, murni dekoratif + pintasan | M2 |
| Drag & throw, tilt kursor, repel | Tilt kursor dan hover (wajib). Drag & throw (opsional) | M2 / M4 |
| Mode Grid | **Mode Baca**: judul mengecil ke atas, buku memudar, daftar bab mengisi layar | M1 |
| Focus view satu buku + panel kanan | **Dropdown bab** (akordeon) berisi materi | M1 |
| Switch Orbit/Grid kanan bawah | Switch **Orbit / Baca** kanan bawah | M2 |
| Toast hitam | Toast hitam ("Bab ditandai selesai", dll.) | M3 |

**Perbedaan penting dari referensi:**
- Referensi memakai `overflow: hidden` dan 100vh. **AI Room harus bisa di-scroll** karena materi panjang. Hanya area hero yang berukuran satu layar (100svh).
- Tidak ada gambar cover eksternal (Higgsfield). Cover buku dibuat murni dengan **CSS** (warna + angka bab + tipografi), jadi tidak ada aset yang perlu dimuat.

---

## 4. Struktur Halaman

```
┌─────────────────────────────────────────────────────────┐
│ [6 bab · 5 penyusun]     AI / Room (wordmark)   [Progres]│  ← Top bar (sticky)
│                  ( pill search di bawah wordmark )       │
│                                                         │
│          Artificial [mini-book] Intelligence            │  ← Judul materi (tengah)
│    Peluang, Tantangan, dan Pengaruhnya terhadap ...     │
│                  [ Mulai Membaca → ]                    │
│         (chip bab 1..6)                                 │
│                                                         │
│      (6 buku 3D mengorbit di sekeliling hero)           │
├─────────────────────────────────────────────────────────┤
│  01  Pengenalan Artificial Intelligence            ＋   │  ← Daftar bab
│  ─────────────────────────────────────────────────────  │
│  02  Teknologi yang Menjadi Dasar AI               ＋   │
│  ─────────────────────────────────────────────────────  │
│  03  Penerapan AI dalam Kehidupan Manusia          ＋   │
│  ... sampai 06                                          │
├─────────────────────────────────────────────────────────┤
│  Footer: penyusun (5 nama + NIM), sumber, tahun         │
└─────────────────────────────────────────────────────────┘
```

**Perilaku tata letak utama (inti permintaan):**
- Hero di atas, daftar bab tepat di bawah judul, terlihat tanpa scroll berlebihan pada desktop.
- Saat satu bab dibuka: bab itu mengembang di tempat, **bab di bawahnya terdorong ke bawah** (tidak overlay). Bab di atasnya tetap diam.
- Hanya **satu bab terbuka** pada satu waktu (mode akordeon eksklusif). Membuka bab lain otomatis menutup bab sebelumnya.
- Setelah bab terbuka, halaman men-scroll halus agar header bab itu berada di bawah top bar.

---

## 5. Fitur dan Perilaku

### 5.1 Akordeon Bab (M1, prioritas tertinggi)

**Struktur satu baris bab (`<section class="chapter">`):**
- Nomor bab (mis. `01`), judul bab, ikon `＋` yang berputar 45° menjadi `×` saat terbuka.
- Warna aksen kecil (titik/spine) sesuai warna buku bab itu (§7.3).
- Header adalah `<button>` dengan `aria-expanded` dan `aria-controls`.

**Perilaku:**
| Aksi | Hasil |
|---|---|
| Klik/ketuk header bab tertutup | Bab terbuka, bab lain menutup, scroll halus ke header |
| Klik header bab yang terbuka | Bab menutup |
| Tombol `Enter`/`Space` pada header | Sama dengan klik |
| `↑` / `↓` saat fokus di header | Pindah fokus ke header bab sebelumnya/berikutnya |
| `Home` / `End` | Fokus ke bab pertama/terakhir |
| Hash URL `#bab-3` | Membuka Bab 3 saat halaman dimuat, dan diperbarui saat bab dibuka (`history.replaceState`) |

**Animasi:**
- Buka/tutup memakai animasi tinggi. Gunakan `grid-template-rows: 0fr → 1fr` (atau ukur `scrollHeight`), **bukan** animasi `height: auto`.
- Konten isi bab fade + naik 12px dengan stagger 40ms per blok.
- Durasi 500–650ms, easing `--out`. Ikon `＋` memakai `--spring`.
- Bab yang bergeser ke bawah ikut beranimasi mulus karena berada di aliran dokumen yang sama (tidak ada lompatan).

### 5.2 Rendering Konten Bab

Setiap bab dirender dari `content.js`. Tipe blok yang harus didukung:

| Tipe blok | Tampilan |
|---|---|
| `p` | Paragraf, `max-width: 68ch`, line-height 1.7 |
| `h3` | Subjudul (mis. "1.1 Pengertian Artificial Intelligence"), Inter Tight 600 |
| `h4` | Sub-subjudul (mis. "A. Narrow AI") |
| `list` | Daftar berpoin kustom (poin bulat kecil berwarna aksen bab) |
| `timeline` | Garis waktu vertikal: tahun tebal di kiri, deskripsi di kanan (untuk §1.2) |
| `termlist` | Daftar `Istilah: penjelasan` dengan istilah ditebalkan (manfaat, prinsip etika) |
| `callout` | Kotak "Analisis" atau "Contoh Kasus" dengan garis kiri berwarna aksen |
| `note` | Catatan kecil abu-abu (mis. peringatan bahwa AGI/ASI masih teoretis) |

Setiap bab menampilkan di bagian bawah: **tombol "Tandai selesai"** (M3) dan tautan "Bab berikutnya →".

### 5.3 Hero dan Mini-Book (M1 + M2)

- Judul: **"Artificial [mini-book] Intelligence"**, Inter Tight 500, `clamp(40px, 5.6vw, 92px)`, letter-spacing `-.045em`, line-height 1.02. Dua baris naik dari mask saat load.
- **Mini-book** inline 3D (.62em × .84em, rotasi -9°) di antara dua kata. Berputar `rotateY` tiap 2.6 detik ke cover bab berikutnya (6 cover bergiliran). Hover scale 1.12. Klik = mengacak posisi orbit + toast "Rak diacak".
- Subline abu-abu `#86827a`. CTA hitam pill 46px "Mulai Membaca" dengan panah yang berputar -45° saat hover.

### 5.4 Orbit 6 Buku 3D (M2)

Adaptasi dari spesifikasi referensi, disederhanakan untuk 6 buku:

- Buku CSS-3D nyata: cover, spine, tepi halaman, belakang. Tanpa gambar eksternal. Cover berisi angka bab besar, judul bab, dan label "AI Room".
- Ukuran: `BW = clamp(110px, 11vw, 200px)`, `BH = BW × 1.327`, `D = BW × .085`. Ponsel: `min(26vw, 120px)`.
- Mengorbit pada jalur **rounded-rectangle** (superellipse eksponen .5, radius .42W × .43H) di sekeliling judul, **diparameterisasi arc-length** agar jarak antar 6 buku merata.
- `phase` drift .035 rad/s. Roda mouse menambah `phaseV` (`delta × .00009`), decay .93 per frame.
- Tilt mengikuti kursor: `rx = (my-.5)×-16`, `ry = (mx-.5)×22`. Parallax berdasarkan `depth = .6 + seed×.8`. Bob `sin(t×.7 + i×1.7)×5px`.
- Hover: z 70, scale 1.07, cover membuka sedikit, tooltip pill hitam berisi judul bab.
- **Klik buku** → membuka akordeon bab itu dan masuk Mode Baca (judul mengecil, buku memudar ke latar).
- Semua gerak memakai **satu loop `requestAnimationFrame`** dengan integrator pegas (4 substep, dt maks .033). Konstanta stiffness/damping boleh diambil dari spesifikasi referensi.
- **Intro:** buku muncul dari titik judul (scale .15, opacity 0) dan dilepas satu per satu (stagger .25s + i×.07s).
- Z-index diurutkan berdasarkan kedalaman.
- **Fallback:** jika `prefers-reduced-motion` atau perangkat lemah, orbit diganti baris statis 6 buku tanpa animasi.

### 5.5 Mode Baca (M1 sederhana, M2 penuh)

- Dipicu oleh: klik "Mulai Membaca", klik buku, membuka bab, atau switch "Baca".
- Blok judul naik 21vh dan mengecil ke skala .56. Buku orbit memudar (opacity ~.12) dan melambat, atau bergeser ke pinggir dan berhenti.
- Switch "Orbit" mengembalikan hero penuh. Toggle ini punya kick velocity pada rz dan z agar morph terasa berenergi.

### 5.6 Pencarian (M3)

- Pill 340px, `rgba(251,250,246,.86)` + backdrop blur, ikon cari, placeholder "Cari materi, istilah, atau bab", tombol `/` untuk fokus.
- Mencari di judul bab, subjudul, dan teks isi. Tidak peka aksen dan huruf besar/kecil.
- Dropdown hasil: judul bab + potongan teks, kata cocok di-highlight `#ffe066`. Panah ↑↓ memilih, Enter membuka bab dan scroll ke subjudul, Esc menutup. Kondisi kosong: "Tidak ada materi yang cocok…".
- Fungsi pencarian dibangun dari indeks yang dibuat otomatis dari `content.js` saat load.

### 5.7 Progres Belajar (M3)

- Tombol "Tandai selesai" di tiap bab. Pill "Progres" kanan atas menampilkan `n/6` dan dropdown daftar bab (centang untuk yang selesai). Klik item membuka bab itu.
- Disimpan di `localStorage` (kunci `airoom.progress.v1`). Bungkus semua akses dengan try/catch, dan tampilan harus benar saat storage kosong atau diblokir.
- Selesai 6/6 → toast "Semua bab selesai." dan efek kecil (buku-buku berputar sekali).

### 5.8 Opsional (M4)

- Kuis latihan 3–5 soal per bab (pilihan ganda, dihitung lokal, tanpa penyimpanan server).
- Drag & throw pada buku orbit (spesifikasi referensi §4).
- Mode gelap.
- Tombol "Salin tautan bab".

---

## 6. Alur Pengguna

1. Pengguna membuka halaman → intro: judul naik, buku meluncur keluar dan mulai mengorbit.
2. Pengguna klik "Mulai Membaca" atau salah satu bab → Mode Baca aktif, bab terbuka.
3. Pengguna membaca, klik "Bab berikutnya" → bab sebelumnya menutup, bab berikutnya terbuka, scroll halus.
4. Pengguna menandai selesai → progres bertambah.
5. Pengguna bisa kembali ke Orbit kapan saja lewat switch kanan bawah.

---

## 7. Desain Visual

### 7.1 Token (salin persis dari referensi)

```css
:root{
  --paper:#f4f1ea;
  --ink:#141414;
  --mute:#86827a;
  --line:rgba(20,20,20,.1);
  --spring:cubic-bezier(.34,1.56,.64,1);
  --out:cubic-bezier(.16,1,.3,1);
}
html,body{min-height:100%}
```

- **Font** (Google Fonts): Inter Tight 500/600/700 untuk judul, wordmark, nama bab; Inter 400/500/600 untuk UI dan isi.
- **Grain kertas:** `body::before` fixed, SVG `feTurbulence` (baseFrequency .9, tint cokelat hangat, alpha .22), opacity .35, `mix-blend-mode: multiply`, `pointer-events: none`.
- **Wordmark:** "AI / Room" bertumpuk, Inter Tight 700, 25px, line-height .86, letter-spacing `-.04em`.
- **Pill:** radius penuh, tinggi 40–46px. Tombol utama hitam teks putih. Tombol sekunder outline `--line`.

### 7.2 Tipografi Konten

- Judul bab (di header akordeon): Inter Tight 600, `clamp(22px, 2.6vw, 38px)`, letter-spacing `-.03em`.
- Nomor bab: Inter 500, `--mute`, tabular-nums.
- Isi: Inter 400, 16–18px, line-height 1.7, warna `--ink` dengan opacity .86, lebar maks 68ch.
- Garis pemisah antar bab: 1px `--line`.

### 7.3 Warna per Bab (cover buku + aksen)

| Bab | Judul pendek | Cover | Spine | Endpaper/aksen |
|---|---|---|---|---|
| 01 | Pengenalan AI | `#ecebe6` | `#cfccc4` | `#1a1a1a` |
| 02 | Teknologi Dasar | `#1d4fd6` | `#153ba3` | `#f4f1ea` |
| 03 | Penerapan AI | `#1f4a3a` | `#163629` | `#efe6d4` |
| 04 | Manfaat & Dampak | `#f26b1d` | `#c9520f` | `#141414` |
| 05 | Etika & Tanggung Jawab | `#c9b8ee` | `#a995d8` | `#f7d23e` |
| 06 | Peluang & Tantangan | `#121212` | `#000000` | `#d7ff3a` |

Pastikan kontras teks pada cover minimal 4.5:1. Pada cover gelap pakai teks putih/krem.

### 7.4 Buku 3D (pure CSS 3D)

Struktur: `.book > .b3d` dengan `transform-style: preserve-3d`, wajah dipusatkan dengan margin negatif.

- `front`: `translateZ(D/2) rotateY(var(--open) × -158deg)`, `transform-origin: left`, radius `2px 5px 5px 2px`. Berisi `.cv` (warna cover + tipografi) dengan crease engsel (strip gradien 1.6% di 3.2% dari kiri) dan **sheen** gradien 115° putih blend `soft-light` yang bergeser mengikuti tilt (`--gx`). Sisi belakangnya `.inside` berwarna endpaper.
- `page1`: halaman pertama `translateZ(D/2 - 1.5px)`, `#fbf8f1`, bayangan gutter. Menampilkan label "Bab 0X", judul bab, dan satu kalimat ringkas.
- `back`: `rotateY(180deg)`, warna spine.
- `spine`: `rotateY(-90deg) translateZ(W/2)`, warna spine + gradien highlight.
- `fore-edge`, `top`, `bottom`: garis halaman krem memakai `repeating-linear-gradient` 1px/2px.
- **Bayangan lantai** terpisah per buku: `rgba(58,44,28,.34)`, blur 16px, makin jauh dan pudar saat buku terangkat di z.

### 7.5 Responsif (<760px)

- Sembunyikan counter dan hint. Judul 10.2vw.
- Lebar buku `min(26vw,120px)`, radius orbit .5W × .42H.
- Orbit boleh dikurangi ke 6 buku kecil yang tetap, atau diganti baris horizontal yang dapat di-scroll jika performa buruk.
- Pill search melebar penuh di bawah wordmark. Switch Orbit/Baca di tengah bawah.
- Padding konten bab 20px. Target sentuh minimal 44px.

---

## 8. Spesifikasi Teknis

### 8.1 Stack
- HTML5, CSS3 (custom properties, `grid`, `clamp`, `backdrop-filter`), JavaScript ES2020 (modul).
- Tanpa framework dan tanpa build. Deploy bisa ke GitHub Pages, Netlify, atau dibuka langsung dari file.

### 8.2 Struktur Berkas
```
/
├─ index.html
├─ styles.css
├─ app.js          # init, akordeon, pencarian, progres, toast
├─ orbit.js        # fisika pegas + buku 3D (M2)
├─ content.js      # SEMUA materi (lihat §12)
└─ README.md       # cara menjalankan + catatan keputusan
```

### 8.3 Skema Data Konten
```js
export const SITE = {
  name: "AI Room",
  title: "Artificial Intelligence",
  subtitle: "Peluang, Tantangan, dan Pengaruhnya terhadap Kehidupan Manusia",
  authors: [ { name: "…", nim: "…" } ],
};
export const CHAPTERS = [
  {
    id: "bab-1",
    no: 1,
    short: "Pengenalan AI",
    title: "Pengenalan Artificial Intelligence",
    colors: { cover: "#ecebe6", spine: "#cfccc4", accent: "#1a1a1a" },
    blocks: [ { type: "h3", text: "…" }, { type: "p", text: "…" }, { type: "list", items: ["…"] } ],
  },
  // …
];
```

### 8.4 Mesin Fisika (M2)
- Satu loop `requestAnimationFrame`. State per buku: posisi `p` dan kecepatan `v` untuk `x, y, z, rx, ry, rz, s, o, open`.
- Stiffness: x/y 120, z 140, rx/ry 160, rz 120, s 170, o 90, open 110. Damping: 17 / 20 / 18 / 15 / 21 / 19 / 20.
- Transform: `translate3d(x - BW/2, y - BH/2, z) rotateZ(rz) rotateX(rx) rotateY(ry) scale(s)`.
- Loop dijeda saat tab tidak terlihat (`visibilitychange`) dan saat hero tidak masuk viewport (`IntersectionObserver`).
- Gunakan `will-change: transform` hanya pada buku, dan hindari layout thrashing (baca DOM sekali per frame).

### 8.5 Performa
- LCP < 2.5s pada 4G. Tidak ada gambar eksternal.
- Orbit tidak boleh menyebabkan scroll jank pada ponsel kelas menengah. Jika frame rate rata-rata turun di bawah 40fps selama 2 detik, turunkan otomatis ke mode statis.
- Ukuran total (tanpa font) < 150 KB.

---

## 9. Aksesibilitas

- Pola WAI-ARIA Accordion: header `<button aria-expanded aria-controls>`, panel `role="region" aria-labelledby`.
- Fokus terlihat jelas (outline 2px `--ink`, offset 3px).
- Skip link "Lewati ke daftar bab".
- Orbit adalah dekoratif: `aria-hidden="true"` untuk buku. Pintasan yang sama tersedia lewat chip dan daftar bab yang bisa diakses keyboard.
- `prefers-reduced-motion: reduce` → matikan orbit, intro, dan spring; gunakan transisi opacity sederhana.
- Kontras teks ≥ 4.5:1. Jangan mengandalkan warna saja untuk status "selesai".
- Tooltip, dropdown search, dan dropdown progres bisa ditutup dengan `Esc`.
- `lang="id"` pada `<html>`.

---

## 10. Metrik Keberhasilan (untuk tugas kuliah)

- Semua 6 bab dan seluruh subbagian tampil lengkap dan akurat.
- Akordeon berfungsi tanpa bug pada Chrome, Safari, Firefox, dan di ponsel.
- Lighthouse: Performance ≥ 85, Accessibility ≥ 95.
- Dosen dapat memahami struktur materi dalam < 10 detik setelah membuka halaman.

---

## 11. Risiko dan Mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Orbit 3D berat di HP | Jank, baterai | Auto-fallback statis, jeda saat tidak terlihat |
| Animasi tinggi `auto` bermasalah | Lompatan layout | Pakai teknik `grid 0fr→1fr` |
| Spesifikasi referensi terlalu besar | Proyek tidak selesai | Milestone bertahap, M1 sudah layak dikumpulkan |
| Anggota kelompok sulit mengedit konten | Konten salah | Semua teks di `content.js` dengan komentar jelas |
| `localStorage` diblokir | Progres hilang | try/catch, tampilan tetap normal |

---

## 12. KONTEN MATERI (Sumber Kebenaran)

### 12.1 Metadata

- **Judul:** Artificial Intelligence (AI): Peluang, Tantangan, dan Pengaruhnya terhadap Kehidupan Manusia
- **Penyusun (tampilkan di footer):**
  - Sandi Fadilah — 251010500294
  - Aditiya Nugroho — 251010500273
  - Rizka Amalia — 251010504059
  - Neneng Auziah — 251010503109
  - Sabrina Nurul. M — 251010503572

### 12.2 Bab 1 — Pengenalan Artificial Intelligence

**1.1 Pengertian Artificial Intelligence**

`p`: Artificial Intelligence atau kecerdasan buatan merupakan salah satu cabang ilmu komputer yang mengembangkan sistem atau mesin agar mampu melakukan tugas-tugas yang biasanya membutuhkan kecerdasan manusia.

`p`: Kemampuan tersebut meliputi:

`list`:
- Mempelajari informasi.
- Mengenali pola.
- Memahami bahasa.
- Memecahkan masalah.
- Menganalisis data.
- Memberikan rekomendasi.
- Menghasilkan teks, gambar, dan konten lainnya.

`p`: Secara sederhana, AI merupakan teknologi yang memungkinkan komputer menjalankan tugas tertentu dengan kemampuan yang menyerupai proses kecerdasan manusia.

`p`: Contohnya adalah ChatGPT yang mampu memahami pertanyaan dan menghasilkan jawaban berdasarkan pola yang dipelajari dari data pelatihan.

**1.2 Sejarah Perkembangan AI**

`p`: Perkembangan AI tidak terjadi secara instan. Teknologi ini mengalami perjalanan panjang.

`timeline` (Beberapa tahap perkembangan AI):
- **1950:** Alan Turing memperkenalkan gagasan untuk menguji kemampuan mesin dalam menunjukkan perilaku yang menyerupai kecerdasan manusia melalui konsep yang dikenal sebagai Turing Test.
- **1956:** Istilah Artificial Intelligence mulai diperkenalkan dalam konferensi Dartmouth yang menjadi salah satu tonggak lahirnya bidang AI.
- **1997:** Komputer IBM Deep Blue berhasil mengalahkan juara dunia catur Garry Kasparov.
- **2010-an:** Perkembangan Machine Learning dan Deep Learning semakin pesat, termasuk dalam pengenalan wajah, suara, dan pengolahan bahasa.
- **2022:** ChatGPT diperkenalkan kepada publik dan meningkatkan popularitas teknologi Generative AI.
- **2024–2026:** AI semakin berkembang dalam bidang pendidikan, bisnis, kesehatan, industri, dan berbagai aktivitas profesional.

**1.3 Jenis-Jenis Artificial Intelligence**

`p`: Secara konseptual, AI dapat dibedakan menjadi beberapa kategori.

`h4`: A. Narrow AI (Artificial Narrow Intelligence)
`p`: AI yang dirancang untuk menjalankan tugas tertentu. Contoh:
`list`: Google Translate. / Sistem pengenalan wajah. / Rekomendasi film Netflix. / Chatbot layanan pelanggan.

`h4`: B. General AI (Artificial General Intelligence)
`p`: Konsep AI yang memiliki kemampuan intelektual umum setara manusia dalam berbagai bidang.
`p`: Teknologi ini masih menjadi tujuan penelitian dan belum tercapai sebagai sistem AI umum yang terbukti memiliki kemampuan setara manusia.

`h4`: C. Super AI (Artificial Super Intelligence)
`p`: Konsep kecerdasan buatan hipotetis yang memiliki kemampuan intelektual melampaui manusia dalam berbagai aspek.
`note`: Perlu dipahami bahwa General AI dan Super AI masih merupakan konsep teoretis, bukan teknologi yang sudah tersedia secara nyata.

### 12.3 Bab 2 — Teknologi yang Menjadi Dasar AI

`p`: Untuk memahami AI secara lebih mendalam, mahasiswa perlu mengenal beberapa teknologi yang menjadi fondasinya.

**2.1 Machine Learning**
`p`: Machine Learning merupakan bagian dari AI yang memungkinkan komputer mempelajari pola dari data sehingga dapat membuat prediksi atau keputusan tanpa harus diprogram secara khusus untuk setiap kemungkinan.
`p`: Contoh penerapan:
`list`: Memprediksi penjualan suatu perusahaan. / Mendeteksi transaksi perbankan mencurigakan. / Menganalisis perilaku konsumen. / Memprediksi permintaan produk.

**2.2 Deep Learning**
`p`: Deep Learning merupakan bagian dari Machine Learning yang menggunakan jaringan saraf tiruan berlapis untuk mempelajari pola kompleks dalam data.
`p`: Teknologi ini banyak digunakan dalam:
`list`: Pengenalan wajah. / Pengenalan suara. / Kendaraan otonom. / Analisis gambar medis. / Pemrosesan bahasa alami.

**2.3 Natural Language Processing (NLP)**
`p`: NLP merupakan teknologi yang memungkinkan komputer memproses, memahami, dan menghasilkan bahasa manusia.
`p`: Contoh:
`list`: ChatGPT. / Google Translate. / Chatbot pelayanan pelanggan. / Asisten virtual.

**2.4 Generative AI**
`p`: Generative AI adalah teknologi kecerdasan buatan yang dapat menghasilkan konten baru berdasarkan pola yang dipelajari dari data.
`p`: Konten yang dapat dihasilkan meliputi:
`list`: Teks. / Gambar. / Musik. / Video. / Kode pemrograman.
`p`: Contoh aplikasinya adalah ChatGPT, Google Gemini, dan generator gambar berbasis AI.

> Saran visual (opsional): diagram bersarang AI ⊃ Machine Learning ⊃ Deep Learning ⊃ Generative AI, dibuat dengan CSS/SVG inline. Jangan menambah klaim baru di luar teks.

### 12.4 Bab 3 — Penerapan AI dalam Kehidupan Manusia

`p`: AI bukan hanya digunakan dalam dunia teknologi, tetapi juga telah dimanfaatkan dalam berbagai sektor kehidupan.

**3.1 Bidang Pendidikan**
`p`: AI memberikan perubahan dalam proses pembelajaran dan kegiatan akademik. Contoh penerapan:
`list`: Membantu mahasiswa memahami materi perkuliahan. / Membantu mencari dan mengorganisasi informasi. / Membuat latihan soal. / Membantu penerjemahan bahasa. / Memberikan rekomendasi materi pembelajaran.
`callout` **Analisis:** AI dapat meningkatkan efisiensi pembelajaran. Namun, mahasiswa tetap harus memiliki kemampuan berpikir kritis agar tidak hanya bergantung pada jawaban yang dihasilkan AI.

**3.2 Bidang Kesehatan**
`p`: AI dapat membantu tenaga medis dalam mengolah informasi dan mendukung proses pemeriksaan kesehatan. Contoh:
`list`: Membantu menganalisis hasil pencitraan medis. / Membantu mendeteksi pola penyakit. / Membantu pengelolaan rekam medis. / Mendukung penelitian dan pengembangan obat.
`callout` **Analisis:** AI dapat membantu meningkatkan efisiensi pelayanan kesehatan, tetapi keputusan medis tetap membutuhkan pertimbangan dan tanggung jawab tenaga profesional.

**3.3 Bidang Ekonomi dan Bisnis**
`p`: AI memiliki peran penting dalam meningkatkan efisiensi kegiatan bisnis. Contoh:
`list`: Memprediksi tren penjualan. / Menganalisis perilaku konsumen. / Mengembangkan strategi pemasaran digital. / Mengoptimalkan pelayanan pelanggan. / Mengelola persediaan barang.
`callout` **Contoh Kasus:** Sebuah perusahaan toko online menggunakan AI untuk menganalisis riwayat pembelian konsumen. Berdasarkan data tersebut, sistem dapat memberikan rekomendasi produk yang sesuai dengan minat konsumen. Hasilnya, perusahaan berpotensi meningkatkan pengalaman pelanggan dan penjualan.

**3.4 Bidang Industri**
`p`: AI juga dimanfaatkan untuk mendukung otomatisasi proses produksi. Contoh:
`list`: Robot produksi otomatis. / Pemeriksaan kualitas produk. / Pemeliharaan mesin berdasarkan prediksi kerusakan. / Pengelolaan rantai pasok.

**3.5 Bidang Transportasi**
`p`: Contoh penerapan:
`list`: Navigasi dan penentuan rute perjalanan. / Prediksi kemacetan. / Sistem bantuan pengemudi. / Pengembangan kendaraan otonom.

### 12.5 Bab 4 — Manfaat dan Dampak Negatif AI

**4.1 Manfaat Artificial Intelligence**
`p`: Berikut beberapa manfaat AI bagi kehidupan manusia.
`termlist`:
- **Efisiensi waktu:** Membantu menyelesaikan pekerjaan dengan lebih cepat.
- **Produktivitas:** Mempermudah pekerjaan yang membutuhkan pengolahan informasi.
- **Akurasi:** Membantu mengidentifikasi pola dan mengurangi kesalahan pada tugas tertentu.
- **Inovasi:** Mendorong munculnya produk dan layanan baru.
- **Akses informasi:** Mempermudah masyarakat memperoleh dan memahami informasi.

**4.2 Dampak Negatif Artificial Intelligence**
`p`: Meskipun memiliki banyak manfaat, AI juga memiliki sejumlah risiko.
- `h4` A. Ketergantungan Teknologi — Penggunaan AI secara berlebihan dapat membuat seseorang kurang melatih kemampuan berpikir mandiri.
- `h4` B. Ancaman Lapangan Pekerjaan — Otomatisasi dapat mengurangi kebutuhan tenaga kerja untuk pekerjaan tertentu, terutama pekerjaan yang bersifat rutin dan berulang.
- `h4` C. Penyebaran Informasi Palsu — AI dapat digunakan untuk membuat berita palsu, gambar manipulatif, dan video deepfake.
- `h4` D. Kebocoran Data Pribadi — Informasi pribadi yang dimasukkan ke platform AI berpotensi menimbulkan risiko privasi apabila tidak dikelola dengan baik.
- `h4` E. Bias Algoritma — AI dapat menghasilkan keputusan yang tidak adil apabila data pelatihan atau proses pengembangannya mengandung bias.

**4.3 Analisis Dampak AI terhadap Mahasiswa**
`p`: Mahasiswa merupakan salah satu kelompok yang banyak berinteraksi dengan teknologi AI.
`p`: **Dampak positif:**
`list`: Mempermudah proses belajar. / Membantu memahami materi sulit. / Meningkatkan kreativitas. / Membantu menyusun ide penelitian.
`p`: **Dampak negatif:**
`list`: Ketergantungan dalam mengerjakan tugas. / Menurunnya kemampuan analisis apabila AI digunakan tanpa evaluasi. / Potensi plagiarisme. / Kurangnya pemahaman terhadap materi yang dikerjakan.
`callout` **Kesimpulan:** Oleh karena itu, AI seharusnya digunakan sebagai alat pendukung pembelajaran, bukan sebagai pengganti proses berpikir mahasiswa.

> Saran visual (opsional): tata letak dua kolom "Manfaat" vs "Dampak Negatif" pada 4.3 di desktop; satu kolom di ponsel.

### 12.6 Bab 5 — Etika dan Tanggung Jawab Penggunaan AI

`p`: Penggunaan AI harus disertai pemahaman etika dan tanggung jawab. Beberapa prinsip yang perlu diperhatikan:
`termlist`:
- **Transparansi:** Menjelaskan penggunaan AI apabila diwajibkan dalam tugas atau penelitian.
- **Kejujuran akademik:** Tidak mengakui hasil pekerjaan AI sepenuhnya sebagai hasil pemikiran pribadi.
- **Perlindungan data:** Tidak memasukkan informasi rahasia atau data pribadi sembarangan.
- **Verifikasi informasi:** Memeriksa kembali kebenaran informasi yang dihasilkan AI.
- **Tanggung jawab manusia:** Pengguna tetap bertanggung jawab atas keputusan yang dibuat berdasarkan bantuan AI.

`p`: UNESCO dalam panduan penggunaan Generative AI untuk pendidikan dan penelitian menekankan pentingnya pendekatan yang berpusat pada manusia, perlindungan privasi, serta penggunaan AI yang aman dan bertanggung jawab.

`p`: UNESCO juga mengembangkan kerangka kompetensi AI bagi mahasiswa yang mencakup empat dimensi utama:
`list`: Pola pikir yang berpusat pada manusia. / Etika penggunaan AI. / Teknik dan penerapan AI. / Perancangan sistem AI.

`p`: Keempat dimensi tersebut dikembangkan melalui tiga tingkat kompetensi, yaitu memahami, menerapkan, dan menciptakan.

> Saran visual (opsional): tampilkan "4 dimensi × 3 tingkat" sebagai grid kecil 4 kolom dengan 3 chip tingkat. Jangan menambah isi di luar teks di atas.

### 12.7 Bab 6 — Peluang dan Tantangan AI di Masa Depan

`p`: Perkembangan AI diperkirakan akan terus memengaruhi berbagai sektor kehidupan.

**6.1 Peluang AI**
`list`: Membuka peluang usaha berbasis teknologi. / Menciptakan jenis pekerjaan baru. / Meningkatkan inovasi dalam dunia pendidikan. / Membantu pengembangan industri. / Mendukung pengambilan keputusan berbasis data.

**6.2 Tantangan AI**
`list`: Kesiapan sumber daya manusia. / Kesenjangan akses teknologi. / Keamanan informasi. / Peraturan dan kebijakan penggunaan AI. / Perlindungan hak cipta. / Keseimbangan antara kemampuan manusia dan otomatisasi.

**6.3 Kompetensi yang Perlu Dimiliki Mahasiswa**
`p`: Menghadapi perkembangan AI, mahasiswa perlu mengembangkan beberapa kemampuan berikut:
`list`: Digital literacy atau literasi digital. / Critical thinking atau berpikir kritis. / Problem solving atau pemecahan masalah. / Creativity atau kreativitas. / Communication atau kemampuan komunikasi. / Adaptability atau kemampuan beradaptasi.
`callout` **Penutup:** Kemampuan tersebut penting karena perkembangan teknologi tidak hanya membutuhkan orang yang mampu menggunakan AI, tetapi juga orang yang mampu mengevaluasi dan memanfaatkannya secara bertanggung jawab.

---

## 13. Rencana Pengerjaan (Milestone)

Kerjakan berurutan. Setiap milestone harus bisa dijalankan dan layak dikumpulkan sebelum lanjut.

### M1 — Fondasi + Akordeon (WAJIB, MVP)
- [ ] Setup berkas, token, font, grain kertas.
- [ ] Top bar (wordmark, counter, pill Progres statis), hero (judul tanpa 3D, subline, CTA).
- [ ] `content.js` berisi seluruh §12, renderer blok (`p`, `h3`, `h4`, `list`, `timeline`, `termlist`, `callout`, `note`).
- [ ] Akordeon eksklusif dengan animasi, ARIA, navigasi keyboard, hash URL.
- [ ] Mode Baca sederhana (judul mengecil saat bab dibuka).
- [ ] Footer penyusun. Responsif penuh. `prefers-reduced-motion`.

### M2 — Buku 3D dan Orbit
- [ ] Komponen buku CSS-3D (§7.4) dan mini-book yang berputar di judul.
- [ ] Loop fisika pegas, orbit arc-length 6 buku, tilt, parallax, repel, hover, tooltip.
- [ ] Intro burst, klik buku → buka bab, switch Orbit/Baca.
- [ ] Fallback statis dan jeda otomatis.

### M3 — Pencarian, Progres, Chip, Toast
- [ ] Pencarian dengan indeks otomatis dan highlight.
- [ ] Progres + `localStorage`, dropdown pill Progres, "Tandai selesai", "Bab berikutnya".
- [ ] Chip pintasan, toast, kick velocity pada pergantian mode.

### M4 — Polesan Opsional
- [ ] Drag & throw, kuis per bab, mode gelap, salin tautan bab, diagram konten (§12 saran visual).

---

## 14. Kriteria Penerimaan

**Fungsional**
- [ ] Judul materi di tengah halaman, daftar 6 bab di bawahnya.
- [ ] Klik bab → bab terbuka sebagai dropdown berisi materi **lengkap dan akurat** sesuai §12.
- [ ] Hanya satu bab terbuka. Bab lain tertutup dan bab di bawahnya bergeser turun tanpa menimpa.
- [ ] Menutup bab dengan klik ulang. Hash `#bab-N` bekerja.
- [ ] Navigasi keyboard penuh (Tab, Enter/Space, ↑↓, Home/End, Esc).
- [ ] Footer menampilkan 5 penyusun dengan NIM yang benar.

**Visual**
- [ ] Warna kertas `#f4f1ea`, grain aktif, font Inter Tight/Inter terpasang.
- [ ] Pill, tombol hitam, dan wordmark sesuai spesifikasi §7.1.
- [ ] (M2) Buku 3D tampak nyata: cover, spine, tepi halaman, bayangan lantai, sheen mengikuti kursor.

**Kualitas**
- [ ] Tidak ada error di konsol. Tidak ada scroll horizontal pada lebar 320px.
- [ ] Lighthouse Accessibility ≥ 95. Orbit tidak mengganggu scroll.
- [ ] Mengubah satu kalimat di `content.js` langsung tampil di halaman tanpa menyentuh HTML/JS lain.

---

## 15. Catatan untuk README (diisi agent saat selesai)

- Cara menjalankan (`buka index.html` atau `npx serve`).
- Cara mengedit materi (`content.js`).
- Daftar keputusan yang diambil saat ada hal ambigu.
- Hal yang belum dikerjakan (M3/M4) jika ada.
