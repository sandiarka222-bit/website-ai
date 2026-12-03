# AI Room

Situs edukasi statis untuk materi **Artificial Intelligence: Peluang, Tantangan, dan Pengaruhnya terhadap Kehidupan Manusia**. Dibangun dengan HTML, CSS, dan JavaScript murni — tanpa build step, tanpa framework, dan tanpa backend.

Seluruh materi berasal dari dokumen kelompok dan disimpan di `content.js`, sesuai PRD `PRD_Website_Edukasi_AI.md` §12.

---

## Cara Menjalankan

### Paling sederhana

Buka `index.html` langsung dengan klik dua kali. Semua skrip dimuat sebagai skrip klasik (bukan ES module), jadi situs tetap berjalan dari `file://`.

> Catatan: Google Fonts membutuhkan koneksi internet. Tanpa internet, situs tetap berfungsi dengan font cadangan sistem.

### Lewat server lokal (disarankan)

Menjalankan lewat server membuat perilaku `fetch`/clipboard dan cache lebih konsisten:

```bash
# Python
python -m http.server 8000

# atau Node
npx serve .

# atau Bun
bunx serve .
```

Lalu buka `http://localhost:8000`.

Tidak ada proses instalasi, dependensi, atau kompilasi.

---

## Struktur Berkas

```
website-ai/
├─ index.html      # kerangka halaman + elemen top bar, hero, daftar bab, footer
├─ styles.css      # seluruh token, tata letak, animasi, mode baca, responsif
├─ content.js      # SUMBER KEBENARAN seluruh materi (window.SITE, window.CHAPTERS)
├─ app.js          # render konten, akordeon, pencarian, progres, toast
├─ orbit.js        # buku 3D, orbit, fisika pegas, fallback statis
├─ favicon.svg
├─ README.md
├─ PRD_Website_Edukasi_AI.md
└─ ARTIFICIAL INTELLIGENCE.docx
```

---

## Cara Mengedit Materi

Semua teks berada di **`content.js`**. Jangan menulis materi langsung di `index.html`.

### Metadata situs

```js
window.SITE = {
  name: "AI Room",
  title: "Artificial Intelligence",
  subtitle: "Peluang, Tantangan, dan Pengaruhnya terhadap Kehidupan Manusia",
  year: 2026,
  authors: [
    { name: "Nama Penyusun", nim: "NIM" }
  ]
};
```

Nama dan NIM di footer dirender otomatis dari `SITE.authors`.

### Menambah atau mengubah bab

```js
window.CHAPTERS = [
  {
    id: "bab-1",              // dipakai untuk hash #bab-1
    no: 1,
    title: "Pengenalan Artificial Intelligence",
    short: "Pengenalan AI",   // label pendek di chip, buku, dan progres
    colors: {
      cover: "#f4f1ea",
      ink: "#141414",
      accent: "#2f5d3a"
    },
    blocks: [ /* blok materi */ ]
  }
];
```

Nomor bab (`no`) dan urutan array menentukan tampilan. `id` harus unik dan mengikuti pola `bab-N` agar tautan `#bab-N` bekerja.

### Tipe blok yang didukung

| `type` | Properti | Tampilan |
|---|---|---|
| `p` | `text` | Paragraf |
| `h3` | `text` | Subjudul bagian |
| `h4` | `text` | Subjudul kecil |
| `list` | `items: []` | Daftar berpoin |
| `timeline` | `title`, `items: [{ year, text }]` | Linimasa sejarah |
| `termlist` | `items: [{ term, text }]` | Daftar istilah + penjelasan |
| `callout` | `label`, `text` | Kotak sorotan (Analisis, Contoh Kasus, Kesimpulan) |
| `note` | `text` | Catatan bernuansa |
| `diagram` | `layers: []` | Diagram bersarang (opsional M4) |
| `compare` | `cols: [{ label, tone, items }]` | Dua kolom manfaat vs dampak (opsional M4) |
| `competency` | `items: []` | Kartu kompetensi bernomor (opsional M4) |

Contoh:

```js
{ type: "p", text: "Satu paragraf materi." },
{ type: "list", items: ["Poin pertama.", "Poin kedua."] },
{ type: "callout", label: "Analisis", text: "Isi analisis." }
```

