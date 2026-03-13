import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../hooks/useAuth'
import AdminBookings from '../components/admin/AdminBookings'
import AdminCalendar from '../components/admin/AdminCalendar'
import AdminPricing from '../components/admin/AdminPricing'
import AdminIcal from '../components/admin/AdminIcal'
import AdminReviews from '../components/admin/AdminReviews'
import AdminGallery from '../components/admin/AdminGallery'
import styles from './AdminPage.module.css'

const NAV = [
  { id: 'bookings', icon: '📋', labelKey: 'admin.bookings' },
  { id: 'calendar', icon: '📅', labelKey: 'admin.calendar' },
  { id: 'pricing', icon: '💰', labelKey: 'admin.pricing' },
  { id: 'ical', icon: '🔄', labelKey: 'admin.ical' },
  { id: 'reviews', icon: '⭐', labelKey: 'admin.reviews' },
  { id: 'gallery', icon: '🖼️', labelKey: 'admin.gallery' },
]

export default function AdminPage() {
  const { t } = useTranslation()
  const { user, signOut } = useAuth()
  const [activePanel, setActivePanel] = useState('bookings')

  const renderPanel = () => {
    switch (activePanel) {
      case 'bookings': return <AdminBookings />
      case 'calendar': return <AdminCalendar />
      case 'pricing': return <AdminPricing />
      case 'ical': return <AdminIcal />
      case 'reviews': return <AdminReviews />
      case 'gallery': return <AdminGallery />
      default: return null
    }
  }

  return (
    <div className={styles.wrapper}>
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarLogo}>
          <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
            <circle cx="16" cy="16" r="16" fill="#1e6fa5"/>
            <path d="M6 22 C10 14, 16 10, 26 12" stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
            <path d="M16 22 L16 8 L26 16 Z" fill="white" opacity="0.9"/>
          </svg>
          <div>
            <strong>Yoyo Navega</strong>
            <small>Admin Panel</small>
          </div>
        </div>

        <nav className={styles.nav}>
          {NAV.map((item) => (
            <button
              key={item.id}
              className={[styles.navItem, activePanel === item.id ? styles.navActive : ''].join(' ')}
              onClick={() => setActivePanel(item.id)}
            >
              <span className={styles.navIcon}>{item.icon}</span>
              {t(item.labelKey)}
            </button>
          ))}
        </nav>

        <div className={styles.sidebarFooter}>
          <div className={styles.userInfo}>
            <div className={styles.userAvatar}>{user?.email?.[0]?.toUpperCase()}</div>
            <span className={styles.userEmail}>{user?.email}</span>
          </div>
          <button className={styles.logoutBtn} onClick={signOut}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            {t('admin.logout')}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className={styles.main}>
        <div className={styles.mainInner}>
          {renderPanel()}
        </div>
      </main>
    </div>
  )
}
