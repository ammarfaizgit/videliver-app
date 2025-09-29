import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'ViDeliver - We deliver, together',
  description: 'Community-based delivery platform for academic campuses. Connect with fellow students for quick and reliable delivery services.',
  keywords: 'delivery, campus, community, students, academic, peer-to-peer',
  authors: [{ name: 'ViDeliver Team' }],
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#06b6d4',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="font-sans">
        {children}
      </body>
    </html>
  )
}