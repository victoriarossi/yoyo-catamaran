import React, { useState, useEffect } from 'react'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from '../../lib/firebase'
import styles from './Admin.module.css'

const DEFAULT = {
  baseDailyRate: 350,
  perPersonPerDay: 50,
  mealPackagePerDay: 40,
  depositPercent: 30,
}

export default function AdminPricing() {
  const [pricing, setPricing] = useState(DEFAULT)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    async function load() {
      const snap = await getDoc(doc(db, 'settings', 'pricing'))
      if (snap.exists()) setPricing({ ...DEFAULT, ...snap.data() })
    }
    load()
  }, [])

  const handleChange = (e) => {
    const val = parseFloat(e.target.value) || 0
    setPricing((p) => ({ ...p, [e.target.name]: val }))
  }

  const handleSave = async () => {
    setSaving(true)
    await setDoc(doc(db, 'settings', 'pricing'), { ...pricing, updatedAt: new Date().toISOString() })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const FIELDS = [
    { name: 'baseDailyRate', label: 'Base Daily Rate', prefix: '$', suffix: '/night', desc: 'Charter base price before per-person add-ons' },
    { name: 'perPersonPerDay', label: 'Per Person / Day', prefix: '$', suffix: '/person/day', desc: 'Added per guest per day' },
    { name: 'mealPackagePerDay', label: 'Meal Package', prefix: '$', suffix: '/day', desc: 'Flat daily rate for breakfast & dinner package' },
    { name: 'depositPercent', label: 'Deposit Percentage', prefix: '', suffix: '%', desc: 'Percentage of total charged upfront' },
  ]

  return (
    <div>
      <div className={styles.panelHeader}>
        <h1 className={styles.panelTitle}>Pricing Settings</h1>
      </div>

      {saved && <div className={styles.successAlert}>✅ Pricing saved successfully!</div>}

      <div className={styles.pricingForm}>
        <div className={styles.pricingGrid}>
          {FIELDS.map((f) => (
            <div key={f.name} className="form-group">
              <label className="form-label">{f.label}</label>
              <div style={{ position: 'relative' }}>
                {f.prefix && (
                  <span style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-secondary)', fontWeight: 600 }}>
                    {f.prefix}
                  </span>
                )}
                <input
                  type="number"
                  name={f.name}
                  className="form-input"
                  value={pricing[f.name]}
                  onChange={handleChange}
                  min={0}
                  style={{ paddingLeft: f.prefix ? '1.75rem' : '1rem' }}
                />
              </div>
              <p style={{ fontSize: '0.7rem', color: 'var(--color-text-secondary)', marginTop: '0.25rem' }}>
                {f.desc}
              </p>
            </div>
          ))}
        </div>

        <div style={{ background: 'var(--color-off-white)', borderRadius: 'var(--radius-lg)', padding: '1rem 1.25rem', marginBottom: '1.5rem' }}>
          <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', margin: 0 }}>
            <strong>Preview: 3 guests, 5 nights</strong><br />
            Base: ${pricing.baseDailyRate * 5} + Guests: ${pricing.perPersonPerDay * 3 * 5} = <strong>${pricing.baseDailyRate * 5 + pricing.perPersonPerDay * 3 * 5} total</strong>
            &nbsp;| Deposit: ${Math.ceil((pricing.baseDailyRate * 5 + pricing.perPersonPerDay * 3 * 5) * pricing.depositPercent / 100)} ({pricing.depositPercent}%)
          </p>
        </div>

        <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save Pricing'}
        </button>
      </div>
    </div>
  )
}
