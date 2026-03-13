import React, { useState, useEffect } from 'react'
import { collection, getDocs, addDoc, deleteDoc, doc } from 'firebase/firestore'
import { httpsCallable } from 'firebase/functions'
import { db, functions } from '../../lib/firebase'
import styles from './Admin.module.css'

const BASE_URL = window.location.origin

export default function AdminIcal() {
  const [feeds, setFeeds] = useState([])
  const [newUrl, setNewUrl] = useState('')
  const [newName, setNewName] = useState('')
  const [syncing, setSyncing] = useState(false)
  const [syncMsg, setSyncMsg] = useState('')
  const [copied, setCopied] = useState(false)

  const icalFeedUrl = `${window.location.origin}/api/ical`

  useEffect(() => {
    fetchFeeds()
  }, [])

  async function fetchFeeds() {
    const snap = await getDocs(collection(db, 'icalFeeds'))
    setFeeds(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
  }

  async function addFeed() {
    if (!newUrl.trim()) return
    await addDoc(collection(db, 'icalFeeds'), {
      url: newUrl.trim(),
      name: newName.trim() || newUrl,
      createdAt: new Date().toISOString(),
    })
    setNewUrl('')
    setNewName('')
    fetchFeeds()
  }

  async function deleteFeed(id) {
    await deleteDoc(doc(db, 'icalFeeds', id))
    setFeeds((f) => f.filter((feed) => feed.id !== id))
  }

  async function syncNow() {
    setSyncing(true)
    setSyncMsg('')
    try {
      const syncIcal = httpsCallable(functions, 'syncIcalFeeds')
      const { data } = await syncIcal()
      setSyncMsg(`✅ Sync complete. ${data.blocked || 0} dates blocked from external calendars.`)
    } catch (err) {
      setSyncMsg(`❌ Sync failed: ${err.message}`)
    } finally {
      setSyncing(false)
    }
  }

  const copyUrl = () => {
    navigator.clipboard.writeText(`${BASE_URL}/api/ical`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div>
      <div className={styles.panelHeader}>
        <h1 className={styles.panelTitle}>iCal Sync</h1>
      </div>

      {/* Outgoing feed */}
      <div className={styles.icalSection}>
        <h3>📤 Your iCal Feed URL</h3>
        <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginBottom: '1rem' }}>
          Subscribe to this URL in Airbnb, GetMyBoat, or any calendar app to keep your availability in sync.
        </p>
        <div className={styles.icalUrl}>
          <code>{`${BASE_URL}/api/ical`}</code>
          <button className="btn btn-secondary btn-sm" onClick={copyUrl}>
            {copied ? '✓ Copied!' : 'Copy URL'}
          </button>
        </div>
      </div>

      {/* Incoming feeds */}
      <div className={styles.icalSection}>
        <h3>📥 External Calendar Subscriptions</h3>
        <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginBottom: '1rem' }}>
          Add iCal feed URLs from Airbnb, GetMyBoat, etc. Dates will be auto-blocked.
        </p>

        {feeds.length > 0 && (
          <div className={styles.icalFeedList}>
            {feeds.map((feed) => (
              <div key={feed.id} className={styles.icalFeedItem}>
                <span style={{ fontWeight: 600, minWidth: 100, fontSize: 'var(--font-size-sm)' }}>{feed.name}</span>
                <code>{feed.url}</code>
                <button className="btn btn-sm" style={{ background: '#e53e3e', color: 'white', flexShrink: 0 }} onClick={() => deleteFeed(feed.id)}>
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', gap: '0.75rem', marginTop: '1.25rem', alignItems: 'flex-end' }}>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Name</label>
            <input
              type="text"
              className="form-input"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Airbnb"
            />
          </div>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">iCal URL</label>
            <input
              type="url"
              className="form-input"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="https://www.airbnb.com/calendar/ical/..."
            />
          </div>
        </div>
        <button className="btn btn-primary btn-sm" onClick={addFeed} style={{ marginTop: '0.75rem' }}>
          Add Feed
        </button>
      </div>

      {/* Sync */}
      <div className={styles.icalSection}>
        <h3>🔄 Manual Sync</h3>
        <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)', marginBottom: '1rem' }}>
          Auto-sync runs every hour via Firebase scheduled function. Click below to sync now.
        </p>
        {syncMsg && (
          <div className={styles.successAlert} style={{ marginBottom: '1rem' }}>{syncMsg}</div>
        )}
        <button className="btn btn-ocean" onClick={syncNow} disabled={syncing}>
          {syncing ? '⟳ Syncing...' : '🔄 Sync Now'}
        </button>
      </div>
    </div>
  )
}
