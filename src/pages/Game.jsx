import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import Scoreboard from '../components/Scoreboard.jsx';
import LudoBoard from '../components/LudoBoard.jsx';
import Dice from '../components/Dice.jsx';
import WinnerModal from '../components/WinnerModal.jsx';
import {
  initializeTokens,
  getMovableTokenIds,
  calculateNewProgress,
  checkCapture,
  getFinishedCount,
  hasPlayerWon
} from '../gameLogic.js';

function Game() {
  const location = useLocation();
  const navigate = useNavigate();

  const players = location.state?.players;
  const playerCount = location.state?.playerCount;

  // Scoreboard State (independent from game progression)
  const [scores, setScores] = useState(() => {
    const initial = {};
    if (players && Array.isArray(players)) {
      players.forEach((p) => { initial[p.id] = 0; });
    }
    return initial;
  });

  // Turn and dice state
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [diceValue, setDiceValue] = useState(1);
  const [hasRolled, setHasRolled] = useState(false);

  // Tokens state (4 tokens per player) and movable token IDs
  const [tokens, setTokens] = useState(() => initializeTokens(players));
  const [movableTokenIds, setMovableTokenIds] = useState([]);

  // Game over and winner state
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState(null);
  const [isWinnerModalDismissed, setIsWinnerModalDismissed] = useState(false);

  // Action lock to prevent double-click race conditions
  const isActionLockedRef = useRef(false);
  // Holds pending turn transition timer for safe cleanup
  const transitionTimerRef = useRef(null);

  // Redirect to Home if accessed directly without player state
  useEffect(() => {
    if (!players || !Array.isArray(players) || players.length === 0) {
      navigate('/', { replace: true });
    }
  }, [players, navigate]);

  // Clean up any pending transition timer on unmount
  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) {
        clearTimeout(transitionTimerRef.current);
        transitionTimerRef.current = null;
      }
    };
  }, []);

  // --- Scoreboard Handlers ---
  const resetScores = () => {
    const resetObj = {};
    if (players) players.forEach((p) => { resetObj[p.id] = 0; });
    setScores(resetObj);
  };

  // --- Dice & Gameplay Handlers ---
  const rollDice = () => {
    if (isActionLockedRef.current || hasRolled || gameOver) return;
    isActionLockedRef.current = true;

    const rolledNumber = Math.floor(Math.random() * 6) + 1;
    const activePlayer = players[currentPlayerIndex];

    setDiceValue(rolledNumber);
    setHasRolled(true);

    // Automatic point scoring: +1 point on rolling a 6
    if (rolledNumber === 6) {
      setScores((prev) => ({
        ...prev,
        [activePlayer.id]: (prev[activePlayer.id] || 0) + 1
      }));
    }

    const legalMoveIds = getMovableTokenIds(tokens, activePlayer.id, rolledNumber);

    if (legalMoveIds.length === 0) {
      setMovableTokenIds([]);
      if (rolledNumber === 6) {
        setHasRolled(false);
        isActionLockedRef.current = false;
      } else {
        transitionTimerRef.current = setTimeout(() => {
          const nextIndex = (currentPlayerIndex + 1) % players.length;
          setCurrentPlayerIndex(nextIndex);
          setHasRolled(false);
          isActionLockedRef.current = false;
          transitionTimerRef.current = null;
        }, 1200);
      }
    } else {
      setMovableTokenIds(legalMoveIds);
      isActionLockedRef.current = false;
    }
  };

  const handleTokenClick = (tokenId) => {
    if (isActionLockedRef.current || !hasRolled || gameOver || !movableTokenIds.includes(tokenId)) {
      return;
    }
    isActionLockedRef.current = true;

    const activePlayer = players[currentPlayerIndex];
    const tokenToMove = tokens.find((t) => t.id === tokenId);
    if (!tokenToMove || tokenToMove.playerId !== activePlayer.id) {
      isActionLockedRef.current = false;
      return;
    }

    setMovableTokenIds([]);
    const targetProgress = calculateNewProgress(tokenToMove.progress, diceValue);
    const capturedTokens = checkCapture(tokenToMove, targetProgress, tokens);
    const capturedIds = capturedTokens.map((t) => t.id);

    // Automatic scoring:
    // +5 points for capturing, +10 points on reaching home
    // -4 penalty for each captured opponent (clamped at 0)
    let pointsEarned = 0;
    if (capturedTokens.length > 0) {
      pointsEarned += capturedTokens.length * 5;
    }
    if (targetProgress === 56) {
      pointsEarned += 10;
    }

    if (pointsEarned > 0 || capturedTokens.length > 0) {
      setScores((prev) => {
        const next = { ...prev };
        if (pointsEarned > 0) {
          next[activePlayer.id] = (next[activePlayer.id] || 0) + pointsEarned;
        }
        // Deduct 4 points for each captured player's token (score cannot be negative)
        capturedTokens.forEach((captured) => {
          const victimId = captured.playerId;
          next[victimId] = Math.max(0, (next[victimId] || 0) - 4);
        });
        return next;
      });
    }

    const updatedTokens = tokens.map((t) => {
      if (t.id === tokenId) return { ...t, progress: targetProgress };
      if (capturedIds.includes(t.id)) return { ...t, progress: -1 };
      return t;
    });

    setTokens(updatedTokens);

    // Check win condition
    if (hasPlayerWon(updatedTokens, activePlayer.color)) {
      setGameOver(true);
      setWinner(activePlayer);
      setIsWinnerModalDismissed(false);
      setHasRolled(false);
      setMovableTokenIds([]);
      isActionLockedRef.current = false;
      return;
    }

    // Turn rotation: only rolling 6 grants an extra turn
    if (diceValue === 6) {
      setHasRolled(false);
      isActionLockedRef.current = false;
    } else {
      const nextIndex = (currentPlayerIndex + 1) % players.length;
      setCurrentPlayerIndex(nextIndex);
      setHasRolled(false);
      isActionLockedRef.current = false;
    }
  };

  // Restart Game: Resets gameplay state while preserving manual scores
  const restartGame = (skipConfirmation = false) => {
    const isGameInProgress =
      !gameOver &&
      (tokens.some((t) => t.progress !== -1) || hasRolled || currentPlayerIndex !== 0);

    if (isGameInProgress && !skipConfirmation) {
      const confirmed = window.confirm(
        'Restart this game? Current token positions will be lost. Manual scores will be preserved.'
      );
      if (!confirmed) return;
    }

    if (transitionTimerRef.current) {
      clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }

    isActionLockedRef.current = false;
    setTokens(initializeTokens(players));
    setCurrentPlayerIndex(0);
    setDiceValue(1);
    setHasRolled(false);
    setMovableTokenIds([]);
    setGameOver(false);
    setWinner(null);
    setIsWinnerModalDismissed(false);
  };

  if (!players || !Array.isArray(players) || players.length === 0) {
    return null;
  }

  const currentPlayer = players[currentPlayerIndex] || players[0];
  const finishedCounts = {};
  players.forEach((p) => {
    finishedCounts[p.color] = getFinishedCount(tokens, p.color);
  });

  return (
    <div className="game-page">
      <div className="header-section">
        <div className="header-top-row">
          <div className="logo-wrapper">
            <div className="ludo-logo">
              <span className="logo-box red"></span>
              <span className="logo-box green"></span>
              <span className="logo-box yellow"></span>
              <span className="logo-box blue"></span>
            </div>
            <h1>Ludo Game</h1>
          </div>
          <Link to="/" className="btn-secondary btn-header-home" title="Return to Player Selection">
            &larr; Back to Home
          </Link>
        </div>
        <p className="subtitle">Multiplayer &bull; {playerCount} Players Active</p>
      </div>

      <Scoreboard
        players={players}
        scores={scores}
        resetScores={resetScores}
        currentPlayerIndex={currentPlayerIndex}
        finishedCounts={finishedCounts}
      />

      <div className="game-play-area">
        <div className="board-column">
          <LudoBoard
            players={players}
            tokens={tokens}
            movableTokenIds={movableTokenIds}
            onTokenClick={handleTokenClick}
          />
        </div>

        <div className="controls-column">
          <Dice
            diceValue={diceValue}
            onRollDice={rollDice}
            hasRolled={hasRolled}
            currentPlayer={currentPlayer}
            finishedCounts={finishedCounts}
            gameOver={gameOver}
          />

          <div className="restart-action-wrapper">
            <button
              type="button"
              className="btn-restart-game"
              onClick={() => restartGame()}
              title="Restart the Ludo game (manual scores will be kept)"
            >
              Restart Game
            </button>
          </div>
        </div>
      </div>

      {winner && !isWinnerModalDismissed && (
        <WinnerModal
          winner={winner}
          onRestart={() => restartGame(true)}
          onBackToHome={() => navigate('/')}
          onClose={() => setIsWinnerModalDismissed(true)}
        />
      )}
    </div>
  );
}

export default Game;
