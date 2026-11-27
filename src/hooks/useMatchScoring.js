/**
 * useMatchScoring – manages live innings scoring for a single match.
 *
 * Data model per innings:
 *   { runs, wickets, balls, history: [{ type, runs, isLegal }] }
 *
 * "type" is one of: 'run' | 'wicket'
 * Legal balls: 0,1,2,3,4,6, wicket  (wides/no-balls not in scope)
 * Strike rotates after odd runs and at end of every over.
 */
import { useState, useEffect, useCallback } from 'react';

const STORAGE_PREFIX = 'cricket_scoring_';

function storageKey(matchId) {
  return `${STORAGE_PREFIX}${matchId}`;
}

function emptyInnings() {
  return { runs: 0, wickets: 0, balls: 0, history: [] };
}

function defaultState(match) {
  // Decide batting order from toss
  const tossWonById = match.tossWinner?.id;
  const batFirst =
    match.tossDecision === 'Bat'
      ? (match.team1.id === tossWonById ? match.team1 : match.team2)
      : (match.team1.id === tossWonById ? match.team2 : match.team1);
  const bowlFirst =
    batFirst.id === match.team1.id ? match.team2 : match.team1;

  return {
    innings: 1,                 // 1 or 2
    battingTeamId:  batFirst.id,
    bowlingTeamId:  bowlFirst.id,
    strikerOnLeft:  true,       // which side of the pitch card is the striker
    inn1: emptyInnings(),
    inn2: emptyInnings(),
    matchOver: false,
    winner: null,               // team name string or 'Draw'
  };
}

function load(matchId) {
  try {
    const raw = localStorage.getItem(storageKey(matchId));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function save(matchId, state) {
  localStorage.setItem(storageKey(matchId), JSON.stringify(state));
}

export function useMatchScoring(match) {
  const [state, setState] = useState(() => {
    return load(match.id) ?? defaultState(match);
  });

  // Persist on every change
  useEffect(() => {
    save(match.id, state);
  }, [match.id, state]);

  const currentInnings = state.innings === 1 ? state.inn1 : state.inn2;
  const overs          = Math.floor(currentInnings.balls / 6);
  const ballsInOver    = currentInnings.balls % 6;

  // Check if innings should end: all overs bowled OR 10 wickets
  function shouldEndInnings(inn) {
    return inn.balls >= match.overs * 6 || inn.wickets >= 10;
  }

  // Check if match is over after innings2 ends
  function resolveWinner(inn1, inn2, team1name, team2name, battingFirst) {
    if (inn1.runs === inn2.runs) return 'Draw';
    if (inn2.runs > inn1.runs)  return battingFirst === 'inn2' ? team2name : team1name;
    return battingFirst === 'inn1' ? team1name : team2name;

  }

  const addBall = useCallback((type, runs) => {
    setState((prev) => {
      if (prev.matchOver) return prev;

      const inningsKey = prev.innings === 1 ? 'inn1' : 'inn2';
      const inn = { ...prev[inningsKey] };

      // Apply delivery
      if (type === 'wicket') {
        inn.wickets += 1;
        inn.balls   += 1;
      } else {
        inn.runs += runs;
        inn.balls += 1;
      }
      inn.history = [...inn.history, { type, runs: type === 'wicket' ? 0 : runs, isLegal: true }];

      // Strike rotation: odd runs → rotate; end of over → rotate
      const ballsInOver = inn.balls % 6;
      const endOfOver   = ballsInOver === 0;
      const runsScored  = type === 'wicket' ? 0 : runs;
      const oddRuns     = runsScored % 2 === 1;
      let strikerOnLeft = prev.strikerOnLeft;
      if (oddRuns)   strikerOnLeft = !strikerOnLeft;
      if (endOfOver) strikerOnLeft = !strikerOnLeft;

      let next = { ...prev, [inningsKey]: inn, strikerOnLeft };

      // The chasing team wins as soon as it passes the first-innings total.
      if (prev.innings === 2 && next.inn2.runs >= next.inn1.runs + 1) {
        const winner = next.battingTeamId === match.team1.id
          ? match.team1.name
          : match.team2.name;
        next = { ...next, matchOver: true, winner };
      } else if (shouldEndInnings(inn)) {
        // Innings-end logic
        if (prev.innings === 1) {
          // Start innings 2 — swap batting/bowling teams
          next = {
            ...next,
            innings: 2,
            battingTeamId:  prev.bowlingTeamId,
            bowlingTeamId:  prev.battingTeamId,
            strikerOnLeft: true,
          };
        } else {
          // Match over
          const inn1runs = next.inn1.runs;
          const inn2runs = next.inn2.runs;
          let winner;
          if (inn1runs === inn2runs) winner = 'Draw';
          else if (inn2runs > inn1runs) {
            // team batting in inn2 wins
            winner = next.battingTeamId === match.team1.id ? match.team1.name : match.team2.name;
          } else {
            // team batting in inn1 wins
            winner = next.bowlingTeamId === match.team1.id ? match.team1.name : match.team2.name;
          }
          next = { ...next, matchOver: true, winner };
        }
      }

      return next;
    });
  }, [match]);

  const undoLast = useCallback(() => {
    setState((prev) => {
      if (prev.matchOver) return prev; // can't undo after match ends

      const inningsKey = prev.innings === 1 ? 'inn1' : 'inn2';
      const inn = { ...prev[inningsKey] };
      if (inn.history.length === 0) return prev;

      const last = inn.history[inn.history.length - 1];
      inn.history = inn.history.slice(0, -1);
      inn.balls  -= 1;
      if (last.type === 'wicket') inn.wickets -= 1;
      else                        inn.runs    -= last.runs;

      // Recalculate striker from scratch is complex; simple toggle back
      // Recalculate: re-derive strikerOnLeft from the history
      let strikerOnLeft = true;
      for (let i = 0; i < inn.history.length; i++) {
        const h = inn.history[i];
        const r = h.type === 'wicket' ? 0 : h.runs;
        if (r % 2 === 1) strikerOnLeft = !strikerOnLeft;
        if ((i + 1) % 6 === 0) strikerOnLeft = !strikerOnLeft; // end of over
      }

      return { ...prev, [inningsKey]: inn, strikerOnLeft };
    });
  }, []);

  const resetScoring = useCallback(() => {
    const fresh = defaultState(match);
    setState(fresh);
    save(match.id, fresh);
  }, [match]);

  return {
    state,
    currentInnings,
    overs,
    ballsInOver,
    addBall,
    undoLast,
    resetScoring,
  };
}
