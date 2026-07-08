// ============================================================
// useLocalSearchHistory – Custom hook for localStorage-based 
// search history persistence. Stores route searches with full
// details and provides CRUD operations.
// ============================================================

import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'trex-search-history';
const MAX_ENTRIES = 20;

/**
 * Reads search history from localStorage.
 * Returns an array of search entries (newest first).
 */
function readHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Writes search history to localStorage.
 */
function writeHistory(entries) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch (e) {
    console.error('Failed to save search history to localStorage:', e);
  }
}

/**
 * Custom hook that manages local search history.
 *
 * Each entry looks like:
 * {
 *   id: string,          // unique identifier
 *   source: object,       // { name, lat, lng }
 *   destination: object,  // { name, lat, lng }
 *   travelDate: string,   // YYYY-MM-DD
 *   passengers: number,
 *   category: string,     // selected vehicle category (if any)
 *   timestamp: number     // Date.now() when saved
 * }
 */
export function useLocalSearchHistory() {
  const [history, setHistory] = useState(() => readHistory());

  // Keep state in sync if another tab modifies localStorage
  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === STORAGE_KEY) {
        setHistory(readHistory());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  /**
   * Add a new search entry. Does NOT overwrite existing entries.
   * Duplicate source+destination pairs are kept as separate entries
   * (each with its own timestamp/date/passengers/category).
   */
  const addSearch = useCallback((searchData) => {
    const entry = {
      id: `search_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      source: searchData.source || null,
      destination: searchData.destination || null,
      travelDate: searchData.travelDate || '',
      passengers: searchData.passengers || 1,
      category: searchData.category || '',
      timestamp: Date.now(),
    };

    setHistory((prev) => {
      const updated = [entry, ...prev].slice(0, MAX_ENTRIES);
      writeHistory(updated);
      return updated;
    });
  }, []);

  /**
   * Remove a single search entry by id.
   */
  const removeSearch = useCallback((id) => {
    setHistory((prev) => {
      const updated = prev.filter((e) => e.id !== id);
      writeHistory(updated);
      return updated;
    });
  }, []);

  /**
   * Clear all search history.
   */
  const clearAllHistory = useCallback(() => {
    setHistory([]);
    writeHistory([]);
  }, []);

  return {
    history,
    addSearch,
    removeSearch,
    clearAllHistory,
  };
}
