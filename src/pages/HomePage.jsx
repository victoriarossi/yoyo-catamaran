import React from 'react'
import SEOHead from '../components/seo/SEOHead'
import HeroSection from '../components/home/HeroSection'
import IntroSection from '../components/home/IntroSection'
import HighlightsSection from '../components/home/HighlightsSection'
import HowItWorksSection from '../components/home/HowItWorksSection'
import TestimonialsSection from '../components/home/TestimonialsSection'
import GallerySection from '../components/home/GallerySection'

const LOCAL_BUSINESS_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'TouristAttraction',
  name: 'Yoyo Navega San Blas',
  description: 'Private catamaran charter in the San Blas Islands, Panama. Island hopping, snorkeling, and sailing adventures in the Kuna Yala archipelago.',
  url: 'https://yoyonavegasanblas.com',
  telephone: `+${import.meta.env.VITE_WHATSAPP_NUMBER || '50700000000'}`,
  address: {
    '@type': 'PostalAddress',
    addressRegion: 'Kuna Yala',
    addressCountry: 'PA',
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: 9.5,
    longitude: -78.9,
  },
  touristType: ['Sailing', 'Adventure', 'Nature', 'Beach'],
  priceRange: '$$$$',
  hasMap: 'https://maps.google.com/?q=San+Blas+Panama',
}

export default function HomePage() {
  return (
    <>
      <SEOHead
        description="Explore the San Blas Islands aboard a private catamaran. Book your Panama sailing charter — island hopping, snorkeling, sunsets, and Kuna culture await."
        canonical="/"
        structuredData={LOCAL_BUSINESS_SCHEMA}
      />
      <HeroSection />
      <IntroSection />
      <HighlightsSection />
      <HowItWorksSection />
      <TestimonialsSection />
      <GallerySection />
    </>
  )
}
