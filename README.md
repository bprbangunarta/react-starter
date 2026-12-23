# Starter Kit

Kerangka antarmuka **React + TypeScript + Vite + Tailwind** untuk dasbor admin internal dengan tampilan Compact UI (padat dan rapi),
lengkap dengan layar **autentikasi, MFA, dan audit log**. Proyek ini **hanya frontend**: semua data berasal dari server tiruan di peramban,
jadi setiap layar sudah bisa dicoba dan terasa seperti aslinya. Backend dikerjakan pihak lain; mereka cukup mengikuti kontrak di
[API.md](docs/API.md) dan tidak ada layar yang perlu ditulis ulang.

## Menjalankan

Butuh Node.js 20.19+ atau 22.12+ (syarat Vite 8).

```bash
npm install
npm run dev          # http://localhost:5173
npm run check        # tsc + ESLint + Prettier + pemeriksa standar + tes (wajib lolos sebelum selesai)
npm run typecheck    # hanya tsc; npm run format:check untuk memeriksa format tanpa mengubah
npm run test         # hanya tes (Vitest); npm run test:watch untuk mode pantau
npm run format       # merapikan kode dengan Prettier
npm run build        # check + vite build ke dist/ + anggaran ukuran bundel
npm run preview      # menjalankan hasil build
npm run test:e2e     # tes ujung ke ujung (Playwright, Chromium) terhadap hasil build; sekali: npx playwright install chromium
npm run test:e2e:all # juga Firefox dan WebKit (yang dipakai CI); sekali: npx playwright install firefox webkit
```

Masuk dengan **`admin` / `password`**. Untuk mencoba kata sandi kedaluwarsa, masuk dengan **`kadaluarsa` / `password`** (kata sandinya dibuat 45 hari lalu; batasnya 30 hari). Data tiruan (pengguna, audit log, notifikasi, sesi) disimpan di `localStorage` pada kunci
`starterkit.db.v5`; hapus kunci itu (atau pakai jendela penyamaran) untuk mengulang dari awal. Bila peramban memakai alamat selain
`localhost`, fitur kriptografi (`crypto.subtle`) butuh HTTPS.

## Yang sudah ada

