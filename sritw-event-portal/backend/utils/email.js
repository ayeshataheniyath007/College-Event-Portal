// ============================================================
// Email Utility - Sends confirmation emails using Nodemailer
// ============================================================

const nodemailer = require('nodemailer');

// Create transporter using Gmail
const createTransporter = () => {
  return nodemailer.createTransporter({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

// ─── Send Registration Confirmation Email ────────────────────
const sendConfirmationEmail = async (toEmail, studentName, event, token) => {
  // Skip if email credentials are not set
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log('📧 Email skipped (no credentials configured)');
    return;
  }

  const transporter = createTransporter();

  const eventDate = new Date(event.date).toDateString();
  const deadline = new Date(event.registrationDeadline).toDateString();

  const mailOptions = {
    from: `"SRITW Event Portal" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: `✅ Registration Confirmed: ${event.title}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f9f9f9; padding: 20px; border-radius: 10px;">
        
        <!-- Header -->
        <div style="background: linear-gradient(135deg, #6366f1, #8b5cf6); padding: 30px; border-radius: 8px; text-align: center; color: white;">
          <h1 style="margin: 0; font-size: 24px;">🎓 SRITW Event Portal</h1>
          <p style="margin: 5px 0 0; opacity: 0.9;">Registration Confirmation</p>
        </div>

        <!-- Body -->
        <div style="background: white; padding: 30px; border-radius: 8px; margin-top: 15px;">
          <h2 style="color: #333;">Hi ${studentName}! 👋</h2>
          <p style="color: #555;">Your registration has been confirmed for the following event:</p>

          <div style="background: #f0f4ff; border-left: 4px solid #6366f1; padding: 15px; border-radius: 4px; margin: 20px 0;">
            <h3 style="margin: 0 0 10px; color: #6366f1;">${event.title}</h3>
            <p style="margin: 5px 0; color: #555;">📅 <strong>Date:</strong> ${eventDate}</p>
            <p style="margin: 5px 0; color: #555;">📍 <strong>Venue:</strong> ${event.venue}</p>
            <p style="margin: 5px 0; color: #555;">🏷️ <strong>Category:</strong> ${event.category}</p>
          </div>

          <div style="background: #f9f9f9; padding: 15px; border-radius: 4px; margin: 20px 0;">
            <p style="margin: 0; color: #777; font-size: 14px;">
              <strong>Registration Token:</strong><br>
              <code style="background: #eee; padding: 5px 10px; border-radius: 4px; font-size: 13px;">${token}</code>
            </p>
            <p style="margin: 10px 0 0; color: #777; font-size: 13px;">
              Please bring this token or your QR code to the event for verification.
            </p>
          </div>

          <p style="color: #555;">We look forward to seeing you at the event! 🎉</p>
        </div>

        <!-- Footer -->
        <div style="text-align: center; color: #999; font-size: 12px; margin-top: 15px;">
          <p>SRITW College Event Portal | Sumathi Reddy Institute of Technology for Women</p>
        </div>
      </div>
    `
  };

  await transporter.sendMail(mailOptions);
  console.log(`📧 Confirmation email sent to ${toEmail}`);
};

module.exports = { sendConfirmationEmail };
