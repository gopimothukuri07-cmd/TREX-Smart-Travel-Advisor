// ============================================================
// Smart Travel Advisor – Authentication Service
// ============================================================
// Simple Firebase Auth: Register → instantly logged in.
// No email verification required. Data saved to Firebase.
// ============================================================

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase/firebase';

/**
 * Register a new user with email + password.
 * Creates Firebase Auth account + Firestore profile.
 * User is immediately logged in — no verification needed.
 */
export async function registerUser(email, password, name, role) {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;

  // Set display name
  await updateProfile(user, { displayName: name });

  // Save to Firestore users collection
  await setDoc(doc(db, 'users', user.uid), {
    uid: user.uid,
    name: name,
    email: email,
    role: role, // "traveler" or "localGuide"
    createdAt: serverTimestamp()
  });

  // If local guide, also create guide profile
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

  // Return user data so the caller can navigate immediately
  return { user, userData: { uid: user.uid, name, email, role } };
}

/**
 * Login an existing user.
 * rememberMe = true → session persists after browser close.
 */
export async function loginUser(email, password, rememberMe = false) {
  await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);

  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;

  // Fetch role from Firestore
  const userDoc = await getDoc(doc(db, 'users', user.uid));
  const userData = userDoc.exists() ? userDoc.data() : { uid: user.uid, role: 'traveler' };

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

/**
 * Google Sign-In — auto-creates traveler profile if first time.
 */
export async function googleLogin() {
  const provider = new GoogleAuthProvider();
  const userCredential = await signInWithPopup(auth, provider);
  const user = userCredential.user;

  const userRef = doc(db, 'users', user.uid);
  const userDoc = await getDoc(userRef);

  let userData;
  if (!userDoc.exists()) {
    userData = {
      uid: user.uid,
      name: user.displayName || 'Traveler',
      email: user.email || '',
      role: 'traveler',
      createdAt: serverTimestamp()
    };
    await setDoc(userRef, userData);
  } else {
    userData = userDoc.data();
  }

  return { user, userData };
}
