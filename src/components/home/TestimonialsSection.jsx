import React, { useRef, useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, useInView } from 'framer-motion'
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore'
import { db } from '../../lib/firebase'
import styles from './TestimonialsSection.module.css'

const FALLBACK_REVIEWS = [
  {
    id: '1',
    name: 'Sophie & Marc',
    country: 'France',
    rating: 5,
    text: 'The best vacation of our lives. Waking up anchored next to a deserted island, snorkeling with sea turtles... We\'re already planning our return trip!',
    avatar: 'https://ui-avatars.com/api/?name=Sophie+Marc&background=1e6fa5&color=fff&size=56',
  },
  {
    id: '2',
    name: 'James T.',
    country: 'United States',
    rating: 5,
    text: 'Our captain knew every hidden cay and reef. The catamaran was spotless, the food was incredible, and the Kuna villages were unlike anything we\'d experienced.',
    avatar: 'https://ui-avatars.com/api/?name=James+T&background=0f3460&color=fff&size=56',
  },
  {
    id: '3',
    name: 'Isabella R.',
    country: 'Colombia',
    rating: 5,
    text: 'Absolutamente mágico. Las aguas de San Blas son de otro mundo, y el catamarán es perfecto para grupos pequeños que buscan privacidad y aventura.',
    avatar: 'https://ui-avatars.com/api/?name=Isabella+R&background=4da8d9&color=fff&size=56',
  },
]

function Stars({ rating }) {
  return (
    <div className={styles.stars} aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <svg key={n} width="16" height="16" viewBox="0 0 24 24" fill={n <= rating ? '#f6ad55' : '#e2e8f0'} aria-hidden="true">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>
      ))}
    </div>
  )
}

export default function TestimonialsSection() {
  const { t } = useTranslation()
  const [reviews, setReviews] = useState(FALLBACK_REVIEWS)
  const [active, setActive] = useState(0)
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  useEffect(() => {
    async function fetchReviews() {
      try {
        const snap = await getDocs(
          query(collection(db, 'reviews'), orderBy('createdAt', 'desc'), limit(10))
        )
        if (!snap.empty) {
          setReviews(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
        }
      } catch {
        // use fallback
      }
    }
    fetchReviews()
  }, [])

  const prev = () => setActive((a) => (a === 0 ? reviews.length - 1 : a - 1))
  const next = () => setActive((a) => (a === reviews.length - 1 ? 0 : a + 1))

  const review = reviews[active]

  return (
    <section className={`section ${styles.testimonials}`} ref={ref}>
      <div className="container">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <span className={styles.eyebrow}>Guest Stories</span>
          <h2 className="section-title">{t('testimonials.title')}</h2>
        </motion.div>

        <motion.div
          className={styles.carousel}
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className={styles.card}>
            <div className={styles.quoteIcon} aria-hidden="true">
              <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                <path d="M14 28c-3.3 0-6-2.7-6-6s2.7-6 6-6c3.3 0 6 2.7 6 6l.04.3C19.8 29 18 34 14 38h-4c3-3.6 4.7-6.8 4.7-10H14zm20 0c-3.3 0-6-2.7-6-6s2.7-6 6-6 6 2.7 6 6l.04.3C39.8 29 38 34 34 38h-4c3-3.6 4.7-6.8 4.7-10H34z" fill="var(--color-sky)" opacity="0.3"/>
              </svg>
            </div>

            <Stars rating={review.rating} />

            <p className={styles.reviewText}>"{review.text}"</p>

            <div className={styles.reviewer}>
              <img
                src={review.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(review.name)}&background=1e6fa5&color=fff&size=56`}
                alt={review.name}
                className={styles.avatar}
                loading="lazy"
              />
              <div>
                <strong className={styles.reviewName}>{review.name}</strong>
                <span className={styles.reviewCountry}>
                  {review.country}
                </span>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className={styles.controls}>
            <button className={styles.navBtn} onClick={prev} aria-label="Previous review">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="15 18 9 12 15 6"/>
              </svg>
            </button>
            <div className={styles.dots}>
              {reviews.map((_, i) => (
                <button
                  key={i}
                  className={[styles.dot, i === active ? styles.dotActive : ''].join(' ')}
                  onClick={() => setActive(i)}
                  aria-label={`Review ${i + 1}`}
                />
              ))}
            </div>
            <button className={styles.navBtn} onClick={next} aria-label="Next review">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="9 18 15 12 9 6"/>
              </svg>
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
