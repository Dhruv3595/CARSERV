const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// ─── DARK THEME EMAIL TEMPLATE ───
// Uses table-based layout for perfect mobile alignment in all email clients
const emailHtml = (title, content) => `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="color-scheme" content="dark">
<meta name="supported-color-schemes" content="dark">
<title>CarServ</title>
<!--[if mso]>
<style>table,td { border-collapse:collapse; mso-table-lspace:0pt; mso-table-rspace:0pt; }</style>
<![endif]-->
</head>
<body style="margin:0; padding:0; background-color:#0f172a; font-family:'Helvetica Neue',Helvetica,Arial,sans-serif; -webkit-text-size-adjust:100%; -ms-text-size-adjust:100%;">

<!-- OUTER WRAPPER -->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#0f172a;">
  <tr>
    <td align="center" style="padding:40px 16px;">

      <!-- EMAIL CARD -->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px; background-color:#1e293b; border-radius:16px; overflow:hidden; box-shadow:0 25px 50px -12px rgba(0,0,0,0.5);">

        <!-- HEADER -->
        <tr>
          <td style="background:linear-gradient(135deg,#0b2154 0%,#1e3a8a 50%,#d81324 100%); padding:44px 30px; text-align:center;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td align="center" style="font-size:34px; font-weight:800; color:#ffffff; font-family:'Helvetica Neue',Helvetica,Arial,sans-serif; letter-spacing:-0.5px;">
                  🚗 CarServ
                </td>
              </tr>
              <tr>
                <td align="center" style="font-size:13px; color:#cbd5e1; text-transform:uppercase; letter-spacing:2px; padding-top:10px; font-weight:600;">
                  Premium Car Care
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- BODY -->
        <tr>
          <td style="padding:40px 30px; color:#cbd5e1; font-size:16px; line-height:1.7;">
            <!-- TITLE -->
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:24px;">
              <tr>
                <td style="font-size:22px; font-weight:700; color:#f1f5f9; padding-bottom:16px; border-bottom:2px solid #334155;">
                  ${title}
                </td>
              </tr>
            </table>
            <!-- CONTENT -->
            ${content}
          </td>
        </tr>

        <!-- DIVIDER LINE -->
        <tr>
          <td style="padding:0 30px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr><td style="border-top:1px solid #334155; font-size:0; line-height:0;">&nbsp;</td></tr>
            </table>
          </td>
        </tr>

        <!-- FOOTER -->
        <tr>
          <td style="padding:28px 30px; text-align:center; color:#64748b; font-size:13px; line-height:1.6;">
            <strong style="color:#94a3b8;">CarServ Automobile Care</strong><br>
            Gujarat, India &nbsp;|&nbsp; +91 7359774363<br><br>
            &copy; 2026 CarServ. All rights reserved.
          </td>
        </tr>

      </table>
      <!-- /EMAIL CARD -->

    </td>
  </tr>
</table>
<!-- /OUTER WRAPPER -->

</body>
</html>`;

// ─── OTP EMAIL ───
const sendOTP = async (email, otp) => {
  const content = `
    <p style="color:#cbd5e1; margin:0 0 8px;">Thank you for registering with CarServ!</p>
    <p style="color:#94a3b8; margin:0 0 24px;">Use the verification code below to confirm your email address:</p>

    <!-- OTP BOX -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0;">
      <tr>
        <td align="center" style="background-color:#0f172a; border:2px dashed #475569; border-radius:12px; padding:32px 20px;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td style="font-size:44px; font-weight:800; color:#ef4444; letter-spacing:10px; font-family:'Courier New',Courier,monospace; text-align:center;">
                ${otp}
              </td>
            </tr>
            <tr>
              <td style="font-size:13px; color:#64748b; text-align:center; padding-top:12px;">
                Valid for 15 minutes
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <p style="color:#64748b; font-size:14px; margin:0;">If you did not register, please ignore this email.</p>`;

  await transporter.sendMail({
    from: '"CarServ" <' + process.env.SMTP_USER + '>',
    to: email,
    subject: '🔐 Email Verification - CarServ',
    html: emailHtml('Email Verification', content),
  });
};

// ─── PASSWORD RECOVERY EMAIL ───
const sendNewPassword = async (email, password) => {
  const content = `
    <p style="color:#cbd5e1; margin:0 0 24px;">Your account password has been reset. Use the temporary password below to login:</p>

    <!-- PASSWORD BOX -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0;">
      <tr>
        <td align="center" style="background-color:#0f172a; border:2px dashed #475569; border-radius:12px; padding:32px 20px;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td style="font-size:28px; font-weight:800; color:#ef4444; letter-spacing:4px; font-family:'Courier New',Courier,monospace; text-align:center;">
                ${password}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <p style="color:#f59e0b; font-weight:500; margin:0;">⚠️ Please change your password after logging in for security.</p>`;

  await transporter.sendMail({
    from: '"CarServ" <' + process.env.SMTP_USER + '>',
    to: email,
    subject: '🔑 Account Recovery - CarServ',
    html: emailHtml('Account Recovery', content),
  });
};

