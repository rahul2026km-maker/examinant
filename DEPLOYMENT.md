# Deployment

Do the steps in this order. Each one depends on the one before it.

## 1. Host the backend

The backend is the `server` folder. `render.yaml` sets it up on Render (New > Blueprint > this repository).
Any host that runs Node 22 works, with these conditions:

- Run exactly **one** instance. Email OTPs are kept in memory, so a restart cancels codes that are still waiting.
- The host must allow outgoing email (ports 465 and 587).

| Variable | Where to find it |
|---|---|
| `FIREBASE_SERVICE_ACCOUNT` | Whole content of `server/service-account.json`, on one line |
| `EMAIL_USER`, `EMAIL_PASS` | Gmail address and its 16-character App Password |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Razorpay > Account & Settings > API Keys |
| `RAZORPAY_WEBHOOK_SECRET` | A password you choose, also entered in step 2 |
| `JAAS_APP_ID`, `JAAS_API_KEY_ID`, `JAAS_PRIVATE_KEY` | 8x8 JaaS console |

Check: `https://<backend>/api/health` answers.

## 2. Add the Razorpay webhook

Razorpay > Account & Settings > Webhooks:

- URL: `https://<backend>/api/payments/webhook`
- Secret: the value of `RAZORPAY_WEBHOOK_SECRET`
- Events: `payment.captured` and `order.paid`

The webhook gives access to a student who closes the page right after paying.

## 3. Set the website variables in Vercel, then redeploy

| Variable | Value |
|---|---|
| `VITE_API_URL` | `https://<backend>` |
| `VITE_CLOUDINARY_CLOUD_NAME` | Cloud name from the Cloudinary dashboard |
| `VITE_CLOUDINARY_UPLOAD_PRESET` | Name of an **unsigned** upload preset |

Do not deploy this version before the backend is ready: paid purchases need it.

Check: sign up with a new email, reset a password, buy a low-priced item, join a live class and upload a PDF.

## 4. Release the mobile app update

App 1.3.1 stops working in two places when the database rules are published, so change these first:

- **Payments:** it saves paid purchases itself. Call `POST /api/payments/order` with `{ itemType, itemId }`, open Razorpay
  with the returned `orderId` and `keyId`, then call `POST /api/payments/verify` with `{ orderId, paymentId, signature }`.
  `itemType` is `course`, `testSeries` or `resource`. Both calls need `Authorization: Bearer <Firebase ID token>`.
- **Login with a mobile number:** it searches `users` before login. Use email login or a backend route instead.

## 5. Publish the database rules

Firebase Console > Firestore Database > Rules: paste `firestore.rules` and publish. Copy the old rules first, so you can
go back. Then test signup, purchase, community and the admin panel again.

Last, delete the old `signup_otps` and `password_resets` collections. The backend no longer uses them.
