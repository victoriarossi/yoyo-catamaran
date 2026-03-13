const { onCall } = require('firebase-functions/v2/https')
const nodemailer = require('nodemailer')

function getTransporter() {
  const sendgridKey = process.env.SENDGRID_API_KEY
  if (sendgridKey) {
    return nodemailer.createTransport({
      host: 'smtp.sendgrid.net',
      port: 587,
      auth: {
        user: 'apikey',
        pass: sendgridKey,
      },
    })
  }
  // Fallback to direct SMTP
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  })
}

const OWNER_EMAIL = process.env.OWNER_EMAIL || '[OWNER_EMAIL]'
const FROM_EMAIL = `Yoyo Navega San Blas <noreply@yoyonavegasanblas.com>`

function fmt(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n || 0)
}

/**
 * Send booking confirmation to guest + notification to owner
 */
async function sendBookingEmails(booking, bookingId, paymentMethod) {
  const transporter = getTransporter()

  const isTransfer = paymentMethod === 'transfer'
  const statusText = isTransfer ? 'Pending Bank Transfer' : 'Confirmed'

  // Guest email
  const guestHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <style>
        body { font-family: 'DM Sans', -apple-system, sans-serif; background: #f8f9fb; margin: 0; padding: 20px; }
        .container { max-width: 560px; margin: 0 auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,0.08); }
        .header { background: linear-gradient(135deg, #0f3460, #1e6fa5); padding: 2.5rem 2rem; text-align: center; color: white; }
        .header h1 { margin: 0 0 0.5rem; font-size: 1.5rem; }
        .header p { margin: 0; opacity: 0.85; }
        .body { padding: 2rem; }
        .summary { background: #f8f9fb; border-radius: 12px; padding: 1.5rem; margin: 1.5rem 0; }
        .row { display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid #e2e8f0; font-size: 0.9rem; }
        .row:last-child { border-bottom: none; }
        .row span { color: #718096; }
        .row strong { color: #1a1a2e; }
        .total { background: #0f3460; color: white; border-radius: 12px; padding: 1rem 1.5rem; display: flex; justify-content: space-between; font-size: 1rem; font-weight: 700; }
        .transfer-box { background: #fff3cd; border: 1px solid #ffc107; border-radius: 8px; padding: 1.25rem; margin: 1.5rem 0; }
        .cta { text-align: center; margin: 2rem 0; }
        .btn { display: inline-block; padding: 0.875rem 2rem; background: #1e6fa5; color: white; text-decoration: none; border-radius: 9999px; font-weight: 600; }
        .footer { background: #0f3460; color: rgba(255,255,255,0.6); text-align: center; padding: 1.5rem; font-size: 0.75rem; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>${isTransfer ? '⏳ Booking Received' : '⛵ You\'re Booked!'}</h1>
          <p>Your San Blas catamaran adventure — booking #${bookingId.slice(-8).toUpperCase()}</p>
        </div>
        <div class="body">
          <p>Hi ${booking.name},</p>
          <p>${isTransfer
            ? 'Thank you for your booking request! We\'ve received your details. Your booking will be confirmed once we receive your bank transfer.'
            : 'Your catamaran charter in San Blas is confirmed! We\'re so excited to have you on board. Here\'s your booking summary:'
          }</p>

          <div class="summary">
            <div class="row"><span>Dates</span><strong>${booking.checkIn} → ${booking.checkOut}</strong></div>
            <div class="row"><span>Guests</span><strong>${booking.guests}</strong></div>
            <div class="row"><span>Meal Package</span><strong>${booking.includeMeals ? 'Yes' : 'No'}</strong></div>
            <div class="row"><span>Payment Method</span><strong>${paymentMethod}</strong></div>
            <div class="row"><span>Status</span><strong>${statusText}</strong></div>
          </div>

          <div class="total">
            <span>Total Charter</span>
            <span>${fmt(booking.totalAmount)}</span>
          </div>
          ${!isTransfer ? `
          <div style="display:flex;justify-content:space-between;padding:0.75rem 1.5rem;background:#f0fff4;border-radius:8px;margin-top:0.5rem;font-size:0.875rem;">
            <span style="color:#48bb78;">Deposit Paid</span>
            <strong style="color:#48bb78;">${fmt(booking.depositAmount)}</strong>
          </div>
          <p style="font-size:0.875rem;color:#718096;margin-top:0.5rem;text-align:center;">Balance of ${fmt((booking.totalAmount || 0) - (booking.depositAmount || 0))} due on arrival.</p>
          ` : ''}

          ${isTransfer ? `
          <div class="transfer-box">
            <strong>🏦 Wire Transfer Instructions</strong><br>
            <br>Bank: <strong>Banco Nacional de Panamá</strong><br>
            Account: <strong>[ACCOUNT_NAME]</strong><br>
            Account #: <strong>[ACCOUNT_NUMBER]</strong><br>
            SWIFT: <strong>[SWIFT_CODE]</strong><br>
            Reference: <strong>Booking ${bookingId.slice(-8).toUpperCase()}</strong><br>
            Amount: <strong>${fmt(booking.depositAmount)}</strong> (${booking.depositPercent || 30}% deposit)
          </div>
          ` : ''}

          <h3 style="margin-top:2rem;">What to Bring 🎒</h3>
          <ul style="color:#718096;font-size:0.9rem;line-height:1.8;">
            <li>Light clothing & swimwear</li>
            <li>High SPF sunscreen (reef-safe recommended)</li>
            <li>Sunglasses & hat</li>
            <li>Seasickness medication (just in case)</li>
            <li>Camera / GoPro</li>
            <li>Passport or ID</li>
            <li>Cash in USD for Kuna village visits</li>
          </ul>

          ${booking.specialRequests ? `<p><strong>Your special requests:</strong> ${booking.specialRequests}</p>` : ''}

          <div class="cta">
            <a href="https://wa.me/${process.env.WHATSAPP_NUMBER || '[WHATSAPP_NUMBER]'}" class="btn">
              Chat on WhatsApp
            </a>
          </div>

          <p style="color:#718096;font-size:0.875rem;text-align:center;">
            Questions? Reply to this email or reach us on WhatsApp anytime.
          </p>
        </div>
        <div class="footer">
          © 2024 Yoyo Navega San Blas · San Blas, Kuna Yala, Panama<br>
          <a href="https://yoyonavegasanblas.com" style="color:rgba(255,255,255,0.5);">yoyonavegasanblas.com</a>
        </div>
      </div>
    </body>
    </html>
  `

  // Owner notification email
  const ownerHtml = `
    <h2>New Booking — ${booking.name}</h2>
    <table border="0" cellpadding="6">
      <tr><td><strong>Guest:</strong></td><td>${booking.name}</td></tr>
      <tr><td><strong>Email:</strong></td><td>${booking.email}</td></tr>
      <tr><td><strong>Phone:</strong></td><td>${booking.phone}</td></tr>
      <tr><td><strong>Nationality:</strong></td><td>${booking.nationality}</td></tr>
      <tr><td><strong>Check-in:</strong></td><td>${booking.checkIn}</td></tr>
      <tr><td><strong>Check-out:</strong></td><td>${booking.checkOut}</td></tr>
      <tr><td><strong>Guests:</strong></td><td>${booking.guests}</td></tr>
      <tr><td><strong>Meals:</strong></td><td>${booking.includeMeals ? 'Yes' : 'No'}</td></tr>
      <tr><td><strong>Payment:</strong></td><td>${paymentMethod}</td></tr>
      <tr><td><strong>Total:</strong></td><td>${fmt(booking.totalAmount)}</td></tr>
      <tr><td><strong>Deposit:</strong></td><td>${fmt(booking.depositAmount)}</td></tr>
      <tr><td><strong>Status:</strong></td><td>${statusText}</td></tr>
      ${booking.specialRequests ? `<tr><td><strong>Special Requests:</strong></td><td>${booking.specialRequests}</td></tr>` : ''}
    </table>
    <p>Booking ID: ${bookingId}</p>
  `

  await Promise.all([
    transporter.sendMail({
      from: FROM_EMAIL,
      to: booking.email,
      subject: isTransfer
        ? `Booking Received — San Blas Catamaran #${bookingId.slice(-8).toUpperCase()}`
        : `Booking Confirmed ⛵ — San Blas Catamaran #${bookingId.slice(-8).toUpperCase()}`,
      html: guestHtml,
    }),
    transporter.sendMail({
      from: FROM_EMAIL,
      to: OWNER_EMAIL,
      subject: `🆕 New Booking: ${booking.name} · ${booking.checkIn} – ${booking.checkOut}`,
      html: ownerHtml,
    }),
  ])
}

/**
 * Contact form email
 */
exports.sendContactEmail = onCall(async (request) => {
  const transporter = getTransporter()
  const { name, email, message } = request.data

  await transporter.sendMail({
    from: FROM_EMAIL,
    to: OWNER_EMAIL,
    replyTo: email,
    subject: `Contact Form: ${name}`,
    html: `
      <h3>New Contact Form Message</h3>
      <p><strong>From:</strong> ${name} (${email})</p>
      <p><strong>Message:</strong></p>
      <p>${message.replace(/\n/g, '<br>')}</p>
    `,
  })

  return { success: true }
})

module.exports.sendBookingEmails = sendBookingEmails
