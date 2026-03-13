const { onSchedule } = require('firebase-functions/v2/scheduler')
const { runSync } = require('./ical')

/**
 * Auto-sync iCal feeds every hour
 */
exports.scheduledIcalSync = onSchedule('every 60 minutes', async (event) => {
  try {
    const result = await runSync()
    console.log(`iCal sync complete: ${result.blocked} dates blocked`)
  } catch (err) {
    console.error('Scheduled iCal sync failed:', err)
  }
})
