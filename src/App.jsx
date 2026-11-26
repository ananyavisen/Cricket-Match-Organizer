import { useState } from 'react';
import { Users, Shield, Swords, History } from 'lucide-react';

import Sidebar from './components/Sidebar/Sidebar';
import Header from './components/Header/Header';
import AddPlayerModal from './components/AddPlayerModal/AddPlayerModal';

import Dashboard from './pages/Dashboard';
import PlayersPage from './pages/PlayersPage';
import PlaceholderPage from './pages/PlaceholderPage';

import { usePlayers } from './hooks/usePlayers';
import './App.css';

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [modalOpen, setModalOpen] = useState(false);

  const { players, addPlayer, deletePlayer } = usePlayers();

  /* Handle quick-action button clicks from the dashboard */
  function handleDashboardAction(actionId) {
    if (actionId === 'add-player') {
      setModalOpen(true);
    }
    // 'create-match' and 'create-team' can be wired up later
  }

  /* Called by the AddPlayerModal after validation passes */
  function handleSavePlayer(data) {
    addPlayer(data);
  }

  function renderPage() {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard onAction={handleDashboardAction} />;

      case 'players':
        return (
          <PlayersPage
            players={players}
            onAddPlayer={() => setModalOpen(true)}
            onDeletePlayer={deletePlayer}
          />
        );

      case 'teams':
        return (
          <PlaceholderPage
            icon={Shield}
            title="Teams"
            description="Create and organise teams, set captains and build your squad."
          />
        );

      case 'matches':
        return (
          <PlaceholderPage
            icon={Swords}
            title="Matches"
            description="Schedule new matches, track live scores and manage ongoing games."
          />
        );

      case 'history':
        return (
          <PlaceholderPage
            icon={History}
            title="Match History"
            description="Browse completed match results, scoreboards and player performances."
          />
        );

      default:
        return null;
    }
  }

  return (
    <div className="app-shell">
      <Sidebar active={activePage} onSelect={setActivePage} />

      <div className="app-main">
        <Header />
        <div className="app-content">
          {renderPage()}
        </div>
      </div>

      {/* Add Player Modal — rendered at root so it always overlays correctly */}
      <AddPlayerModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSavePlayer}
      />
    </div>
  );
}
