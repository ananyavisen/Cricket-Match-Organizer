import { useState } from 'react';

import Sidebar from './components/Sidebar/Sidebar';
import Header from './components/Header/Header';
import AddPlayerModal from './components/AddPlayerModal/AddPlayerModal';
import CreateTeamModal from './components/CreateTeamModal/CreateTeamModal';
import CreateMatchModal from './components/CreateMatchModal/CreateMatchModal';

import Dashboard from './pages/Dashboard';
import PlayersPage from './pages/PlayersPage';
import TeamsPage from './pages/TeamsPage';
import MatchesPage from './pages/MatchesPage';
import LiveScoringPage from './pages/LiveScoringPage';
import MatchHistoryPage from './pages/MatchHistoryPage';

import { usePlayers } from './hooks/usePlayers';
import { useTeams } from './hooks/useTeams';
import { useMatches } from './hooks/useMatches';
import './App.css';

export default function App() {
  const [activePage,      setActivePage]      = useState('dashboard');
  const [playerModalOpen, setPlayerModalOpen] = useState(false);
  const [teamModalOpen,   setTeamModalOpen]   = useState(false);
  const [matchModalOpen,  setMatchModalOpen]  = useState(false);
  // Which match is open in the live scorer (null = none)
  const [liveMatch,       setLiveMatch]       = useState(null);

  const { players, addPlayer, deletePlayer } = usePlayers();
  const { teams,   addTeam,   deleteTeam   } = useTeams();
  const { matches, addMatch,  deleteMatch, updateMatch } = useMatches();

  function handleDashboardAction(actionId) {
    if (actionId === 'add-player')   setPlayerModalOpen(true);
    if (actionId === 'create-team')  setTeamModalOpen(true);
    if (actionId === 'create-match') setMatchModalOpen(true);
  }

  function openScoring(match) {
    // Always use the freshest copy of the match from state
    const fresh = matches.find((m) => m.id === match.id) ?? match;
    setLiveMatch(fresh);
    setActivePage('scoring');
  }

  function closeScoring() {
    setLiveMatch(null);
    setActivePage('matches');
  }

  function renderPage() {
    // Live scoring is a full-page overlay inside the main area
    if (activePage === 'scoring' && liveMatch) {
      // Keep liveMatch in sync with the latest match data from state
      const freshMatch = matches.find((m) => m.id === liveMatch.id) ?? liveMatch;
      return (
        <LiveScoringPage
          match={freshMatch}
          onBack={closeScoring}
          onUpdateMatch={updateMatch}
        />
      );
    }

    switch (activePage) {
      case 'dashboard':
        return <Dashboard onAction={handleDashboardAction} matches={matches} />;

      case 'players':
        return (
          <PlayersPage
            players={players}
            onAddPlayer={() => setPlayerModalOpen(true)}
            onDeletePlayer={deletePlayer}
          />
        );

      case 'teams':
        return (
          <TeamsPage
            teams={teams}
            onCreateTeam={() => setTeamModalOpen(true)}
            onDeleteTeam={deleteTeam}
          />
        );

      case 'matches':
        return (
          <MatchesPage
            matches={matches}
            onCreateMatch={() => setMatchModalOpen(true)}
            onDeleteMatch={deleteMatch}
            onOpenScoring={openScoring}
          />
        );

      case 'history':
        return <MatchHistoryPage matches={matches} />;

      default:
        return null;
    }
  }

  return (
    <div className="app-shell">
      <Sidebar active={activePage} onSelect={(page) => { setLiveMatch(null); setActivePage(page); }} />

      <div className="app-main">
        <Header />
        <div className="app-content">
          {renderPage()}
        </div>
      </div>

      {/* Modals */}
      <AddPlayerModal
        isOpen={playerModalOpen}
        onClose={() => setPlayerModalOpen(false)}
        onSave={(data) => addPlayer(data)}
      />
      <CreateTeamModal
        isOpen={teamModalOpen}
        onClose={() => setTeamModalOpen(false)}
        onSave={(data) => addTeam(data)}
        players={players}
      />
      <CreateMatchModal
        isOpen={matchModalOpen}
        onClose={() => setMatchModalOpen(false)}
        onSave={(data) => addMatch(data)}
        teams={teams}
      />
    </div>
  );
}
