// firebaseAdmin.js
// Sets up the Firebase Admin SDK. We use it ONLY to verify the ID tokens sent by the React app.
// No service-account key file is needed: verifyIdToken() works with the project id alone.

import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

// Initialize Firebase Admin once, using the project id from the .env file
if (getApps().length === 0) {
  initializeApp({ projectId: process.env.FIREBASE_PROJECT_ID });
}

// The auth service, used in middleware/auth.js to call verifyIdToken()
export const adminAuth = getAuth();
