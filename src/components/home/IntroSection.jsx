import React from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { useInView } from 'framer-motion'
import { useRef } from 'react'
import styles from './IntroSection.module.css'

const CATAMARAN_IMAGE = 'https://images.unsplash.com/photo-1559128010-7c1ad6e1b6a5?w=800&q=80'

const stats = [
  { value: '365', labelKey: 'intro.stat_islands', icon: '🏝️' },
  { value: '6', labelKey: 'intro.stat_guests', icon: '⛵' },
  { value: '10+', labelKey: 'intro.stat_years', icon: '🧭' },
]

export default function IntroSection() {
  const { t } = useTranslation()
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section className={`section ${styles.intro}`} ref={ref}>
      <div className="container">
        <div className={styles.grid}>
          {/* Image */}
          <motion.div
            className={styles.imageWrap}
            initial={{ opacity: 0, x: -40 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7 }}
          >
            <img
              src={CATAMARAN_IMAGE}
              alt="Catamaran anchored near a San Blas island"
              className={styles.image}
              loading="lazy"
            />
            <div className={styles.imageBadge}>
              <span>★★★★★</span>
              <span>5.0 / 5</span>
            </div>
          </motion.div>

          {/* Text */}
          <motion.div
            className={styles.text}
            initial={{ opacity: 0, x: 40 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.15 }}
          >
            <span className={styles.eyebrow}>Welcome Aboard</span>
            <h2 className="section-title">{t('intro.title')}</h2>
            <p className={styles.body}>{t('intro.body')}</p>

            <div className={styles.stats}>
              {stats.map((stat, i) => (
                <motion.div
                  key={stat.labelKey}
                  className={styles.stat}
                  initial={{ opacity: 0, y: 20 }}
                  animate={inView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.5, delay: 0.3 + i * 0.1 }}
                >
                  <span className={styles.statIcon}>{stat.icon}</span>
                  <span className={styles.statValue}>{stat.value}</span>
                  <span className={styles.statLabel}>{t(stat.labelKey)}</span>
                </motion.div>
              ))}
            </div>

            <Link to="/catamaran" className={`btn btn-primary`}>
              {t('buttons.meet_catamaran')}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="5" y1="12" x2="19" y2="12"/>
                <polyline points="12 5 19 12 12 19"/>
              </svg>
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
