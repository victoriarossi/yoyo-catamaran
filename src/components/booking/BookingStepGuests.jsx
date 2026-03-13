import React from 'react'
import { useTranslation } from 'react-i18next'
import styles from './BookingStep.module.css'

export default function BookingStepGuests({ booking, updateBooking, next, back }) {
  const { t } = useTranslation()

  const setGuests = (n) => updateBooking({ guests: Math.max(1, Math.min(6, n)) })

  return (
    <div className={styles.step}>
      <h2 className={styles.stepTitle}>{t('booking.step2')}</h2>
      <p className={styles.stepDesc}>
        {t('booking.max_guests')}. The charter price is for the whole boat.
      </p>

      <label className="form-label">{t('booking.guests')}</label>
      <div className={styles.guestControl}>
        <button
          className={styles.guestBtn}
          onClick={() => setGuests(booking.guests - 1)}
          disabled={booking.guests <= 1}
          aria-label="Decrease guests"
        >
          −
        </button>
        <span className={styles.guestNumber}>{booking.guests}</span>
        <button
          className={styles.guestBtn}
          onClick={() => setGuests(booking.guests + 1)}
          disabled={booking.guests >= 6}
          aria-label="Increase guests"
        >
          +
        </button>
        <span className={styles.guestLabel}>
          {booking.guests === 1 ? 'guest' : 'guests'}
        </span>
      </div>

      <div className={styles.actions}>
        <button className={styles.backBtn} onClick={back}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
          {t('booking.back')}
        </button>
        <button className="btn btn-primary btn-lg" onClick={next}>
          {t('booking.continue')}
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="5" y1="12" x2="19" y2="12"/>
            <polyline points="12 5 19 12 12 19"/>
          </svg>
        </button>
      </div>
    </div>
  )
}
