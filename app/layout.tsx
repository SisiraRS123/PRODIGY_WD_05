import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Weather app',
  description: 'A calm, clear look at current weather, hourly conditions, and the forecast for your location.',
  generator: 'v0.app',
  
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#f5f7f0',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
