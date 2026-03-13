import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { format } from 'date-fns'
import styles from './BookingSuccessPage.module.css'

export default function BookingSuccessPage() {
  const { t } = useTranslation()
  const { state } = useLocation()
  const booking = state?.booking
  const totals = state?.totals
  const paymentMethod = state?.paymentMethod

  const fmt = (n) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)

  return (
    <div className={styles.wrapper}>
      <motion.div
        className={styles.card}
        initial={{ opacity: 0, scale: 0.95, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, type: 'spring', stiffness: 200 }}
      >
        {/* Success icon */}
        <div className={styles.iconWrap}>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 300 }}
          >
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
              <polyline points="22 4 12 14.01 9 11.01"/>
            </svg>
          </motion.div>
        </div>

        <h1>{t('booking.success_title')}</h1>
        <p className={styles.subtitle}>{t('booking.success_body')}</p>

        {paymentMethod === 'transfer' && (
          <div className={styles.transferNote}>
            ⏳ Your booking is <strong>pending payment</strong>. Wire transfer instructions have been sent to your email. Your dates will be confirmed once payment is received.
          </div>
        )}

        {booking && (
          <div className={styles.summary}>
            <h3>Booking Summary</h3>
            <div className={styles.summaryRows}>
              {booking.checkIn && booking.checkOut && (
                <>
                  <div className={styles.summaryRow}>
                    <span>Dates</span>
                    <strong>
                      {format(booking.checkIn, 'dd MMM')} – {format(booking.checkOut, 'dd MMM yyyy')}
                    </strong>
                  </div>
                  <div className={styles.summaryRow}>
                    <span>Duration</span>
                    <strong>{totals?.nights} nights</strong>
                  </div>
                </>
              )}
              <div className={styles.summaryRow}>
                <span>Guests</span>
                <strong>{booking.guests}</strong>
              </div>
              {totals && (
                <>
                  <div className={styles.summaryRow}>
                    <span>Total charter</span>
                    <strong>{fmt(totals.subtotal)}</strong>
                  </div>
                  {paymentMethod !== 'transfer' && (
                    <div className={styles.summaryRow}>
                      <span>Deposit paid</span>
                      <strong style={{ color: 'var(--color-success)' }}>{fmt(totals.deposit)}</strong>
                    </div>
                  )}
                  <div className={styles.summaryRow}>
                    <span>Balance due on arrival</span>
                    <strong>{fmt(totals.balance)}</strong>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        <div className={styles.whatNext}>
          <h3>What Happens Next?</h3>
          <ol>
            <li>📧 Check your inbox — a confirmation email is on its way.</li>
            <li>📱 We'll contact you within 24 hours to confirm details.</li>
            <li>⛵ Pack light, bring sunscreen, and get ready to sail!</li>
          </ol>
        </div>

        <div className={styles.actions}>
          <Link to="/" className="btn btn-primary">
            Back to Home
          </Link>
          <Link to="/experiences" className="btn btn-secondary">
            Explore Itineraries
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
