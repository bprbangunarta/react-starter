# Changelog

Format mengikuti [Keep a Changelog](https://keepachangelog.com/id-ID/1.1.0/), versi mengikuti [SemVer](https://semver.org/lang/id/).

## [1.3.0] - 2026-12-23

Pengaturan berlaku di seluruh aplikasi, dan menu Pengguna dengan peran.

### Diubah

- Menu **Pengguna** (`/users`): daftar, tambah, ubah, nonaktifkan, dan tiga peran (Administrator, Operator, Pengamat). Audit Logs, Pengaturan, dan Pengguna hanya terbuka bagi peran yang berhak (data tiruan di peramban dibuat ulang).
- Nama aplikasi, logo, dan favicon dari Pengaturan kini berlaku di sidebar, halaman masuk, judul tab, dan ikon tab.

## [1.2.0] - 2026-12-23

Header halaman di dalam kartu, halaman Pengaturan, dan halaman masuk yang baru.

### Ditambahkan

- Menu **Pengaturan** (`/settings`): identitas aplikasi, logo/favicon/thumbnail, dan status layanan yang bisa diuji (data tiruan).
- Halaman masuk memakai logo di atas form, menggantikan judul "Masuk" (`public/brand/logo.png`, versi gelap `logo-dark.png`) dan teks pengantar baru.
- Gambar bawaan logo (800×200), favicon (512×512), dan thumbnail (1200×630) di `public/brand/`, dibuat ulang oleh `npm run rebrand`.
- Pratinjau tautan (Open Graph) yang sama untuk semua alamat: "Nama aplikasi - Nama lengkap", deskripsi, dan thumbnail; `SITE_URL` untuk alamat gambar lengkap. `robots.txt` mengizinkan bot pratinjau, mesin pencari tetap ditutup.

### Diubah

- Semua halaman berada dalam satu kartu: judul, keterangan, dan tombol di header, isinya di dalam (`PageCard`, menggantikan `PageHeader`).
- Detail entri Audit Logs: dialog lebih lebar, kolom label berlatar abu, dan contoh data perubahan yang lebih lengkap (data tiruan di peramban dibuat ulang).
- UI Guideline: tombol contoh toast di bagian bawah layar.
- Aturan baru: baris di card form selalu penuh selebar wadahnya; contoh isian di UI Guideline disesuaikan.
- UI Guideline, kartu Isian: tiap kelompok diberi pita judul selebar kartu.
- Dua ilustrasi baru, `empty` dan `maintenance` (total lima); versi aplikasi tampil di bawah nama pada logo sidebar.
- Top bar: garis pemisah antara lonceng notifikasi dan menu akun.
- Dialog diperlebar: bawaan 540px (dari 360px), `wide` 720px, konfirmasi 450px.
- Dialog (`Modal` dan `ConfirmDialog`) muncul di bagian atas layar, tidak lagi di tengah.
- Detail entri Audit Logs: waktu tampil seperti di tabel, bukan teks ISO mentah.
- Audit Logs: tombol menjadi "Periksa" dan "Ekspor".
- `DatePicker`: tanggal bisa diketik langsung dengan format `DD/MM/YYYY`, tidak perlu mundur bulan demi bulan; kalender tetap tersedia lewat ikon di kanan. Tanggal yang tidak ada atau di luar rentang diberi pesan dan tidak dikirim.

## [1.1.0] - 2026-12-04

Konsep halaman error diganti mengikuti proyek `arsip`.

### Diubah

- Semua halaman error (401, 403, 404, 419, 429, 500, 503) memakai satu tata letak, `StatusScreen`: kotak ikon, kode besar yang memudar (hiasan), judul berupa kata, penjelasan, dan jalan keluar, dengan latar bertitik dan cahaya lembut sesuai nada (aksen, peringatan, bahaya). Menggantikan ilustrasi dan lencana "Kode ...".
- Dua bentuk: `standalone` (di luar kerangka) dan `embedded` (di dalam kerangka, sidebar dan header tetap ada).
- Halaman error statis (`error-pages/*.html`) memakai tata letak dan token yang sama, termasuk ikon pada tombol.
- Ilustrasi kini hanya untuk layar tamu (masuk, verifikasi, kata sandi kedaluwarsa); tujuh ilustrasi khusus error dan animasinya dihapus.
- Tombol Kembali di 404 kembali ke halaman asal, atau ke beranda bila alamat dibuka langsung.

### Ditambahkan

- `ErrorScreen`: galat render menampilkan **kode referensi** yang bisa disalin (`ERR-YYYYMMDD-HHMMSS-XXXX`); pesan galat asli tidak pernah tampil, detail teknis hanya saat pengembangan, dan kode yang sama ikut ke `reportError` bersama galatnya.
- `ErrorBoundary` per halaman di `AppLayout`: halaman yang gagal menampilkan galat di dalam kerangka, "Coba lagi" merender ulang bagian itu, dan pindah halaman membersihkannya.
- Pratinjau dan contoh embedded di UI Guideline; tes untuk `StatusScreen`, `ErrorScreen`, `ErrorBoundary`, kode referensi, aksesibilitas, dan skenario ujung ke ujung kode referensi.

### Diperbaiki

- Halaman error statis selalu tampil gelap karena nilai token gelap menimpa yang terang; sekarang terang secara bawaan dan gelap hanya saat sistem memintanya (dijaga tes).
- Halaman error statis (dan pratinjaunya di UI Guideline) kini mengikuti tema yang sedang dipakai di aplikasi, bukan hanya tema sistem: `/theme-init.js` menerapkan pilihan Terang atau Gelap yang tersimpan sebelum halaman tergambar.
- Dialog yang dibuka dari item menu (mis. Ubah nama di File Manage) kadang tidak mengembalikan fokus papan ketik ke tombol menu saat ditutup; fokus kini kembali ke tombol itu (tes unit dan e2e).

## [1.0.1] - 2026-11-13

### Diperbaiki

- `DateRangePicker` tidak lagi memanggil `onChange` setelah klik tanggal awal saja: filter Audit Logs dulu langsung berjalan dengan setengah rentang. Rentang baru dilaporkan saat tanggal akhir dipilih; tanggal awal saja dibuang bila kalender ditutup.

## [1.0.0] - 2026-11-13

Rilis pertama yang siap dipakai sebagai kerangka proyek. Berlisensi MIT.

### Ditambahkan

- Autentikasi: masuk dengan email atau username, penjaga halaman, sesi dan peringatan tak aktif (`IdleTimeout`), kata sandi kedaluwarsa, konfirmasi ulang kata sandi.
- MFA: authenticator TOTP sungguhan, OTP email, kode pemulihan, pengaturan di Profil.
- Audit Logs: daftar dengan pencarian, filter (rentang tanggal, modul, hasil), semua kolom bisa diurutkan, detail sebelum/sesudah, ekspor CSV, verifikasi rantai hash.
- Profil: data akun, foto profil, ganti kata sandi.
- File Manage: halaman contoh pengelola berkas (folder, tampilan kotak dan daftar, unggah, ubah nama, hapus, rincian di laci).
- Tema terang dan gelap dengan token yang sama di keduanya: mengikuti sistem, pilihan Terang/Gelap/Ikuti sistem lewat tombol Tema di header, diterapkan sebelum halaman tergambar tanpa kedip, kontras dites di kedua tema. Halaman error statis mengikuti tema sistem; `npm run rebrand` mengubah warna utama di kedua tema.
- Komponen: `Combobox`, `MultiCombobox`, `DatePicker`, `DateRangePicker`, `TimePicker`, `TagInput`, `Slider`, `Progress`, `Stepper`, `Accordion`, `Breadcrumb`, `Drawer`, `DataTable`, dialog, dropdown, tab, grafik, isian berformat, dan `FileUploader` (dropzone, antrean, progres, batalkan, coba lagi).
- `http.upload`: unggah dengan progres dan pembatalan.
- Gerak halus di seluruh aplikasi dan pada ilustrasi, mati bila `prefers-reduced-motion`.
- Halaman error layar penuh dengan ilustrasi, halaman pemeliharaan, halaman error statis untuk web server, template email OTP.
- Pemantauan galat: `reportError` dan `setErrorReporter` sebagai satu pintu keluar; muat ulang otomatis sekali bila potongan kode lama hilang setelah deploy.
- Kualitas: tes aksesibilitas (axe), tes ujung ke ujung Playwright di Chromium, Firefox, dan WebKit (alur utama, papan ketik, kalender, tema), anggaran ukuran bundel, hook pra-commit, Dependabot (versi mayor dilewati), `npm audit` di CI.
- Operasional: Docker multi-tahap dengan `HEALTHCHECK` (nginx 1.31), batas unggahan nginx 8 MB, `npm run rebrand` untuk nama, warna, favicon, email, dan halaman error.

### Diverifikasi

- Image Docker dibuat dan sehat; unggahan 5 MB lewat nginx lolos dan 9 MB ditolak 413; tanpa pelanggaran CSP di halaman utama.
- Tanpa luapan horizontal, kontrol tanpa nama, atau id ganda di 1280, 768, dan 375px pada Dashboard, Audit Logs, File Manage, dan UI Guideline.
- 0 kerentanan `npm audit`.

### Dikeluarkan dengan sengaja

- Peran dan izin, manajemen pengguna (urusan aplikasi turunan).
- Multi-bahasa dan PWA (lihat `docs/ai/BACKLOG.md`).
