import React, { useState, useEffect } from 'react'
import { collection, getDocs, doc, setDoc, deleteDoc, query, where } from 'firebase/firestore'
import { db } from '../../lib/firebase'
import {
  format, startOfMonth, endOfMonth, eachDayOfInterval,
  getDay, addMonths, subMonths, parseISO, isToday, isPast,
} from 'date-fns'
import styles from './Admin.module.css'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function AdminCalendar() {
  const [month, setMonth] = useState(new Date())
  const [blockedSet, setBlockedSet] = useState(new Set())
  const [bookedSet, setBookedSet] = useState(new Set())
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    fetchDates()
  }, [month])

  async function fetchDates() {
    const start = format(startOfMonth(month), 'yyyy-MM-dd')
    const end = format(endOfMonth(month), 'yyyy-MM-dd')

    const [availSnap, bookSnap] = await Promise.all([
      getDocs(query(collection(db, 'availability'), where('date', '>=', start), where('date', '<=', end))),
      getDocs(query(collection(db, 'bookings'), where('status', 'in', ['confirmed', 'pending_payment']))),
    ])

    const blocked = new Set()
    availSnap.forEach((d) => { if (d.data().blocked) blocked.add(d.data().date) })
    setBlockedSet(blocked)

    const booked = new Set()
    bookSnap.forEach((d) => {
      const { checkIn, checkOut } = d.data()
      if (checkIn && checkOut) {
        const days = eachDayOfInterval({ start: parseISO(checkIn), end: parseISO(checkOut) })
        days.forEach((day) => booked.add(format(day, 'yyyy-MM-dd')))
      }
    })
    setBookedSet(booked)
  }

  async function toggleDate(dateStr) {
    if (bookedSet.has(dateStr)) return
    setSaving(true)
    const ref = doc(db, 'availability', dateStr)
    if (blockedSet.has(dateStr)) {
      await deleteDoc(ref)
      setBlockedSet((s) => { const n = new Set(s); n.delete(dateStr); return n })
    } else {
      await setDoc(ref, { date: dateStr, blocked: true, updatedAt: new Date().toISOString() })
      setBlockedSet((s) => new Set(s).add(dateStr))
    }
    setSaving(false)
  }

  const days = eachDayOfInterval({ start: startOfMonth(month), end: endOfMonth(month) })
  const firstDay = getDay(startOfMonth(month))
  const blanks = Array(firstDay).fill(null)

  return (
    <div>
      <div className={styles.panelHeader}>
        <h1 className={styles.panelTitle}>Availability Calendar</h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn btn-secondary btn-sm" onClick={() => setMonth(subMonths(month, 1))}>‹ Prev</button>
          <strong style={{ alignSelf: 'center', minWidth: 120, textAlign: 'center' }}>{format(month, 'MMMM yyyy')}</strong>
          <button className="btn btn-secondary btn-sm" onClick={() => setMonth(addMonths(month, 1))}>Next ›</button>
        </div>
      </div>

      <p style={{ marginBottom: '1rem', fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
        Click a date to block/unblock it. 🔴 Blocked · 🔵 Booked · White = Available
      </p>

      <div className={styles.calGrid}>
        {WEEKDAYS.map((d) => (
          <div key={d} className={`${styles.calDay} ${styles.calDayHeader}`}>{d}</div>
        ))}
        {blanks.map((_, i) => <div key={`b${i}`} />)}
        {days.map((day) => {
          const dateStr = format(day, 'yyyy-MM-dd')
          const past = isPast(day) && !isToday(day)
          const booked = bookedSet.has(dateStr)
          const blocked = blockedSet.has(dateStr)

          let cls = styles.calDay
          if (past) cls += ` ${styles.calDayPast}`
          else if (booked) cls += ` ${styles.calDayBooked}`
          else if (blocked) cls += ` ${styles.calDayBlocked}`
          else cls += ` ${styles.calDayAvailable}`

          return (
            <button
              key={dateStr}
              className={cls}
              onClick={() => !past && !booked && toggleDate(dateStr)}
              disabled={saving || past || booked}
              title={booked ? 'Booked' : blocked ? 'Blocked — click to unblock' : 'Available — click to block'}
            >
              {format(day, 'd')}
            </button>
          )
        })}
      </div>

      <div style={{ marginTop: '1rem', display: 'flex', gap: '1.5rem', fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
        <span>⬜ Available</span>
        <span style={{ color: 'var(--color-error)' }}>🔴 Blocked</span>
        <span style={{ color: 'var(--color-ocean)' }}>🔵 Booked</span>
      </div>
    </div>
  )
}
