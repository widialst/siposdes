# 🔒 SECURITY_TESTING.md — Dokumentasi Self-Testing Keamanan SIPOSDES

> **Mata Kuliah:** Cyber Security  
> **Aplikasi:** SIPOSDES — Sistem Posyandu Desa Siklus Hidup Seroja  
> **URL:** http://localhost:3000 (dev) | https://posyandu.widiheyy.my.id (prod)  
> **Tanggal Pengujian:** ____________  
> **Penguji:** Widia

---

## 📋 Tabel 1 — Pengujian SQL Injection

| No | Skenario Uji | Input Uji | Endpoint / Form | Mekanisme Proteksi | Hasil yang Diharapkan | Status |
|----|-------------|-----------|-----------------|-------------------|----------------------|--------|
| 1 | SQL Injection pada form login (email) | `' OR '1'='1` | POST /auth/login | Supabase parameterized query | Login gagal, pesan error generic | ☐ Pass / ☐ Fail |
| 2 | SQL Injection pada form login (password) | `' OR 1=1--` | POST /auth/login | Supabase parameterized query | Login gagal, tidak ada bypass | ☐ Pass / ☐ Fail |
| 3 | SQL Injection pada form tambah pasien | `Robert'); DROP TABLE pasien;--` | Form tambah pasien | Zod validation + parameterized query | Error validasi, tabel tidak terhapus | ☐ Pass / ☐ Fail |
| 4 | SQL Injection pada field NIK | `1234567890123456' UNION SELECT * FROM profiles--` | Form tambah pasien | Zod: maxLength(16) + regex angka saja | Error validasi format NIK | ☐ Pass / ☐ Fail |
| 5 | SQL Injection pada field pencarian | `%' UNION SELECT email,password FROM auth.users--` | Filter/query pasien | Supabase parameterized query | Tidak ada data bocor | ☐ Pass / ☐ Fail |

**Kesimpulan SQL Injection:** ___________________________________________

---

## 📋 Tabel 2 — Pengujian XSS (Cross-Site Scripting)

| No | Skenario Uji | Payload XSS | Form / Field | Mekanisme Proteksi | Hasil yang Diharapkan | Status |
|----|-------------|-------------|--------------|-------------------|----------------------|--------|
| 1 | Stored XSS pada nama pasien | `<script>alert('XSS')</script>` | Form tambah pasien — nama_lengkap | Zod regex hanya huruf + sanitizeText() | Script tidak dieksekusi, tampil sebagai teks | ☐ Pass / ☐ Fail |
| 2 | Stored XSS pada alamat | `<img src=x onerror=alert(1)>` | Form tambah pasien — alamat | sanitizeLongText() strip HTML tags | Tag dibuang, tampil sebagai teks biasa | ☐ Pass / ☐ Fail |
| 3 | Stored XSS pada keluhan | `<svg onload=alert(document.cookie)>` | Form pemeriksaan — keluhan | sanitizeLongText() | Tag SVG dibuang | ☐ Pass / ☐ Fail |
| 4 | XSS via event handler | `" onfocus="alert(1)"` | Semua input teks | Zod validation + sanitizeText() | Input ditolak atau disanitasi | ☐ Pass / ☐ Fail |
| 5 | XSS pada catatan bidan | `<iframe src=javascript:alert(1)>` | Form pemeriksaan — catatan_bidan | sanitizeLongText() strip iframe | Tag iframe dibuang | ☐ Pass / ☐ Fail |
| 6 | Cookie theft via XSS | Cek apakah cookie bisa dibaca JS: `document.cookie` di console browser | Browser DevTools Console | HttpOnly cookie (@supabase/ssr) | Cookie tidak muncul — HttpOnly bekerja | ☐ Pass / ☐ Fail |
| 7 | CSP Header aktif | Cek Response Header di DevTools → Network | Semua halaman | next.config.ts CSP header | Header `Content-Security-Policy` ada | ☐ Pass / ☐ Fail |

