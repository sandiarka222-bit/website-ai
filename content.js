/* ============================================================
   content.js — SEMUA MATERI WEBSITE
   ------------------------------------------------------------
   Ubah teks materi HANYA di file ini. Simpan, lalu refresh browser.
   Struktur blok yang didukung:
     p          -> paragraf
     h3         -> subjudul (mis. "1.1 ...")
     h4         -> sub-subjudul (mis. "A. Narrow AI")
     list       -> daftar berpoin (array of string)
     timeline   -> garis waktu (items: { year, text })
     termlist   -> daftar istilah (items: { term, text })
     callout    -> kotak sorotan (label, text)
     note       -> catatan kecil (text)
     diagram    -> diagram bersarang (layers: array of string)
     compare    -> dua kolom (cols: [{ label, tone, items }])
     competency -> kartu kompetensi (items: array of string)
   ============================================================ */

window.SITE = {
  name: "AI Room",
  title: "Artificial Intelligence",
  subtitle: "Peluang, Tantangan, dan Pengaruhnya terhadap Kehidupan Manusia",
  year: 2026,
  authors: [
    { name: "Sandi Fadilah", nim: "251010500294" },
    { name: "Aditiya Nugroho", nim: "251010500273" },
    { name: "Rizka Amalia", nim: "251010504059" },
    { name: "Neneng Auziah", nim: "251010503109" },
    { name: "Sabrina Nurul. M", nim: "251010503572" }
  ]
};

