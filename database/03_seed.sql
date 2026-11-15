-- =============================================================================
-- SIPOSDES - Seed Data untuk Testing
-- Jalankan SETELAH 01_schema.sql dan 02_rls_policies.sql
-- Buat akun melalui Supabase Auth Dashboard atau via script ini
-- =============================================================================

-- ============================================================
-- CATATAN: Seed user lewat Supabase Auth Dashboard
-- Dashboard → Authentication → Users → Add User
-- Email: admin@siposdes.local   | Password: Siposdes@2024!
-- Email: kader@siposdes.local   | Password: Kader@2024!
--
-- Atau gunakan script Node.js di database/seed.ts
-- ============================================================

-- Jadwal contoh (isi setelah user dibuat)
-- INSERT INTO jadwal_posyandu (judul, tanggal, waktu_mulai, lokasi, created_by)
-- VALUES ('Posyandu Rutin Bulan November', '2024-11-15', '08:00', 'Balai Desa Seroja', '<uuid-bidan>');