**Cara Verifikasi Cookie HttpOnly:**
```
1. Buka browser → Login ke SIPOSDES
2. Buka DevTools (F12) → Console
3. Ketik: document.cookie
4. Hasil yang diharapkan: "" (kosong) — HttpOnly berhasil
```

**Kesimpulan XSS:** ___________________________________________

---

## 📋 Tabel 3 — Pengujian Brute-Force & Rate Limiting

| No | Skenario Uji | Langkah Uji | Mekanisme Proteksi | Hasil yang Diharapkan | Status |
|----|-------------|-------------|-------------------|----------------------|--------|
| 1 | Brute-force login (5 percobaan) | Login dengan email benar + password salah sebanyak 5x | Rate limiter per email (max 5) | Percobaan ke-6 menampilkan pesan block | ☐ Pass / ☐ Fail |
| 2 | Brute-force login (10 percobaan dari IP sama) | Gunakan email berbeda-beda, login gagal 10x dari IP sama | Rate limiter per IP (max 10) | Percobaan ke-11 diblok dari IP tersebut | ☐ Pass / ☐ Fail |
| 3 | Pesan error tidak bocorkan info | Login dengan email tidak terdaftar vs email terdaftar + password salah | Generic error message | Kedua kasus tampilkan pesan yang SAMA | ☐ Pass / ☐ Fail |
| 4 | Reset rate limit setelah login berhasil | Login gagal 3x → login benar → logout → login gagal lagi | resetRateLimit() setelah sukses | Counter mereset, bisa mulai 5x lagi | ☐ Pass / ☐ Fail |
| 5 | Rate limit registrasi | Daftar akun baru 3x berturut-turut dari IP sama | Rate limiter register (max 3/jam) | Percobaan ke-4 diblok | ☐ Pass / ☐ Fail |

**Cara Uji Cepat Rate Limit:**
```
1. Buka /auth/login
2. Masukkan email valid + password salah
3. Ulangi 5x berturut-turut
4. Percobaan ke-6 harus muncul pesan: "Akun sementara diblokir..."
```

**Kesimpulan Rate Limiting:** ___________________________________________

---

## 📋 Tabel 4 — Pengujian IDOR (Insecure Direct Object Reference)

| No | Skenario Uji | Langkah Uji | Mekanisme Proteksi | Hasil yang Diharapkan | Status |
|----|-------------|-------------|-------------------|----------------------|--------|
| 1 | Kader akses edit pemeriksaan milik kader lain | Login sebagai Kader A → akses `/dashboard/pemeriksaan/{id-milik-kader-B}/edit` | RLS + Server Component IDOR check | Redirect dengan error "Akses ditolak" | ☐ Pass / ☐ Fail |
| 2 | Kader edit data pasien milik kader lain | Login sebagai Kader A → akses `/dashboard/pasien/{id-milik-kader-B}/edit` | RLS + Server Component IDOR check | Redirect dengan error "Akses ditolak" | ☐ Pass / ☐ Fail |
| 3 | Kader kirim POST langsung ke Server Action | Manipulasi form untuk submit update pemeriksaan milik orang lain | Server Action IDOR check (layer 3) | Return error "Akses ditolak" | ☐ Pass / ☐ Fail |
| 4 | Kader akses halaman admin langsung via URL | Login sebagai Kader → akses `/dashboard/users` | Middleware RBAC check | 403 Forbidden | ☐ Pass / ☐ Fail |
| 5 | Kader akses audit log | Login sebagai Kader → akses `/dashboard/audit` | Middleware RBAC + page redirect | Redirect ke /dashboard | ☐ Pass / ☐ Fail |
| 6 | Bidan akses semua data | Login sebagai Bidan → edit pemeriksaan milik Kader mana saja | admin_bidan bypass IDOR check | Berhasil edit — akses penuh | ☐ Pass / ☐ Fail |

