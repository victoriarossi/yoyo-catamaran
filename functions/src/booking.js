const { onCall, onRequest, HttpsError } = require('firebase-functions/v2/https')
const admin = require('firebase-admin')
const Stripe = require('stripe')
const { sendBookingEmails } = require('./email')

const db = admin.firestore()

function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY)
}

/**
 * Create a Stripe PaymentIntent for the deposit amount
 */
exports.createPaymentIntent = onCall(async (request) => {
  const stripe = getStripe()
  const { amount, currency, bookingData } = request.data

  // Validate dates are still available (race condition safety)
  const available = await checkDatesAvailable(bookingData.checkIn, bookingData.checkOut)
  if (!available) {
    throw new HttpsError(
      'failed-precondition',
      'Selected dates are no longer available. Please choose different dates.'
    )
  }

  // Create Firestore booking document with 'pending' status
  const bookingRef = await db.collection('bookings').add({
    ...bookingData,
    status: 'pending',
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  })

  // Create Stripe PaymentIntent
  const paymentIntent = await stripe.paymentIntents.create({
    amount,
    currency,
    metadata: {
      bookingId: bookingRef.id,
      guestEmail: bookingData.email,
      guestName: bookingData.name,
    },
    receipt_email: bookingData.email,
  })

  // Update booking with paymentIntentId
  await bookingRef.update({ stripePaymentIntentId: paymentIntent.id })

  // Stripe webhook will handle confirmation, but we also listen on success
  // For immediate confirmation, we return clientSecret
  return { clientSecret: paymentIntent.client_secret, bookingId: bookingRef.id }
})

/**
 * Handle Stripe webhook (payment succeeded)
 */
exports.stripeWebhook = onRequest(async (req, res) => {
  const stripe = getStripe()
  const sig = req.headers['stripe-signature']
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

  let event
  try {
    event = stripe.webhooks.constructEvent(req.rawBody, sig, webhookSecret)
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`)
  }

  if (event.type === 'payment_intent.succeeded') {
    const pi = event.data.object
    const { bookingId } = pi.metadata

    if (bookingId) {
      const bookingRef = db.collection('bookings').doc(bookingId)
      const bookingSnap = await bookingRef.get()

      if (bookingSnap.exists) {
        const booking = bookingSnap.data()

        // Confirm booking
        await bookingRef.update({
          status: 'confirmed',
          stripePaymentId: pi.id,
          paidAt: admin.firestore.FieldValue.serverTimestamp(),
        })

        // Block dates
        await blockDates(booking.checkIn, booking.checkOut, bookingId)

        // Send emails
        await sendBookingEmails(booking, bookingId, 'card')
      }
    }
  }

  res.json({ received: true })
})

/**
 * Create a booking for bank transfer
 */
exports.createBankTransferBooking = onCall(async (request) => {
  const data = request.data
  const available = await checkDatesAvailable(data.checkIn, data.checkOut)
  if (!available) {
    throw new HttpsError(
      'failed-precondition',
      'Selected dates are no longer available.'
    )
  }

  const bookingRef = await db.collection('bookings').add({
    ...data,
    status: 'pending_payment',
    paymentMethod: 'transfer',
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  })

  // Block dates immediately (will unblock if payment not received)
  await blockDates(data.checkIn, data.checkOut, bookingRef.id)

  // Send emails
  await sendBookingEmails(data, bookingRef.id, 'transfer')

  return { bookingId: bookingRef.id }
})

// ─── Helpers ────────────────────────────────────────────────────────────────

async function checkDatesAvailable(checkIn, checkOut) {
  // Check manually blocked dates
  const availSnap = await db.collection('availability').get()
  const blocked = new Set()
  availSnap.forEach((d) => { if (d.data().blocked) blocked.add(d.data().date) })

  // Check existing confirmed bookings
  const bookingsSnap = await db
    .collection('bookings')
    .where('status', 'in', ['confirmed', 'pending_payment'])
    .get()

  const bookedDates = new Set()
  bookingsSnap.forEach((d) => {
    const { checkIn: ci, checkOut: co } = d.data()
    if (ci && co) {
      let d = new Date(ci)
      const end = new Date(co)
      while (d < end) {
        bookedDates.add(d.toISOString().slice(0, 10))
        d.setDate(d.getDate() + 1)
      }
    }
  })

  // Check requested dates
  let d = new Date(checkIn)
  const end = new Date(checkOut)
  while (d < end) {
    const ds = d.toISOString().slice(0, 10)
    if (blocked.has(ds) || bookedDates.has(ds)) return false
    d.setDate(d.getDate() + 1)
  }

  return true
}

async function blockDates(checkIn, checkOut, bookingId) {
  const batch = db.batch()
  let d = new Date(checkIn)
  const end = new Date(checkOut)
  while (d < end) {
    const ds = d.toISOString().slice(0, 10)
    batch.set(db.collection('availability').doc(ds), {
      date: ds,
      blocked: true,
      bookingId,
      updatedAt: new Date().toISOString(),
    })
    d.setDate(d.getDate() + 1)
  }
  await batch.commit()
}
