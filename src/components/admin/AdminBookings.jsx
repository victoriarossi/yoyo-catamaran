import React, { useState, useEffect } from 'react'
import { collection, getDocs, query, orderBy, doc, updateDoc } from 'firebase/firestore'
import { db } from '../../lib/firebase'
import { format, parseISO } from 'date-fns'
import styles from './Admin.module.css'

const STATUS_COLORS = {
  confirmed: 'success',
  pending: 'warning',
  pending_payment: 'warning',
  cancelled: 'error',
}

export default function AdminBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    fetchBookings()
  }, [])

  async function fetchBookings() {
    const snap = await getDocs(query(collection(db, 'bookings'), orderBy('createdAt', 'desc')))
    setBookings(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    setLoading(false)
  }

  async function updateStatus(id, status) {
    await updateDoc(doc(db, 'bookings', id), { status })
    setBookings((b) => b.map((bk) => bk.id === id ? { ...bk, status } : bk))
    if (selected?.id === id) setSelected((s) => ({ ...s, status }))
  }

  const filtered = filter === 'all' ? bookings : bookings.filter((b) => b.status === filter)

  const fmt = (n) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n || 0)

  return (
    <div>
      <div className={styles.panelHeader}>
        <h1 className={styles.panelTitle}>Bookings</h1>
        <div className={styles.filterTabs}>
          {['all', 'confirmed', 'pending_payment', 'pending', 'cancelled'].map((f) => (
            <button
              key={f}
              className={[styles.filterTab, filter === f ? styles.filterTabActive : ''].join(' ')}
              onClick={() => setFilter(f)}
            >
              {f === 'all' ? 'All' : f.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className={styles.loading}>Loading bookings...</p>
      ) : filtered.length === 0 ? (
        <div className={styles.empty}>No bookings found.</div>
      ) : (
        <div className={styles.table}>
          <table>
            <thead>
              <tr>
                <th>Guest</th>
                <th>Dates</th>
                <th>Guests</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((bk) => (
                <tr key={bk.id} onClick={() => setSelected(bk)} className={styles.tr}>
                  <td>
                    <div className={styles.guestCell}>
                      <strong>{bk.name}</strong>
                      <small>{bk.email}</small>
                    </div>
                  </td>
                  <td>
                    {bk.checkIn && bk.checkOut && (
                      <span>
                        {format(parseISO(bk.checkIn), 'dd MMM')} – {format(parseISO(bk.checkOut), 'dd MMM yy')}
                      </span>
                    )}
                  </td>
                  <td>{bk.guests}</td>
                  <td>{fmt(bk.totalAmount)}</td>
                  <td>
                    <span className={styles.methodBadge}>{bk.paymentMethod || '—'}</span>
                  </td>
                  <td>
                    <span className={`badge badge-${STATUS_COLORS[bk.status] || 'ocean'}`}>
                      {bk.status?.replace('_', ' ')}
                    </span>
                  </td>
                  <td>
                    <div className={styles.actionBtns} onClick={(e) => e.stopPropagation()}>
                      <button className={styles.actionBtn} onClick={() => updateStatus(bk.id, 'confirmed')}>✓</button>
                      <button className={styles.actionBtn} onClick={() => updateStatus(bk.id, 'cancelled')}>✕</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Detail modal */}
      {selected && (
        <div className={styles.modalBackdrop} onClick={() => setSelected(null)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3>Booking Details</h3>
              <button onClick={() => setSelected(null)}>✕</button>
            </div>
            <div className={styles.modalBody}>
              <dl className={styles.detailList}>
                <dt>Guest</dt><dd>{selected.name}</dd>
                <dt>Email</dt><dd>{selected.email}</dd>
                <dt>Phone</dt><dd>{selected.phone}</dd>
                <dt>Nationality</dt><dd>{selected.nationality}</dd>
                <dt>Check-in</dt><dd>{selected.checkIn}</dd>
                <dt>Check-out</dt><dd>{selected.checkOut}</dd>
                <dt>Guests</dt><dd>{selected.guests}</dd>
                <dt>Meals</dt><dd>{selected.includeMeals ? 'Yes' : 'No'}</dd>
                <dt>Total</dt><dd>{fmt(selected.totalAmount)}</dd>
                <dt>Deposit</dt><dd>{fmt(selected.depositAmount)}</dd>
                <dt>Payment</dt><dd>{selected.paymentMethod}</dd>
                <dt>Status</dt><dd>{selected.status}</dd>
                {selected.specialRequests && (
                  <><dt>Special Requests</dt><dd>{selected.specialRequests}</dd></>
                )}
              </dl>
              <div className={styles.modalActions}>
                <button className="btn btn-primary btn-sm" onClick={() => updateStatus(selected.id, 'confirmed')}>
                  Confirm
                </button>
                <button
                  className="btn btn-sm"
                  style={{ background: '#e53e3e', color: 'white' }}
                  onClick={() => updateStatus(selected.id, 'cancelled')}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