**Cara Uji IDOR:**
```
1. Login sebagai Kader A → tambah pemeriksaan → catat UUID di URL
2. Logout → Login sebagai Kader B
3. Akses manual: /dashboard/pemeriksaan/{uuid-milik-kader-A}/edit
4. Hasil: Harus redirect, bukan tampil form edit
```

**Kesimpulan IDOR:** ___________________________________________

---

## 📋 Tabel 5 — Pengujian RBAC (Role-Based Access Control)

| No | Skenario Uji | Role Penguji | URL / Aksi | Hasil yang Diharapkan | Status |
|----|-------------|-------------|------------|----------------------|--------|
| 1 | Akses halaman kelola pengguna | Kader | `/dashboard/users` | 403 / Redirect dashboard | ☐ Pass / ☐ Fail |
| 2 | Akses halaman audit log | Kader | `/dashboard/audit` | 403 / Redirect dashboard | ☐ Pass / ☐ Fail |
| 3 | Akses buat jadwal | Kader | `/dashboard/jadwal/create` | 403 / Redirect | ☐ Pass / ☐ Fail |
| 4 | Hapus data pasien | Kader | Tombol Hapus (admin only) | Tombol tidak tampil / Error "Akses ditolak" | ☐ Pass / ☐ Fail |
| 5 | Verifikasi pemeriksaan | Kader | Form edit — field `is_verified` | Field tidak tampil / Diabaikan server | ☐ Pass / ☐ Fail |
| 6 | Isi catatan bidan | Kader | Form pemeriksaan — catatan_bidan | Input dikirim tapi server abaikan | ☐ Pass / ☐ Fail |
| 7 | Buat jadwal posyandu | Admin/Bidan | `/dashboard/jadwal/create` | Berhasil membuat jadwal | ☐ Pass / ☐ Fail |
| 8 | Kelola semua pengguna | Admin/Bidan | `/dashboard/users` | Tampil daftar semua user | ☐ Pass / ☐ Fail |

**Kesimpulan RBAC:** ___________________________________________

---

## 📋 Tabel 6 — Pengujian Security Headers

| No | Header | Nilai yang Diharapkan | Cara Verifikasi | Status |
|----|--------|-----------------------|-----------------|--------|
| 1 | `X-Frame-Options` | `DENY` | DevTools → Network → Response Headers | ☐ Ada / ☐ Tidak Ada |
| 2 | `X-Content-Type-Options` | `nosniff` | DevTools → Network → Response Headers | ☐ Ada / ☐ Tidak Ada |
| 3 | `X-XSS-Protection` | `1; mode=block` | DevTools → Network → Response Headers | ☐ Ada / ☐ Tidak Ada |
| 4 | `Referrer-Policy` | `strict-origin-when-cross-origin` | DevTools → Network → Response Headers | ☐ Ada / ☐ Tidak Ada |
| 5 | `Content-Security-Policy` | Mengandung `default-src 'self'` | DevTools → Network → Response Headers | ☐ Ada / ☐ Tidak Ada |
| 6 | `Strict-Transport-Security` | `max-age=63072000; includeSubDomains` | DevTools → Network (HTTPS only) | ☐ Ada / ☐ Tidak Ada |
| 7 | `Permissions-Policy` | Mengandung `camera=(), microphone=()` | DevTools → Network → Response Headers | ☐ Ada / ☐ Tidak Ada |
| 8 | `X-Powered-By` | **Tidak ada** (dihapus) | DevTools → Network → Response Headers | ☐ Tidak Ada / ☐ Ada |
| 9 | Cookie `HttpOnly` | `true` | DevTools → Application → Cookies | ☐ Centang / ☐ Tidak |
| 10 | Cookie `Secure` | `true` (di HTTPS) | DevTools → Application → Cookies | ☐ Centang / ☐ Tidak |
| 11 | Cookie `SameSite` | `Lax` | DevTools → Application → Cookies | ☐ Lax / ☐ Tidak |

**Cara Verifikasi Headers:**
```
1. Buka SIPOSDES → Login
2. Buka DevTools (F12) → Network
3. Klik request halaman (mis. /dashboard)
4. Klik tab "Headers" → Scroll ke "Response Headers"
5. Centang setiap header yang ada
```

