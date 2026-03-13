import React from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import SEOHead from '../components/seo/SEOHead'
import styles from './CatamaranPage.module.css'

const CAPTAIN_NAME = "Ignacio Rossi"

const BOAT_SPECS = [
  { labelKey: 'catamaran.spec_type_label',     valueKey: 'catamaran.spec_type_value' },
  { labelKey: 'catamaran.spec_length_label',   valueKey: 'catamaran.spec_length_value' },
  { labelKey: 'catamaran.spec_guests_label',   valueKey: 'catamaran.spec_guests_value' },
  { labelKey: 'catamaran.spec_cabins_label',   valueKey: 'catamaran.spec_cabins_value' },
  { labelKey: 'catamaran.spec_bathrooms_label',valueKey: 'catamaran.spec_bathrooms_value' },
  { labelKey: 'catamaran.spec_engine_label',   valueKey: 'catamaran.spec_engine_value' },
  { labelKey: 'catamaran.spec_safety_label',   valueKey: 'catamaran.spec_safety_value' },
]

const AMENITIES = [
  { icon: '🛏️', key: 'catamaran.amenity_cabins' },
  { icon: '🚿', key: 'catamaran.amenity_bathroom' },
  { icon: '⚓', key: 'catamaran.amenity_snorkeling' },
  { icon: '🏄', key: 'catamaran.amenity_paddleboard' },
  { icon: '🍳', key: 'catamaran.amenity_kitchen' },
  { icon: '🔊', key: 'catamaran.amenity_sound' },
  { icon: '🛟', key: 'catamaran.amenity_safety' },
  { icon: '⛱️', key: 'catamaran.amenity_deck' },
  { icon: '🔋', key: 'catamaran.amenity_power' },
  { icon: '🌊', key: 'catamaran.amenity_water' },
  { icon: '☕️', key: 'catamaran.amenity_coffee' },
  { icon: '📍', key: 'catamaran.amenity_navigation' },
]

const GALLERY = [
  'https://images.unsplash.com/photo-1548574505-5e239809ee19?w=800&q=75',
  'https://images.unsplash.com/photo-1559128010-7c1ad6e1b6a5?w=800&q=75',
  'https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=800&q=75',
  'https://images.unsplash.com/photo-1568430462989-44163eb1752f?w=800&q=75',
]

const FALLBACK_IMAGES = [
  { id: '1', src: '/images/abc.jpg', alt: 'My description' },
  // { id: '2', src: '/images/my-photo-2.jpg', alt: 'My description' },
]

export default function CatamaranPage() {
  const { t } = useTranslation()

  const SCHEMA = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: 'Yoyo — Private Charter Catamaran',
    description: 'Private catamaran available for charter in the San Blas Islands, Panama. Sleeps 6 guests in 3 cabins.',
    brand: { '@type': 'Brand', name: 'Yoyo Navega San Blas' },
  }

  return (
    <>
      <SEOHead
        title="The Catamaran — Our Sailing Vessel"
        description="Meet Yoyo, our 40-foot catamaran available for private charter in San Blas, Panama. 3 cabins, 6 guests, full amenities."
        canonical="/catamaran"
        structuredData={SCHEMA}
      />

      {/* Hero */}
      <section className={styles.hero}>
        <img
          src={'/images/abc.jpg'}
          alt="Yoyo catamaran in San Blas"
          className={styles.heroBg}
          loading="eager"
        />
        <div className={styles.heroOverlay} />
        <div className={styles.heroContent}>
          <motion.span
            className={styles.eyebrow}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            {t('catamaran.title')}
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
          >
            Yoyo
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            {t('catamaran.description')}
          </motion.p>
        </div>
      </section>

      <div className="container">
        {/* Specs & first gallery */}
        <section className={styles.specsSection}>
          <div className={styles.specsGrid}>
            <div className={styles.specsText}>
              <h2>{t('catamaran.specs_title')}</h2>
              <ul className={styles.specsList}>
                {BOAT_SPECS.map((spec) => (
                  <li key={spec.labelKey}>
                    <span className={styles.specLabel}>{t(spec.labelKey)}</span>
                    <span className={styles.specValue}>{t(spec.valueKey)}</span>
                  </li>
                ))}
              </ul>
              <Link to="/booking" className="btn btn-primary" style={{ marginTop: '2rem', display: 'inline-flex' }}>
                {t('buttons.check_availability')}
              </Link>
            </div>

            <div className={styles.galleryGrid}>
              {GALLERY.slice(1).map((src, i) => (
                <div key={i} className={styles.galleryItem}>
                  <img src={'/images/abc.jpg'} alt={`Catamaran view ${i + 2}`} loading="lazy" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Amenities */}
        <section className={styles.amenitiesSection}>
          <h2>{t('catamaran.amenities_title')}</h2>
          <div className={styles.amenitiesGrid}>
            {AMENITIES.map((a) => (
              <div key={a.key} className={styles.amenityItem}>
                <span className={styles.amenityIcon}>{a.icon}</span>
                <span>{t(a.key)}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Captain bio */}
        <section className={styles.captainSection}>
          <div className={styles.captainCard}>
            <div className={styles.captainImageWrap}>
              <img
                src="/images/captain.jpeg"
                alt="Ignacio Rossi — San Blas catamaran captain"
                className={styles.captainImage}
                loading="lazy"
              />
            </div>
            <div className={styles.captainText}>
              <span className={styles.eyebrowDark}>{t('catamaran.captain_title')}</span>
              <p className={styles.captainName}>{CAPTAIN_NAME}</p>
              <p className={styles.captainBio}>{t('catamaran.captain_bio')}</p>
              <ul className={styles.captainHighlights}>
                <li>✅ {t('catamaran.captain_expertise_1')}</li>
                <li>✅ {t('catamaran.captain_expertise_2')}</li>
                <li>✅ {t('catamaran.captain_expertise_3')}</li>
                <li>✅ {t('catamaran.captain_expertise_4')}</li>
              </ul>
            </div>
          </div>
        </section>
      </div>
    </>
  )
}
