// ============================================================
// TREX – Firestore Service (Recent Searches & Route History)
// ============================================================

import {
  collection,
  addDoc,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  serverTimestamp,
  writeBatch,
  doc
} from 'firebase/firestore';
import { db } from '../firebase/firebase';

// ========================
// RECENT SEARCHES
// ========================

/**
 * Save a recent search to Firestore
 */
export async function saveRecentSearch(uid, source, destination) {
  if (!uid || !source || !destination) return;

  await addDoc(collection(db, 'recent_searches'), {
    uid,
    source: source,
    destination: destination,
    timestamp: serverTimestamp()
  });
}

/**
 * Get recent searches for a user (newest first)
 */
export async function getRecentSearches(uid, maxResults = 10) {
  if (!uid) return [];

  const q = query(
    collection(db, 'recent_searches'),
    where('uid', '==', uid),
    orderBy('timestamp', 'desc'),
    limit(maxResults)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

/**
 * Save an individual recent location to Firestore
 */
export async function saveRecentLocation(uid, locationObj) {
  if (!uid || !locationObj || !locationObj.name) return;

  // We save the full location object (name, lat, lng)
  await addDoc(collection(db, 'recent_locations'), {
    uid,
    name: locationObj.name,
    lat: locationObj.lat || null,
    lng: locationObj.lng || null,
    timestamp: serverTimestamp()
  });
}

/**
 * Get individual recent locations for a user, deduplicated
 */
export async function getRecentLocations(uid, maxResults = 10) {
  if (!uid) return [];

  const q = query(
    collection(db, 'recent_locations'),
    where('uid', '==', uid),
    orderBy('timestamp', 'desc'),
    limit(maxResults * 3) // fetch more to account for duplicates
  );

  const snapshot = await getDocs(q);
  const locs = [];
  const seen = new Set();
  
  snapshot.docs.forEach(doc => {
    const data = doc.data();
    if (!seen.has(data.name)) {
      seen.add(data.name);
      locs.push({ name: data.name, lat: data.lat, lng: data.lng });
    }
  });
  
  return locs.slice(0, maxResults);
}

/**
 * Clear all recent searches and locations for a user
 */
export async function clearHistory(uid) {
  if (!uid) return;
  
  const batch = writeBatch(db);
  
  // Clear recent searches (journeys)
  const journeysQuery = query(collection(db, 'recent_searches'), where('uid', '==', uid));
  const journeysSnapshot = await getDocs(journeysQuery);
  journeysSnapshot.forEach((document) => {
    batch.delete(doc(db, 'recent_searches', document.id));
  });

  // Clear recent locations
  const locationsQuery = query(collection(db, 'recent_locations'), where('uid', '==', uid));
  const locationsSnapshot = await getDocs(locationsQuery);
  locationsSnapshot.forEach((document) => {
    batch.delete(doc(db, 'recent_locations', document.id));
  });

  await batch.commit();
}

// ========================
// ROUTE HISTORY
// ========================

/**
 * Save a completed route/trip to Firestore
 */
export async function saveRouteHistory(uid, routeData) {
  if (!uid) return;

  await addDoc(collection(db, 'route_history'), {
    uid,
    source: routeData.source || '',
    destination: routeData.destination || '',
    vehicle: routeData.vehicle || '',
    distance: routeData.distance || 0,
    cost: routeData.cost || 0,
    time: routeData.time || '',
    date: routeData.date || new Date().toISOString().split('T')[0],
    timestamp: serverTimestamp()
  });
}

/**
 * Get route history for a user (newest first)
 */
export async function getRouteHistory(uid, maxResults = 20) {
  if (!uid) return [];

  const q = query(
    collection(db, 'route_history'),
    where('uid', '==', uid),
    orderBy('timestamp', 'desc'),
    limit(maxResults)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}
