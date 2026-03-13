import { useState, useEffect } from 'react'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { differenceInDays } from 'date-fns'

const DEFAULT_PRICING = {
  baseDailyRate: 350,
  perPersonPerDay: 50,
  mealPackagePerDay: 40,
  depositPercent: 30,
}

export function usePricing() {
  const [pricing, setPricing] = useState(DEFAULT_PRICING)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchPricing() {
      try {
        const snap = await getDoc(doc(db, 'settings', 'pricing'))
        if (snap.exists()) {
          setPricing({ ...DEFAULT_PRICING, ...snap.data() })
        }
      } catch (err) {
        console.error('Error fetching pricing:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchPricing()
  }, [])

  function calculateTotal({ checkIn, checkOut, guests, includeMeals }) {
    if (!checkIn || !checkOut) return null
    const nights = differenceInDays(checkOut, checkIn)
    if (nights <= 0) return null

    const baseTotal = pricing.baseDailyRate * nights
    const guestTotal = pricing.perPersonPerDay * guests * nights
    const mealTotal = includeMeals ? pricing.mealPackagePerDay * nights : 0
    const subtotal = baseTotal + guestTotal + mealTotal
    const deposit = Math.ceil((subtotal * pricing.depositPercent) / 100)
    const balance = subtotal - deposit

    return {
      nights,
      baseTotal,
      guestTotal,
      mealTotal,
      subtotal,
      deposit,
      balance,
      depositPercent: pricing.depositPercent,
    }
  }

  return { pricing, loading, calculateTotal }
}
