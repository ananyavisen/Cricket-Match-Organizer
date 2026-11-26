import { useState, useEffect } from 'react';

const STORAGE_KEY = 'cricket_organiser_players';

function loadPlayers() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function usePlayers() {
  const [players, setPlayers] = useState(loadPlayers);

  // Persist to localStorage whenever the list changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(players));
  }, [players]);

  function addPlayer(playerData) {
    const newPlayer = {
      ...playerData,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    setPlayers((prev) => [newPlayer, ...prev]);
    return newPlayer;
  }

  function deletePlayer(id) {
    setPlayers((prev) => prev.filter((p) => p.id !== id));
  }

  return { players, addPlayer, deletePlayer };
}
