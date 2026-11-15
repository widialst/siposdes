// types/database.ts
// TypeScript types yang di-generate dari skema database Supabase
// Ini memastikan type-safety antara frontend dan database

export type UserRole = 'admin_bidan' | 'kader'
export type JenisKelamin = 'L' | 'P'
export type JenisPasien = 'balita' | 'ibu_hamil' | 'lansia'
export type StatusImunisasi = 'belum' | 'sebagian' | 'lengkap'

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          nama_lengkap: string
          role: UserRole
          nip: string | null
          no_hp: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          nama_lengkap: string
          role?: UserRole
          nip?: string | null
          no_hp?: string | null
          is_active?: boolean
        }
        Update: {
          nama_lengkap?: string
          role?: UserRole
          nip?: string | null
          no_hp?: string | null
          is_active?: boolean
        }
      }
      pasien: {
        Row: {
          id: string
          no_rekam_medis: string
          nama_lengkap: string
          nik: string | null
          tanggal_lahir: string
          jenis_kelamin: JenisKelamin
          jenis_pasien: JenisPasien
          nama_orangtua: string | null
          alamat: string
          no_hp: string | null
          is_active: boolean
          created_by: string
          updated_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          no_rekam_medis: string
          nama_lengkap: string
          nik?: string | null
          tanggal_lahir: string
          jenis_kelamin: JenisKelamin
          jenis_pasien: JenisPasien
          nama_orangtua?: string | null
          alamat: string
          no_hp?: string | null
          created_by: string
        }
        Update: {
          nama_lengkap?: string
          nik?: string | null
          tanggal_lahir?: string
          jenis_kelamin?: JenisKelamin
          jenis_pasien?: JenisPasien
          nama_orangtua?: string | null
          alamat?: string
          no_hp?: string | null
          is_active?: boolean
          updated_by?: string
        }
      }
      pemeriksaan: {
        Row: {
          id: string
          pasien_id: string
          tanggal_periksa: string
          berat_badan: number | null
          tinggi_badan: number | null
          lingkar_kepala: number | null
          lingkar_lengan: number | null
          tekanan_darah: string | null
          usia_kehamilan: number | null
          status_imunisasi: StatusImunisasi
          jenis_imunisasi: string | null
          keluhan: string | null
          catatan_bidan: string | null
          kader_id: string
          bidan_id: string | null
          is_verified: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          pasien_id: string
          tanggal_periksa?: string
          berat_badan?: number | null
          tinggi_badan?: number | null
          lingkar_kepala?: number | null
          lingkar_lengan?: number | null
          tekanan_darah?: string | null
          usia_kehamilan?: number | null
          status_imunisasi?: StatusImunisasi
          jenis_imunisasi?: string | null
          keluhan?: string | null
          catatan_bidan?: string | null
          kader_id: string
          bidan_id?: string | null
        }
        Update: {
          tanggal_periksa?: string
          berat_badan?: number | null
          tinggi_badan?: number | null
          lingkar_kepala?: number | null
          lingkar_lengan?: number | null
          tekanan_darah?: string | null
          usia_kehamilan?: number | null
          status_imunisasi?: StatusImunisasi
          jenis_imunisasi?: string | null
          keluhan?: string | null
          catatan_bidan?: string | null
          bidan_id?: string | null
          is_verified?: boolean
        }
      }
      jadwal_posyandu: {
        Row: {
          id: string
          judul: string
          tanggal: string
          waktu_mulai: string
          waktu_selesai: string | null
          lokasi: string
          deskripsi: string | null
          created_by: string
          created_at: string
          updated_at: string
        }
        Insert: {
          judul: string
          tanggal: string
          waktu_mulai: string
          waktu_selesai?: string | null
          lokasi: string
          deskripsi?: string | null
          created_by: string
        }
        Update: {
          judul?: string
          tanggal?: string
          waktu_mulai?: string
          waktu_selesai?: string | null
          lokasi?: string
          deskripsi?: string | null
        }
      }
      audit_log: {
        Row: {
          id: number
          user_id: string | null
          action: string
          table_name: string | null
          record_id: string | null
          ip_address: string | null
          user_agent: string | null
          metadata: Record<string, unknown> | null
          created_at: string
        }
        Insert: {
          user_id?: string | null
          action: string
          table_name?: string | null
          record_id?: string | null
          ip_address?: string | null
          user_agent?: string | null
          metadata?: Record<string, unknown> | null
        }
        Update: never
      }
    }
    Functions: {
      is_admin_bidan: {
        Args: Record<string, never>
        Returns: boolean
      }
      is_kader: {
        Args: Record<string, never>
        Returns: boolean
      }
      get_my_role: {
        Args: Record<string, never>
        Returns: UserRole
      }
    }
  }
}

// Helper types
export type Profile = Database['public']['Tables']['profiles']['Row']
export type Pasien = Database['public']['Tables']['pasien']['Row']
export type Pemeriksaan = Database['public']['Tables']['pemeriksaan']['Row']
export type Jadwal = Database['public']['Tables']['jadwal_posyandu']['Row']
export type AuditLog = Database['public']['Tables']['audit_log']['Row']
