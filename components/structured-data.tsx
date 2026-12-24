import { brand, seo, services, siteUrl } from '@/lib/site'

const organizationId = `${siteUrl}/#organization`

/** schema.org data that tells search engines the brand name and what each service includes. */
const graph = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      url: `${siteUrl}/`,
      name: brand.name,
      alternateName: seo.alternateNames,
      inLanguage: 'en',
      publisher: { '@id': organizationId },
    },
    {
      '@type': 'Organization',
      '@id': organizationId,
      name: brand.name,
      alternateName: seo.alternateNames,
      url: `${siteUrl}/`,
      logo: `${siteUrl}${brand.logo}`,
      description: seo.description,
      email: brand.email,
      telephone: brand.phone,
      contactPoint: { '@type': 'ContactPoint', contactType: 'sales', telephone: brand.phone, email: brand.email },
    },
    ...services.map(s => ({
      '@type': 'Service',
      '@id': `${siteUrl}/#${s.id}`,
      url: `${siteUrl}/#${s.id}`,
      name: s.pageTitle,
      serviceType: s.name,
      description: s.description,
      provider: { '@id': organizationId },
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: s.pageTitle,
        itemListElement: s.includes.map(item => ({
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: item.name, description: item.description },
        })),
      },
    })),
  ],
}

export function StructuredData() {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, '\\u003c') }} />
}
