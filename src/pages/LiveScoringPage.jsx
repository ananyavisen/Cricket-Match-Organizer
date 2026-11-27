import { useEffect } from 'react';
import { useMatchScoring } from '../hooks/useMatchScoring';
import { ArrowLeft, RotateCcw, Shield } from 'lucide-react';
import './LiveScoringPage.css';

/* ── Ball event buttons config ── */
const SCORING_BUTTONS = [
  { label: '0',       type: 'run',    runs: 0, color: 'dot-0'     },
  { label: '1',       type: 'run',    runs: 1, color: 'dot-1'     },
  { label: '2',       type: 'run',    runs: 2, color: 'dot-2'     },
  { label: '3',       type: 'run',    runs: 3, color: 'dot-3'     },
  { label: '4',       type: 'run',    runs: 4, color: 'dot-4'     },
  { label: '6',       type: 'run',    runs: 6, color: 'dot-6'     },
  { label: 'Wicket',  type: 'wicket', runs: 0, color: 'dot-wicket'},
];

export default function LiveScoringPage({ match, onBack, onUpdateMatch }) {
  const {
    state, currentInnings, overs, ballsInOver,
    addBall, undoLast, resetScoring,
  } = useMatchScoring(match);

  const inn1 = state.inn1;
  const inn2 = state.inn2;
  const matchStatus = state.matchOver
    ? 'completed'
    : inn1.balls > 0 || inn2.balls > 0
      ? 'ongoing'
      : 'upcoming';

  useEffect(() => {
    if (match.status !== matchStatus) {
      onUpdateMatch(match.id, { status: matchStatus });
    }
  }, [match.id, match.status, matchStatus, onUpdateMatch]);

  // Identify which team is batting/bowling right now
  const battingTeam  = match.team1.id === state.battingTeamId  ? match.team1  : match.team2;
  const bowlingTeam  = match.team1.id === state.bowlingTeamId  ? match.team1  : match.team2;

  // Which team batted in innings 1
  const inn1Team = match.team1.id === (state.innings >= 2 ? state.bowlingTeamId : state.battingTeamId)
    ? (state.innings >= 2 ? match.team2 : match.team1)
    : (state.innings >= 2 ? match.team1 : match.team2);

  // For innings 1 we always store in inn1; figure out which team batted first
  const inn1BatTeam = state.innings === 1
    ? battingTeam
    : bowlingTeam;   // when in inn2, bowling team batted first

  function handleScore(btn) {
    addBall(btn.type, btn.runs);
  }

  function handleUndo() {
    undoLast();
  }

  function handleReset() {
    if (window.confirm('Reset scoring? All ball-by-ball data for this match will be cleared.')) {
      resetScoring();
    }
  }

  // Format overs string e.g. "12.3"
  function oversStr(balls) {
    return `${Math.floor(balls / 6)}.${balls % 6}`;
  }

  // Build this-over history (last 6 balls)
  const thisOverHistory = currentInnings.history.slice(-ballsInOver || undefined);
  // Always show current over's deliveries
  const overBalls = currentInnings.history.slice(
    Math.max(0, currentInnings.history.length - (ballsInOver || 6))
  );

  return (
    <div className="live-page">

      {/* ── Top bar ── */}
      <div className="live-page__topbar">
        <button className="live-back-btn" onClick={onBack}>
          <ArrowLeft size={16} /> Back to Matches
        </button>
        <div className="live-page__match-title">
          {match.team1.name} <span className="live-vs">VS</span> {match.team2.name}
        </div>
        <div className="live-page__topbar-right">
          <span className="live-page__meta">{match.overs} ov · {match.venue}</span>
          <button className="live-reset-btn" onClick={handleReset} title="Reset scoring">
            <RotateCcw size={14} />
          </button>
        </div>
      </div>

      <div className="live-page__body">

        {/* ═══════════════════════════
            MATCH OVER BANNER
        ═══════════════════════════ */}
        {state.matchOver && (
          <div className="live-match-over-banner">
            <div className="live-match-over-banner__icon">🏆</div>
            <div>
              <p className="live-match-over-banner__title">
                {state.winner === 'Draw' ? "It's a Draw!" : `${state.winner} Won!`}
              </p>
              <p className="live-match-over-banner__sub">Match completed</p>
            </div>
          </div>
        )}

        {/* ═══════════════════════════
            SCOREBOARD
        ═══════════════════════════ */}
        <div className="live-scoreboard">

          {/* Innings 1 score strip */}
          <div className={`live-score-strip ${state.innings === 1 && !state.matchOver ? 'live-score-strip--active' : ''}`}>
            <div className="live-score-strip__team">
              <Shield size={14} />
              <span>{inn1BatTeam.name}</span>
              <span className="live-score-strip__label">1st Inn</span>
            </div>
            <div className="live-score-strip__score">
              <span className="live-score-strip__runs">{inn1.runs}/{inn1.wickets}</span>
              <span className="live-score-strip__overs">({oversStr(inn1.balls)} ov)</span>
            </div>
          </div>

          {/* Innings 2 score strip */}
          {state.innings === 2 || state.matchOver ? (
            <div className={`live-score-strip ${state.innings === 2 && !state.matchOver ? 'live-score-strip--active' : ''}`}>
              <div className="live-score-strip__team">
                <Shield size={14} />
                <span>{battingTeam.name}</span>
                <span className="live-score-strip__label">2nd Inn</span>
              </div>
              <div className="live-score-strip__score">
                <span className="live-score-strip__runs">{inn2.runs}/{inn2.wickets}</span>
                <span className="live-score-strip__overs">({oversStr(inn2.balls)} ov)</span>
              </div>
            </div>
          ) : (
            <div className="live-score-strip live-score-strip--dim">
              <div className="live-score-strip__team">
                <Shield size={14} />
                <span>{bowlingTeam.name}</span>
                <span className="live-score-strip__label">2nd Inn</span>
              </div>
              <div className="live-score-strip__score">
                <span className="live-score-strip__runs">Yet to bat</span>
              </div>
            </div>
          )}
        </div>

        {/* ═══════════════════════════
            LIVE SCORING PANEL
        ═══════════════════════════ */}
        {!state.matchOver && (
          <div className="live-panel">

            {/* Current batting info */}
            <div className="live-panel__header">
              <div className="live-panel__batting-info">
                <span className="live-panel__batting-label">Batting</span>
                <span className="live-panel__batting-team">{battingTeam.name}</span>
              </div>
              <div className="live-panel__bowling-info">
                <span className="live-panel__bowling-label">Bowling</span>
                <span className="live-panel__bowling-team">{bowlingTeam.name}</span>
              </div>
              <div className="live-panel__innings-badge">
                Inn {state.innings}
              </div>
            </div>

            {/* Big score display */}
            <div className="live-panel__big-score">
              <span className="live-score-main">{currentInnings.runs}/{currentInnings.wickets}</span>
              <span className="live-score-overs">
                Over {overs}.{ballsInOver} / {match.overs}
              </span>
            </div>

            {/* Striker indicator */}
            <div className="live-striker-row">
              <div className={`live-striker-box ${state.strikerOnLeft ? 'live-striker-box--active' : ''}`}>
                <span className="live-striker-dot" />
                <span>Striker</span>
              </div>
              <div className="live-striker-mid">←→</div>
              <div className={`live-striker-box ${!state.strikerOnLeft ? 'live-striker-box--active' : ''}`}>
                <span>Non-striker</span>
                <span className="live-striker-dot" />
              </div>
            </div>

            {/* This-over ball tracker */}
            <div className="live-over-tracker">
              <span className="live-over-tracker__label">This over</span>
              <div className="live-over-tracker__balls">
                {Array.from({ length: 6 }).map((_, i) => {
                  const ball = overBalls[i];
                  if (!ball) {
                    return <span key={i} className="over-ball over-ball--empty">·</span>;
                  }
                  if (ball.type === 'wicket') {
                    return <span key={i} className="over-ball over-ball--wicket">W</span>;
                  }
                  const cls = ball.runs === 4 ? 'over-ball--4' : ball.runs === 6 ? 'over-ball--6' : ball.runs === 0 ? 'over-ball--0' : 'over-ball--run';
                  return <span key={i} className={`over-ball ${cls}`}>{ball.runs}</span>;
                })}
              </div>
            </div>

            {/* Scoring buttons */}
            <div className="live-scoring-grid">
              {SCORING_BUTTONS.map((btn) => (
                <button
                  key={btn.label}
                  className={`score-btn score-btn--${btn.color}`}
                  onClick={() => handleScore(btn)}
                >
                  {btn.label}
                </button>
              ))}
            </div>

            {/* Undo */}
            <div className="live-undo-row">
              <button
                className="live-undo-btn"
                onClick={handleUndo}
                disabled={currentInnings.history.length === 0}
              >
                <RotateCcw size={14} /> Undo Last Ball
              </button>
              <span className="live-balls-remain">
                {Math.max(0, match.overs * 6 - currentInnings.balls)} balls remaining
              </span>
            </div>

          </div>
        )}

        {/* ═══════════════════════════
            INNINGS TRANSITION NOTICE
        ═══════════════════════════ */}
        {state.innings === 2 && !state.matchOver && (
          <div className="live-target-bar">
            <span>🎯 Target:</span>
            <strong>{inn1.runs + 1} runs</strong>
            <span>·</span>
            <span>{bowlingTeam.name} need {Math.max(0, inn1.runs + 1 - inn2.runs)} more in {Math.max(0, match.overs * 6 - inn2.balls)} balls</span>
          </div>
        )}

        {/* ═══════════════════════════
            SCORECARD TABLE (all innings history)
        ═══════════════════════════ */}
        <div className="live-scorecard">
          <h3 className="live-scorecard__title">Ball-by-Ball</h3>
          <ScorecardTable innings={inn1} label={`${inn1BatTeam.name} — 1st Innings`} totalOvers={match.overs} />
          {(state.innings === 2 || state.matchOver) && (
            <ScorecardTable
              innings={inn2}
              label={`${battingTeam.name} — 2nd Innings`}
              totalOvers={match.overs}
            />
          )}
        </div>

      </div>
    </div>
  );
}

