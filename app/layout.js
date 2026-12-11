import { Geist } from 'next/font/google'
import './globals.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })

export const metadata = {
  title: 'Time Counter — Real Time Elapsed Counter',
  description: 'A minimal real-time counter showing how much time has passed since the timer started.',
  openGraph: { title: 'Time Counter — Real Time Elapsed Counter', description: 'A minimal real-time counter showing how much time has passed since the timer started.', type: 'website' },
  icons: { icon: '/icon.svg' },
}
export const viewport = { themeColor: '#050505', colorScheme: 'dark' }

export default function RootLayout({ children }) {
  return <html lang="en" className="bg-background"><body className={`${geist.variable} antialiased`}>{children}</body></html>
}
