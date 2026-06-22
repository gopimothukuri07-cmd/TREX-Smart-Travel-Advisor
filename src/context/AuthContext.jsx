// ============================================================
// TREX – Authentication Context Provider
// ============================================================
// Wraps the app and provides: currentUser, userData, userRole,
// loading state, and auth action functions globally.
// ============================================================

import React, { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase/firebase';
import { getUserData } from '../services/authService';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null); // Firebase Auth user object
  const [userData, setUserData] = useState(null);        // Firestore user document
  const [userRole, setUserRole] = useState(null);        // "traveler" or "localGuide"
  const [loading, setLoading] = useState(true);          // true until auth check completes

  useEffect(() => {
    // Listen for Firebase auth state changes (login/logout/session restore)
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);

      if (user) {
        // User is signed in → fetch their Firestore data
        try {
          const data = await getUserData(user.uid);
          setUserData(data);
          setUserRole(data?.role || null);
        } catch (err) {
          console.error('Error fetching user data:', err);
          setUserData(null);
          setUserRole(null);
        }
      } else {
        // User is signed out
        setUserData(null);
        setUserRole(null);
      }

      setLoading(false);
    });

    return unsubscribe; // Cleanup listener on unmount
  }, []);

  const value = {
    currentUser,   // Firebase Auth user (uid, email, displayName)
    userData,       // Firestore user doc (uid, name, email, role, createdAt)
    userRole,       // "traveler" | "localGuide" | null
    loading         // true while checking auth state on app load
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
