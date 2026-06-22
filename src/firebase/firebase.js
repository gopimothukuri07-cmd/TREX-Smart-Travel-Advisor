// ============================================================
// TREX – Firebase Configuration & Initialization
// ============================================================
// This file initializes Firebase App, Authentication, and Firestore.
// Replace the config values below with YOUR Firebase project credentials.
// Find them at: Firebase Console → Project Settings → Your Apps → Web App
// ============================================================

import { initializeApp } from 'firebase/app';
import { getAuth, browserLocalPersistence, setPersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// 🔑 YOUR Firebase Config — paste your credentials here
const firebaseConfig = {
  apiKey: "AIzaSyAxJ-EmLQ9fei5Wc4XAXOHQYOqeNO8LXSo",
  authDomain: "travel-route-economy-expert.firebaseapp.com",
  projectId: "travel-route-economy-expert",
  storageBucket: "travel-route-economy-expert.firebasestorage.app",
  messagingSenderId: "695504525440",
  appId: "1:695504525440:web:fd06b4b23dcd48f9f9ae65",
  measurementId: "G-HHWLF9M24D"
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication with session persistence
const auth = getAuth(app);
setPersistence(auth, browserLocalPersistence);

// Initialize Firestore Database
const db = getFirestore(app);

export { auth, db };
export default app;
