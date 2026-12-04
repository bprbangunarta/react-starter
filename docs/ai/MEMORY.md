# MEMORY: yang harus selalu diingat agent

Hanya pengetahuan berumur panjang yang **tidak bisa disimpulkan dari kode atau dokumen lain**. Aturan kode dan tampilan ada di [STANDARDS](../STANDARDS.md), kontrak endpoint di [API](../API.md),
pekerjaan tertunda di [BACKLOG](BACKLOG.md), kondisi terkini di [STATE](STATE.md). Jangan menyalin ke sini; jangan menaruh percakapan, log, atau asumsi yang belum dikonfirmasi.

## Pemilik dan gaya kerja

- Pemilik membaca hasil dan melaporkan temuan singkat ("kayaknya ada yang tidak sama"). Anggap itu **permintaan audit**, bukan satu tambalan: cocokkan sumber, UI Guideline (`/ui-guideline`),
  dokumen, dan kode dengan skrip, lalu perbaiki seluruh kelasnya dan jaga dengan tes atau pemeriksa mesin (pelajaran 2026-10-04: daftar token di UI Guideline tidak lengkap karena audit hanya per bagian).
- Pertanyaan berbentuk "apakah wajar / bukannya ... ?" meminta penilaian jujur, bukan persetujuan. Cek faktanya dulu (mis. aturan kartu header/body/footer ternyata tidak ada di mso-api) lalu jawab apa adanya.
- Suka keputusan tegas dari agent ("kamu lebih paham", "putusan sendiri"). Putuskan, jelaskan alasannya singkat, kerjakan.
- Komunikasi dalam bahasa Indonesia; kode, komentar, dan commit dalam bahasa Inggris.
- Pemilik mengoreksi inkonsistensi dengan tajam (ikon tombol, warna, penjajaran). Satu aturan yang konsisten lebih baik dari banyak kompromi; tulis sebagai aturan + pemeriksa mesin.

## Otorisasi git (instruksi pemilik, 2026-10-04)

- Remote `https://github.com/bprbangunarta/react-starter.git`, branch `main`.
- Agent commit dan **push sendiri** setelah tiap unit pekerjaan selesai (`npm run check` lolos), tanpa bertanya. Perubahan teks yang dibuat pemilik sendiri di berkas **ikut** di-commit dan di-push, tidak dikecualikan; periksa `git status` dulu.
- Pesan commit bahasa Inggris, satu perubahan logis per commit, dengan baris `Co-Authored-By` dari sistem. Tidak ada force-push, tidak menulis ulang riwayat, tidak menghapus branch tanpa diminta.

## Keputusan pemilik tentang produk

- **Starter berdiri sendiri.** Dulu tampilannya "sama persis" dengan aplikasi SIPEBRI; sekarang tidak ada rujukan ke aplikasi asal (2026-10-04). Jangan menulis ulang rujukan itu.
- **Hanya frontend.** Implementasi backend adalah urusan tim lain; starter menyerahkan **kontrak** `docs/API.md` dan langkah melepas server tiruan. Jangan menulis panduan implementasi backend.
- `mso-api/admin-ui` (repo `/Users/Bananay/Claude/mso-api`) adalah turunan starter yang dipakai nyata. Dulu pemilik meminta starter diselaraskan dengan versi di sana; kini starter lebih maju (lihat BACKLOG).
- **Proyek turunan `codex`** (`/Users/Bananay/Claude/codex`, Laravel API + React, repo `bprbangunarta/codex`, cabang kerja `v2.0/alpha`) memakai starter ini dan sudah banyak disesuaikan. Pada 2026-10-19 pemilik
  meminta aturan UI dan komponen generik dari sana dibawa ke starter. Dibawa: format tanggal/angka satu tempat, hint `Field` sebagai tooltip, `fieldIcon`, header tabel kapital tanpa bungkus, `Dialog xl`,
  `FilteredInput`, larangan `type=number/tel`, grafik, `Avatar` + editor foto, `IdleTimeout`, perbaikan `NotificationBell`, `layouts/menu.ts` + submenu + tes nama menu, pengerasan skrip, token `muted` 0.53.
  **Tidak dibawa** (alasan): `ReferenceManager`, `RegionPicker`, halaman karyawan/SSO (domain), `NoPermission` dan `can` (starter tanpa peran; ada di BACKLOG), aturan kata "akun" (pilihan bahasa codex),
  komentar dan nama tes berbahasa Indonesia (codex) karena starter menulis kode dan tes berbahasa Inggris, CSRF `X-XSRF-TOKEN` (Laravel). Bila codex berubah lagi, bandingkan `resources/js` dengan `src` dan bawa yang generik.