// ─── BOOKING STATUS EMAIL ───
const sendBookingStatus = async (email, status, bookingDetails) => {
  const isConfirmed = status === 1;
  const title = isConfirmed ? '✅ Appointment Confirmed' : '❌ Appointment Cancelled';
  const scheduleStr = new Date(bookingDetails.schedule).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

  let content = '<p style="color:#cbd5e1; margin:0 0 16px;">Hello ' + bookingDetails.userName + ',</p>';

  if (isConfirmed) {
    content += `
    <p style="color:#94a3b8; margin:0 0 8px;">Great news! Your car wash appointment has been confirmed. Here are your booking details:</p>

    <!-- DETAILS CARD TABLE -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0; background-color:#0f172a; border-radius:12px; border:1px solid #334155; overflow:hidden;">

      <!-- Provider -->
      <tr>
        <td style="padding:16px 20px 8px; color:#64748b; font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:1px; width:35%;">Provider</td>
        <td style="padding:16px 20px 8px; color:#f1f5f9; font-size:15px; font-weight:600; text-align:right;">${bookingDetails.providerName}</td>
      </tr>

      <!-- Divider -->
      <tr><td colspan="2" style="padding:0 20px;"><table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-top:1px dashed #334155;">&nbsp;</td></tr></table></td></tr>

      <!-- Address -->
      <tr>
        <td style="padding:8px 20px; color:#64748b; font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:1px; vertical-align:top;">Address</td>
        <td style="padding:8px 20px; color:#f1f5f9; font-size:15px; font-weight:600; text-align:right;">${bookingDetails.providerAddress}</td>
      </tr>

      <!-- Divider -->
      <tr><td colspan="2" style="padding:0 20px;"><table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-top:1px dashed #334155;">&nbsp;</td></tr></table></td></tr>

      <!-- Time -->
      <tr>
        <td style="padding:8px 20px; color:#64748b; font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:1px;">Time Slot</td>
        <td style="padding:8px 20px; color:#60a5fa; font-size:15px; font-weight:700; text-align:right;">📅 ${scheduleStr}</td>
      </tr>

      <!-- Divider -->
      <tr><td colspan="2" style="padding:0 20px;"><table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-top:1px dashed #334155;">&nbsp;</td></tr></table></td></tr>

      <!-- Service -->
      <tr>
        <td style="padding:8px 20px; color:#64748b; font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:1px;">Service</td>
        <td style="padding:8px 20px; color:#f1f5f9; font-size:15px; font-weight:600; text-align:right;">${bookingDetails.serviceName}<br><span style="color:#94a3b8; font-size:13px; font-weight:400;">${bookingDetails.vehicleName}</span></td>
      </tr>

      <!-- Divider -->
      <tr><td colspan="2" style="padding:0 20px;"><table width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-top:1px dashed #334155;">&nbsp;</td></tr></table></td></tr>

      <!-- Price -->
      <tr>
        <td style="padding:8px 20px 16px; color:#64748b; font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:1px;">Total</td>
        <td style="padding:8px 20px 16px; color:#22c55e; font-size:22px; font-weight:800; text-align:right;">₹${bookingDetails.totalAmount}</td>
      </tr>

    </table>

    <p style="color:#22c55e; font-weight:600; margin:0;">✓ Please arrive at the scheduled time. Payment is due at the service station.</p>`;
  } else {
    content += `
    <p style="color:#94a3b8; margin:0 0 8px;">We are sorry, but your car wash appointment with <strong style="color:#f1f5f9;">${bookingDetails.providerName}</strong> scheduled for <strong style="color:#60a5fa;">${scheduleStr}</strong> has been cancelled.</p>
    <p style="color:#ef4444; font-weight:600; margin:16px 0 0;">We apologize for the inconvenience. Please visit our website to book another appointment at your convenience.</p>`;
  }

  await transporter.sendMail({
    from: '"CarServ" <' + process.env.SMTP_USER + '>',
    to: email,
    subject: (isConfirmed ? '✅' : '❌') + ' Booking ' + (isConfirmed ? 'Confirmed' : 'Cancelled') + ' - CarServ',
    html: emailHtml(title, content),
  });
};

// ─── PROVIDER WELCOME EMAIL ───
const sendProviderWelcomeEmail = async (email, name) => {
  const content = `
    <p style="color:#cbd5e1; margin:0 0 16px;">Welcome aboard, <strong>${name}</strong>!</p>
    <p style="color:#94a3b8; margin:0 0 24px;">Your Service Provider registration was successful. However, your account is currently <strong>Pending Admin Approval</strong>.</p>
    
    <p style="color:#94a3b8; margin:0 0 24px;">Our administration team will review your business credentials (such as your GST info). Once approved, you will be able to log in to your Provider Dashboard to manage your custom services, prices, and bookings.</p>

    <!-- STATUS CARD -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0; background-color:#0f172a; border-radius:12px; border:1px solid #334155; overflow:hidden;">
      <tr>
        <td align="center" style="padding:20px; font-weight:700; color:#f59e0b; letter-spacing:1px; text-transform:uppercase;">
          ⏳ Status: Pending Approval
        </td>
      </tr>
    </table>

    <p style="color:#64748b; font-size:14px; margin:0; text-align:center;">You will receive another notification, or you can check back later on the website.</p>
  `;

  await transporter.sendMail({
    from: '"CarServ Partners" <' + process.env.SMTP_USER + '>',
    to: email,
    subject: '⏳ Welcome to CarServ - Approval Pending',
    html: emailHtml('Registration Under Review', content),
  });
};

module.exports = { sendOTP, sendNewPassword, sendBookingStatus, sendProviderWelcomeEmail };
