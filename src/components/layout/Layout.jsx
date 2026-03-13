import React from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import WhatsAppButton from '../ui/WhatsAppButton'

export default function Layout() {
  const { pathname } = useLocation()
  const isBooking = pathname.startsWith('/booking')

  return (
    <div className="site-wrapper">
      <Navbar />
      <main>
        <Outlet />
      </main>
      {!isBooking && <Footer />}
      <WhatsAppButton />
    </div>
  )
}