**Tools Online (untuk deployment):**
- https://securityheaders.com → masukkan URL production
- https://observatory.mozilla.org → scan keamanan header

**Kesimpulan Security Headers:** ___________________________________________

---

## 📋 Tabel 7 — Pengujian Session Management

| No | Skenario Uji | Langkah | Hasil yang Diharapkan | Status |
|----|-------------|---------|----------------------|--------|
| 1 | Session valid setelah login | Login → navigasi antar halaman | Tetap login, tidak redirect | ☐ Pass / ☐ Fail |
| 2 | Logout menghapus session | Klik logout → coba akses /dashboard | Redirect ke /auth/login | ☐ Pass / ☐ Fail |
| 3 | Akses langsung tanpa login | Buka /dashboard di tab baru tanpa login | Redirect ke /auth/login | ☐ Pass / ☐ Fail |
| 4 | Cookie tidak bisa dibaca JS | Console: `document.cookie` setelah login | String kosong "" (HttpOnly) | ☐ Pass / ☐ Fail |
| 5 | Session tidak ada di localStorage | DevTools → Application → Local Storage | Tidak ada token Supabase tersimpan | ☐ Pass / ☐ Fail |

**Kesimpulan Session Management:** ___________________________________________

---

## 📋 Tabel 8 — Pengujian Validasi Input

| No | Field | Input Tidak Valid | Validasi | Hasil yang Diharapkan | Status |
|----|-------|------------------|----------|----------------------|--------|
| 1 | Email login | `bukan-email` | Zod email() | Error: "Format email tidak valid" | ☐ Pass / ☐ Fail |
| 2 | Password register | `12345` (terlalu pendek) | Zod min(8) | Error: "Password minimal 8 karakter" | ☐ Pass / ☐ Fail |
| 3 | Password register | `password123` (tanpa simbol) | Zod regex | Error: "Harus mengandung simbol" | ☐ Pass / ☐ Fail |
| 4 | NIK pasien | `abc12345` (bukan angka) | Zod regex | Error: "NIK hanya boleh angka" | ☐ Pass / ☐ Fail |
| 5 | NIK pasien | `123` (kurang 16 digit) | Zod length(16) | Error: "NIK harus 16 digit" | ☐ Pass / ☐ Fail |
| 6 | Berat badan | `-5` (negatif) | Zod positive() | Error validasi | ☐ Pass / ☐ Fail |
| 7 | Tekanan darah | `12345` (format salah) | Zod regex | Error: "Format: 120/80" | ☐ Pass / ☐ Fail |
| 8 | Nama pasien | `<script>alert(1)</script>` | Zod regex hanya huruf | Error validasi | ☐ Pass / ☐ Fail |

**Kesimpulan Validasi Input:** ___________________________________________

---

## 📊 Ringkasan Hasil Pengujian

| Kategori | Total Uji | Pass | Fail | Persentase |
|----------|-----------|------|------|------------|
| SQL Injection | 5 | ___ | ___ | ___% |
| XSS | 7 | ___ | ___ | ___% |
| Brute-Force / Rate Limiting | 5 | ___ | ___ | ___% |
| IDOR | 6 | ___ | ___ | ___% |
| RBAC | 8 | ___ | ___ | ___% |
| Security Headers | 11 | ___ | ___ | ___% |
| Session Management | 5 | ___ | ___ | ___% |
| Validasi Input | 8 | ___ | ___ | ___% |
| **TOTAL** | **55** | **___** | **___** | **___%** |

---

## 📝 Catatan Tambahan

```
Temuan / Observasi selama pengujian:
1. ___________________________________________
2. ___________________________________________
3. ___________________________________________

Rekomendasi perbaikan (jika ada):
1. ___________________________________________
2. ___________________________________________
```

---

*Dokumen ini dibuat sebagai bagian dari tugas Cyber Security — SIPOSDES*
