import React from 'react'
import { Helmet } from 'react-helmet-async'

export default function SEOHead({
  title,
  description,
  canonical,
  ogImage = 'https://yoyonavegasanblas.com/og-image.jpg',
  structuredData,
}) {
  const fullTitle = title
    ? `${title} | Yoyo Navega San Blas`
    : 'Catamaran Charter San Blas Panama | Yoyo Navega San Blas'

  return (
    <Helmet>
      <title>{fullTitle}</title>
      {description && <meta name="description" content={description} />}
      {canonical && <link rel="canonical" href={`https://yoyonavegasanblas.com${canonical}`} />}

      {/* Open Graph */}
      <meta property="og:title" content={fullTitle} />
      {description && <meta property="og:description" content={description} />}
      <meta property="og:image" content={ogImage} />
      {canonical && <meta property="og:url" content={`https://yoyonavegasanblas.com${canonical}`} />}

      {/* Twitter */}
      <meta name="twitter:title" content={fullTitle} />
      {description && <meta name="twitter:description" content={description} />}
      <meta name="twitter:image" content={ogImage} />

      {/* Structured data */}
      {structuredData && (
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      )}
    </Helmet>
  )
}
