import React, { useState } from 'react'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { useTranslation } from 'react-i18next'
import { addDays, format } from 'date-fns'
import { useAvailability } from '../../hooks/useAvailability'
import styles from './BookingStep.module.css'

export default function BookingStepDates({ booking, updateBooking, next }) {
  const { t } = useTranslation()
  const { blockedDates, isDateBlocked, loading } = useAvailability()
  const [error, setError] = useState('')

  const handleCheckIn = (date) => {
    updateBooking({ checkIn: date, checkOut: null })
  }

  const handleCheckOut = (date) => {
    updateBooking({ checkOut: date })
  }

  const isBlocked = (date) => {
    if (date < new Date()) return true
    return isDateBlocked(date)
  }

  const handleContinue = () => {
    if (!booking.checkIn || !booking.checkOut) {
      setError('Please select both check-in and check-out dates.')
      return
    }
    setError('')
    next()
  }

  return (
    <div className={styles.step}>
      <h2 className={styles.stepTitle}>{t('booking.step1')}</h2>
      <p className={styles.stepDesc}>
        Select your arrival and departure dates. Greyed-out dates are unavailable.
      </p>

      <div className={styles.dateGrid}>
        <div className="form-group">
          <label className="form-label">{t('booking.checkin')}</label>
          <DatePicker
            selected={booking.checkIn}
            onChange={handleCheckIn}
            filterDate={(d) => !isBlocked(d)}
            minDate={addDays(new Date(), 1)}
            dateFormat="dd MMM yyyy"
            placeholderText="Select date"
            className="form-input"
            calendarClassName="booking-cal"
            inline={false}
          />
        </div>

        <div className="form-group">
          <label className="form-label">{t('booking.checkout')}</label>
          <DatePicker
            selected={booking.checkOut}
            onChange={handleCheckOut}
            filterDate={(d) => !isBlocked(d)}
            minDate={booking.checkIn ? addDays(booking.checkIn, 1) : addDays(new Date(), 2)}
            dateFormat="dd MMM yyyy"
            placeholderText="Select date"
            className="form-input"
            disabled={!booking.checkIn}
          />
        </div>
      </div>

      {booking.checkIn && booking.checkOut && (
        <div className={styles.dateSummary}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="4" width="18" height="18" rx="2"/>
            <line x1="16" y1="2" x2="16" y2="6"/>
            <line x1="8" y1="2" x2="8" y2="6"/>
            <line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
          <span>
            {format(booking.checkIn, 'dd MMM yyyy')} →{' '}
            {format(booking.checkOut, 'dd MMM yyyy')} &nbsp;·&nbsp;
            <strong>
              {Math.round((booking.checkOut - booking.checkIn) / (1000 * 60 * 60 * 24))} nights
            </strong>
          </span>
        </div>
      )}

      {error && <p className="form-error">{error}</p>}

      <div className={styles.actions}>
        <button className="btn btn-primary btn-lg" onClick={handleContinue}>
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
