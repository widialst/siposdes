// app/layout.tsx
// Root layout Next.js

import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import './globals.css'

const geist = Geist({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'SIPOSDES — Posyandu Siklus Hidup Seroja',
  description: 'Sistem Informasi Posyandu Desa Siklus Hidup Seroja',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="id">
      <body className={`${geist.className} antialiased`}>
        {children}
      </body>
    </html>
  )
}
