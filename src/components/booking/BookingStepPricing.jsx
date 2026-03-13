import React from 'react'
import { useTranslation } from 'react-i18next'
import { usePricing } from '../../hooks/usePricing'
import styles from './BookingStep.module.css'

export default function BookingStepPricing({ booking, updateBooking, next, back }) {
  const { t } = useTranslation()
  const { pricing, calculateTotal } = usePricing()

  const totals = calculateTotal({
    checkIn: booking.checkIn,
    checkOut: booking.checkOut,
    guests: booking.guests,
    includeMeals: booking.includeMeals,
  })

  const fmt = (n) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)

  return (
    <div className={styles.step}>
      <h2 className={styles.stepTitle}>{t('booking.step3')}</h2>
      <p className={styles.stepDesc}>
        Review your trip cost. A {pricing.depositPercent}% deposit secures your booking.
      </p>

      {/* Meal package toggle */}
      <div
        className={[styles.mealToggle, booking.includeMeals ? styles.mealToggleActive : ''].join(' ')}
        onClick={() => updateBooking({ includeMeals: !booking.includeMeals })}
        role="checkbox"
        aria-checked={booking.includeMeals}
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && updateBooking({ includeMeals: !booking.includeMeals })}
      >
        <div className={styles.mealToggleLeft}>
          <strong>🍽️ {t('booking.add_meal_package')}</strong>
          <small>Breakfast & dinner included · {fmt(pricing.mealPackagePerDay)}/day</small>
        </div>
        <div className={[styles.radio, booking.includeMeals ? styles.radioActive : ''].join(' ')} />
      </div>

      {/* Pricing breakdown */}
      {totals && (
        <>
          <div className={styles.pricingCard}>
            <div className={styles.pricingRow}>
              <span className={styles.pricingRowLabel}>
                Base rate ({fmt(pricing.baseDailyRate)}/night × {totals.nights} nights)
              </span>
              <span className={styles.pricingRowValue}>{fmt(totals.baseTotal)}</span>
            </div>
            <div className={styles.pricingRow}>
              <span className={styles.pricingRowLabel}>
                Guest add-on ({booking.guests} guests × {totals.nights} nights × {fmt(pricing.perPersonPerDay)})
              </span>
              <span className={styles.pricingRowValue}>{fmt(totals.guestTotal)}</span>
            </div>
            {booking.includeMeals && (
              <div className={styles.pricingRow}>
                <span className={styles.pricingRowLabel}>
                  Meal package ({fmt(pricing.mealPackagePerDay)}/day × {totals.nights} days)
                </span>
                <span className={styles.pricingRowValue}>{fmt(totals.mealTotal)}</span>
              </div>
            )}
          </div>

          <div className={styles.pricingTotal}>
            <span className={styles.pricingTotalLabel}>{t('booking.total')}</span>
            <span className={styles.pricingTotalValue}>{fmt(totals.subtotal)}</span>
          </div>

          <p className={styles.depositNote}>
            💳 {t('booking.deposit_due')}: <strong>{fmt(totals.deposit)}</strong> ({pricing.depositPercent}%)
            &nbsp;·&nbsp; {t('booking.balance_due')}: <strong>{fmt(totals.balance)}</strong>
          </p>
        </>
      )}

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
