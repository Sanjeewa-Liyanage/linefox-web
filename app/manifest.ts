import type { MetadataRoute } from 'next'
import { brand, seo } from '@/lib/site'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: brand.name,
    short_name: brand.name,
    description: seo.description,
    start_url: '/',
    display: 'browser',
    background_color: '#05080f',
    theme_color: '#05080f',
    icons: [{ src: '/icon.png', sizes: '192x192', type: 'image/png' }],
  }
}
