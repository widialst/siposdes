-- =============================================================================
-- SIPOSDES - Database Schema untuk Supabase (PostgreSQL)
-- Jalankan SQL ini di Supabase SQL Editor
-- https://supabase.com/dashboard/project/_/sql
-- =============================================================================

-- ============================================================
-- EXTENSION
-- ============================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- ENUM TYPES
-- ============================================================
CREATE TYPE user_role AS ENUM ('admin_bidan', 'kader');
CREATE TYPE jenis_kelamin AS ENUM ('L', 'P');
CREATE TYPE jenis_pasien AS ENUM ('balita', 'ibu_hamil', 'lansia');
CREATE TYPE status_imunisasi AS ENUM ('belum', 'sebagian', 'lengkap');

-- ============================================================
-- TABEL: profiles (extends auth.users Supabase)
-- Menyimpan data tambahan user (role, nama, dll)
-- ============================================================
CREATE TABLE profiles (
    id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    nama_lengkap VARCHAR(100) NOT NULL,
    role        user_role NOT NULL DEFAULT 'kader',
    nip         VARCHAR(30) UNIQUE,                -- untuk Bidan/Admin
    no_hp       VARCHAR(15),
    is_active   BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE profiles IS 'Profil pengguna: Bidan/Admin dan Kader Posyandu';
COMMENT ON COLUMN profiles.role IS 'admin_bidan = Bidan Desa (akses penuh), kader = Kader Posyandu (akses terbatas)';

-- ============================================================
-- TABEL: pasien
-- Data balita, ibu hamil, lansia
-- ============================================================
CREATE TABLE pasien (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    no_rekam_medis  VARCHAR(20) UNIQUE NOT NULL,
    nama_lengkap    VARCHAR(100) NOT NULL,
    nik             VARCHAR(16) UNIQUE,
    tanggal_lahir   DATE NOT NULL,
    jenis_kelamin   jenis_kelamin NOT NULL,
    jenis_pasien    jenis_pasien NOT NULL,
    nama_orangtua   VARCHAR(100),                  -- untuk balita
    alamat          TEXT NOT NULL,
    no_hp           VARCHAR(15),
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    created_by      UUID NOT NULL REFERENCES profiles(id),
    updated_by      UUID REFERENCES profiles(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE pasien IS 'Data pasien: balita, ibu hamil, dan lansia';

-- ============================================================
-- TABEL: pemeriksaan
-- Rekam medis, berat badan, tinggi, imunisasi
-- ============================================================
CREATE TABLE pemeriksaan (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pasien_id           UUID NOT NULL REFERENCES pasien(id) ON DELETE CASCADE,
    tanggal_periksa     DATE NOT NULL DEFAULT CURRENT_DATE,
    berat_badan         DECIMAL(5,2),              -- kg
    tinggi_badan        DECIMAL(5,2),              -- cm
    lingkar_kepala      DECIMAL(5,2),              -- cm (untuk balita)
    lingkar_lengan      DECIMAL(5,2),              -- cm
    tekanan_darah       VARCHAR(10),               -- format: 120/80 (untuk ibu hamil & lansia)
    usia_kehamilan      SMALLINT,                  -- minggu (untuk ibu hamil)
    status_imunisasi    status_imunisasi DEFAULT 'belum',
    jenis_imunisasi     VARCHAR(100),              -- nama imunisasi jika ada
    keluhan             TEXT,
    catatan_bidan       TEXT,                      -- hanya bidan yang isi
    kader_id            UUID NOT NULL REFERENCES profiles(id),  -- kader yang input
    bidan_id            UUID REFERENCES profiles(id),           -- bidan yang verifikasi
    is_verified         BOOLEAN NOT NULL DEFAULT FALSE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE pemeriksaan IS 'Rekam medis pemeriksaan pasien';
COMMENT ON COLUMN pemeriksaan.kader_id IS 'Kader yang menginput data - digunakan untuk proteksi IDOR';

-- ============================================================
-- TABEL: jadwal_posyandu
-- Jadwal kegiatan posyandu
-- ============================================================
CREATE TABLE jadwal_posyandu (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    judul           VARCHAR(150) NOT NULL,
    tanggal         DATE NOT NULL,
    waktu_mulai     TIME NOT NULL,
    waktu_selesai   TIME,
    lokasi          VARCHAR(200) NOT NULL,
    deskripsi       TEXT,
    created_by      UUID NOT NULL REFERENCES profiles(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TABEL: audit_log
-- Mencatat semua aksi penting (Security Requirement)
-- ============================================================
CREATE TABLE audit_log (
    id          BIGSERIAL PRIMARY KEY,
    user_id     UUID REFERENCES profiles(id),
    action      VARCHAR(50) NOT NULL,     -- LOGIN, LOGOUT, CREATE, UPDATE, DELETE
    table_name  VARCHAR(50),
    record_id   UUID,
    ip_address  INET,
    user_agent  TEXT,
    metadata    JSONB,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE audit_log IS 'Log aktivitas pengguna untuk keperluan audit keamanan';

-- ============================================================
-- INDEXES untuk performa
-- ============================================================
CREATE INDEX idx_pasien_jenis ON pasien(jenis_pasien);
CREATE INDEX idx_pasien_created_by ON pasien(created_by);
CREATE INDEX idx_pemeriksaan_pasien ON pemeriksaan(pasien_id);
CREATE INDEX idx_pemeriksaan_kader ON pemeriksaan(kader_id);
CREATE INDEX idx_pemeriksaan_tanggal ON pemeriksaan(tanggal_periksa);
CREATE INDEX idx_jadwal_tanggal ON jadwal_posyandu(tanggal);
CREATE INDEX idx_audit_user ON audit_log(user_id);
CREATE INDEX idx_audit_created ON audit_log(created_at);

-- ============================================================
-- FUNCTION: auto update updated_at
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Pasang trigger ke semua tabel yang punya updated_at
CREATE TRIGGER trg_profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_pasien_updated_at
    BEFORE UPDATE ON pasien
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_pemeriksaan_updated_at
    BEFORE UPDATE ON pemeriksaan
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_jadwal_updated_at
    BEFORE UPDATE ON jadwal_posyandu
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- FUNCTION: auto create profile saat user register
-- ============================================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO profiles (id, nama_lengkap, role)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'nama_lengkap', 'Pengguna Baru'),
        COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'kader')
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION handle_new_user();
