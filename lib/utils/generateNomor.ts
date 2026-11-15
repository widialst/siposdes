// lib/utils/generateNomor.ts
// Generate nomor rekam medis unik format: RM-YYYYMM-XXXXX

export function generateNoRekamMedis(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const random = Math.floor(10000 + Math.random() * 90000) // 5 digit random
  return `RM-${year}${month}-${random}`
}
