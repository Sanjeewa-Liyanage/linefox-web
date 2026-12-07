import type { Metadata, Viewport } from 'next'
import { Inter, Instrument_Serif, Space_Grotesk } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const space = Space_Grotesk({ subsets: ['latin'], variable: '--font-space' })
const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-instrument' })

export const metadata: Metadata = {
  title: 'LINEFOX | Digital Marketing Agency — Make Your Next Move',
  description: 'LINEFOX offers digital marketing, social media management, web design and development, consulting, logo design, AI and IoT solutions.',
}
export const viewport: Viewport = { themeColor: '#05080f' }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={`${inter.variable} ${space.variable} ${serif.variable} bg-background`}><body className="font-sans antialiased">{children}</body></html>
}