window.CHAPTERS = [
  {
    id: "bab-1",
    no: 1,
    short: "Pengenalan AI",
    title: "Pengenalan Artificial Intelligence",
    summary: "Teknologi yang memungkinkan komputer menjalankan tugas tertentu dengan kemampuan yang menyerupai proses kecerdasan manusia.",
    colors: { cover: "#ecebe6", spine: "#cfccc4", accent: "#1a1a1a" },
    blocks: [
      { type: "h3", text: "1.1 Pengertian Artificial Intelligence" },
      { type: "p", text: "Artificial Intelligence atau kecerdasan buatan merupakan salah satu cabang ilmu komputer yang mengembangkan sistem atau mesin agar mampu melakukan tugas-tugas yang biasanya membutuhkan kecerdasan manusia." },
      { type: "p", text: "Kemampuan tersebut meliputi:" },
      { type: "list", items: [
        "Mempelajari informasi.",
        "Mengenali pola.",
        "Memahami bahasa.",
        "Memecahkan masalah.",
        "Menganalisis data.",
        "Memberikan rekomendasi.",
        "Menghasilkan teks, gambar, dan konten lainnya."
      ] },
      { type: "p", text: "Secara sederhana, AI merupakan teknologi yang memungkinkan komputer menjalankan tugas tertentu dengan kemampuan yang menyerupai proses kecerdasan manusia." },
      { type: "p", text: "Contohnya adalah ChatGPT yang mampu memahami pertanyaan dan menghasilkan jawaban berdasarkan pola yang dipelajari dari data pelatihan." },
      { type: "h3", text: "1.2 Sejarah Perkembangan AI" },
      { type: "p", text: "Perkembangan AI tidak terjadi secara instan. Teknologi ini mengalami perjalanan panjang." },
      { type: "timeline", title: "Beberapa tahap perkembangan AI:", items: [
        { year: "1950", text: "Alan Turing memperkenalkan gagasan untuk menguji kemampuan mesin dalam menunjukkan perilaku yang menyerupai kecerdasan manusia melalui konsep yang dikenal sebagai Turing Test." },
        { year: "1956", text: "Istilah Artificial Intelligence mulai diperkenalkan dalam konferensi Dartmouth yang menjadi salah satu tonggak lahirnya bidang AI." },
        { year: "1997", text: "Komputer IBM Deep Blue berhasil mengalahkan juara dunia catur Garry Kasparov." },
        { year: "2010-an", text: "Perkembangan Machine Learning dan Deep Learning semakin pesat, termasuk dalam pengenalan wajah, suara, dan pengolahan bahasa." },
        { year: "2022", text: "ChatGPT diperkenalkan kepada publik dan meningkatkan popularitas teknologi Generative AI." },
        { year: "2024–2026", text: "AI semakin berkembang dalam bidang pendidikan, bisnis, kesehatan, industri, dan berbagai aktivitas profesional." }
      ] },
      { type: "h3", text: "1.3 Jenis-Jenis Artificial Intelligence" },
      { type: "p", text: "Secara konseptual, AI dapat dibedakan menjadi beberapa kategori." },
      { type: "h4", text: "A. Narrow AI (Artificial Narrow Intelligence)" },
      { type: "p", text: "AI yang dirancang untuk menjalankan tugas tertentu. Contoh:" },
      { type: "list", items: [
        "Google Translate.",
        "Sistem pengenalan wajah.",
        "Rekomendasi film Netflix.",
        "Chatbot layanan pelanggan."
      ] },
      { type: "h4", text: "B. General AI (Artificial General Intelligence)" },
      { type: "p", text: "Konsep AI yang memiliki kemampuan intelektual umum setara manusia dalam berbagai bidang." },
      { type: "p", text: "Teknologi ini masih menjadi tujuan penelitian dan belum tercapai sebagai sistem AI umum yang terbukti memiliki kemampuan setara manusia." },
      { type: "h4", text: "C. Super AI (Artificial Super Intelligence)" },
      { type: "p", text: "Konsep kecerdasan buatan hipotetis yang memiliki kemampuan intelektual melampaui manusia dalam berbagai aspek." },
      { type: "note", text: "Perlu dipahami bahwa General AI dan Super AI masih merupakan konsep teoretis, bukan teknologi yang sudah tersedia secara nyata." }
    ]
  },
  {
    id: "bab-2",
    no: 2,
    short: "Teknologi Dasar",
    title: "Teknologi yang Menjadi Dasar AI",
    summary: "Untuk memahami AI secara lebih mendalam, mahasiswa perlu mengenal beberapa teknologi yang menjadi fondasinya.",
    colors: { cover: "#1d4fd6", spine: "#153ba3", accent: "#f4f1ea" },
    blocks: [
      { type: "p", text: "Untuk memahami AI secara lebih mendalam, mahasiswa perlu mengenal beberapa teknologi yang menjadi fondasinya." },
      { type: "h3", text: "2.1 Machine Learning" },
      { type: "p", text: "Machine Learning merupakan bagian dari AI yang memungkinkan komputer mempelajari pola dari data sehingga dapat membuat prediksi atau keputusan tanpa harus diprogram secara khusus untuk setiap kemungkinan." },
      { type: "p", text: "Contoh penerapan:" },
      { type: "list", items: [
        "Memprediksi penjualan suatu perusahaan.",
        "Mendeteksi transaksi perbankan mencurigakan.",
        "Menganalisis perilaku konsumen.",
        "Memprediksi permintaan produk."
      ] },
      { type: "h3", text: "2.2 Deep Learning" },
      { type: "p", text: "Deep Learning merupakan bagian dari Machine Learning yang menggunakan jaringan saraf tiruan berlapis untuk mempelajari pola kompleks dalam data." },
      { type: "p", text: "Teknologi ini banyak digunakan dalam:" },
      { type: "list", items: [
        "Pengenalan wajah.",
        "Pengenalan suara.",
        "Kendaraan otonom.",
        "Analisis gambar medis.",
        "Pemrosesan bahasa alami."
      ] },
      { type: "h3", text: "2.3 Natural Language Processing (NLP)" },
      { type: "p", text: "NLP merupakan teknologi yang memungkinkan komputer memproses, memahami, dan menghasilkan bahasa manusia." },
      { type: "p", text: "Contoh:" },
      { type: "list", items: [
        "ChatGPT.",
        "Google Translate.",
        "Chatbot pelayanan pelanggan.",
        "Asisten virtual."
      ] },
      { type: "h3", text: "2.4 Generative AI" },
      { type: "p", text: "Generative AI adalah teknologi kecerdasan buatan yang dapat menghasilkan konten baru berdasarkan pola yang dipelajari dari data." },
      { type: "p", text: "Konten yang dapat dihasilkan meliputi:" },
      { type: "list", items: [
        "Teks.",
        "Gambar.",
        "Musik.",
        "Video.",
        "Kode pemrograman."
      ] },
      { type: "p", text: "Contoh aplikasinya adalah ChatGPT, Google Gemini, dan generator gambar berbasis AI." },
      { type: "diagram", layers: [
        "Artificial Intelligence",
        "Machine Learning",
        "Deep Learning",
        "Generative AI"
      ] }
    ]
  },
  {
    id: "bab-3",
    no: 3,
    short: "Penerapan AI",
    title: "Penerapan AI dalam Kehidupan Manusia",
    summary: "Artificial Intelligence bukan hanya digunakan dalam dunia teknologi, tetapi juga telah dimanfaatkan dalam berbagai sektor kehidupan.",
    colors: { cover: "#1f4a3a", spine: "#163629", accent: "#efe6d4" },
    blocks: [
      { type: "p", text: "Artificial Intelligence bukan hanya digunakan dalam dunia teknologi, tetapi juga telah dimanfaatkan dalam berbagai sektor kehidupan." },
      { type: "h3", text: "3.1 Bidang Pendidikan" },
      { type: "p", text: "AI memberikan perubahan dalam proses pembelajaran dan kegiatan akademik. Contoh penerapan:" },
      { type: "list", items: [
        "Membantu mahasiswa memahami materi perkuliahan.",
        "Membantu mencari dan mengorganisasi informasi.",
        "Membuat latihan soal.",
        "Membantu penerjemahan bahasa.",
        "Memberikan rekomendasi materi pembelajaran."
      ] },
      { type: "callout", label: "Analisis", text: "AI dapat meningkatkan efisiensi pembelajaran. Namun, mahasiswa tetap harus memiliki kemampuan berpikir kritis agar tidak hanya bergantung pada jawaban yang dihasilkan AI." },
      { type: "h3", text: "3.2 Bidang Kesehatan" },
      { type: "p", text: "AI dapat membantu tenaga medis dalam mengolah informasi dan mendukung proses pemeriksaan kesehatan. Contoh:" },
      { type: "list", items: [
        "Membantu menganalisis hasil pencitraan medis.",
        "Membantu mendeteksi pola penyakit.",
        "Membantu pengelolaan rekam medis.",
        "Mendukung penelitian dan pengembangan obat."
      ] },
      { type: "callout", label: "Analisis", text: "AI dapat membantu meningkatkan efisiensi pelayanan kesehatan, tetapi keputusan medis tetap membutuhkan pertimbangan dan tanggung jawab tenaga profesional." },
      { type: "h3", text: "3.3 Bidang Ekonomi dan Bisnis" },
      { type: "p", text: "AI memiliki peran penting dalam meningkatkan efisiensi kegiatan bisnis. Contoh:" },
      { type: "list", items: [
        "Memprediksi tren penjualan.",
        "Menganalisis perilaku konsumen.",
        "Mengembangkan strategi pemasaran digital.",
        "Mengoptimalkan pelayanan pelanggan.",
        "Mengelola persediaan barang."
      ] },
      { type: "callout", label: "Contoh Kasus", text: "Sebuah perusahaan toko online menggunakan AI untuk menganalisis riwayat pembelian konsumen. Berdasarkan data tersebut, sistem dapat memberikan rekomendasi produk yang sesuai dengan minat konsumen. Hasilnya, perusahaan berpotensi meningkatkan pengalaman pelanggan dan penjualan." },
      { type: "h3", text: "3.4 Bidang Industri" },
      { type: "p", text: "AI juga dimanfaatkan untuk mendukung otomatisasi proses produksi. Contoh:" },
      { type: "list", items: [
        "Robot produksi otomatis.",
        "Pemeriksaan kualitas produk.",
        "Pemeliharaan mesin berdasarkan prediksi kerusakan.",
        "Pengelolaan rantai pasok."
      ] },
      { type: "h3", text: "3.5 Bidang Transportasi" },
      { type: "p", text: "Contoh penerapan:" },
      { type: "list", items: [
        "Navigasi dan penentuan rute perjalanan.",
        "Prediksi kemacetan.",
        "Sistem bantuan pengemudi.",
        "Pengembangan kendaraan otonom."
      ] }
    ]
  },
  {
    id: "bab-4",
    no: 4,
    short: "Manfaat & Dampak",
    title: "Manfaat dan Dampak Negatif AI",
    summary: "Meskipun memiliki banyak manfaat, AI juga memiliki sejumlah risiko.",
    colors: { cover: "#f26b1d", spine: "#c9520f", accent: "#141414" },
    blocks: [
      { type: "h3", text: "4.1 Manfaat Artificial Intelligence" },
      { type: "p", text: "Berikut beberapa manfaat AI bagi kehidupan manusia." },
      { type: "termlist", items: [
        { term: "Efisiensi waktu", text: "Membantu menyelesaikan pekerjaan dengan lebih cepat." },
        { term: "Produktivitas", text: "Mempermudah pekerjaan yang membutuhkan pengolahan informasi." },
        { term: "Akurasi", text: "Membantu mengidentifikasi pola dan mengurangi kesalahan pada tugas tertentu." },
        { term: "Inovasi", text: "Mendorong munculnya produk dan layanan baru." },
        { term: "Akses informasi", text: "Mempermudah masyarakat memperoleh dan memahami informasi." }
      ] },
      { type: "h3", text: "4.2 Dampak Negatif Artificial Intelligence" },
      { type: "p", text: "Meskipun memiliki banyak manfaat, AI juga memiliki sejumlah risiko." },
      { type: "h4", text: "A. Ketergantungan Teknologi" },
      { type: "p", text: "Penggunaan AI secara berlebihan dapat membuat seseorang kurang melatih kemampuan berpikir mandiri." },
      { type: "h4", text: "B. Ancaman Lapangan Pekerjaan" },
      { type: "p", text: "Otomatisasi dapat mengurangi kebutuhan tenaga kerja untuk pekerjaan tertentu, terutama pekerjaan yang bersifat rutin dan berulang." },
      { type: "h4", text: "C. Penyebaran Informasi Palsu" },
      { type: "p", text: "AI dapat digunakan untuk membuat berita palsu, gambar manipulatif, dan video deepfake." },
      { type: "h4", text: "D. Kebocoran Data Pribadi" },
      { type: "p", text: "Informasi pribadi yang dimasukkan ke platform AI berpotensi menimbulkan risiko privasi apabila tidak dikelola dengan baik." },
      { type: "h4", text: "E. Bias Algoritma" },
      { type: "p", text: "AI dapat menghasilkan keputusan yang tidak adil apabila data pelatihan atau proses pengembangannya mengandung bias." },
      { type: "h3", text: "4.3 Analisis Dampak AI terhadap Mahasiswa" },
      { type: "p", text: "Mahasiswa merupakan salah satu kelompok yang banyak berinteraksi dengan teknologi AI." },
      { type: "compare", cols: [
        { label: "Dampak positif", tone: "pos", items: [
          "Mempermudah proses belajar.",
          "Membantu memahami materi sulit.",
          "Meningkatkan kreativitas.",
          "Membantu menyusun ide penelitian."
        ] },
        { label: "Dampak negatif", tone: "neg", items: [
          "Ketergantungan dalam mengerjakan tugas.",
          "Menurunnya kemampuan analisis apabila AI digunakan tanpa evaluasi.",
          "Potensi plagiarisme.",
          "Kurangnya pemahaman terhadap materi yang dikerjakan."
        ] }
      ] },
      { type: "callout", label: "Kesimpulan", text: "Oleh karena itu, AI seharusnya digunakan sebagai alat pendukung pembelajaran, bukan sebagai pengganti proses berpikir mahasiswa." }
    ]
  },
  {
    id: "bab-5",
    no: 5,
    short: "Etika & Tanggung Jawab",
    title: "Etika dan Tanggung Jawab Penggunaan AI",
    summary: "Penggunaan AI harus disertai pemahaman etika dan tanggung jawab.",
    colors: { cover: "#c9b8ee", spine: "#a995d8", accent: "#f7d23e" },
    blocks: [
      { type: "p", text: "Penggunaan AI harus disertai pemahaman etika dan tanggung jawab. Beberapa prinsip yang perlu diperhatikan:" },
      { type: "termlist", items: [
        { term: "Transparansi", text: "Menjelaskan penggunaan AI apabila diwajibkan dalam tugas atau penelitian." },
        { term: "Kejujuran akademik", text: "Tidak mengakui hasil pekerjaan AI sepenuhnya sebagai hasil pemikiran pribadi." },
        { term: "Perlindungan data", text: "Tidak memasukkan informasi rahasia atau data pribadi sembarangan." },
        { term: "Verifikasi informasi", text: "Memeriksa kembali kebenaran informasi yang dihasilkan AI." },
        { term: "Tanggung jawab manusia", text: "Pengguna tetap bertanggung jawab atas keputusan yang dibuat berdasarkan bantuan AI." }
      ] },
      { type: "p", text: "UNESCO dalam panduan penggunaan Generative AI untuk pendidikan dan penelitian menekankan pentingnya pendekatan yang berpusat pada manusia, perlindungan privasi, serta penggunaan AI yang aman dan bertanggung jawab." },
      { type: "p", text: "UNESCO juga mengembangkan kerangka kompetensi AI bagi mahasiswa yang mencakup empat dimensi utama:" },
      { type: "competency", items: [
        "Pola pikir yang berpusat pada manusia.",
        "Etika penggunaan AI.",
        "Teknik dan penerapan AI.",
        "Perancangan sistem AI."
      ] },
      { type: "p", text: "Keempat dimensi tersebut dikembangkan melalui tiga tingkat kompetensi, yaitu memahami, menerapkan, dan menciptakan." }
    ]
  },
  {
    id: "bab-6",
    no: 6,
    short: "Peluang & Tantangan",
    title: "Peluang dan Tantangan AI di Masa Depan",
    summary: "Perkembangan AI diperkirakan akan terus memengaruhi berbagai sektor kehidupan.",
    colors: { cover: "#121212", spine: "#000000", accent: "#d7ff3a" },
    blocks: [
      { type: "p", text: "Perkembangan AI diperkirakan akan terus memengaruhi berbagai sektor kehidupan." },
      { type: "h3", text: "6.1 Peluang AI" },
      { type: "list", items: [
        "Membuka peluang usaha berbasis teknologi.",
        "Menciptakan jenis pekerjaan baru.",
        "Meningkatkan inovasi dalam dunia pendidikan.",
        "Membantu pengembangan industri.",
        "Mendukung pengambilan keputusan berbasis data."
      ] },
      { type: "h3", text: "6.2 Tantangan AI" },
      { type: "list", items: [
        "Kesiapan sumber daya manusia.",
        "Kesenjangan akses teknologi.",
        "Keamanan informasi.",
        "Peraturan dan kebijakan penggunaan AI.",
        "Perlindungan hak cipta.",
        "Keseimbangan antara kemampuan manusia dan otomatisasi."
      ] },
      { type: "h3", text: "6.3 Kompetensi yang Perlu Dimiliki Mahasiswa" },
      { type: "p", text: "Menghadapi perkembangan AI, mahasiswa perlu mengembangkan beberapa kemampuan berikut:" },
      { type: "list", items: [
        "Digital literacy atau literasi digital.",
        "Critical thinking atau berpikir kritis.",
        "Problem solving atau pemecahan masalah.",
        "Creativity atau kreativitas.",
        "Communication atau kemampuan komunikasi.",
        "Adaptability atau kemampuan beradaptasi."
      ] },
      { type: "callout", label: "Penutup", text: "Kemampuan tersebut penting karena perkembangan teknologi tidak hanya membutuhkan orang yang mampu menggunakan AI, tetapi juga orang yang mampu mengevaluasi dan memanfaatkannya secara bertanggung jawab." }
    ]
  }
];

/* Penanda versi data konten (dipakai untuk dokumentasi saja). */
window.CONTENT_VERSION = "1.0.0";
