import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js'
import { useNavigate } from 'react-router-dom'
import { httpsCallable } from 'firebase/functions'
import { functions } from '../../lib/firebase'
import { usePricing } from '../../hooks/usePricing'
import { format } from 'date-fns'
import styles from './BookingStep.module.css'

const CARD_ELEMENT_OPTIONS = {
  style: {
    base: {
      fontSize: '16px',
      color: '#1a1a2e',
      fontFamily: '"DM Sans", sans-serif',
      '::placeholder': { color: '#718096' },
    },
    invalid: { color: '#e53e3e' },
  },
}

export default function BookingStepPayment({ booking, back }) {
  const { t } = useTranslation()
  const stripe = useStripe()
  const elements = useElements()
  const navigate = useNavigate()
  const { pricing, calculateTotal } = usePricing()
  const [paymentMethod, setPaymentMethod] = useState('card')
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState('')

  const totals = calculateTotal({
    checkIn: booking.checkIn,
    checkOut: booking.checkOut,
    guests: booking.guests,
    includeMeals: booking.includeMeals,
  })

  const fmt = (n) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)

  const submitCardPayment = async () => {
    if (!stripe || !elements) return

    setProcessing(true)
    setError('')

    try {
      // 1. Create payment intent via Firebase Function
      const createPaymentIntent = httpsCallable(functions, 'createPaymentIntent')
      const { data } = await createPaymentIntent({
        amount: totals.deposit * 100, // Stripe uses cents
        currency: 'usd',
        bookingData: {
          ...booking,
          checkIn: format(booking.checkIn, 'yyyy-MM-dd'),
          checkOut: format(booking.checkOut, 'yyyy-MM-dd'),
          totalAmount: totals.subtotal,
          depositAmount: totals.deposit,
        },
      })

      // 2. Confirm card payment
      const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(
        data.clientSecret,
        {
          payment_method: {
            card: elements.getElement(CardElement),
            billing_details: { name: booking.name, email: booking.email },
          },
        }
      )

      if (stripeError) {
        setError(stripeError.message)
        setProcessing(false)
        return
      }

      if (paymentIntent.status === 'succeeded') {
        navigate('/booking/success', {
          state: { booking, totals, paymentMethod: 'card' },
          replace: true,
        })
      }
    } catch (err) {
      setError(err.message || 'Payment failed. Please try again.')
      setProcessing(false)
    }
  }

  const submitTransfer = async () => {
    setProcessing(true)
    setError('')
    try {
      const createBooking = httpsCallable(functions, 'createBankTransferBooking')
      await createBooking({
        ...booking,
        checkIn: format(booking.checkIn, 'yyyy-MM-dd'),
        checkOut: format(booking.checkOut, 'yyyy-MM-dd'),
        totalAmount: totals.subtotal,
        depositAmount: totals.deposit,
      })
      navigate('/booking/success', {
        state: { booking, totals, paymentMethod: 'transfer' },
        replace: true,
      })
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
      setProcessing(false)
    }
  }

  const submitPayPal = async () => {
    setProcessing(true)
    setError('')
    try {
      const createPayPal = httpsCallable(functions, 'createPayPalOrder')
      const { data } = await createPayPal({
        amount: totals.deposit,
        bookingData: {
          ...booking,
          checkIn: format(booking.checkIn, 'yyyy-MM-dd'),
          checkOut: format(booking.checkOut, 'yyyy-MM-dd'),
          totalAmount: totals.subtotal,
          depositAmount: totals.deposit,
        },
      })
      window.location.href = data.approvalUrl
    } catch (err) {
      setError(err.message || 'PayPal error. Please try another method.')
      setProcessing(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (paymentMethod === 'card') await submitCardPayment()
    else if (paymentMethod === 'paypal') await submitPayPal()
    else await submitTransfer()
  }

  return (
    <div className={styles.step}>
      <h2 className={styles.stepTitle}>{t('booking.step5')}</h2>
      <p className={styles.stepDesc}>
        {totals && <>Paying deposit of <strong>{fmt(totals.deposit)}</strong> ({pricing.depositPercent}%) today. Balance of <strong>{fmt(totals.balance)}</strong> due on arrival.</>}
      </p>

      {/* Payment method selection */}
      <div className={styles.paymentMethods}>
        {[
          {
            id: 'card',
            label: t('booking.pay_card'),
            desc: 'Visa, Mastercard, Amex — secured by Stripe',
            icon: (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--color-ocean)" strokeWidth="2">
                <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
                <line x1="1" y1="10" x2="23" y2="10"/>
              </svg>
            ),
          },
          {
            id: 'paypal',
            label: t('booking.pay_paypal'),
            desc: 'Redirect to PayPal to complete payment',
            icon: <span style={{ fontWeight: 800, color: '#003087', fontSize: '1rem' }}>PP</span>,
          },
          {
            id: 'transfer',
            label: t('booking.pay_transfer'),
            desc: 'Send a wire — booking marked pending until received',
            icon: (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--color-ocean)" strokeWidth="2">
                <polyline points="17 1 21 5 17 9"/>
                <path d="M3 11V9a4 4 0 014-4h14"/>
                <polyline points="7 23 3 19 7 15"/>
                <path d="M21 13v2a4 4 0 01-4 4H3"/>
              </svg>
            ),
          },
        ].map((pm) => (
          <div
            key={pm.id}
            className={[styles.paymentMethod, paymentMethod === pm.id ? styles.paymentMethodActive : ''].join(' ')}
            onClick={() => setPaymentMethod(pm.id)}
            role="radio"
            aria-checked={paymentMethod === pm.id}
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setPaymentMethod(pm.id)}
          >
            <div className={styles.paymentMethodIcon}>{pm.icon}</div>
            <div className={styles.paymentMethodInfo}>
              <strong>{pm.label}</strong>
              <small>{pm.desc}</small>
            </div>
            <div className={[styles.radio, paymentMethod === pm.id ? styles.radioActive : ''].join(' ')} />
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit}>
        {/* Stripe card element */}
        {paymentMethod === 'card' && (
          <div className="form-group">
            <label className="form-label">Card Details</label>
            <div style={{ padding: '0.875rem 1rem', border: '1.5px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
              <CardElement options={CARD_ELEMENT_OPTIONS} />
            </div>
          </div>
        )}

        {/* Bank transfer instructions */}
        {paymentMethod === 'transfer' && (
          <div className={styles.transferBox}>
            <strong>🏦 {t('booking.transfer_instructions')}</strong>
            <p>Bank: <strong>Banco Nacional de Panamá</strong></p>
            <p>Account name: <strong>[ACCOUNT_NAME]</strong></p>
            <p>Account number: <strong>[ACCOUNT_NUMBER]</strong></p>
            <p>SWIFT/BIC: <strong>[SWIFT_CODE]</strong></p>
            <p style={{ marginTop: '0.5rem', color: 'var(--color-text-secondary)', fontSize: '0.8rem' }}>
              Please use your name as payment reference. Your booking will be confirmed once payment is received (1–3 business days).
            </p>
          </div>
        )}

        {/* Cancellation policy */}
        <div className={styles.cancellationBox} style={{ marginTop: '1.5rem' }}>
          <strong>📋 {t('booking.cancellation_policy')}</strong>
          {t('booking.cancellation_text')}
        </div>

        {error && <p className="form-error" style={{ marginBottom: '1rem' }}>{error}</p>}

        <div className={styles.actions}>
          <button type="button" className={styles.backBtn} onClick={back}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
            {t('booking.back')}
          </button>
          <button
            type="submit"
            className="btn btn-primary btn-lg"
            disabled={processing || !stripe}
            style={{ flex: 1 }}
          >
            {processing ? (
              <>
                <span style={{ display: 'inline-block', width: 16, height: 16, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                Processing...
              </>
            ) : (
              <>
                {t('booking.confirm_booking')}
                {totals && <span style={{ opacity: 0.85 }}>· {fmt(totals.deposit)}</span>}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
