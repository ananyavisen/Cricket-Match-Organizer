import { useState, useEffect } from 'react';

const STORAGE_KEY = 'cricket_organiser_matches';

function loadMatches() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function useMatches() {
  const [matches, setMatches] = useState(loadMatches);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(matches));
  }, [matches]);

  function addMatch(matchData) {
    const newMatch = {
      ...matchData,
      id: crypto.randomUUID(),
      status: 'upcoming',
      createdAt: new Date().toISOString(),
    };
    setMatches((prev) => [newMatch, ...prev]);
    return newMatch;
  }

  function deleteMatch(id) {
    setMatches((prev) => prev.filter((m) => m.id !== id));
  }

  /** Merge partial updates into a match (e.g. { status: 'ongoing' }) */
  function updateMatch(id, partial) {
    setMatches((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...partial } : m))
    );
  }

  return { matches, addMatch, deleteMatch, updateMatch };
}
