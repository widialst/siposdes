# 🏥 SIPOSDES — Sistem Posyandu Desa Siklus Hidup Seroja

> **Tugas Mata Kuliah Cyber Security** | Sistem Informasi Posyandu berbasis web dengan implementasi keamanan berlapis.

---

## 📋 Deskripsi Aplikasi

**SIPOSDES** (Sistem Posyandu Desa Siklus Hidup Seroja) adalah aplikasi web manajemen data posyandu yang mengelola:

- **Data Pasien** — Balita, Ibu Hamil, dan Lansia
- **Rekam Medis Pemeriksaan** — Berat badan, tinggi badan, imunisasi, tekanan darah
- **Jadwal Posyandu** — Penjadwalan kegiatan rutin posyandu
- **Manajemen Pengguna** — Bidan/Admin dan Kader Posyandu
- **Audit Log** — Pencatatan seluruh aktivitas sistem

---

## 🔐 Fitur Keamanan (Cyber Security)

| Fitur | Implementasi |
|-------|-------------|
| **Password Hashing** | Supabase Auth (bcrypt internal, salt otomatis) |
| **Validasi Input** | Zod schema — semua form divalidasi server-side |
| **Sanitasi XSS** | `stripHtml()` custom + encoding entity pada semua input teks |
| **SQL Injection** | Supabase parameterized query otomatis (tidak ada raw SQL) |
| **Session Management** | `@supabase/ssr` — HttpOnly + Secure + SameSite=lax cookie |
| **RBAC** | Middleware Next.js + RLS Supabase per tabel |
| **IDOR Protection** | 3 layer: RLS Database + Server Component + Server Action |
| **Rate Limiting** | In-memory limiter: 5x login/15mnt, block 30 menit |
| **Brute-Force Defense** | Per-email & per-IP rate limit dengan auto-block |
| **Security Headers** | X-Frame-Options, CSP, HSTS, X-XSS-Protection, Permissions-Policy |
| **Audit Log** | Semua aksi CREATE/UPDATE/DELETE/LOGIN dicatat dengan IP |
| **Environment Variable** | Semua secret di `.env.local`, tidak di-hardcode |
| **Error Handling** | Pesan error generic — tidak bocorkan stack trace |

---

## 🛠️ Tech Stack

| Layer | Teknologi |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Bahasa | TypeScript |
| Styling | Tailwind CSS |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth |
| Cookie/Session | @supabase/ssr |
| Validasi | Zod |
| Deploy | Vercel |

---

## 🚀 Cara Instalasi Lokal

### Prasyarat
- Node.js v18+ dan npm
- Akun Supabase (gratis di [supabase.com](https://supabase.com))
- Git

---

### 1. Clone Repository

```bash
git clone https://github.com/username/siposdes-next.git
cd siposdes-next
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Supabase

#### a. Buat Project Supabase
1. Buka [supabase.com](https://supabase.com) → **New Project**
2. Nama project: `siposdes`, region: **Singapore**
3. Simpan password database

#### b. Jalankan SQL Schema
Buka **SQL Editor** di Dashboard Supabase, jalankan berurutan:
1. Paste dan Run isi `database/01_schema.sql`
2. Paste dan Run isi `database/02_rls_policies.sql`

#### c. Ambil API Keys
Buka **Settings → API**:
- `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
- `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `service_role` → `SUPABASE_SERVICE_ROLE_KEY`

### 4. Konfigurasi Environment Variables

```bash
cp .env.local.example .env.local
```

Isi `.env.local` dengan nilai dari Supabase dashboard.

### 5. Buat Akun Admin Pertama

Buka **Supabase → Authentication → Users → Add User**:
- Email: `admin@siposdes.local` | Password: `Siposdes@2024!`

Lalu update role di SQL Editor:

```sql
UPDATE profiles
SET role = 'admin_bidan'
WHERE id = (SELECT id FROM auth.users WHERE email = 'admin@siposdes.local');
```

### 6. Jalankan Development Server

```bash
npm run dev
```

Buka → **http://localhost:3000**

---

## 🌐 Deploy ke Vercel

```bash
npm i -g vercel
vercel --prod
```

Tambahkan environment variables di **Vercel Dashboard → Settings → Environment Variables**.

> Domain production: `posyandu.widiheyy.my.id`

---

## 👥 Akun Default

| Role | Email | Password |
|------|-------|----------|
| Bidan/Admin | `admin@siposdes.local` | `Siposdes@2024!` |
| Kader | `kader@siposdes.local` | `Kader@2024!` |

---

## 📁 Struktur Project

```
siposdes-next/
├── app/
│   ├── (auth)/              <- Login, Register
│   ├── (dashboard)/         <- Dashboard, Pasien, Pemeriksaan, Jadwal, Users, Audit
│   ├── auth/callback/       <- Supabase auth callback
│   ├── layout.tsx
│   ├── not-found.tsx
│   └── error.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts        <- Browser client
│   │   └── server.ts        <- Server client + Admin client
│   ├── validations/         <- Zod schemas
│   └── utils/
│       ├── rateLimit.ts     <- Rate limiter
│       ├── sanitize.ts      <- XSS sanitizer
│       ├── auditLog.ts      <- Audit log writer
│       └── generateNomor.ts <- Generate No. Rekam Medis
├── types/
│   └── database.ts          <- TypeScript types database
├── middleware.ts             <- RBAC + Auth guard + Security headers
├── next.config.ts            <- CSP, HSTS, security headers
├── database/
│   ├── 01_schema.sql
│   ├── 02_rls_policies.sql
│   └── 03_seed.sql
└── .env.local.example
```

---

## 📊 Self-Testing Keamanan

Lihat file [SECURITY_TESTING.md](./SECURITY_TESTING.md) untuk tabel lengkap.

---

## 👨‍💻 Pembuat

| Informasi | Detail |
|-----------|--------|
| **Nama** | Widia |
| **Mata Kuliah** | Cyber Security |
| **Semester** | 5 |
| **Domain** | posyandu.widiheyy.my.id |