| Bidang | Isi |
|---|---|
| **Autentikasi** | Login (email atau username), keluar, penjaga halaman, sesi, halaman error layar penuh, penanda koneksi putus/pulih |
| **MFA** | Aplikasi authenticator (TOTP **sungguhan**: kunci dibuat acak, QR dipindai Google Authenticator, kode divalidasi dengan toleransi ±30 detik), OTP email (kodenya tampil di toast karena tidak ada email), 8 kode pemulihan sekali pakai, batas 5 kode salah, jeda kirim ulang, pengaturan dan pemutusan di Profil, pengingat bila belum aktif |
| **Pengguna** | Daftar, tambah, ubah, dan nonaktifkan pengguna; tiga peran dengan hak akses (`src/lib/permissions.ts`). Coba masuk sebagai `rina` / `password` (Operator) |
| **Pengaturan** | Contoh halaman pengaturan: identitas aplikasi, ganti/pulihkan logo, favicon, thumbnail, dan uji status layanan (data tiruan) |
| **Audit Logs** | Daftar terbaru dulu (semua kolom berisi data bisa diurutkan) dengan pencarian, filter tanggal/modul/hasil, paginasi, detail sebelum/sesudah, **ekspor CSV**, dan **verifikasi integritas rantai hash** (SHA-256) yang sungguhan. Coba ubah satu entri di `localStorage` lalu tekan "Periksa": rantai terputus dan entri yang diubah terdeteksi |
| **Isian** | `CurrencyInput` (Rp, format ribuan), `MaskedInput` (telepon, NIK, NPWP), `FilteredInput` (huruf dan karakter terbatas), `InputGroup` (isian + tombol di sampingnya), `ColorInput`, `Textarea` (penghitung di label), `Checkbox`, `Switch`, `RadioGroup`, `Combobox`, `MultiCombobox`, `DatePicker`, `DateRangePicker`, `TimePicker`, `TagInput`, `Slider`, `FileInput`; contoh hidup di `/ui-guideline` |
| **Unggah berkas** | `FileUploader`: dropzone dengan antrean, dua unggahan serentak, progres per berkas, batalkan, coba lagi; `http.upload` (XHR, progres dan pembatalan) |
| **Navigasi dan umpan balik** | `Breadcrumb`, `Stepper`, `Progress`, `Accordion`, `Drawer`, `Tabs`, `Dropdown`, `Tooltip`, toast; gerak halus yang mati bila `prefers-reduced-motion` |
| **Tema** | Terang dan gelap (token yang sama, kontras dites di keduanya); bawaannya mengikuti sistem, pilihan lewat tombol Tema di header disimpan di peramban dan diterapkan sebelum halaman tergambar tanpa kedip |
| **File Manage** | Halaman contoh pengelola berkas (`/file-manage`): folder, tampilan kotak atau daftar, unggah, ubah nama, hapus, rincian di laci (data demo di memori) |
| **Kata sandi kedaluwarsa** | Setelah masuk dengan benar, bila kata sandi lebih tua dari 30 hari, layar `/password-expired` meminta kata sandi baru (3 kolom yang sama dengan Profil). Kata sandi baru tidak boleh sama dengan yang sekarang atau 5 sebelumnya; lalu lanjut ke verifikasi dua langkah atau langsung masuk |
| **Profil** | Data akun, foto profil (unggah, ganti, hapus), ganti kata sandi (validasi, batas percobaan, tercatat di audit log), pengaturan MFA |
| **Sesi tak aktif** | `IdleTimeout`: peringatan satu menit sebelum batas diam server habis (tetap masuk atau keluar), lalu keluar otomatis. Batasnya dari `/me` (`session.idle_minutes`, 30 menit di server tiruan) |
| **Grafik** | `DonutChart`, `ColumnChart`, `BarChart` dengan angka tertulis di samping tiap bagian dan warna seri bertoken (`chart-1` sampai `chart-5`) |
| **Kerangka** | Sidebar: Dashboard (placeholder) dan bagian Sistem (Audit Logs, UI Guideline, File Manage), bel notifikasi (tandai dibaca), menu akun (Profil, Keluar) |
| **Referensi** | Halaman `/ui-guideline` (semua komponen dan token), template email OTP, halaman error statis, aturan tampilan dan kode |

Tidak ada peran/izin dan tidak ada manajemen pengguna (sengaja dikeluarkan). Sidebar berisi Dashboard, Audit Logs, UI Guideline, dan File Manage; Profil dan Keluar ada di menu akun.

## Struktur proyek

