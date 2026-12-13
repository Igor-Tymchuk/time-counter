import { Geist, Noto_Sans_Armenian } from 'next/font/google'
import './globals.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })
const armenian = Noto_Sans_Armenian({ subsets: ['armenian'], variable: '--font-armenian' })

export const metadata = {
  title: 'Time Counter — Real Time Elapsed Counter',
  description: 'A minimal real-time counter showing how much time has passed since the timer started.',
  openGraph: { title: 'Time Counter — Real Time Elapsed Counter', description: 'A minimal real-time counter showing how much time has passed since the timer started.', type: 'website' },
  icons: { icon: '/icon.svg' },
}
export const viewport = { themeColor: '#050505', colorScheme: 'dark' }

export default function RootLayout({ children }) {
  return <html lang="en" className="bg-background"><body className={`${geist.variable} ${armenian.variable} antialiased`}>{children}</body></html>
}
