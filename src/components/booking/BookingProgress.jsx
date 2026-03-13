import React from 'react'
import styles from './BookingProgress.module.css'

export default function BookingProgress({ step, steps, t }) {
  return (
    <nav className={styles.progress} aria-label="Booking progress">
      {steps.map((key, i) => (
        <div
          key={key}
          className={[
            styles.item,
            i === step ? styles.active : '',
            i < step ? styles.done : '',
          ].join(' ')}
        >
          <div className={styles.indicator}>
            {i < step ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
            ) : (
              <span>{i + 1}</span>
            )}
          </div>
          <span className={styles.label}>{t(key)}</span>
          {i < steps.length - 1 && <div className={styles.connector} />}
        </div>
      ))}
    </nav>
  )
}