```
src/
  main.tsx, App.tsx          pintu masuk dan daftar rute
  index.css                  token tema dan CSS global (sumber gaya satu-satunya)
  lib/
    http.ts                  SATU-SATUNYA pintu ke server (tiruan atau fetch) + aturan respons
    form.ts                  useForm: data, errors (dari 422), processing, post/put/delete
    resource.ts              useResource: memuat data GET dengan parameter
    download.ts              unduh CSV (tiruan membuat berkas di peramban)
    format.ts, utils.ts      format tanggal/rupiah, cn()
    mask.ts                  aturan mask isian (telepon, NIK, NPWP) untuk MaskedInput
    password.ts              generatePassword (kata sandi acak yang aman)
    brand.ts                 nama aplikasi dan huruf logo (diubah lewat `npm run rebrand`)
    title.ts                 useTitle: judul tab "Halaman - <nama aplikasi>"
  auth/session.tsx           siapa yang masuk (me), notifikasi, keluar
  layouts/menu.ts            daftar menu (satu-satunya), submenu, dan aturan penamaannya
  layouts/app-layout.tsx     sidebar, header, menu akun, pengingat MFA, laci menu ponsel
  pages/                     login, two-factor-challenge, password-expired, dashboard, profile, audit-logs, ui-guideline, not-found
  components/ui/             komponen dasar: button, input, field, combobox, data-table, dialog, dropdown, date-picker, currency-input,
                             masked-input, color-input, textarea, choice (checkbox/switch/radio), file-input, misc (Card, Alert, Badge, ...)
  components/                bel notifikasi, penanda jaringan, dialog konfirmasi kata sandi (reauth), kolom kata sandi bersama, avatar dan editor foto, IdleTimeout, error boundary
  hooks/use-network-status.ts
  mock/                      server tiruan (HAPUS saat backend asli siap)
email/                       template email OTP (TypeScript, dan Blade untuk Laravel)
error-pages/                 halaman error statis (401, 403, 404, 419, 429, 500, 503)
scripts/                     pemeriksa standar kode, pembuat halaman error, rebrand
Dockerfile, nginx.conf,      pengemasan produksi: UI statis + proxy `/api/` ke backend (ubah `backend:7100` di nginx.conf)
security-headers.conf
.env.example                 ALLOW_INDEXING (akses mesin pencarian)
README.md                    panduan ini
AGENTS.md                    peta dokumen dan ringkasan aturan (baca dulu bila mengubah kode)
docs/                        STANDARDS.md (aturan wajib kode dan tampilan), API.md (kontrak endpoint), ai/ (MEMORY, STATE, BACKLOG: catatan kerja untuk agent dan pemilik)
```

## Cara kerja server tiruan dan melepasnya

Semua layar memanggil `http.get/post/put/delete(url, data)` (`src/lib/http.ts`) dan **tidak tahu** siapa yang menjawab. Saat
`USE_MOCK` menyala (bawaan), jawabannya dari `src/mock/server.ts` (tunda 0,2 detik supaya loading terlihat, lalu JSON atau galat). Bila backend
sudah menjawab sesuai kontrak:

1. Pastikan backend mengikuti [API.md](docs/API.md). Yang paling penting bagi layar:
   - sukses = 2xx dengan JSON (bila ada `message`, tampil sebagai toast);
   - validasi gagal = **422** `{ "message": "...", "errors": { "kolom": ["pesan"] } }` (pesan tampil di bawah kolom);
   - belum masuk = **401** (layar kembali ke login).
2. **Coba dulu tanpa mengubah kode:** jalankan dengan `VITE_USE_MOCK=false` (variabel lingkungan atau `.env`); semua panggilan menjadi `fetch` ke backend lewat proxy `/api`.
3. **Lepas server tiruan** (lima sunting; hasilnya sudah dicoba: `tsc` dan ESLint bersih):
   1. Hapus folder `src/mock/`.
   2. `src/lib/http.ts`: hapus `import { handleMock }`, baris `export const USE_MOCK = ...` (beserta komentarnya), dan blok `if (USE_MOCK) { return ... }` di awal
      `send()`. Permintaan menjadi `fetch(API_BASE + url)` dengan cookie sesi (`credentials: 'include'`); isi `API_BASE` bila perlu.
   3. `src/lib/download.ts`: sisakan cabang backend saja (`window.location.assign(...)`), hapus impor `USE_MOCK`/`http` dan kode pembuat berkas
      di peramban. Ekspor CSV (`/audit-logs/export`) cukup mengalirkan `text/csv`.
   4. `src/pages/login.tsx`: hapus blok petunjuk `{USE_MOCK && (...)}` beserta impor `USE_MOCK` dan ikon `Info`.
   5. `src/test/setup.ts`: hapus impor `resetDb` dan pemanggilannya (tes yang memakai server tiruan ikut hilang bersama folder `src/mock/`).
4. Saat pengembangan, `vite.config.ts` meneruskan `/api/*` ke `API_URL` (bawaan `http://127.0.0.1:8000`, tanpa awalan `/api`); di
   produksi `nginx.conf` melakukan hal yang sama.

