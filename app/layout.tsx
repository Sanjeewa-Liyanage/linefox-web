import type { Metadata, Viewport } from 'next'
import { Inter, Instrument_Serif, Space_Grotesk } from 'next/font/google'
import { brand, seo, siteUrl } from '@/lib/site'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const space = Space_Grotesk({ subsets: ['latin'], variable: '--font-space' })
const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-instrument' })

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: seo.title,
  description: seo.description,
  applicationName: brand.name,
  alternates: { canonical: '/' },
  icons: { icon: { url: '/icon.png', type: 'image/png', sizes: '192x192' }, apple: '/apple-icon.png' },
  openGraph: { type: 'website', url: '/', siteName: brand.name, title: seo.title, description: seo.description, locale: 'en_US' },
  twitter: { card: 'summary_large_image', title: seo.title, description: seo.description },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } },
}
export const viewport: Viewport = { themeColor: '#05080f' }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={`${inter.variable} ${space.variable} ${serif.variable} bg-background`}><body className="font-sans antialiased">{children}</body></html>
}
