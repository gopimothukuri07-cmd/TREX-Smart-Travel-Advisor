// ============================================================
// TREX – Authentication Service
// ============================================================
// Handles: Register, Login, Logout, Forgot Password
// All auth operations use Firebase Authentication + Firestore
// ============================================================

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase/firebase';

/**
 * Register a new user (Traveler or Local Guide)
 * 1. Creates Firebase Auth account
 * 2. Saves user profile to Firestore `users` collection
 * 3. If role is localGuide, also creates a `local_guides` document
 */
export async function registerUser(email, password, name, role) {
  // Step 1: Create Firebase Auth account
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;

  // Step 2: Set display name in Firebase Auth
  await updateProfile(user, { displayName: name });

  // Step 3: Save user document in Firestore
  await setDoc(doc(db, 'users', user.uid), {
    uid: user.uid,
    name: name,
    email: email,
    role: role, // "traveler" or "localGuide"
    createdAt: serverTimestamp()
  });

  // Step 4: If local guide, create a guide profile document too
  if (role === 'localGuide') {
    await setDoc(doc(db, 'local_guides', user.uid), {
      uid: user.uid,
      guideName: name,
      email: email,
      phone: '',
      city: '',
      district: '',
      state: 'Andhra Pradesh',
      languages: ['Telugu', 'English'],
      experience: 'New Guide',
      serviceCharge: 0,
      description: '',
      availability: true,
      rating: 5.0,
      createdAt: serverTimestamp()
    });
  }

  return user;
}

/**
 * Login an existing user
 * Returns the user object with role from Firestore
 */
export async function loginUser(email, password) {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;

  // Read role from Firestore
  const userDoc = await getDoc(doc(db, 'users', user.uid));
  const userData = userDoc.exists() ? userDoc.data() : null;

  return { user, userData };
}

/**
 * Logout the current user
 */
export async function logoutUser() {
  await signOut(auth);
}

/**
 * Send a password reset email
 */
export async function resetPassword(email) {
  await sendPasswordResetEmail(auth, email);
}

/**
 * Get user data from Firestore by UID
 */
export async function getUserData(uid) {
  const userDoc = await getDoc(doc(db, 'users', uid));
  return userDoc.exists() ? userDoc.data() : null;
}