Bila backend memakai token alih-alih cookie, ubah `send()` di `src/lib/http.ts` (satu tempat) untuk menambah header
`Authorization`; tidak ada layar yang berubah.

## Rebranding

Satu perintah mengganti nama, warna utama, favicon, template email, dan halaman error:

```bash
npm run rebrand -- --name "Nama Aplikasi" --color "#0f766e"      # --initial N untuk huruf logo (bawaan: huruf pertama nama)
```

Yang diubah: `src/lib/brand.ts` (satu-satunya sumber nama dan huruf logo; dipakai sidebar, login, 404, judul tab, pratinjau email),
token `--color-primary`, `-hover`, `-soft` di `src/index.css` (dihitung dari hex ke OKLCH; ada peringatan bila teks putih di atasnya
kurang kontras), `<title>` di `index.html`, nama di `package.json`, `public/favicon.svg` dan `favicon.ico` (persegi membulat berwarna utama
dengan huruf logo), warna merek di `email/`, dan `error-pages/`. Salah satu opsi boleh dipakai sendiri. Pembuatan `favicon.ico` butuh
`rsvg-convert` dan ImageMagick (`brew install librsvg imagemagick`); tanpa itu skrip memberi tahu dan `favicon.svg` tetap diperbarui.

Secara manual:

- **Warna utama:** ubah tiga token primary di `src/index.css`; warna status (berhasil, info, peringatan, galat) tidak ikut berubah.
- **Logo/favicon sendiri:** timpa `public/favicon.svg`, `public/favicon.ico` (32×32 atau multi-ukuran), dan bila perlu ganti kotak huruf di
  `app-layout.tsx`, `login.tsx`, `not-found.tsx` dengan `<img>`. Email dan halaman error memakai kotak huruf sebaris (ubah di `email/` dan
  `scripts/error-pages.ts`).
- **Nama perusahaan di email:** parameter `company` pada `renderLoginCodeEmail`; di versi Blade lewat `config('app.company')` (bawaan: nama aplikasi).
- **Kunci demo** `starterkit.db.v5` di `src/mock/db.ts` boleh diganti; ia hilang bersama `src/mock/` saat backend tersambung.

## Praktik terbaik yang sudah diterapkan

Walau hanya frontend statis, dasar-dasar produksinya sudah ada. Yang **sengaja belum** ada ditulis di bawah supaya jelas.

| Bidang | Sudah | Keterangan |
|---|---|---|
| Kinerja | pemecahan kode per halaman (`React.lazy`), aset ber-hash dengan cache setahun, gzip di nginx, font dilayani sendiri | bundel awal sekitar 115 kB gzip; `scripts/check-bundle.mjs` menggagalkan build bila melewati 150 kB |
| Keamanan | CSP, `X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, COOP di `security-headers.conf`; tanpa skrip pihak ketiga; tanpa `dangerouslySetInnerHTML`; rahasia tidak di klien | HSTS tersedia (dikomentari), aktifkan bila nginx melayani HTTPS |
| Aksesibilitas | label terhubung ke isian (`Field`), ESLint `jsx-a11y`, tes axe pada halaman utama (`src/a11y.test.tsx`), skip link, fokus dialog lewat Radix, kontras warna dihitung (teks AA, ikon 3:1), `lang="id"` | |
| Kualitas | `strict` TypeScript, ESLint (hooks, promise, a11y), Prettier, pemeriksa aturan rumah, Vitest, tes ujung ke ujung Playwright (`e2e/`), hook pra-commit (`.githooks/`), CI GitHub Actions (`.github/workflows/ci.yml`) | `npm run check` menjalankan semuanya kecuali tes ujung ke ujung |
| Ketahanan | `ErrorBoundary`, keadaan memuat/kosong/galat di tiap daftar, penanda koneksi putus, galat 422 per kolom, muat ulang otomatis sekali bila potongan kode lama hilang setelah deploy | |
| Pemantauan galat | satu pintu keluar, `reportError` di `src/lib/report.ts` (ErrorBoundary, galat yang lolos, janji tertolak) | pasang Sentry atau sejenisnya lewat `setErrorReporter` sebelum aplikasi dirender; jangan kirim rahasia |
| Operasional | Docker multi-tahap dengan `HEALTHCHECK`, `engines` dan `.nvmrc`, `.editorconfig`, Dependabot mingguan, `npm audit` di CI, 0 kerentanan saat ini | `overrides` untuk `minimatch` di `typescript-estree` (lihat MEMORY) |

Yang belum ada (beserta alasan dan prioritasnya) dicatat di [docs/ai/BACKLOG.md](docs/ai/BACKLOG.md).

<a id="indexing"></a>
## Pratinjau tautan

Alamat mana pun yang dibagikan menampilkan pratinjau yang sama: "Nama aplikasi - Nama lengkap", deskripsi, dan `public/brand/thumbnail.png`. Nilainya dari
`src/lib/brand.ts`. Bangun dengan `SITE_URL=https://admin.example.com npm run build` (Docker: `--build-arg SITE_URL=...`) agar alamat gambar lengkap;
tanpa itu banyak aplikasi tidak menampilkan gambar. Gambar bawaan dibuat ulang dengan `node scripts/brand-images.mjs`.

