import React, { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import i18n from '../../i18n/i18n'
import styles from './Navbar.module.css'

export default function Navbar() {
  const { t } = useTranslation()
  const location = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [lang, setLang] = useState(i18n.language)

  const isHome = location.pathname === '/'

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  const toggleLang = () => {
    const next = lang === 'en' ? 'es' : 'en'
    i18n.changeLanguage(next)
    localStorage.setItem('language', next)
    setLang(next)
  }

  const navLinks = [
    { to: '/', label: t('nav.home') },
    { to: '/catamaran', label: t('nav.catamaran') },
    { to: '/experiences', label: t('nav.experiences') },
    { to: '/reviews', label: t('nav.reviews') },
    { to: '/contact', label: t('nav.contact') },
  ]

  const navClass = [
    styles.navbar,
    (scrolled || !isHome) ? styles.scrolled : styles.transparent,
    menuOpen ? styles.menuOpen : '',
  ].join(' ')

  return (
    <header className={navClass}>
      <div className={styles.inner}>
        {/* Logo */}
        <Link to="/" className={styles.logo}>
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <circle cx="16" cy="16" r="16" fill="#1e6fa5" />
            <path d="M6 22 C10 14, 16 10, 26 12" stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
            <path d="M16 22 L16 8 L26 16 Z" fill="white" opacity="0.9"/>
          </svg>
          <span className={styles.logoText}>Yoyo Navega<br/><small>San Blas</small></span>
        </Link>

        {/* Desktop nav */}
        <nav className={styles.links} aria-label="Main navigation">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={[
                styles.link,
                location.pathname === link.to ? styles.active : '',
              ].join(' ')}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right side actions */}
        <div className={styles.actions}>
          <button
            className={styles.langToggle}
            onClick={toggleLang}
            aria-label={`Switch to ${lang === 'en' ? 'Spanish' : 'English'}`}
          >
            {lang === 'en' ? 'ES' : 'EN'}
          </button>
          <Link to="/booking" className={`btn btn-ocean ${styles.bookBtn}`}>
            {t('nav.booking')}
          </Link>
          <button
            className={styles.hamburger}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
            aria-label="Toggle menu"
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className={styles.mobileMenu}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
          >
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={styles.mobileLink}
              >
                {link.label}
              </Link>
            ))}
            <Link to="/booking" className={`btn btn-ocean ${styles.mobileBook}`}>
              {t('nav.booking')}
            </Link>
            <button className={styles.mobileLang} onClick={toggleLang}>
              {lang === 'en' ? 'Cambiar a Español' : 'Switch to English'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
