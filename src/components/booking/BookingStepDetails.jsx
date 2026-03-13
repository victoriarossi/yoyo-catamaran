import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import styles from './BookingStep.module.css'

export default function BookingStepDetails({ booking, updateBooking, next, back }) {
  const { t } = useTranslation()
  const [errors, setErrors] = useState({})

  const handleChange = (e) =>
    updateBooking({ [e.target.name]: e.target.value })

  const validate = () => {
    const errs = {}
    if (!booking.name.trim()) errs.name = 'Required'
    if (!booking.email.trim() || !/\S+@\S+\.\S+/.test(booking.email)) errs.email = 'Valid email required'
    if (!booking.phone.trim()) errs.phone = 'Required'
    if (!booking.nationality.trim()) errs.nationality = 'Required'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleContinue = () => {
    if (validate()) next()
  }

  return (
    <div className={styles.step}>
      <h2 className={styles.stepTitle}>{t('booking.step4')}</h2>
      <p className={styles.stepDesc}>Tell us about the lead guest.</p>

      <div className="form-group">
        <label className="form-label" htmlFor="b-name">{t('booking.name')}</label>
        <input
          id="b-name"
          name="name"
          type="text"
          className="form-input"
          value={booking.name}
          onChange={handleChange}
          placeholder="Jane Smith"
          autoComplete="name"
        />
        {errors.name && <p className="form-error">{errors.name}</p>}
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="b-email">{t('booking.email')}</label>
        <input
          id="b-email"
          name="email"
          type="email"
          className="form-input"
          value={booking.email}
          onChange={handleChange}
          placeholder="jane@example.com"
          autoComplete="email"
        />
        {errors.email && <p className="form-error">{errors.email}</p>}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
        <div className="form-group">
          <label className="form-label" htmlFor="b-phone">{t('booking.phone')}</label>
          <input
            id="b-phone"
            name="phone"
            type="tel"
            className="form-input"
            value={booking.phone}
            onChange={handleChange}
            placeholder="+1 555 000 0000"
            autoComplete="tel"
          />
          {errors.phone && <p className="form-error">{errors.phone}</p>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="b-nationality">{t('booking.nationality')}</label>
          <input
            id="b-nationality"
            name="nationality"
            type="text"
            className="form-input"
            value={booking.nationality}
            onChange={handleChange}
            placeholder="USA, France..."
          />
          {errors.nationality && <p className="form-error">{errors.nationality}</p>}
        </div>
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="b-requests">{t('booking.special_requests')}</label>
        <textarea
          id="b-requests"
          name="specialRequests"
          className="form-input"
          rows={3}
          value={booking.specialRequests}
          onChange={handleChange}
          placeholder="Dietary restrictions, birthday celebration, preferred anchorages..."
          style={{ resize: 'vertical' }}
        />
      </div>

      <div className={styles.actions}>
        <button className={styles.backBtn} onClick={back}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
          {t('booking.back')}
        </button>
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