## Akses mesin pencarian (anti-crawl)

Ini aplikasi admin internal, jadi **bawaannya tertutup bagi mesin pencari**: meta `noindex, nofollow`, `robots.txt` berisi `Disallow: /`,
dan header `X-Robots-Tag: noindex, nofollow` di nginx. Halaman error statis selalu `noindex`. Semuanya dikendalikan satu variabel:

| Mode | Cara |
|---|---|
| **Tertutup (bawaan)** | tidak perlu apa-apa, atau `ALLOW_INDEXING=false` |
| **Boleh diindeks** | bangun dengan `ALLOW_INDEXING=true npm run build` (atau tulis di `.env`; contoh di `.env.example`), dan untuk Docker: `docker build --build-arg ALLOW_INDEXING=true .` |

`vite.config.ts` menyuntikkan meta dan membuat `dist/robots.txt` sesuai variabel itu (juga dilayani saat `npm run dev`); `Dockerfile`
menghapus header `X-Robots-Tag` dari `security-headers.conf` bila `true`. Tanpa Docker, atur header yang sama di web server Anda.
`robots.txt` hanya meminta crawler yang patuh; ia bukan kontrol akses. Untuk data sungguhan tetap andalkan login dan, bila perlu,
pembatasan jaringan (VPN/IP).

## Menambah halaman

1. **Halaman:** buat `src/pages/orders.tsx`, pakai `useTitle`, `PageCard`, dan komponen dari `components/ui`.
2. **Rute:** tambahkan di `src/App.tsx` di dalam grup `AppLayout`:
   `<Route path="/orders" element={<Orders />} />`
3. **Menu:** tambahkan satu objek di `MENU` pada `src/layouts/menu.ts` (`label`, `to`, `icon` dari lucide-react). Satu nama dari label sampai berkas: `/orders` untuk "Orders" berarti `pages/orders.tsx` dan rute `/orders` (tes menegakkannya); label maksimal dua kata dan 15 karakter.
4. **Data:** `const { data, loading, error, reload } = useResource<Order[]>('/orders', { search, page })`.
5. **Tabel:** definisikan `Column<Order>[]` dan pakai `DataTable` (lihat `src/pages/audit-logs.tsx` sebagai contoh lengkap:
   filter, pencarian tertunda, paginasi, dialog detail).
6. **Formulir:**
   ```tsx
   const form = useForm({ name: '' });
   form.post('/orders', { onSuccess: () => navigate('/orders') });
   // form.errors.name berisi pesan dari 422; form.processing untuk tombol loading
   ```
7. **Tiruan (opsional):** tambahkan rute di `src/mock/server.ts` supaya halaman baru bisa dicoba tanpa backend; catat endpoint-nya
   di [API.md](docs/API.md).

