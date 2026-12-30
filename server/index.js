import express from 'express';
import cors from 'cors';
import nodemailer from 'nodemailer';
import admin from 'firebase-admin';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createLiveRouter } from './liveRoutes.js';
import { createOtpStore } from './otpStore.js';
import { createPaymentRouter } from './paymentRoutes.js';
import { createCommunityRouter } from './communityRoutes.js';
import { createTestCenterRouter } from './testCenterRoutes.js';
import { createResourcePackageRouter } from './resourcePackageRoutes.js';
import { createBatchRouter } from './batchRoutes.js';
import { createProgressRouter } from './progressRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from server/.env or root .env
dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config({ path: path.join(__dirname, '..', '.env') });

// Initialize Firebase Admin
let firebaseInitialized = false;
try {
  const serviceAccountPath = path.join(__dirname, 'service-account.json');
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    // Hosting services keep the key in an environment variable instead of a file
    admin.initializeApp({
      credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT))
    });
    firebaseInitialized = true;
    console.log("Firebase Admin initialized with FIREBASE_SERVICE_ACCOUNT.");
  } else if (fs.existsSync(serviceAccountPath)) {
    const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    firebaseInitialized = true;
    console.log("Firebase Admin initialized with service-account.json.");
  } else {
    admin.initializeApp({
      projectId: process.env.FIREBASE_PROJECT_ID || 'examinantt-ae432'
    });
    firebaseInitialized = true;
    console.log("Firebase Admin initialized with default projectId.");
  }
} catch (error) {
  console.error("Firebase Admin initialization notice:", error.message);
}

let db;
try {
  db = admin.firestore();
} catch (e) {
  console.warn("Firestore not initialized via Admin SDK:", e.message);
}

const signupOtps = createOtpStore();
const passwordResetOtps = createOtpStore();

/** The email in the form used everywhere here, or null when it is not an email. */
const cleanEmailOf = (email) =>
  (typeof email === 'string' && email.includes('@') ? email.trim().toLowerCase() : null);

const app = express();
app.use(cors());
// Razorpay signs the exact bytes it sends, so keep them for the webhook check
app.use(express.json({ limit: '15mb', verify: (req, res, buffer) => { req.rawBody = buffer; } }));

// Helper to configure Nodemailer transporter dynamically
const getTransporter = (useFallbackPort = false) => {
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      family: 4,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      },
      tls: { rejectUnauthorized: false }
    });
  }

  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: useFallbackPort ? 587 : 465,
    secure: !useFallbackPort,
    family: 4, // Force IPv4 connection to prevent IPv6 ECONNREFUSED
    auth: {
      user: process.env.EMAIL_USER ? process.env.EMAIL_USER.trim() : '',
      pass: process.env.EMAIL_PASS ? process.env.EMAIL_PASS.replace(/\s+/g, '') : ''
    },
    tls: { rejectUnauthorized: false }
  });
};

const sendMailWithFallback = async (mailOptions) => {
  try {
    const transporter = getTransporter(false);
    return await transporter.sendMail(mailOptions);
  } catch (err) {
    console.warn("Primary SMTP connection (port 465) notice, retrying with port 587 (IPv4)...", err.message);
    const fallbackTransporter = getTransporter(true);
    return await fallbackTransporter.sendMail(mailOptions);
  }
};

// Email sender address
const getFromAddress = () => {
  const user = process.env.EMAIL_USER || process.env.SMTP_USER;
  return user ? `"Examinantt Edu" <${user}>` : 'no-reply@examinantt.com';
};

// ---------------------------------------------------------------------------
// HEALTH CHECK
// ---------------------------------------------------------------------------
app.get('/api/health', (req, res) => {
  const hasEmailConfig = !!((process.env.EMAIL_USER && process.env.EMAIL_PASS) || (process.env.SMTP_USER && process.env.SMTP_PASS));
  res.status(200).json({
    status: 'online',
    firebaseAdmin: firebaseInitialized,
    emailConfigured: hasEmailConfig,
    senderEmail: process.env.EMAIL_USER || process.env.SMTP_USER || 'Not configured'
  });
});

