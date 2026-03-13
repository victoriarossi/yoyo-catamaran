import React, { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, useInView } from 'framer-motion'
import styles from './HighlightsSection.module.css'

const HIGHLIGHTS = [
  {
    id: 'snorkeling',
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M2 20h20M4 20V10a8 8 0 0116 0v10M9 20v-5a3 3 0 016 0v5"/>
        <circle cx="12" cy="6" r="2"/>
      </svg>
    ),
    image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=600&q=75',
    titleKey: 'highlights.snorkeling',
    descKey: 'highlights.snorkeling_desc',
  },
  {
    id: 'islands',
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M3 12h18M12 3l7 9H5l7-9z"/>
        <path d="M5 21h14"/>
      </svg>
    ),
    image: 'https://images.unsplash.com/photo-1439066615861-d1af74d74000?w=600&q=75',
    titleKey: 'highlights.islands',
    descKey: 'highlights.islands_desc',
  },
  {
    id: 'sunsets',
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="12" r="5"/>
        <line x1="12" y1="1" x2="12" y2="3"/>
        <line x1="12" y1="21" x2="12" y2="23"/>
        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
        <line x1="1" y1="12" x2="3" y2="12"/>
        <line x1="21" y1="12" x2="23" y2="12"/>
        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
      </svg>
    ),
    image: 'https://images.unsplash.com/photo-1499678329028-101435549a4e?w=600&q=75',
    titleKey: 'highlights.sunsets',
    descKey: 'highlights.sunsets_desc',
  },
  {
    id: 'culture',
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
        <polyline points="9 22 9 12 15 12 15 22"/>
      </svg>
    ),
    image: 'https://images.unsplash.com/photo-1582307082359-769be28e91dc?w=600&q=75',
    titleKey: 'highlights.culture',
    descKey: 'highlights.culture_desc',
  },
]

export default function HighlightsSection() {
  const { t } = useTranslation()
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <section className={`section ${styles.highlights}`} ref={ref}>
      <div className={styles.bgAccent} aria-hidden="true" />
      <div className="container">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <span className={styles.eyebrow}>Discover San Blas</span>
          <h2 className="section-title">{t('highlights.title')}</h2>
        </motion.div>

        <div className={styles.grid}>
          {HIGHLIGHTS.map((h, i) => (
            <motion.div
              key={h.id}
              className={styles.card}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.55, delay: 0.1 + i * 0.1 }}
            >
              <div className={styles.cardImage}>
                <img
                  src={h.image}
                  alt={t(h.titleKey)}
                  loading="lazy"
                />
              </div>
              <div className={styles.cardBody}>
                <div className={styles.cardIcon}>{h.icon}</div>
                <h3>{t(h.titleKey)}</h3>
                <p>{t(h.descKey)}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