## UI Guideline, token, dan CSS acuan

- **`src/index.css`** adalah CSS acuan: token warna (`oklch`), ukuran teks, kalender kompak, dan gaya dasar.
- **`/ui-guideline`** (sidebar → UI Guideline) menampilkan semua komponen, warna, ukuran, dialog, tabel, dan email OTP. Tabelnya berupa contoh CRUD statis (Tambah, Ubah, Hapus lewat dialog form dan konfirmasi hapus) yang bisa disalin untuk halaman baru.
  Bandingkan layar baru dengannya.
- **[docs/STANDARDS.md](docs/STANDARDS.md)** memuat aturan Compact UI dan tabel token (ukuran, tabel, tombol, dialog, DatePicker, Combobox).

## Template email kode OTP

`email/login-code.ts` berisi `renderLoginCodeEmail()`: fungsi murni tanpa dependensi yang menghasilkan `{ subject, html, text }`.
HTML memakai tabel dan gaya sebaris (agar tampil benar di aplikasi email), ada versi teks biasa dan teks pratinjau.

```ts
import { renderLoginCodeEmail } from './email/login-code';

const { subject, html, text } = renderLoginCodeEmail({
    appName: 'Nama Aplikasi',
    company: 'PT Nama Perusahaan',   // opsional, untuk baris hak cipta
    code: '482915',
    minutes: 10,
    name: 'Rina',                    // opsional
    sentAt: '1 Oktober 2026, 21:16 WIB',
    brandColor: '#33479f',           // opsional
});
// kirim lewat pengirim email Anda (nodemailer, Resend, SES, ...): subject, html, dan text sekaligus
```

Pratinjaunya tampil di `/ui-guideline`. Untuk Laravel, versi Blade yang sama ada di `email/blade/` (`login-code.blade.php`,
`login-code-text.blade.php`, dan kelas `LoginCode.php.txt`). Aturan OTP sisi server (hash, masa berlaku, batas salah) ada di [docs/API.md](docs/API.md), bagian "Aturan sisi server".

## Halaman error statis

Pratinjau ketujuhnya (termasuk 503 pemeliharaan) ada di `/ui-guideline` (tautan ke `/ui-guideline/errors/:status`). Semua halaman error memakai satu tata letak, `StatusScreen`: kotak ikon, kode besar yang memudar (hiasan), judul berupa kata (503 berjudul "Sedang dalam pemeliharaan"), penjelasan, dan jalan keluar. Warnanya mengikuti nada: aksen, peringatan (kedaluwarsa, terlalu banyak permintaan, pemeliharaan), atau bahaya (akses ditolak, galat).

`error-pages/` berisi HTML mandiri (tanpa aset) untuk 401, 403, 404, 419, 429, 500, dan 503, untuk disajikan server web atau
framework saat aplikasi tidak bisa menjawab (pemeliharaan, galat server). Nama, huruf logo, dan warnanya diambil dari `src/lib/brand.ts` dan
`src/index.css` (jadi ikut berubah lewat `npm run rebrand`); buat ulang bila perlu, argumen opsional menimpa nama:

```bash
npm run error-pages -- "Nama Aplikasi"
```

Isi kata, ikon, dan nadanya satu sumber dengan aplikasi (`src/lib/error-pages.ts`), tata letak dan warnanya dari `src/index.css` (blok `status`); halaman statis mengikuti tema terang atau gelap yang dipilih di aplikasi (`/theme-init.js`, berkas milik aplikasi sendiri yang diizinkan CSP), atau tema sistem bila belum memilih. Tes memastikan HTML yang tersimpan mutakhir.