- Pemilik memutuskan (2026-10-19): **kolom tabel tidak pernah disembunyikan di layar sempit; tabel menggulir ke samping** (codex memakai `hideBelow` luas, starter menghapusnya). Pengurutan: **semua** kolom berisi data punya tombol header
  (termasuk audit log; kolom aksi saja yang tidak), dan teks header tabel satu ukuran lebih kecil (`text-2xs`); baris dirapatkan (`py-1`, kolom aksi `py-0.5`). Dua tombol aksi sejajar di header halaman harus sama besar: sama lebar (`PageHeader` memakai grid; `actions` tanpa `div` pembungkus), di ponsel dua kolom penuh seperti filter, dan semua varian `Button` berbagi kotak border 1px yang sama. Pemilik menguji di ekstensi Chrome "Mobile Simulator - Responsive Testing Tool" (Chromium berbingkai iPhone), bukan di iOS Simulator; ukur lewat panel browser mobile.
- **Ukuran uji (pemilik, 2026-10-19):** desktop selalu **1280px**, bukan lebar bawaan panel; lalu 768px dan 375px (320px dan 390–430px untuk ponsel). Di panel browser bawaan: `resize_window` dengan `width: 1280, height: 800` (lebar tetap setelah navigasi
  lewat `history.pushState`; muat ulang penuh bila perlu), lalu ukur `scrollWidth`/`clientWidth`, elemen yang melewati tepi, kontrol tanpa nama, dan id ganda. Kembalikan ke `preset: desktop` setelah selesai.
- Menu diganti pemilik (2026-10-19): "Audit Logs" (`/audit-logs`) dan "UI Guideline" (`/ui-guideline`), urutan Audit Logs dulu; judul layar sama dengan label.
- Sengaja **tanpa** peran/izin dan manajemen pengguna. Halaman API Key, Pengguna, dan Referensi milik mso-api tidak dibawa; UI Guideline sudah menjadi contoh CRUD statis.
- Aplikasi **internal**: tertutup bagi mesin pencari secara bawaan; `ALLOW_INDEXING=true` untuk membuka. Rebranding lewat `npm run rebrand`.
- Aturan UI yang diputuskan pemilik: kartu = header/body/footer, footer hanya bila ada tombol; ikon tombol ditentukan **tempatnya** (tabel di STANDARDS); kolom tabel tidak boleh bertumpuk (satu nilai satu kolom).
- Kata sandi kedaluwarsa 30 hari di mock, tiga kolom seperti Profil, tidak boleh sama dengan kata sandi sebelumnya (2026-10-04).

## Keputusan teknis yang tidak terlihat dari kode

- **Lisensi MIT** (pemilik, 2026-11-13), pemegang hak cipta `bprbangunarta`. Rilis lama v1.0.0 dan v1.0.1 dihapus dan v1.0.0 dirilis ulang dari awal atas permintaan pemilik; jangan membuat v1.0.1 untuk isi yang sama.
- **Tema gelap** memakai nama token yang sama; pilihan tema disimpan di `localStorage` (satu pengecualian aturan penyimpanan, bukan rahasia). Teks di atas isian primary memakai `text-on-primary`, bukan `text-white`.

