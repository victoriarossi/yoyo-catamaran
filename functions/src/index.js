const admin = require('firebase-admin')

admin.initializeApp()

// Re-export all function modules
const booking = require('./booking')
const ical = require('./ical')
const email = require('./email')
const paypal = require('./paypal')
const scheduled = require('./scheduled')

// Booking
exports.createPaymentIntent = booking.createPaymentIntent
exports.stripeWebhook = booking.stripeWebhook
exports.createBankTransferBooking = booking.createBankTransferBooking

// PayPal
exports.createPayPalOrder = paypal.createPayPalOrder
exports.capturePayPalOrder = paypal.capturePayPalOrder

// iCal
exports.getIcalFeed = ical.getIcalFeed
exports.syncIcalFeeds = ical.syncIcalFeeds

// Email
exports.sendContactEmail = email.sendContactEmail

// Scheduled
exports.scheduledIcalSync = scheduled.scheduledIcalSync