Di dalam aplikasi ada dua bentuk (`variant`): **standalone** memenuhi jendela, di luar kerangka (404 dari `not-found.tsx`, respons 503 lewat `MaintenanceGate`, galat yang menjatuhkan seluruh aplikasi), dan **embedded** tetap di dalam kerangka dengan sidebar dan header (galat render sebuah halaman, ditangkap `ErrorBoundary` di `AppLayout`; pindah halaman membersihkannya). Galat render memakai `ErrorScreen`: pesan galat asli tidak pernah tampil, pengunjung hanya melihat **kode referensi** (`ERR-20261204-165116-Z03Q`) yang bisa disalin untuk dikirim ke dukungan; kode yang sama ikut ke `reportError` bersama galatnya supaya laporan bisa dicocokkan dengan log. Detail teknis hanya tampil saat pengembangan. Tombol Kembali di 404 kembali ke halaman asal, atau ke beranda bila alamat dibuka langsung.

## Aturan kode dan pemeriksaan otomatis

Baca [docs/STANDARDS.md](docs/STANDARDS.md). Ringkasnya: kode berbahasa Inggris dan teks layar berbahasa Indonesia, TypeScript ketat
tanpa `any`, semua akses server lewat `http`, semua tabel lewat `DataTable`, warna hanya lewat token, plus aturan React (hooks, efek, `key`).
`npm run standards` memeriksa yang bisa dicek mesin (tabel mentah, warna tertulis langsung, `any`, `@ts-ignore`, `fetch` langsung,
`dangerouslySetInnerHTML`, `localStorage`, ekspor bawaan, `key` berindeks, `console.log`, penjajaran judul+aksi) dan menjadi bagian dari
`npm run check` dan `npm run build`.

## Serah terima ke tim backend

Proyek ini hanya frontend. Yang diserahkan ke tim backend adalah [docs/API.md](docs/API.md): daftar endpoint, bentuk request dan respons,
galat 422, dan aturan yang diasumsikan layar. Cara mengimplementasikannya (penyimpanan, hash, pembatasan percobaan, rantai hash audit log,
pengiriman email) sepenuhnya urusan mereka. Dari sisi frontend, serah terima selesai bila:

- [ ] semua endpoint di `docs/API.md` menjawab dengan bentuk yang sama, termasuk galat 422 dan 401;
- [ ] server tiruan sudah dilepas (langkah di atas) dan `npm run check` lolos;
- [ ] proxy `/api` (`vite.config.ts`, `nginx.conf`) menunjuk ke backend yang benar;
- [ ] akses mesin pencarian sesuai kebutuhan (lihat [Akses mesin pencarian](#indexing)).

## Merilis versi

Versi mengikuti [SemVer](https://semver.org); riwayatnya di [CHANGELOG.md](CHANGELOG.md).

```bash
npm run check && npm run test:e2e        # semua hijau
# ubah "version" di package.json dan tambahkan bagian baru di CHANGELOG.md
git commit -am "chore: release vX.Y.Z"
git tag -a vX.Y.Z -m "vX.Y.Z" && git push && git push --tags
gh release create vX.Y.Z --title "vX.Y.Z" --notes-file <(sed -n '/^## \[X.Y.Z\]/,/^## \[/p' CHANGELOG.md | sed '$d')
```

Berlisensi MIT ([LICENSE](LICENSE)). `private: true` di `package.json` hanya mencegah publikasi tidak sengaja ke npm.

## Pemecahan masalah

| Gejala | Penyebab dan cara |
|---|---|
| Layar kosong sebentar saat pertama dibuka | Server tiruan membuat 160 entri audit log berantai hash sekali saja (sekitar satu detik) |
| "crypto.subtle undefined" | Dibuka lewat `http://` selain `localhost`; pakai HTTPS atau `localhost` |
| Ingin mengulang dari awal | Hapus kunci `starterkit.db.v5` di `localStorage` |
| Kode authenticator ditolak | Jam perangkat harus akurat; kode berlaku 30 detik dengan toleransi ±1 langkah |
| Kode OTP email tidak datang | Tidak ada email sungguhan; kodenya tampil di toast "demo: ......" |
| `npm run build` gagal di `standards` | Baca baris yang dilaporkan; aturannya dijelaskan di docs/STANDARDS.md |
