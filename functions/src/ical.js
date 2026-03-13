const { onCall, onRequest, HttpsError } = require('firebase-functions/v2/https')
const admin = require('firebase-admin')
const ical = require('ical-generator').default
const ICAL = require('ical.js')
const axios = require('axios')

const db = admin.firestore()

/**
 * GET /api/ical — serve iCal feed of all bookings
 */
exports.getIcalFeed = onRequest(async (req, res) => {
  try {
    const snap = await db
      .collection('bookings')
      .where('status', 'in', ['confirmed', 'pending_payment'])
      .get()

    const cal = ical({
      name: 'Yoyo Navega San Blas — Charter Calendar',
      description: 'Private catamaran charter availability',
      url: 'https://yoyonavegasanblas.com',
      timezone: 'America/Panama',
    })

    snap.forEach((doc) => {
      const b = doc.data()
      if (b.checkIn && b.checkOut) {
        cal.createEvent({
          id: doc.id,
          start: new Date(b.checkIn),
          end: new Date(b.checkOut),
          summary: `RESERVED — ${b.name || 'Guest'} (${b.guests || ''} guests)`,
          description: `Booking #${doc.id.slice(-8).toUpperCase()} · ${b.guests} guests · ${b.paymentMethod || ''}`,
          allDay: true,
          status: b.status === 'confirmed' ? 'CONFIRMED' : 'TENTATIVE',
        })
      }
    })

    res.set('Content-Type', 'text/calendar; charset=utf-8')
    res.set('Content-Disposition', 'attachment; filename="yoyo-navega-sanblas.ics"')
    res.set('Cache-Control', 'public, max-age=3600')
    res.send(cal.toString())
  } catch (err) {
    console.error('iCal generation error:', err)
    res.status(500).send('Error generating calendar')
  }
})

/**
 * Callable: sync external iCal feeds and block dates
 */
exports.syncIcalFeeds = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Must be authenticated')
  }
  return await runSync()
})

async function runSync() {
  const feedsSnap = await db.collection('icalFeeds').get()
  let totalBlocked = 0

  for (const feedDoc of feedsSnap.docs) {
    const { url } = feedDoc.data()
    try {
      const { data } = await axios.get(url, { timeout: 15000 })
      const parsed = ICAL.parse(data)
      const comp = new ICAL.Component(parsed)
      const events = comp.getAllSubcomponents('vevent')

      const batch = db.batch()
      for (const event of events) {
        const vevent = new ICAL.Event(event)
        const start = vevent.startDate.toJSDate()
        const end = vevent.endDate.toJSDate()

        // Block each day of the event
        let d = new Date(start)
        while (d < end) {
          const ds = d.toISOString().slice(0, 10)
          batch.set(db.collection('availability').doc(ds), {
            date: ds,
            blocked: true,
            source: url,
            updatedAt: new Date().toISOString(),
          }, { merge: true })
          d.setDate(d.getDate() + 1)
          totalBlocked++
        }
      }
      await batch.commit()
    } catch (err) {
      console.error(`Error syncing feed ${url}:`, err.message)
    }
  }

  return { blocked: totalBlocked }
}

module.exports.runSync = runSync
