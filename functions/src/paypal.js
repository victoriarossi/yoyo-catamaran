const { onCall } = require('firebase-functions/v2/https')
const admin = require('firebase-admin')
const { sendBookingEmails } = require('./email')

const db = admin.firestore()

function getPayPalBase() {
  const mode = process.env.PAYPAL_MODE || 'sandbox'
  return mode === 'live'
    ? 'https://api-m.paypal.com'
    : 'https://api-m.sandbox.paypal.com'
}

async function getPayPalAccessToken() {
  const clientId = process.env.PAYPAL_CLIENT_ID
  const secret = process.env.PAYPAL_SECRET
  const base = getPayPalBase()

  const res = await fetch(`${base}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Authorization': `Basic ${Buffer.from(`${clientId}:${secret}`).toString('base64')}`,
    },
    body: 'grant_type=client_credentials',
  })
  const data = await res.json()
  return data.access_token
}

exports.createPayPalOrder = onCall(async (request) => {
  const { amount, bookingData } = request.data
  const base = getPayPalBase()
  const token = await getPayPalAccessToken()

  // Create booking first
  const bookingRef = await db.collection('bookings').add({
    ...bookingData,
    status: 'pending',
    paymentMethod: 'paypal',
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  })

  const res = await fetch(`${base}/v2/checkout/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({
      intent: 'CAPTURE',
      purchase_units: [{
        amount: { currency_code: 'USD', value: amount.toFixed(2) },
        description: `San Blas Catamaran Deposit — ${bookingData.checkIn} to ${bookingData.checkOut}`,
        custom_id: bookingRef.id,
      }],
      application_context: {
        return_url: `https://yoyonavegasanblas.com/booking/success?bookingId=${bookingRef.id}`,
        cancel_url: `https://yoyonavegasanblas.com/booking`,
        brand_name: 'Yoyo Navega San Blas',
      },
    }),
  })

  const order = await res.json()
  const approvalUrl = order.links?.find((l) => l.rel === 'approve')?.href

  await bookingRef.update({ paypalOrderId: order.id })

  return { orderId: order.id, approvalUrl, bookingId: bookingRef.id }
})

exports.capturePayPalOrder = onCall(async (request) => {
  const { orderId, bookingId } = request.data
  const base = getPayPalBase()
  const token = await getPayPalAccessToken()

  const res = await fetch(`${base}/v2/checkout/orders/${orderId}/capture`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
  })

  const capture = await res.json()

  if (capture.status === 'COMPLETED') {
    const bookingRef = db.collection('bookings').doc(bookingId)
    const snap = await bookingRef.get()

    if (snap.exists) {
      const booking = snap.data()
      await bookingRef.update({
        status: 'confirmed',
        paypalCaptureId: capture.id,
        paidAt: admin.firestore.FieldValue.serverTimestamp(),
      })

      // Block dates
      let d = new Date(booking.checkIn)
      const end = new Date(booking.checkOut)
      const batch = db.batch()
      while (d < end) {
        const ds = d.toISOString().slice(0, 10)
        batch.set(db.collection('availability').doc(ds), {
          date: ds, blocked: true, bookingId,
        })
        d.setDate(d.getDate() + 1)
      }
      await batch.commit()

      await sendBookingEmails(booking, bookingId, 'paypal')
    }
  }

  return { status: capture.status }
})
