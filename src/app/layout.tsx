import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'DISHA – The Career Fair · Student Registration',
  description: 'Register for DISHA – The Career Fair and get personalized university guidance.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased bg-[#FAF9F6]">{children}</body>
    </html>
  )
}
