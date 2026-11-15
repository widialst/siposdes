-- =============================================================================
-- SIPOSDES - ALL-IN-ONE MASTER SETUP UNTUK SUPABASE
-- Salin SEMUA isi file ini dan paste ke Supabase SQL Editor, lalu klik RUN
-- =============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. ENUM TYPES
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('admin_bidan', 'kader');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE jenis_kelamin AS ENUM ('L', 'P');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE jenis_pasien AS ENUM ('balita', 'ibu_hamil', 'lansia');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE status_imunisasi AS ENUM ('belum', 'sebagian', 'lengkap');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 3. TABEL PROFILES (Extends auth.users Supabase)
CREATE TABLE IF NOT EXISTS profiles (
    id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    nama_lengkap VARCHAR(100) NOT NULL,
    role        user_role NOT NULL DEFAULT 'kader',
    nip         VARCHAR(30) UNIQUE,
    no_hp       VARCHAR(15),
    is_active   BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. TABEL PASIEN
CREATE TABLE IF NOT EXISTS pasien (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    no_rekam_medis  VARCHAR(20) UNIQUE NOT NULL,
    nama_lengkap    VARCHAR(100) NOT NULL,
    nik             VARCHAR(16) UNIQUE,
    tanggal_lahir   DATE NOT NULL,
    jenis_kelamin   jenis_kelamin NOT NULL,
    jenis_pasien    jenis_pasien NOT NULL,
    nama_orangtua   VARCHAR(100),
    alamat          TEXT NOT NULL,
    no_hp           VARCHAR(15),
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    created_by      UUID NOT NULL REFERENCES profiles(id),
    updated_by      UUID REFERENCES profiles(id),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. TABEL PEMERIKSAAN (dengan kader_id untuk proteksi IDOR)
CREATE TABLE IF NOT EXISTS pemeriksaan (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pasien_id           UUID NOT NULL REFERENCES pasien(id) ON DELETE CASCADE,
    tanggal_periksa     DATE NOT NULL DEFAULT CURRENT_DATE,
    berat_badan         DECIMAL(5,2),
    tinggi_badan        DECIMAL(5,2),
    lingkar_kepala      DECIMAL(5,2),
    lingkar_lengan      DECIMAL(5,2),
    tekanan_darah       VARCHAR(10),
    usia_kehamilan      SMALLINT,
    status_imunisasi    status_imunisasi DEFAULT 'belum',
    jenis_imunisasi     VARCHAR(100),
    keluhan             TEXT,
    catatan_bidan       TEXT,
    kader_id            UUID NOT NULL REFERENCES profiles(id),
    bidan_id            UUID REFERENCES profiles(id),
    is_verified         BOOLEAN NOT NULL DEFAULT FALSE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. TABEL JADWAL POSYANDU
CREATE TABLE IF NOT EXISTS jadwal_posyandu (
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

-- 7. TABEL AUDIT LOG (Keamanan: mencatat aktivitas sistem)
CREATE TABLE IF NOT EXISTS audit_log (
    id          BIGSERIAL PRIMARY KEY,
    user_id     UUID REFERENCES profiles(id),
    action      VARCHAR(50) NOT NULL,
    table_name  VARCHAR(50),
    record_id   UUID,
    ip_address  INET,
    user_agent  TEXT,
    metadata    JSONB,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. INDEXES
CREATE INDEX IF NOT EXISTS idx_pasien_jenis ON pasien(jenis_pasien);
CREATE INDEX IF NOT EXISTS idx_pasien_created_by ON pasien(created_by);
CREATE INDEX IF NOT EXISTS idx_pemeriksaan_pasien ON pemeriksaan(pasien_id);
CREATE INDEX IF NOT EXISTS idx_pemeriksaan_kader ON pemeriksaan(kader_id);
CREATE INDEX IF NOT EXISTS idx_pemeriksaan_tanggal ON pemeriksaan(tanggal_periksa);
CREATE INDEX IF NOT EXISTS idx_jadwal_tanggal ON jadwal_posyandu(tanggal);
CREATE INDEX IF NOT EXISTS idx_audit_user ON audit_log(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_log(created_at);

-- 9. TRIGGERS UNTUK updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON profiles;
CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS trg_pasien_updated_at ON pasien;
CREATE TRIGGER trg_pasien_updated_at BEFORE UPDATE ON pasien FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS trg_pemeriksaan_updated_at ON pemeriksaan;
CREATE TRIGGER trg_pemeriksaan_updated_at BEFORE UPDATE ON pemeriksaan FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS trg_jadwal_updated_at ON jadwal_posyandu;
CREATE TRIGGER trg_jadwal_updated_at BEFORE UPDATE ON jadwal_posyandu FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- 10. TRIGGER AUTO CREATE PROFILE SAAT USER REGISTER
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO profiles (id, nama_lengkap, role)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'nama_lengkap', 'Pengguna Baru'),
        COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'kader')
    )
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- =============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES & HELPER FUNCTIONS
-- =============================================================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE pasien ENABLE ROW LEVEL SECURITY;
ALTER TABLE pemeriksaan ENABLE ROW LEVEL SECURITY;
ALTER TABLE jadwal_posyandu ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION get_my_role()
RETURNS user_role AS $$
    SELECT role FROM profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION is_admin_bidan()
RETURNS BOOLEAN AS $$
    SELECT EXISTS (
        SELECT 1 FROM profiles
        WHERE id = auth.uid() AND role = 'admin_bidan' AND is_active = TRUE
    );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION is_kader()
RETURNS BOOLEAN AS $$
    SELECT EXISTS (
        SELECT 1 FROM profiles
        WHERE id = auth.uid() AND role = 'kader' AND is_active = TRUE
    );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Profiles Policies
DROP POLICY IF EXISTS "profiles_select_own" ON profiles;
CREATE POLICY "profiles_select_own" ON profiles FOR SELECT USING (id = auth.uid());

DROP POLICY IF EXISTS "profiles_select_admin" ON profiles;
CREATE POLICY "profiles_select_admin" ON profiles FOR SELECT USING (is_admin_bidan());

DROP POLICY IF EXISTS "profiles_update_own" ON profiles;
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE USING (id = auth.uid()) WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS "profiles_update_admin" ON profiles;
CREATE POLICY "profiles_update_admin" ON profiles FOR UPDATE USING (is_admin_bidan());

-- Pasien Policies
DROP POLICY IF EXISTS "pasien_select_all_authenticated" ON pasien;
CREATE POLICY "pasien_select_all_authenticated" ON pasien FOR SELECT USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "pasien_insert_authenticated" ON pasien;
CREATE POLICY "pasien_insert_authenticated" ON pasien FOR INSERT WITH CHECK (auth.uid() IS NOT NULL AND created_by = auth.uid());

DROP POLICY IF EXISTS "pasien_update_own_or_admin" ON pasien;
CREATE POLICY "pasien_update_own_or_admin" ON pasien FOR UPDATE USING (created_by = auth.uid() OR is_admin_bidan());

DROP POLICY IF EXISTS "pasien_delete_admin_only" ON pasien;
CREATE POLICY "pasien_delete_admin_only" ON pasien FOR DELETE USING (is_admin_bidan());

-- Pemeriksaan Policies (PROTEKSI IDOR)
DROP POLICY IF EXISTS "pemeriksaan_select_all" ON pemeriksaan;
CREATE POLICY "pemeriksaan_select_all" ON pemeriksaan FOR SELECT USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "pemeriksaan_insert_authenticated" ON pemeriksaan;
CREATE POLICY "pemeriksaan_insert_authenticated" ON pemeriksaan FOR INSERT WITH CHECK (auth.uid() IS NOT NULL AND kader_id = auth.uid());

DROP POLICY IF EXISTS "pemeriksaan_update_idor_protection" ON pemeriksaan;
CREATE POLICY "pemeriksaan_update_idor_protection" ON pemeriksaan FOR UPDATE USING (kader_id = auth.uid() OR is_admin_bidan());

DROP POLICY IF EXISTS "pemeriksaan_delete_admin_only" ON pemeriksaan;
CREATE POLICY "pemeriksaan_delete_admin_only" ON pemeriksaan FOR DELETE USING (is_admin_bidan());

-- Jadwal Policies
DROP POLICY IF EXISTS "jadwal_select_authenticated" ON jadwal_posyandu;
CREATE POLICY "jadwal_select_authenticated" ON jadwal_posyandu FOR SELECT USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "jadwal_insert_admin" ON jadwal_posyandu;
CREATE POLICY "jadwal_insert_admin" ON jadwal_posyandu FOR INSERT WITH CHECK (is_admin_bidan());

DROP POLICY IF EXISTS "jadwal_update_admin" ON jadwal_posyandu;
CREATE POLICY "jadwal_update_admin" ON jadwal_posyandu FOR UPDATE USING (is_admin_bidan());

DROP POLICY IF EXISTS "jadwal_delete_admin" ON jadwal_posyandu;
CREATE POLICY "jadwal_delete_admin" ON jadwal_posyandu FOR DELETE USING (is_admin_bidan());

-- Audit Log Policies
DROP POLICY IF EXISTS "audit_select_admin_only" ON audit_log;
CREATE POLICY "audit_select_admin_only" ON audit_log FOR SELECT USING (is_admin_bidan());