// ---------------------------------------------------------------------------
// 1. SIGNUP: REQUEST EMAIL VERIFICATION OTP
// ---------------------------------------------------------------------------
app.post('/api/request-signup-otp', async (req, res) => {
  const cleanEmail = cleanEmailOf(req.body?.email);
  if (!cleanEmail) return res.status(400).json({ error: 'A valid email address is required.' });

  try {
    // 1. Check if user already exists in Firebase Auth (if Admin Auth is available)
    try {
      if (admin.apps.length > 0) {
        await admin.auth().getUserByEmail(cleanEmail);
        return res.status(400).json({ error: 'This email is already registered. Please login instead.' });
      }
    } catch (authErr) {
      if (authErr.code !== 'auth/user-not-found' && authErr.code !== 'auth/configuration-not-found') {
        // Continue if user-not-found
      }
    }

    // 2. Check if email exists in Firestore users collection
    if (db) {
      try {
        const userSnap = await db.collection('users').where('email', '==', cleanEmail).limit(1).get();
        if (!userSnap.empty) {
          return res.status(400).json({ error: 'This email is already registered. Please login instead.' });
        }
      } catch (dbErr) {
        console.warn("Firestore user check notice:", dbErr.message);
      }
    }

    // 3. Send the OTP by email
    const hasEmailConfig = !!((process.env.EMAIL_USER && process.env.EMAIL_PASS) || (process.env.SMTP_USER && process.env.SMTP_PASS));
    if (!hasEmailConfig) {
      console.warn("⚠️ SMTP credentials missing. Please set EMAIL_USER and EMAIL_PASS in server/.env");
      return res.status(500).json({
        error: 'Email service not configured. Please add EMAIL_USER and EMAIL_PASS in server/.env to send real OTPs.'
      });
    }

    const { otp, status, error } = signupOtps.issue(cleanEmail);
    if (error) return res.status(status).json({ error });

    const transporter = getTransporter();
    const mailOptions = {
      from: getFromAddress(),
      to: cleanEmail,
      subject: `${otp} is your Examinantt Email Verification Code`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 24px; color: #1e293b; }
            .container { max-width: 540px; margin: 0 auto; background: #ffffff; border-radius: 20px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
            .header { background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%); padding: 32px 24px; text-align: center; color: #ffffff; }
            .logo-text { font-size: 26px; font-weight: 900; letter-spacing: -0.5px; color: #ffffff; margin: 0; }
            .logo-sub { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; color: #38bdf8; margin-top: 4px; }
            .content { padding: 32px 28px; }
            .badge { display: inline-block; padding: 4px 12px; background: #eff6ff; color: #2563eb; border-radius: 999px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 12px; }
            .title { font-size: 20px; font-weight: 800; color: #0f172a; margin: 0 0 12px 0; }
            .desc { font-size: 14px; line-height: 1.6; color: #475569; margin: 0 0 24px 0; }
            .otp-box { background: #f8fafc; border: 2px dashed #93c5fd; border-radius: 16px; padding: 20px; text-align: center; margin: 24px 0; }
            .otp-code { font-family: 'Courier New', Courier, monospace; font-size: 38px; font-weight: 900; letter-spacing: 8px; color: #1e3a8a; margin: 0; }
            .expiry-note { font-size: 12px; color: #64748b; margin-top: 10px; }
            .security-warning { background: #fffbeb; border-left: 4px solid #f59e0b; padding: 12px 16px; border-radius: 8px; font-size: 12px; color: #92400e; margin-top: 24px; line-height: 1.5; }
            .footer { background: #f1f5f9; padding: 20px; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1 class="logo-text">EXAMINANTT</h1>
              <div class="logo-sub">Smart Learning Platform</div>
            </div>
            <div class="content">
              <span class="badge">Email Verification</span>
              <h2 class="title">Verify your email address</h2>
              <p class="desc">
                Welcome to Examinantt! To complete your student registration and start taking mock tests and video courses, please enter the One-Time Password (OTP) below:
              </p>
              
              <div class="otp-box">
                <div class="otp-code">${otp}</div>
                <div class="expiry-note">⏱️ Valid for 10 minutes</div>
              </div>

              <div class="security-warning">
                <strong>Security Alert:</strong> Never share this OTP with anyone, including Examinantt staff. We will never ask for your code over the phone or message.
              </div>
            </div>
            <div class="footer">
              If you did not request this verification, you can safely disregard this email.<br/>
              &copy; ${new Date().getFullYear()} Examinantt. All rights reserved.
            </div>
          </div>
        </body>
        </html>
      `
    };

    await sendMailWithFallback(mailOptions);
    console.log(`[Signup OTP] Delivered successfully to ${cleanEmail}`);

    res.status(200).json({ message: `Verification OTP has been sent to ${cleanEmail}.` });
  } catch (error) {
    console.error('Error requesting signup OTP:', error);
    res.status(500).json({ error: error.message || 'Failed to send OTP to your email.' });
  }
});

// ---------------------------------------------------------------------------
// SIGNUP: CHECK WHETHER A MOBILE NUMBER IS ALREADY REGISTERED
// ---------------------------------------------------------------------------
app.post('/api/check-mobile', async (req, res) => {
  const mobile = req.body?.mobile;
  if (typeof mobile !== 'string' || !/^\d{10}$/.test(mobile)) {
    return res.status(400).json({ error: 'A valid 10-digit mobile number is required.' });
  }
  if (!db) return res.status(503).json({ error: 'Database is not available.' });

  try {
    const snapshot = await db.collection('users').where('mobile', '==', mobile).limit(1).get();
    res.json({ registered: !snapshot.empty });
  } catch (error) {
    console.error('Error checking mobile number:', error);
    res.status(500).json({ error: 'Could not check the mobile number.' });
  }
});

// ---------------------------------------------------------------------------
// 2. SIGNUP: VERIFY EMAIL OTP
// ---------------------------------------------------------------------------
app.post('/api/verify-signup-otp', async (req, res) => {
  const cleanEmail = cleanEmailOf(req.body?.email);
  const otp = req.body?.otp;
  if (!cleanEmail || !otp) return res.status(400).json({ error: 'Email and OTP are required.' });

  const failure = signupOtps.check(cleanEmail, otp);
  if (failure) return res.status(failure.status).json({ error: failure.error });

  signupOtps.remove(cleanEmail); // one use only
  console.log(`[Signup OTP] Email verified successfully for: ${cleanEmail}`);
  res.status(200).json({ message: 'Email verified successfully!' });
});

// ---------------------------------------------------------------------------
// 3. FORGOT PASSWORD: REQUEST RESET OTP
// ---------------------------------------------------------------------------
app.post('/api/request-password-reset', async (req, res) => {
  const cleanEmail = cleanEmailOf(req.body?.email);
  if (!cleanEmail) return res.status(400).json({ error: 'A valid email is required.' });

  try {
    // 1. Check if user exists in Firebase Auth
    let userRecord = null;
    try {
      if (admin.apps.length > 0) {
        userRecord = await admin.auth().getUserByEmail(cleanEmail);
      }
    } catch (authErr) {
      if (authErr.code === 'auth/user-not-found') {
        return res.status(404).json({ error: 'No account found with this email address.' });
      }
    }

    // If Admin Auth check skipped, also check Firestore users collection
    if (!userRecord && db) {
      try {
        const userDoc = await db.collection('users').where('email', '==', cleanEmail).limit(1).get();
        if (userDoc.empty) {
          return res.status(404).json({ error: 'No account found with this email address.' });
        }
      } catch (e) {
        console.warn("User lookup notice:", e.message);
      }
    }

    // 2. Send the OTP by email
    const hasEmailConfig = !!((process.env.EMAIL_USER && process.env.EMAIL_PASS) || (process.env.SMTP_USER && process.env.SMTP_PASS));
    if (!hasEmailConfig) {
      return res.status(500).json({
        error: 'Email service not configured. Please add EMAIL_USER and EMAIL_PASS in server/.env to send reset OTPs.'
      });
    }

    const { otp, status, error } = passwordResetOtps.issue(cleanEmail);
    if (error) return res.status(status).json({ error });

    const transporter = getTransporter();
    const mailOptions = {
      from: getFromAddress(),
      to: cleanEmail,
      subject: `${otp} is your Examinantt Password Reset Code`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 24px; color: #1e293b; }
            .container { max-width: 540px; margin: 0 auto; background: #ffffff; border-radius: 20px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
            .header { background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%); padding: 32px 24px; text-align: center; color: #ffffff; }
            .logo-text { font-size: 26px; font-weight: 900; letter-spacing: -0.5px; color: #ffffff; margin: 0; }
            .logo-sub { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px; color: #38bdf8; margin-top: 4px; }
            .content { padding: 32px 28px; }
            .badge { display: inline-block; padding: 4px 12px; background: #fef2f2; color: #ef4444; border-radius: 999px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 12px; }
            .title { font-size: 20px; font-weight: 800; color: #0f172a; margin: 0 0 12px 0; }
            .desc { font-size: 14px; line-height: 1.6; color: #475569; margin: 0 0 24px 0; }
            .otp-box { background: #f8fafc; border: 2px dashed #f87171; border-radius: 16px; padding: 20px; text-align: center; margin: 24px 0; }
            .otp-code { font-family: 'Courier New', Courier, monospace; font-size: 38px; font-weight: 900; letter-spacing: 8px; color: #b91c1c; margin: 0; }
            .expiry-note { font-size: 12px; color: #64748b; margin-top: 10px; }
            .security-warning { background: #fff1f2; border-left: 4px solid #ef4444; padding: 12px 16px; border-radius: 8px; font-size: 12px; color: #9f1239; margin-top: 24px; line-height: 1.5; }
            .footer { background: #f1f5f9; padding: 20px; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1 class="logo-text">EXAMINANTT</h1>
              <div class="logo-sub">Account Recovery</div>
            </div>
            <div class="content">
              <span class="badge">Password Reset</span>
              <h2 class="title">Reset your password</h2>
              <p class="desc">
                We received a request to reset the password for your account. Please use the following 6-digit verification code to proceed:
              </p>
              
              <div class="otp-box">
                <div class="otp-code">${otp}</div>
                <div class="expiry-note">⏱️ Valid for 10 minutes</div>
              </div>

              <div class="security-warning">
                <strong>Security Alert:</strong> If you did not request a password reset, please change your credentials immediately or contact support.
              </div>
            </div>
            <div class="footer">
              &copy; ${new Date().getFullYear()} Examinantt. All rights reserved.
            </div>
          </div>
        </body>
        </html>
      `
    };

    await sendMailWithFallback(mailOptions);
    console.log(`[Password Reset OTP] Sent successfully to ${cleanEmail}`);

    res.status(200).json({ message: `Password reset OTP sent to ${cleanEmail}.` });
  } catch (error) {
    console.error('Error requesting password reset:', error);
    res.status(500).json({ error: error.message || 'Failed to send password reset OTP.' });
  }
});

// ---------------------------------------------------------------------------
// 4. FORGOT PASSWORD: VERIFY RESET OTP
// ---------------------------------------------------------------------------
app.post('/api/verify-password-reset-otp', async (req, res) => {
  const cleanEmail = cleanEmailOf(req.body?.email);
  const otp = req.body?.otp;
  if (!cleanEmail || !otp) return res.status(400).json({ error: 'Email and OTP are required.' });

  // The same code is checked again when the new password is saved, so it is not removed here
  const failure = passwordResetOtps.check(cleanEmail, otp);
  if (failure) return res.status(failure.status).json({ error: failure.error });
  res.status(200).json({ message: 'OTP verified successfully.' });
});

// ---------------------------------------------------------------------------
// 5. FORGOT PASSWORD: RESET PASSWORD WITH VERIFIED OTP
// ---------------------------------------------------------------------------
app.post('/api/verify-and-reset-password', async (req, res) => {
  const cleanEmail = cleanEmailOf(req.body?.email);
  const { otp, newPassword } = req.body || {};

  if (!cleanEmail || !otp || !newPassword) {
    return res.status(400).json({ error: 'Email, OTP, and new password are required.' });
  }

  if (typeof newPassword !== 'string' || newPassword.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
  }

  try {
    // 1. Verify OTP
    const failure = passwordResetOtps.check(cleanEmail, otp);
    if (failure) return res.status(failure.status).json({ error: failure.error });

    // 2. Update user password in Firebase Auth
    try {
      const userRecord = await admin.auth().getUserByEmail(cleanEmail);
      await admin.auth().updateUser(userRecord.uid, {
        password: newPassword
      });
    } catch (authErr) {
      console.error("Firebase Admin updateUser error:", authErr);
      if (authErr.code === 'auth/configuration-not-found' || authErr.message?.includes('credential')) {
        return res.status(500).json({
          error: 'Firebase Admin credentials missing. Please place service-account.json in the server/ directory to enable password updates.'
        });
      }
      throw authErr;
    }

    // 3. One use only
    passwordResetOtps.remove(cleanEmail);

    console.log(`[Password Reset] Password successfully updated for: ${cleanEmail}`);
    res.status(200).json({ message: 'Password has been successfully reset. You can now login.' });
  } catch (error) {
    console.error('Error resetting password:', error);
    res.status(500).json({ error: error.message || 'Failed to reset password.' });
  }
});

// ---------------------------------------------------------------------------
// 6. LIVE CLASSES AND 8x8 JAAS TOKENS (MOBILE APP & WEBSITE), see liveRoutes.js
// ---------------------------------------------------------------------------
const getJaasPrivateKey = () => {
  if (process.env.JAAS_PRIVATE_KEY) {
    return process.env.JAAS_PRIVATE_KEY.replace(/\\n/g, '\n');
  }
  const keyPath = path.join(__dirname, 'jaas_private_key.pk');
  if (fs.existsSync(keyPath)) {
    return fs.readFileSync(keyPath, 'utf8');
  }
  const pemPath = path.join(__dirname, 'jaas_private_key.pem');
  if (fs.existsSync(pemPath)) {
    return fs.readFileSync(pemPath, 'utf8');
  }
  return null;
};

app.use('/api', createLiveRouter({
  db,
  verifyIdToken: (idToken) => admin.auth().verifyIdToken(idToken),
  getJaasConfig: () => ({
    appId: process.env.JAAS_APP_ID,
    keyId: process.env.JAAS_API_KEY_ID,
    privateKey: getJaasPrivateKey()
  })
}));

// ---------------------------------------------------------------------------
// 7. RAZORPAY PAYMENTS, see paymentRoutes.js
// ---------------------------------------------------------------------------
app.use('/api', createPaymentRouter({
  db,
  verifyIdToken: (idToken) => admin.auth().verifyIdToken(idToken),
  timestamp: () => admin.firestore.FieldValue.serverTimestamp(),
  getConfig: () => ({
    keyId: process.env.RAZORPAY_KEY_ID,
    keySecret: process.env.RAZORPAY_KEY_SECRET,
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET
  })
}));

app.use('/api', createCommunityRouter({
  db,
  verifyIdToken: (idToken) => admin.auth().verifyIdToken(idToken)
}));

app.use('/api', createTestCenterRouter({
  db,
  verifyIdToken: (idToken) => admin.auth().verifyIdToken(idToken)
}));

app.use('/api', createResourcePackageRouter({
  db,
  verifyIdToken: (idToken) => admin.auth().verifyIdToken(idToken)
}));

app.use('/api', createBatchRouter({
  db,
  verifyIdToken: (idToken) => admin.auth().verifyIdToken(idToken)
}));

app.use('/api', createProgressRouter({
  db,
  verifyIdToken: (idToken) => admin.auth().verifyIdToken(idToken)
}));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});