- **`overrides` minimatch:** `package.json` memaksa `minimatch ^11.0.8` hanya untuk `@typescript-eslint/typescript-estree` (peringatan `npm audit` moderat); jangan dijadikan override global, ESLint sendiri butuh minimatch lama. Hapus setelah `typescript-eslint` merilis versi yang memperbaikinya.
- **ESLint 9, bukan 10:** `eslint-plugin-jsx-a11y` belum mendukung ESLint 10. Naikkan hanya bila plugin itu sudah mendukung.
- Aturan ESLint `react-hooks/set-state-in-effect` dan `jsx-a11y/no-autofocus` sengaja dimatikan (alasan ada di `eslint.config.js`); jangan diaktifkan ulang tanpa alasan.
- Info (biru, hue 250) sengaja terpisah dari warna utama supaya tidak bentrok setelah rebranding.
- Kunci demo localStorage `starterkit.db.v3`; naikkan versinya bila bentuk data tiruan berubah.
- Mock menyimpan kata sandi sebagai teks **hanya untuk demo**; backend asli wajib hash.

## Jebakan yang sudah diketahui

- Skrip yang merapikan impor (pernah dipakai untuk membuang impor tak terpakai) menghapus impor efek samping seperti `import 'react-day-picker/style.css'`; akibatnya kalender tampil tanpa gaya. Periksa `git diff` untuk baris `-import '` setelah merapikan impor dengan skrip.

- Vite 8 butuh Node 20.19+ atau 22.12+. `tsconfig.json` hanya memuat tipe `vite/client`: tes yang membaca berkas memakai `// @vitest-environment node` dan `/// <reference types="node" />`.
- Dialog yang dibuka lewat state (tanpa `Dialog.Trigger` Radix) kehilangan pengembalian fokus: selalu pakai `useRestoreFocus` (sudah di `Modal`, `ConfirmDialog`, laci). Uji fokus di browser harus memakai `activeElement`, bukan event `focus` (jendela pane tidak fokus OS).
- ESLint `react-hooks/purity` menolak `useRef(Date.now())` saat render: pakai `useState(() => Date.now())` lalu `useRef(nilai)`. `react-hooks` juga menolak mengubah variabel biasa saat render (hitung total berjalan lebih dulu).
- Tes saling bergantung lewat cache DB tiruan (`src/mock/db.ts`): `src/test/setup.ts` memanggil `resetDb()` setelah tiap tes; jangan mengandalkan keadaan dari tes lain (mis. kata sandi yang diganti).
- Isi sunting `replace` Python pada berkas yang sudah di-Prettier bisa meleset karena pemformatan; periksa `assert` dan jalankan ulang setelah membaca potongan aslinya.
- Vitest dengan `css: false` mengosongkan impor CSS (termasuk `?raw`): baca `index.css` lewat `node:fs`.
- Di panel browser bawaan: `cmd+a` tidak memilih teks (isi kolom lewat `form_input`), ref bisa basi setelah render ulang (cari ulang), dan pembukaan pertama sebuah halaman butuh ±2 detik (server dev mengompilasi modul lazy; data tiruan juga dibuat sekali). Setelah `npm update` atau server dev baru menyala, muat ulang penuh halaman uji; modul lazy lama gagal diambil dan `ErrorBoundary` tampil.
- zsh: tanda `--include=*.tsx` tanpa kutip membuat grep gagal; pakai `--include='*.tsx'`. `sed -i` di macOS butuh argumen cadangan (`-i.bak`).
- Keputusan pemilik (2026-12-04): halaman error mengikuti konsep proyek `arsip` (`StatusScreen`: ikon, kode besar, judul kata, kode referensi untuk galat, varian standalone dan embedded), tanpa ilustrasi; ilustrasi hanya untuk layar tamu. Sebelumnya (2026-10-19): judul kata, bukan "503 Service Unavailable"; layar tamu mobile first dengan merek di tengah bilah atas. Skrip generator memakai `tsx` (`scripts/*.ts`). Pemilik menguji dengan ekstensi Chrome Mobile Simulator, bukan iOS Simulator.
- `.prettierignore` mengecualikan `*.md`, `error-pages`, `public`, dan `email/blade`; jalankan Prettier pada dokumen secara eksplisit bila perlu.
- Pembuatan `favicon.ico` oleh `npm run rebrand` butuh `rsvg-convert` dan ImageMagick (ImageMagick saja gagal merender teks SVG).
- Setelah menghentikan server dev (`pkill -f vite`), halaman yang masih terbuka akan menumpuk galat `ERR_CONNECTION_REFUSED` dari ping koneksi; itu bukan galat aplikasi.
