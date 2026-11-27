import { Calendar, Inbox, MapPin, Trophy } from 'lucide-react';
import './MatchHistoryPage.css';

const SCORING_PREFIX = 'cricket_scoring_';

function loadScoring(matchId) {
  try {
    const raw = localStorage.getItem(`${SCORING_PREFIX}${matchId}`);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    console.error(`Unable to load scoring data for match ${matchId}.`, error);
    return null;
  }
}

function getFirstBattingTeam(match, scoring) {
  const savedFirstTeamId = scoring?.innings >= 2
    ? scoring.bowlingTeamId
    : scoring?.battingTeamId;

  if (savedFirstTeamId === match.team1.id) return match.team1;
  if (savedFirstTeamId === match.team2.id) return match.team2;

  const tossWinnerId = match.tossWinner?.id;
  const firstTeamId = match.tossDecision === 'Bat'
    ? tossWinnerId
    : match.team1.id === tossWinnerId
      ? match.team2.id
      : match.team1.id;

  return firstTeamId === match.team1.id ? match.team1 : match.team2;
}

function formatScore(innings) {
  if (!innings || !Number.isFinite(innings.runs) || !Number.isFinite(innings.wickets)) {
    return '—';
  }
  return `${innings.runs}/${innings.wickets}`;
}

function formatOvers(innings) {
  if (!innings || !Number.isFinite(innings.balls)) return null;
  return `${Math.floor(innings.balls / 6)}.${innings.balls % 6} ov`;
}

function formatDate(date) {
  if (!date) return '—';
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function MatchHistoryPage({ matches }) {
  const completedMatches = matches
    .map((match) => ({ match, scoring: loadScoring(match.id) }))
    .filter(({ match, scoring }) => match.status === 'completed' || scoring?.matchOver);

  return (
    <div className="match-history">
      <div className="match-history__header">
        <div>
          <h1 className="match-history__title">Match History</h1>
          <p className="match-history__subtitle">
            {completedMatches.length} completed match{completedMatches.length !== 1 ? 'es' : ''}
          </p>
        </div>
      </div>

      {completedMatches.length === 0 ? (
        <div className="match-history__empty">
          <div className="match-history__empty-icon"><Inbox size={32} /></div>
          <h3 className="match-history__empty-title">No completed matches yet</h3>
          <p className="match-history__empty-desc">
            Completed matches and their final scorecards will appear here.
          </p>
        </div>
      ) : (
        <div className="match-history__list">
          {completedMatches.map(({ match, scoring }) => {
            const firstBattingTeam = getFirstBattingTeam(match, scoring);
            const secondBattingTeam = firstBattingTeam.id === match.team1.id
              ? match.team2
              : match.team1;

            return (
              <article className="history-card" key={match.id}>
                <div className="history-card__top">
                  <div className="history-card__teams">
                    <span>{match.team1.name}</span>
                    <span className="history-card__vs">VS</span>
                    <span>{match.team2.name}</span>
                  </div>
                  <span className="history-card__status">Completed</span>
                </div>

                <div className="history-card__meta">
                  <span><Calendar size={13} /> {formatDate(match.date)}</span>
                  <span><MapPin size={13} /> {match.venue || '—'}</span>
                </div>

                <div className="history-card__innings">
                  <div className="history-card__innings-row">
                    <div>
                      <span className="history-card__innings-label">1st Innings · {firstBattingTeam.name}</span>
                      <span className="history-card__score">{formatScore(scoring?.inn1)}</span>
                    </div>
                    <span className="history-card__overs">{formatOvers(scoring?.inn1) || '—'}</span>
                  </div>
                  <div className="history-card__innings-row">
                    <div>
                      <span className="history-card__innings-label">2nd Innings · {secondBattingTeam.name}</span>
                      <span className="history-card__score">{formatScore(scoring?.inn2)}</span>
                    </div>
                    <span className="history-card__overs">{formatOvers(scoring?.inn2) || '—'}</span>
                  </div>
                </div>

                <div className="history-card__result">
                  <Trophy size={16} />
                  <strong>
                    {scoring?.winner === 'Draw'
                      ? 'Match drawn'
                      : scoring?.winner
                        ? `${scoring.winner} won`
                        : 'Result unavailable'}
                  </strong>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
