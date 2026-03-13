import React, { useState, useEffect } from 'react'
import { collection, getDocs, addDoc, deleteDoc, doc, orderBy, query } from 'firebase/firestore'
import { db } from '../../lib/firebase'
import styles from './Admin.module.css'

const EMPTY_REVIEW = { name: '', country: '', rating: 5, text: '', avatar: '' }

export default function AdminReviews() {
  const [reviews, setReviews] = useState([])
  const [form, setForm] = useState(EMPTY_REVIEW)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => { fetchReviews() }, [])

  async function fetchReviews() {
    const snap = await getDocs(query(collection(db, 'reviews'), orderBy('createdAt', 'desc')))
    setReviews(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
  }

  async function addReview() {
    if (!form.name || !form.text) return
    setSaving(true)
    await addDoc(collection(db, 'reviews'), { ...form, createdAt: new Date().toISOString() })
    setForm(EMPTY_REVIEW)
    setShowForm(false)
    fetchReviews()
    setSaving(false)
  }

  async function deleteReview(id) {
    if (!confirm('Delete this review?')) return
    await deleteDoc(doc(db, 'reviews', id))
    setReviews((r) => r.filter((rev) => rev.id !== id))
  }

  return (
    <div>
      <div className={styles.panelHeader}>
        <h1 className={styles.panelTitle}>Reviews</h1>
        <button className="btn btn-primary btn-sm" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add Review'}
        </button>
      </div>

      {showForm && (
        <div className={styles.pricingForm} style={{ marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1.25rem', fontSize: 'var(--font-size-base)', fontWeight: 700, color: 'var(--color-navy)' }}>New Review</h3>
          <div className={styles.pricingGrid}>
            <div className="form-group">
              <label className="form-label">Guest Name</label>
              <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Sophie & Marc" />
            </div>
            <div className="form-group">
              <label className="form-label">Country</label>
              <input className="form-input" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} placeholder="France" />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Rating (1–5)</label>
            <input type="range" min={1} max={5} value={form.rating} onChange={(e) => setForm({ ...form, rating: parseInt(e.target.value) })} style={{ width: '100%' }} />
            <small>{'⭐'.repeat(form.rating)}</small>
          </div>
          <div className="form-group">
            <label className="form-label">Review Text</label>
            <textarea className="form-input" rows={4} value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} placeholder="What did the guest say?" />
          </div>
          <div className="form-group">
            <label className="form-label">Avatar URL (optional)</label>
            <input className="form-input" value={form.avatar} onChange={(e) => setForm({ ...form, avatar: e.target.value })} placeholder="https://..." />
          </div>
          <button className="btn btn-primary" onClick={addReview} disabled={saving}>
            {saving ? 'Saving...' : 'Add Review'}
          </button>
        </div>
      )}

      {reviews.length === 0 ? (
        <div className={styles.empty}>No reviews yet. Add the first one!</div>
      ) : (
        <div className={styles.reviewsGrid}>
          {reviews.map((rev) => (
            <div key={rev.id} className={styles.reviewCard}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <strong style={{ fontSize: 'var(--font-size-sm)' }}>{rev.name}</strong>
                  <span style={{ fontSize: '0.7rem', color: 'var(--color-text-secondary)', marginLeft: '0.5rem' }}>{rev.country}</span>
                </div>
                <span>{'⭐'.repeat(rev.rating)}</span>
              </div>
              <p>"{rev.text}"</p>
              <div className={styles.reviewCardActions}>
                <button className="btn btn-sm" style={{ background: '#e53e3e', color: 'white' }} onClick={() => deleteReview(rev.id)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
