// firebase.js
// Connects the React app to Firebase Authentication (email + password login).
// The keys come from client/.env (VITE_FIREBASE_...), never hard-coded here.

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

// Firebase web config, read from the .env file
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);

// The auth object used for sign up, login and logout
export const auth = getAuth(app);
