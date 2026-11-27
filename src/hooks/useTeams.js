import { useState, useEffect } from 'react';

const STORAGE_KEY = 'cricket_organiser_teams';

function loadTeams() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function useTeams() {
  const [teams, setTeams] = useState(loadTeams);

  // Persist to localStorage whenever the list changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(teams));
  }, [teams]);

  function addTeam(teamData) {
    const newTeam = {
      ...teamData,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    setTeams((prev) => [newTeam, ...prev]);
    return newTeam;
  }

  function deleteTeam(id) {
    setTeams((prev) => prev.filter((t) => t.id !== id));
  }

  return { teams, addTeam, deleteTeam };
}
