import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { httpsCallable } from 'firebase/functions'
import { functions } from '../lib/firebase'
import SEOHead from '../components/seo/SEOHead'
import styles from './ContactPage.module.css'
 
const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || '50700000000'
 
export default function ContactPage() {
  const { t } = useTranslation()
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [status, setStatus] = useState(null) // null | 'sending' | 'success' | 'error'
 
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })
 
  const handleSubmit = async (e) => {
    e.preventDefault()
    setStatus('sending')
    try {
      const sendContact = httpsCallable(functions, 'sendContactEmail')
      await sendContact(form)
      setStatus('success')
      setForm({ name: '', email: '', message: '' })
    } catch (err) {
      console.error(err)
      setStatus('error')
    }
  }
 
  return (
    <>
      <SEOHead
        title="Contact Us — San Blas Catamaran Charter"
        description="Get in touch with Yoyo Navega San Blas. Questions about our catamaran charter? We'd love to hear from you."
        canonical="/contact"
      />
 
      <div className={styles.pageWrapper}>
        <div className="container">
          <section className={styles.hero}>
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {t('contact.title')}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              {t('contact.subtitle')}
            </motion.p>
          </section>
 
          <div className={styles.grid}>
            {/* Contact info */}
            <div className={styles.info}>
              <div className={styles.infoCard}>
                <h3>Reach Us Directly</h3>
 
                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}`}
                  className={styles.whatsappBtn}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  {t('contact.whatsapp')}
                </a>
 
                <div className={styles.contactDetails}>
                  <div className={styles.contactItem}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                      <polyline points="22,6 12,13 2,6"/>
                    </svg>
                    <a href={`mailto:${import.meta.env.VITE_OWNER_EMAIL || '[OWNER_EMAIL]'}`}>
                      {import.meta.env.VITE_OWNER_EMAIL || '[OWNER_EMAIL]'}
                    </a>
                  </div>
                  <div className={styles.contactItem}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
                      <circle cx="12" cy="10" r="3"/>
                    </svg>
                    <span>San Blas (Kuna Yala), Panama</span>
                  </div>
                </div>
 
                {/* Google Map embed */}
                <div className={styles.mapWrap}>
                  <iframe
                    title="San Blas, Panama map"
                    src="https://maps.google.com/maps?q=San+Blas+Islands+Panama&z=9&output=embed"
                    width="100%"
                    height="260"
                    style={{ border: 0, borderRadius: 'var(--radius-lg)' }}
                    allowFullScreen=""
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </div>
            </div>
 
            {/* Contact form */}
            <div className={styles.formWrap}>
              <div className={styles.formCard}>
                <h3>Send a Message</h3>
 
                {status === 'success' ? (
                  <div className={styles.successMsg}>
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--color-success)" strokeWidth="2">
                      <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
                      <polyline points="22 4 12 14.01 9 11.01"/>
                    </svg>
                    <p>{t('contact.success')}</p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit}>
                    <div className="form-group">
                      <label className="form-label" htmlFor="contact-name">{t('contact.name')}</label>
                      <input
                        id="contact-name"
                        type="text"
                        name="name"
                        className="form-input"
                        value={form.name}
                        onChange={handleChange}
                        required
                        placeholder="Your full name"
                      />
                    </div>
 
                    <div className="form-group">
                      <label className="form-label" htmlFor="contact-email">{t('contact.email')}</label>
                      <input
                        id="contact-email"
                        type="email"
                        name="email"
                        className="form-input"
                        value={form.email}
                        onChange={handleChange}
                        required
                        placeholder="you@example.com"
                      />
                    </div>
 
                    <div className="form-group">
                      <label className="form-label" htmlFor="contact-message">{t('contact.message')}</label>
                      <textarea
                        id="contact-message"
                        name="message"
                        className="form-input"
                        rows={6}
                        value={form.message}
                        onChange={handleChange}
                        required
                        placeholder="Tell us about your trip idea, dates, group size..."
                        style={{ resize: 'vertical' }}
                      />
                    </div>
 
                    {status === 'error' && (
                      <p className="form-error" style={{ marginBottom: '1rem' }}>
                        Something went wrong. Please try WhatsApp instead.
                      </p>
                    )}
 
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={status === 'sending'}
                      style={{ width: '100%' }}
                    >
                      {status === 'sending' ? 'Sending...' : t('contact.send')}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}