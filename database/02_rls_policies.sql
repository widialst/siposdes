-- =============================================================================
-- SIPOSDES - Row Level Security (RLS) Policies
-- Proteksi RBAC & IDOR di level database (bukan hanya di aplikasi)
-- Jalankan SETELAH 01_schema.sql
-- =============================================================================

-- ============================================================
-- AKTIFKAN RLS pada semua tabel
-- ============================================================
ALTER TABLE profiles         ENABLE ROW LEVEL SECURITY;
ALTER TABLE pasien           ENABLE ROW LEVEL SECURITY;
ALTER TABLE pemeriksaan      ENABLE ROW LEVEL SECURITY;
ALTER TABLE jadwal_posyandu  ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log        ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- HELPER FUNCTION: cek role user yang sedang login
-- ============================================================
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

-- ============================================================
-- RLS: TABEL profiles
-- ============================================================

-- Semua user bisa lihat profil sendiri
CREATE POLICY "profiles_select_own"
    ON profiles FOR SELECT
    USING (id = auth.uid());

-- Bidan bisa lihat semua profil
CREATE POLICY "profiles_select_admin"
    ON profiles FOR SELECT
    USING (is_admin_bidan());

-- User bisa update profil sendiri
CREATE POLICY "profiles_update_own"
    ON profiles FOR UPDATE
    USING (id = auth.uid())
    WITH CHECK (id = auth.uid());

-- Hanya bidan yang bisa update role user lain
CREATE POLICY "profiles_update_admin"
    ON profiles FOR UPDATE
    USING (is_admin_bidan());

-- ============================================================
-- RLS: TABEL pasien
-- ============================================================

-- Semua user terautentikasi bisa lihat data pasien
CREATE POLICY "pasien_select_all_authenticated"
    ON pasien FOR SELECT
    USING (auth.uid() IS NOT NULL);

-- Semua user terautentikasi bisa tambah pasien
CREATE POLICY "pasien_insert_authenticated"
    ON pasien FOR INSERT
    WITH CHECK (auth.uid() IS NOT NULL AND created_by = auth.uid());

-- IDOR Protection: Kader hanya bisa update pasien yang mereka tambahkan
-- Bidan bisa update semua pasien
CREATE POLICY "pasien_update_own_or_admin"
    ON pasien FOR UPDATE
    USING (
        created_by = auth.uid()          -- kader yang input
        OR is_admin_bidan()              -- atau bidan (akses penuh)
    );

-- Hanya bidan yang bisa hapus data pasien
CREATE POLICY "pasien_delete_admin_only"
    ON pasien FOR DELETE
    USING (is_admin_bidan());

-- ============================================================
-- RLS: TABEL pemeriksaan
-- IDOR PROTECTION UTAMA ADA DI SINI
-- ============================================================

-- Semua user terautentikasi bisa lihat pemeriksaan
CREATE POLICY "pemeriksaan_select_all"
    ON pemeriksaan FOR SELECT
    USING (auth.uid() IS NOT NULL);

-- Kader bisa tambah pemeriksaan (kader_id otomatis diisi user yang login)
CREATE POLICY "pemeriksaan_insert_authenticated"
    ON pemeriksaan FOR INSERT
    WITH CHECK (auth.uid() IS NOT NULL AND kader_id = auth.uid());

-- !! PROTEKSI IDOR !!
-- Kader HANYA bisa update pemeriksaan yang MEREKA sendiri input (kader_id = auth.uid())
-- Bidan bisa update SEMUA pemeriksaan
CREATE POLICY "pemeriksaan_update_idor_protection"
    ON pemeriksaan FOR UPDATE
    USING (
        kader_id = auth.uid()            -- kader hanya bisa edit milik sendiri
        OR is_admin_bidan()              -- bidan akses penuh
    );

-- Hanya bidan yang bisa hapus pemeriksaan
CREATE POLICY "pemeriksaan_delete_admin_only"
    ON pemeriksaan FOR DELETE
    USING (is_admin_bidan());

-- ============================================================
-- RLS: TABEL jadwal_posyandu
-- ============================================================

-- Semua user terautentikasi bisa lihat jadwal
CREATE POLICY "jadwal_select_authenticated"
    ON jadwal_posyandu FOR SELECT
    USING (auth.uid() IS NOT NULL);

-- Hanya bidan yang bisa kelola jadwal
CREATE POLICY "jadwal_insert_admin"
    ON jadwal_posyandu FOR INSERT
    WITH CHECK (is_admin_bidan());

CREATE POLICY "jadwal_update_admin"
    ON jadwal_posyandu FOR UPDATE
    USING (is_admin_bidan());

CREATE POLICY "jadwal_delete_admin"
    ON jadwal_posyandu FOR DELETE
    USING (is_admin_bidan());

-- ============================================================
-- RLS: TABEL audit_log
-- Hanya bidan yang bisa baca log audit
-- Service role yang bisa insert (via server)
-- ============================================================
CREATE POLICY "audit_select_admin_only"
    ON audit_log FOR SELECT
    USING (is_admin_bidan());

-- Insert hanya dari service role (server-side) - tidak ada policy user biasa
-- Gunakan supabaseAdmin (service role key) di server untuk insert audit_log
