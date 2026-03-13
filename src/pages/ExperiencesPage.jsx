import React from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import SEOHead from '../components/seo/SEOHead'
import styles from './ExperiencesPage.module.css'
 
const ITINERARIES = [
  {
    id: '3day',
    titleKey: 'experiences.duration_3',
    nights: 3,
    color: '#4da8d9',
    image: 'https://images.unsplash.com/photo-1439066615861-d1af74d74000?w=800&q=75',
    days: [
      { day: 1, title: 'Arrival & First Anchorage', desc: 'Board in Carti. Sail to your first private island cay for an afternoon snorkel and welcome sundowner.' },
      { day: 2, title: 'Kuna Village & Coral Gardens', desc: 'Visit a traditional Kuna Yala village, browse handwoven molas, then anchor over a pristine coral reef.' },
      { day: 3, title: 'Shipwreck & Send-off', desc: 'Explore a legendary shipwreck by snorkel. Farewell breakfast, then sail back to Carti.' },
    ],
  },
  {
    id: '5day',
    titleKey: 'experiences.duration_5',
    nights: 5,
    color: '#1e6fa5',
    image: 'https://images.unsplash.com/photo-1499678329028-101435549a4e?w=800&q=75',
    days: [
      { day: 1, title: 'Departure & Open Water', desc: 'Cast off from Carti and sail to the outer cays — fewer tourists, more paradise.' },
      { day: 2, title: 'Deserted Island Day', desc: 'All-day anchored off an uninhabited white-sand island. Kayaking, paddleboarding, total relaxation.' },
      { day: 3, title: 'Kuna Cultural Immersion', desc: 'Spend the day with a Kuna family. Learn about mola textiles, try chicha, hear local legends.' },
      { day: 4, title: 'Dolphins & Deep Snorkel', desc: 'Sail to a known dolphin area. Afternoon deep snorkel at a dramatic underwater wall.' },
      { day: 5, title: 'Sunset Sail Home', desc: 'A final leisurely sail with a spectacular Caribbean sunset. Arrive Carti evening.' },
    ],
  },
  {
    id: '7day',
    titleKey: 'experiences.duration_7',
    nights: 7,
    color: '#0f3460',
    image: 'https://images.unsplash.com/photo-1548574505-5e239809ee19?w=800&q=75',
    days: [
      { day: 1, title: 'Cast Off from Carti', desc: 'Sail east into the outer archipelago under trade winds.' },
      { day: 2, title: 'Cayos Coco Bandero', desc: 'Three postcard-perfect tiny cays surrounded by shallow turquoise reef.' },
      { day: 3, title: 'Holanda & Robeson Cays', desc: 'Remote, barely visited islands. Snorkel with rays, nurse sharks, and lobster.' },
      { day: 4, title: 'Kuna Village Homestay Option', desc: 'Anchor next to a living island village. Optional overnight cultural experience.' },
      { day: 5, title: 'Chichimé Lagoon', desc: 'Sail into the stunning protected lagoon. Perfect for night stars and dawn yoga.' },
      { day: 6, title: 'Free Day at Sea', desc: 'No agenda — swim, read, fish, explore by kayak. The catamaran is yours.' },
      { day: 7, title: 'Farewell & Return', desc: 'Brunch at anchor, then sail back through the western cays to Carti.' },
    ],
  },
]
 
export default function ExperiencesPage() {
  const { t } = useTranslation()
 
  return (
    <>
      <SEOHead
        title="San Blas Sailing Experiences — Itineraries & Activities"
        description="Discover what a San Blas catamaran charter is like. Island hopping, snorkeling, Kuna culture, and sunsets. Choose from 3, 5, or 7-day itineraries."
        canonical="/experiences"
      />
 
      {/* Hero */}
      <section className={styles.hero}>
        <img
          src="https://images.unsplash.com/photo-1582307082359-769be28e91dc?w=1600&q=80"
          alt="San Blas island tropical beach"
          className={styles.heroBg}
        />
        <div className={styles.heroOverlay} />
        <div className={styles.heroContent}>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            {t('experiences.title')}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            {t('experiences.subtitle')}
          </motion.p>
        </div>
      </section>
 
      <div className="container">
        {/* Typical day section */}
        <section className={styles.typicalDay}>
          <div className={styles.tdGrid}>
            <div>
              <h2>A Day on the Water</h2>
              <p>No two days are the same in San Blas, but here's a taste of a typical charter day:</p>
              <div className={styles.timeline}>
                {[
                  { time: '7:00 AM', text: 'Wake to sunrise over calm water. Coffee on deck.' },
                  { time: '8:30 AM', text: 'Fresh tropical breakfast — fruit, eggs, local bread.' },
                  { time: '10:00 AM', text: 'Sail to the next island or snorkel spot.' },
                  { time: '12:30 PM', text: 'Lunch at anchor in a turquoise lagoon.' },
                  { time: '2:00 PM', text: 'Afternoon swim, kayak, or visit a Kuna village.' },
                  { time: '5:00 PM', text: 'Golden hour cocktails on deck.' },
                  { time: '7:00 PM', text: 'Fresh-caught dinner under the stars.' },
                ].map((item) => (
                  <div key={item.time} className={styles.timelineItem}>
                    <span className={styles.timelineTime}>{item.time}</span>
                    <span className={styles.timelineDot} />
                    <span className={styles.timelineText}>{item.text}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className={styles.tdImage}>
              <img
                src="https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=700&q=75"
                alt="Guests snorkeling from the catamaran"
                loading="lazy"
              />
            </div>
          </div>
        </section>
 
        {/* Itineraries */}
        <section className={styles.itineraries}>
          <h2 className="section-title">{t('experiences.itineraries_title')}</h2>
          <div className={styles.itineraryCards}>
            {ITINERARIES.map((it, i) => (
              <motion.div
                key={it.id}
                className={styles.itineraryCard}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.55, delay: i * 0.1 }}
              >
                <div className={styles.itineraryImage}>
                  <img src={it.image} alt={t(it.titleKey)} loading="lazy" />
                  <div className={styles.itineraryBadge} style={{ background: it.color }}>
                    {it.nights} nights
                  </div>
                </div>
                <div className={styles.itineraryBody}>
                  <h3 style={{ color: it.color }}>{t(it.titleKey)}</h3>
                  <div className={styles.dayList}>
                    {it.days.map((day) => (
                      <div key={day.day} className={styles.dayItem}>
                        <span className={styles.dayLabel}>Day {day.day}</span>
                        <div>
                          <strong>{day.title}</strong>
                          <p>{day.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Link
                    to={`/booking`}
                    className="btn btn-primary"
                    style={{ marginTop: '1.5rem', display: 'inline-flex' }}
                  >
                    Book This Trip
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    </>
  )
}