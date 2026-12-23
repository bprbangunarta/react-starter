# Kontrak API

Dokumen ini adalah **kontrak yang diharapkan frontend**, bahan serah terima ke tim backend. Bagaimana backend mengimplementasikannya adalah urusan mereka;
layar hanya bergantung pada bentuk request/respons di bawah.

Semua layar memanggil `http.get/post/put/delete(url, data)` di `src/lib/http.ts`. Saat ini jawabannya dari `src/mock/server.ts`
(`USE_MOCK` menyala, dapat dimatikan dengan `VITE_USE_MOCK=false`). Setelah backend menjawab sesuai kontrak ini, server tiruan dilepas dengan langkah di
[README](../README.md#cara-kerja-server-tiruan-dan-melepasnya).

## Aturan umum

- JSON masuk dan keluar. Sesi lewat cookie (`credentials: 'include'`); tambahkan CSRF/token bila backend membutuhkan.
- **Berhasil:** status 2xx, isi bebas. Bila ada `message`, tampil sebagai toast hijau.
- **Validasi gagal:** status **422**, `{ "message": "...", "errors": { "kolom": ["pesan pertama", ...] } }`. Pesan pertama tiap kolom
  tampil di bawah kolom itu.
- **Gagal lain:** status 4xx/5xx, `{ "message": "..." }` (tampil sebagai toast merah). **401** = belum masuk (layar kembali ke login).
- **Sesi diakhiri dengan sengaja** (masuk di perangkat lain, kredensial berubah): `401` dengan `{ "code": "session_ended", "message": "..." }`; pesannya tampil sebagai toast sebelum layar kembali ke login.
- **Unggah berkas:** isi `multipart/form-data` (`FormData`), tanpa tipe konten JSON; galat validasi tetap 422 per kolom.
- **Konfirmasi kata sandi:** untuk aksi sensitif backend boleh membalas **403** `{ "code": "reauth_required", "message": "..." }`; UI membuka dialog konfirmasi (`components/reauth-dialog.tsx`) yang memanggil `POST /reauth`, lalu pengguna mengulangi aksinya.
- Teks untuk pengguna berbahasa Indonesia. Waktu dalam ISO 8601.

## Sesi

| Metode | URL | Isi / hasil |
|---|---|---|
| GET | `/me` | `{ user: {id,name,username,email,avatar_url}, security: {enabled, method: 'totp'\|'email'\|null}, session: {idle_minutes}, notifications: {unread, items[]} }`, 401 bila belum masuk. `avatar_url` null bila tak ada foto; `idle_minutes` batas diam yang ditegakkan server (layar memperingatkan satu menit sebelumnya dan memanggil `/me` sesekali selama orang bekerja) |
| POST | `/login` | `{ username, password, remember }` → `{ two_factor: false, ...me }`, atau `{ two_factor: true }` (lanjut ke verifikasi), atau `{ two_factor: false, password_expired: true }` (kata sandi benar tetapi sudah kedaluwarsa; lanjut ke perpanjangan, belum ada sesi). 422 `errors.username` bila salah |
| POST | `/logout` | `{}` |
| POST | `/reauth` | `{ password }` → `{ message }` (sesi dianggap "segar" beberapa menit). 422 `errors.password` bila salah |

## Kata sandi kedaluwarsa saat masuk

Kebijakan (di server, bawaan tiruan 30 hari): kata sandi berlaku `max_age_days` sejak terakhir diubah. Saat masuk dengan kata sandi benar tetapi
sudah lewat batas, `POST /login` membalas `password_expired: true` dan **belum membuat sesi**; UI membuka layar perpanjangan.

| Metode | URL | Isi / hasil |
|---|---|---|
| GET | `/password-expired` | `{ name, username, max_age_days }`; 401 bila tidak ada yang menunggu perpanjangan |
| POST | `/password-expired` | `{ current_password, password, password_confirmation }` → seperti `/login` (`{ two_factor: true }` atau `me`). 422 per kolom (lihat aturan di bawah); 422 `current_password` bila salah atau terlalu sering salah |
| POST | `/password-expired/cancel` | `{}` (kembali ke login) |

Aturan kata sandi baru (juga berlaku untuk `PUT /profile/password`), semuanya 422 di kolomnya: minimal 8 karakter (`password`), konfirmasi sama
(`password_confirmation`), **tidak sama dengan kata sandi saat ini** dan **tidak sama dengan N kata sandi sebelumnya** (bawaan tiruan 5; `password`).
Layar tidak melihat riwayatnya: ia hanya menampilkan pesan 422 dari server.
Kejadian audit: `auth.password_expired`, `auth.password_expired_changed`, `auth.password_expired_change_failed`.

## Verifikasi dua langkah saat masuk

| Metode | URL | Isi / hasil |
|---|---|---|
| GET | `/two-factor-challenge` | `{ method, name, email, wait, recovery_available }`; 401 bila tidak ada yang menunggu verifikasi |
| POST | `/two-factor-challenge` | `{ code, recovery: boolean }` → `me`. 422 `errors.code` bila salah; 401 setelah terlalu banyak salah (kembali ke login) |
| POST | `/two-factor-challenge/resend` | OTP email: `{ message, wait }` (detik sampai boleh kirim lagi), 422 bila masih ditahan |
| POST | `/two-factor-challenge/cancel` | `{}` |

## Profil dan MFA

| Metode | URL | Isi / hasil |
|---|---|---|
| GET | `/profile` | `{ account: {name,username,email}, twoFactor: {method, emailAvailable, recoveryRemaining} }` |
| POST | `/profile/avatar` | `multipart/form-data` berisi `avatar` (JPG, PNG, atau WebP, maksimal 2 MB) → `{ message }`. 422 `errors.avatar` bila tipe atau ukuran salah. Pembatasan yang sama ditegakkan layar, tetapi server memeriksa lagi |
| DELETE | `/profile/avatar` | → `{ message }`; foto diganti huruf pertama nama |
| POST | `/files` | *Contoh untuk `FileUploader` (UI Guideline, File Manage); ganti dengan endpoint unggah produk Anda.* `multipart/form-data` berisi `file` → `{ message }`; 422 `errors.file` bila ditolak. Dikirim lewat `http.upload` (XHR, melaporkan progres dan bisa dibatalkan); mock hanya memutar progresnya |
| PUT | `/profile/password` | `{ current_password, password, password_confirmation }`. 422 per kolom |
| POST | `/profile/two-factor/totp/start` | `{ secret, uri }` (`uri` = `otpauth://totp/...`, dibuat jadi QR di layar) |
| POST | `/profile/two-factor/totp` | `{ code }` → `{ message, recovery_codes: string[] }` |
| POST | `/profile/two-factor/email/send` | `{ message, wait }` |
| POST | `/profile/two-factor/email` | `{ code }` → `{ message, recovery_codes }` |
| DELETE | `/profile/two-factor` | `{ code }` (kode aplikasi, OTP email, atau kode pemulihan) → `{ message }` |

Kode pemulihan: 8 kode berbentuk `xxxxx-xxxxx`, sekali pakai, hanya ditampilkan saat MFA diaktifkan.

## Pengguna dan peran

`/me` juga mengirim `role` dan `permissions` (`users.manage`, `audit.view`, `settings.manage`; daftar di `src/lib/permissions.ts`). Layar memakainya untuk
menyembunyikan menu dan halaman; **server wajib memeriksa hak akses di setiap permintaan**, menjawab 403, dan mencatat penolakan ke audit log.
Akun nonaktif tidak bisa masuk dan sesinya berakhir.

| Metode | URL | Isi / hasil |
|---|---|---|
| GET | `/users?search&role&status&sort&direction&page&per_page` | `{ data: [{id,name,username,email,role,active}], meta }`; `sort` ∈ `name`, `username`, `email`, `role`, `active`; `status` ∈ `active`, `inactive`. Tidak pernah mengirim kata sandi atau rahasia |
| POST | `/users` | `{ name, username, email, role, password }` → `{ message }`; 422 per kolom. Kata sandi awal wajib diganti saat masuk pertama |
| PUT | `/users/{id}` | `{ name, email, role, active }` → `{ message }`. Akun sendiri tidak boleh diubah perannya atau dinonaktifkan |

## Pengaturan

| Metode | URL | Isi / hasil |
|---|---|---|
| GET | `/branding` | **Tanpa sesi** (dipakai halaman masuk): `{ name, logo, favicon }`, gambar `null` = bawaan. Jangan menambah isian lain di sini |
| GET | `/settings` | `{ identity: {app_name,full_name,description}, images: {logo,favicon,thumbnail}, environment, services: [{id,name,address}] }`; gambar `null` = bawaan |
| PUT | `/settings/identity` | `{ app_name, full_name, description }` (maks. 40, 100, 300 karakter, semua wajib) → `{ message }`; 422 per kolom |
| POST | `/settings/images/{logo\|favicon\|thumbnail}` | `multipart/form-data` berisi `image` (logo dan thumbnail PNG/JPG/WebP maks. 2 MB; favicon PNG/WebP maks. 512 KB) → `{ message }`; 422 `errors.image` |
| DELETE | `/settings/images/{kind}` | kembali ke bawaan → `{ message }` |
| POST | `/settings/services/{id}/test` | `{ status: 'up'\|'down', latency_ms, note }` |

Semua endpoint ini khusus administrator; server memeriksa hak akses, mencatat perubahan dan pengujian ke audit log, dan tidak mengirim kredensial layanan ke layar.
Nama, logo, dan favicon yang disimpan langsung dipakai sidebar, halaman masuk, judul tab, dan ikon tab. Pratinjau tautan, halaman error statis, dan email
tetap dari `src/lib/brand.ts` (`npm run rebrand`).

**Pratinjau tautan:** setiap alamat menampilkan `og:title` = "Nama aplikasi - Nama lengkap", `og:description` = deskripsi, dan `og:image` = thumbnail.
Di starter ini meta ditulis saat build (`vite.config.ts`, alamat gambar dari `SITE_URL`). Bila nilainya harus mengikuti halaman Pengaturan, server yang
menyajikan `index.html` mengisinya dari data tersimpan; bot pratinjau tidak menjalankan JavaScript.

## Notifikasi

| Metode | URL | Hasil |
|---|---|---|
| POST | `/notifications/read-all` | body opsional `{ up_to }` (id notifikasi terbaru yang terlihat: hanya yang `id ≤ up_to` ditandai, supaya yang datang belakangan tetap belum dibaca) → `{ unread, items[] }` |
| POST | `/notifications/{id}/read` | `{ unread, items[] }` |

Item: `{ id, title, body, module, level: 'info'\|'success'\|'warning', url, read, at }`. `url` hanya diikuti bila berupa jalur di dalam aplikasi (diawali `/`, bukan `//`); selain itu tampil sebagai teks biasa.

## Audit log

Catatan tambah-saja (tidak pernah diubah atau dihapus) dengan **rantai hash**: `hash = SHA-256(isi entri + previous_hash)`; entri
pertama memakai hash nol. Layar hanya membaca dan menampilkan hasil `/audit-logs/verify`; contoh perhitungan acuan ada di `src/mock/audit.ts`.

| Metode | URL | Hasil |
|---|---|---|
| GET | `/audit-logs?search&module&outcome&from&to&sort&direction&page&per_page` | `{ data: Entry[], meta: {current_page,last_page,from,to,total,per_page}, modules: string[] }`, terbaru dulu. `sort` ∈ `time` (bawaan), `host`, `user`, `module`, `event`, `record`, `outcome` dan `direction` ∈ `asc`, `desc` (bawaan `desc`); nilai lain jatuh ke bawaan. Semua kolom berisi data bisa diurutkan, jadi server wajib punya indeks untuk tiap kunci. `per_page` ∈ 10, 25, 50 |
| GET | `/audit-logs/export?...filter yang sama` | berkas `text/csv` (kolom: Waktu, Pengguna, Modul, Kejadian, Data, Hasil, IP, URL) |
| POST | `/audit-logs/verify` | `{ ok, checked, broken_at, reason }`; hasilnya sendiri dicatat sebagai entri |

`Entry`: `{ id (angka atau string), at, user, username, module, event, action, subject_type, subject_id, subject, outcome: 'success'|'failure'|'denied', ip,
method, url, user_agent, request_id, old, new, context, previous_hash, hash }`. `old`/`new` = nilai kolom sebelum dan sesudah
(objek, boleh `null`).

Kejadian yang sebaiknya dicatat: masuk, keluar, gagal masuk, MFA (dikirim, gagal, berhasil, kode pemulihan dipakai), ganti kata
sandi (berhasil/gagal), MFA diaktifkan/dimatikan, ekspor dan verifikasi audit log, akses ditolak. **Jangan pernah** menyimpan
rahasia (kata sandi, kode, kunci) di `old`/`new`/`context`.

## Aturan sisi server yang diasumsikan layar

Ini kewajiban backend; layar tidak menegakkannya sendiri dan tidak boleh menggantikannya:

- Kata sandi minimal 8 karakter dan percobaan salah dibatasi; kata sandi hanya disimpan sebagai hash.
- OTP email berlaku 10 menit, maksimal 5 kali salah, ada jeda kirim ulang dan batas per jam, disimpan sebagai hash; 8 kode pemulihan sekali pakai (hash).
- Audit log tidak punya jalur ubah/hapus; verifikasi rantai juga dijalankan terjadwal di server.
- Kejadian di bagian Audit log di atas dicatat di server, tanpa rahasia (kata sandi, kode, kunci).

## Galat di sisi klien

Galat yang lolos di peramban (render, janji tertolak) tidak dikirim ke server secara bawaan; `reportError` di `src/lib/report.ts` hanya menulis ke konsol. Bila produk ingin
mencatatnya (layanan pemantauan atau endpoint sendiri), pasang lewat `setErrorReporter`; jangan menyertakan kata sandi, token, atau kode OTP.