/* ── Scorecard table: group history by over ── */
function ScorecardTable({ innings, label, totalOvers }) {
  if (innings.history.length === 0) return null;

  // Group into overs of 6
  const overs = [];
  for (let i = 0; i < innings.history.length; i += 6) {
    overs.push(innings.history.slice(i, i + 6));
  }

  return (
    <div className="scorecard-table">
      <p className="scorecard-table__label">{label}</p>
      <div className="scorecard-table__overs">
        {overs.map((balls, overIdx) => {
          const overRuns = balls.reduce((s, b) => s + (b.type === 'wicket' ? 0 : b.runs), 0);
          const overWkts = balls.filter((b) => b.type === 'wicket').length;
          return (
            <div key={overIdx} className="sc-over-row">
              <span className="sc-over-num">Ov {overIdx + 1}</span>
              <div className="sc-over-balls">
                {balls.map((b, bi) => (
                  <span
                    key={bi}
                    className={`sc-ball ${b.type === 'wicket' ? 'sc-ball--w' : b.runs === 4 ? 'sc-ball--4' : b.runs === 6 ? 'sc-ball--6' : b.runs === 0 ? 'sc-ball--0' : ''}`}
                  >
                    {b.type === 'wicket' ? 'W' : b.runs}
                  </span>
                ))}
              </div>
              <span className="sc-over-summary">{overRuns} runs{overWkts > 0 ? `, ${overWkts}W` : ''}</span>
            </div>
          );
        })}
      </div>
      <div className="scorecard-table__total">
        Total: <strong>{innings.runs}/{innings.wickets}</strong> in <strong>{Math.floor(innings.balls / 6)}.{innings.balls % 6}</strong> overs
      </div>
    </div>
  );
}