Setelah menyimpan perubahan, muat ulang halaman — tidak perlu menyentuh HTML, CSS, atau JS lain. Pencarian dan progres juga ikut memperbarui diri secara otomatis karena indeks dibangun dari `content.js`.

> Penting: teks dari §12 tidak boleh diubah maknanya. Merapikan format diperbolehkan; menambah klaim baru tidak.

---

## Fitur

- **Akordeon eksklusif** — hanya satu bab terbuka; panel memakai animasi `grid-template-rows: 0fr → 1fr` sehingga bab di bawahnya terdorong, bukan tertimpa.
- **Pengalaman membaca hidup** — blok materi muncul saat masuk viewport (IntersectionObserver), judul disingkap seperti tirai, poin daftar berurutan, garis waktu menggambar ke bawah, diagram terbuka lapis demi lapis, kartu kompetensi dan kolom perbandingan naik bergantian, serta sorotan menggambar bilah aksennya.
- **Tipografi editorial** — paragraf pembuka memakai drop cap, ukuran baca lebih lega, dan setiap bab menampilkan estimasi waktu baca.
- **Progres baca** — garis tipis di bawah bilah atas dan bilah vertikal di panel kiri terisi mengikuti posisi baca bab yang sedang terbuka.
- **Hash URL** — `#bab-3` membuka Bab 3 saat dimuat dan diperbarui saat bab dibuka/ditutup.
- **Mode Baca** — judul mengecil, orbit meredup, fokus ke daftar bab. Switch **Orbit / Baca** di kanan bawah.
- **Buku 3D + orbit** — enam buku CSS 3D mengorbit judul dengan fisika pegas, tilt kursor, parallax, repel halus, hover, dan tooltip. Klik buku membuka babnya.
- **Pencarian** — indeks otomatis seluruh blok, hasil dengan sorotan, navigasi panah, Enter untuk membuka, `/` untuk fokus ke kolom pencarian.
- **Progres belajar** — disimpan di `localStorage` (`airoom.progress.v1`), dropdown bilah atas, tombol **Tandai selesai**, **Bab berikutnya**, dan reset. Mencapai 6/6 memicu toast dan animasi perayaan buku.
- **Chip pintasan**, **salin tautan bab**, **toast**, **skip link**, ARIA, fokus keyboard, dan `prefers-reduced-motion`.
- **Fallback statis** — jika perangkat lambat atau pengguna meminta gerak dikurangi, orbit diganti baris enam buku tanpa animasi.

### Pintasan keyboard

| Tombol | Aksi |
|---|---|
| `Tab` | Berpindah antarelemen interaktif |
| `Enter` / `Space` | Membuka/menutup bab, memilih hasil pencarian |
| `↑` / `↓` | Berpindah antarjudul bab atau hasil pencarian |
| `Home` / `End` | Ke judul bab pertama/terakhir |
| `Esc` | Menutup pencarian, menu progres, atau bab yang terbuka |
| `/` | Fokus ke kolom pencarian |

---

## Keputusan

