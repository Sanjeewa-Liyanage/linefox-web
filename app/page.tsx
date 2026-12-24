import { SiteHeader } from '@/components/site-header'
import { HeroSection } from '@/components/hero-section'
import { Experience } from '@/components/experience'
import { SiteFooter } from '@/components/site-footer'
import { StructuredData } from '@/components/structured-data'
import { Cursor } from '@/components/cursor'

export default function Home() {
  return <><StructuredData /><Cursor /><SiteHeader /><main><HeroSection /><Experience /></main><SiteFooter /></>
}
