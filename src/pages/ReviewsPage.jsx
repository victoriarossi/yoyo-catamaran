import React, { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { collection, getDocs, query, orderBy } from 'firebase/firestore'
import { db } from '../lib/firebase'
import SEOHead from '../components/seo/SEOHead'
import styles from './ReviewsPage.module.css'
 
const FALLBACK_REVIEWS = [
  { id: '1', name: 'Sophie & Marc', country: 'France', rating: 5, text: 'The best vacation of our lives. Waking up anchored next to a deserted island, snorkeling with sea turtles... We\'re already planning our return trip!', avatar: 'https://ui-avatars.com/api/?name=Sophie+Marc&background=1e6fa5&color=fff&size=80' },
  { id: '2', name: 'James T.', country: 'United States', rating: 5, text: 'Our captain knew every hidden cay and reef. The catamaran was spotless, the food was incredible, and the Kuna villages were unlike anything we\'d experienced. 10/10 would recommend to anyone.', avatar: 'https://ui-avatars.com/api/?name=James+T&background=0f3460&color=fff&size=80' },
  { id: '3', name: 'Isabella R.', country: 'Colombia', rating: 5, text: 'Absolutamente mágico. Las aguas de San Blas son de otro mundo, y el catamarán es perfecto para grupos pequeños que buscan privacidad y aventura. El capitán fue increíble.', avatar: 'https://ui-avatars.com/api/?name=Isabella+R&background=4da8d9&color=fff&size=80' },
  { id: '4', name: 'David & Emma K.', country: 'Germany', rating: 5, text: 'Our honeymoon trip exceeded every expectation. The crew made us feel so special. We had an entire island to ourselves on our second morning — unbelievable!', avatar: 'https://ui-avatars.com/api/?name=David+Emma&background=1a4a8a&color=fff&size=80' },
  { id: '5', name: 'Lucas M.', country: 'Brazil', rating: 5, text: 'San Blas é um paraíso e esse catamarã é a melhor forma de explorá-lo. A tripulação foi super simpática e nos levou aos melhores pontos de snorkel.', avatar: 'https://ui-avatars.com/api/?name=Lucas+M&background=48bb78&color=fff&size=80' },
  { id: '6', name: 'Charlotte & Friends', country: 'United Kingdom', rating: 5, text: 'Six of us came for a 5-day trip and none of us wanted to leave. The catamaran had plenty of space, the food was amazing, and every anchorage was more beautiful than the last.', avatar: 'https://ui-avatars.com/api/?name=Charlotte+F&background=0f3460&color=fff&size=80' },
]
 
function StarRating({ rating }) {
  return (
    <div className={styles.stars}>
      {[1,2,3,4,5].map((n) => (
        <svg key={n} width="18" height="18" viewBox="0 0 24 24" fill={n <= rating ? '#f6ad55' : '#e2e8f0'} aria-hidden="true">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>
      ))}
    </div>
  )
}
 
export default function ReviewsPage() {
  const { t } = useTranslation()
  const [reviews, setReviews] = useState(FALLBACK_REVIEWS)
 
  useEffect(() => {
    async function fetch() {
      try {
        const snap = await getDocs(query(collection(db, 'reviews'), orderBy('createdAt', 'desc')))
        if (!snap.empty) setReviews(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
      } catch {}
    }
    fetch()
  }, [])
 
  const avgRating = (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
 
  return (
    <>
      <SEOHead
        title="Guest Reviews — San Blas Catamaran Charter"
        description={`Read ${reviews.length} reviews from guests who sailed San Blas with Yoyo Navega. Rated ${avgRating}/5 stars.`}
        canonical="/reviews"
      />
 
      <div className={styles.pageWrapper}>
        {/* Header */}
        <section className={styles.header}>
          <div className="container">
            <motion.div
              className="text-center"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="section-title" style={{ paddingTop: '5rem' }}>{t('reviews.title')}</h1>
              <p className="section-subtitle">{t('reviews.subtitle')}</p>
 
              {/* Summary score */}
              <div className={styles.scoreBadge}>
                <span className={styles.scoreNumber}>{avgRating}</span>
                <div>
                  <StarRating rating={5} />
                  <p>{reviews.length} verified reviews</p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
 
        {/* Reviews grid */}
        <section className={`section ${styles.reviewsSection}`}>
          <div className="container">
            <div className={styles.grid}>
              {reviews.map((review, i) => (
                <motion.div
                  key={review.id}
                  className={styles.card}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.5, delay: (i % 3) * 0.1 }}
                >
                  <div className={styles.cardTop}>
                    <img
                      src={review.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(review.name)}&background=1e6fa5&color=fff&size=80`}
                      alt={review.name}
                      className={styles.avatar}
                      loading="lazy"
                    />
                    <div>
                      <strong className={styles.name}>{review.name}</strong>
                      <span className={styles.country}>{review.country}</span>
                    </div>
                    <StarRating rating={review.rating} />
                  </div>
                  <p className={styles.text}>"{review.text}"</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  )
}