1. **Skrip klasik, bukan ES module.** PRD mencontohkan `export const`, tetapi `index.html` harus bisa dibuka langsung tanpa server. `content.js` dan `orbit.js` karena itu memakai global `window.SITE`, `window.CHAPTERS`, dan `window.Orbit` agar tidak terkena batasan CORS `file://`.
2. **Materi tetap utuh.** Seluruh teks §12 dipertahankan; hanya dipecah menjadi blok terstruktur. Judul bagian (`1.1`, `2.1`, dst.) dirender sebagai `h3`; rincian yang di PRD berupa satu baris `h4` + penjelasan dipecah menjadi `h4` dan `p` tanpa mengubah kalimat. Satu penyesuaian kecil: kalimat pembuka Bab 3 memakai "Artificial Intelligence" (bukan "AI") agar drop cap terbaca sebagai satu kata; maknanya tidak berubah.
3. **Visual opsional dari saran §12.** Ditambahkan diagram bersarang AI ⊃ ML ⊃ DL ⊃ Generative AI (Bab 2), perbandingan dua kolom dampak positif/negatif (Bab 4), dan grid kompetensi 4 dimensi (Bab 5). Tidak ada klaim baru di luar teks.
4. **Orbit memakai jalur rounded-rectangle.** PRD menyebut superellipse; bentuk rounded-rectangle dengan perhitungan panjang busur dipilih agar distribusi buku stabil dan tetap terasa mengorbit. Fisika tetap satu loop `requestAnimationFrame` dengan integrator pegas 4 substep dan `dt` maksimum 0,033.
5. **Fallback performa konservatif.** Fallback statis hanya aktif jika empat jendela pengukuran berturut-turut benar-benar di bawah 32 fps, sehingga tab yang sempat di-throttle tidak salah dianggap perangkat lemah. `?fallback=off` mematikan fallback otomatis (berguna untuk pengujian visual).
6. **Mini-book memakai animasi cover berputar**, bukan carousel enam wajah, agar tetap tajam dan ringan pada ukuran judul.
7. **Progres disimpan lokal.** Tidak ada akun/server. Jika `localStorage` diblokir, situs tetap berjalan dan progres hanya bertahan selama halaman terbuka (ditangani dengan `try/catch`).
8. **Label "Selesai" pada bab** menggantikan teks tombol, bukan menambah elemen baru, agar status tetap terbaca pembaca layar lewat `aria-pressed`.
9. **Bahasa Indonesia** untuk seluruh antarmuka, pesan toast, dan README.
10. **Animasi baca bertahap, bukan satu animasi global.** Setiap tipe blok punya gerak yang sesuai konteks: paragraf naik lembut, judul disingkap, daftar berurutan, garis waktu menggambar, diagram membuka lapis, kartu dan kolom perbandingan naik bergantian. Semua memakai IntersectionObserver dan hanya berjalan sekali per blok agar tidak mengganggu saat membaca ulang.
11. **Warna aksen teks tetap terbaca.** Beberapa sampul memakai aksen terang (krem, kuning, hijau muda). Untuk penanda kecil di atas kertas, `--mark` menurunkan aksen ke versi yang kontrasnya cukup, sementara warna asli tetap dipakai pada buku dan elemen dekoratif besar.
12. **Gerak dihormati.** Saat `prefers-reduced-motion: reduce`, seluruh blok langsung tampil tanpa transisi, orbit diganti baris statis, dan garis progres tetap berfungsi tanpa animasi.

---

## Yang Belum Dikerjakan

Dari M4 (opsional):

- **Kuis latihan per bab** — belum ada.
- **Mode gelap** — belum ada.
- **Drag & throw buku orbit** — belum ada; interaksi buku saat ini hover, tilt, dan klik untuk membuka bab.

Yang sudah diambil dari M4: **salin tautan bab**, **diagram konten**, **perbandingan dua kolom**, dan **grid kompetensi**.

M1, M2, dan M3 sudah berfungsi penuh.

---

## Catatan Pengujian

- Diuji pada Chrome/Edge versi terbaru, lebar 320px, 390px, 768px, dan 1440px tanpa scroll horizontal.
- Tidak ada error konsol.
- 26 pemeriksaan fungsional lulus (akordeon, ARIA, keyboard, pencarian, progres, mode baca, deep link, fallback, dan overflow 320px).
- Lighthouse Accessibility: **100** (Chrome headless, 1440×900). Axe-core juga tidak menemukan pelanggaran WCAG 2.1 A/AA, termasuk saat bab dalam keadaan terbuka.
- `prefers-reduced-motion` mengganti orbit dengan baris statis enam buku, menampilkan seluruh blok tanpa animasi, dan mematikan transisi besar.
- Untuk memeriksa tampilan orbit penuh tanpa fallback performa: buka `index.html?fallback=off`.

---

## Sumber

Materi: dokumen kelompok **Artificial Intelligence** (`ARTIFICIAL INTELLIGENCE.docx`), dirangkum dalam `PRD_Website_Edukasi_AI.md` §12.

Penyusun:

- Sandi Fadilah — 251010500294
- Aditiya Nugroho — 251010500273
- Rizka Amalia — 251010504059
- Neneng Auziah — 251010503109
- Sabrina Nurul. M — 251010503572
