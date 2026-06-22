// ============================================================
// TREX – Guide Service (Local Guide CRUD & Queries)
// ============================================================

import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../firebase/firebase';

/**
 * Create or overwrite a guide profile in Firestore
 */
export async function createGuideProfile(uid, data) {
  await setDoc(doc(db, 'local_guides', uid), {
    uid,
    guideName: data.guideName || '',
    email: data.email || '',
    phone: data.phone || '',
    city: data.city || '',
    district: data.district || '',
    state: data.state || 'Andhra Pradesh',
    languages: data.languages || ['Telugu', 'English'],
    experience: data.experience || 'New Guide',
    serviceCharge: data.serviceCharge || 0,
    description: data.description || '',
    availability: data.availability !== undefined ? data.availability : true,
    rating: data.rating || 5.0,
    createdAt: serverTimestamp()
  });
}

/**
 * Update specific fields of a guide's profile
 */
export async function updateGuideProfile(uid, updates) {
  const guideRef = doc(db, 'local_guides', uid);
  await updateDoc(guideRef, updates);
}

/**
 * Toggle guide availability (true/false)
 */
export async function toggleAvailability(uid, isAvailable) {
  const guideRef = doc(db, 'local_guides', uid);
  await updateDoc(guideRef, { availability: isAvailable });
}

/**
 * Get a single guide's profile by UID
 */
export async function getGuideProfile(uid) {
  const guideDoc = await getDoc(doc(db, 'local_guides', uid));
  return guideDoc.exists() ? guideDoc.data() : null;
}

/**
 * Get all guides filtered by city name
 */
export async function getGuidesByCity(city) {
  if (!city) return getAllAvailableGuides();

  const q = query(
    collection(db, 'local_guides'),
    where('city', '==', city)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

/**
 * Get all guides (no filter)
 */
export async function getAllGuides() {
  const snapshot = await getDocs(collection(db, 'local_guides'));
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

/**
 * Get all guides where availability === true
 */
export async function getAllAvailableGuides() {
  const q = query(
    collection(db, 'local_guides'),
    where('availability', '==', true)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}
