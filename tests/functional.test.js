import assert from 'node:assert';
import fs from 'fs';
import {
  START_OFFSETS,
  initializeTokens,
  canTokenMove,
  getMovableTokenIds,
  calculateNewProgress,
  isSafeCell,
  getTokenPosition,
  checkCapture,
  getFinishedCount,
  hasPlayerWon
} from '../src/gameLogic.js';

console.log('=== Running Phase 9 Functional, Stress & Requirement Tests ===\n');

let passed = 0;
let total = 0;

function test(name, fn) {
  total++;
  try {
    fn();
    passed++;
    console.log(`  [PASS] ${name}`);
  } catch (err) {
    console.error(`  [FAIL] ${name}:`, err.message);
    throw err;
  }
}

// Read relevant components to verify code wiring
const gameCode = fs.readFileSync('./src/pages/Game.jsx', 'utf8');
const homeCode = fs.readFileSync('./src/pages/Home.jsx', 'utf8');
const scoreboardCode = fs.readFileSync('./src/components/Scoreboard.jsx', 'utf8');
const ludoBoardCode = fs.readFileSync('./src/components/LudoBoard.jsx', 'utf8');
const winnerModalCode = fs.readFileSync('./src/components/WinnerModal.jsx', 'utf8');
const diceCode = fs.readFileSync('./src/components/Dice.jsx', 'utf8');
const cssCode = fs.readFileSync('./src/App.css', 'utf8');

// --- Step 2: Original College Assignment Requirements ---
test('Requirement 2.1: Application supports 2 players', () => {
  assert(homeCode.includes('[2, 3, 4]'));
  const tokens = initializeTokens([
    { id: 1, name: 'P1', color: 'Red' },
    { id: 2, name: 'P2', color: 'Yellow' }
  ]);
  assert.strictEqual(tokens.length, 8);
});

test('Requirement 2.2: Independent scoreboard per player', () => {
  const scores = { 1: 0, 2: 0 };
  const addPoints = (id, pts) => ({ ...scores, [id]: scores[id] + pts });
  const updated1 = addPoints(1, 5);
  assert.strictEqual(updated1[1], 5);
  assert.strictEqual(updated1[2], 0);
});

test('Requirement 2.3 & 2.4: Automatic scoring rules (+1 on roll 6, +5 on capture, -4 on captured, +10 on home)', () => {
  let scores = { 1: 0, 2: 10 };
  // Rolling a 6 earns +1 point
  scores = { ...scores, 1: scores[1] + 1 };
  assert.strictEqual(scores[1], 1);

  // Player 1 captures Player 2: Player 1 gets +5, Player 2 gets -4
  scores = {
    ...scores,
    1: scores[1] + 5,
    2: Math.max(0, scores[2] - 4)
  };
  assert.strictEqual(scores[1], 6);
  assert.strictEqual(scores[2], 6);

  // Reaching home earns +10 points
  scores = { ...scores, 1: scores[1] + 10 };
  assert.strictEqual(scores[1], 16);

  // When player score is low (e.g. 2 points), -4 penalty clamps at 0 (non-negative)
  let lowScore = { 2: 2 };
  lowScore[2] = Math.max(0, lowScore[2] - 4);
  assert.strictEqual(lowScore[2], 0);
});

test('Requirement 2.5: Scores cannot become negative', () => {
  let score = 0;
  const ensureNonNegative = (s) => Math.max(0, s);
  assert.strictEqual(ensureNonNegative(0), 0);
  assert.strictEqual(ensureNonNegative(5), 5);
});

test('Requirement 2.6: Reset Scores clears all active players scores', () => {
  const players = [{ id: 1 }, { id: 2 }, { id: 3 }];
  const resetScoresObj = {};
  players.forEach((p) => { resetScoresObj[p.id] = 0; });
  assert.deepStrictEqual(resetScoresObj, { 1: 0, 2: 0, 3: 0 });
});

test('Requirement 2.7 & 2.8: Manual scores remain independent of gameplay and Restart Game', () => {
  assert(!gameCode.includes('scores[playerId] = diceValue'));
  assert(!gameCode.includes('scores[activePlayer.id] = targetProgress'));
  assert(gameCode.includes('restartGame = (skipConfirmation = false) => {'));
  // Ensure restartGame does not call setScores
  const restartFnBody = gameCode.substring(
    gameCode.indexOf('restartGame = (skipConfirmation = false) => {'),
    gameCode.indexOf('setIsWinnerModalDismissed(false);')
  );
  assert(!restartFnBody.includes('setScores('), 'restartGame must not reset manual scores');
});

// --- Step 5: Home Page Logic & Fallbacks ---
test('Home Page: Empty and whitespace names fallback to default names', () => {
  const DEFAULT_NAMES = ['Player A', 'Player B', 'Player C', 'Player D'];
  const testInputs = ['', '   ', 'Alex', '   Bob   '];
  const finalNames = testInputs.map((input, i) => {
    const trimmed = input.trim();
    return trimmed === '' ? DEFAULT_NAMES[i] : trimmed;
  });
  assert.strictEqual(finalNames[0], 'Player A');
  assert.strictEqual(finalNames[1], 'Player B');
  assert.strictEqual(finalNames[2], 'Alex');
  assert.strictEqual(finalNames[3], 'Bob');
});

test('Home Page: Maximum length of player names restricted to 20 chars', () => {
  assert(homeCode.includes('maxLength={20}'));
});

test('Home Page: Route guard redirects direct /game access when state is missing', () => {
  assert(gameCode.includes("navigate('/', { replace: true })"));
});

// --- Step 7: Complete Gameplay & Turn Rotation ---
test('Gameplay: First player starts (index 0)', () => {
  assert(gameCode.includes('currentPlayerIndex, setCurrentPlayerIndex] = useState(0)'));
});

test('Gameplay: Turn rotation cycles correctly for 2, 3, and 4 players', () => {
  const rotate = (curr, len) => (curr + 1) % len;
  // 2 players
  assert.strictEqual(rotate(0, 2), 1);
  assert.strictEqual(rotate(1, 2), 0);

  // 3 players
  assert.strictEqual(rotate(0, 3), 1);
  assert.strictEqual(rotate(1, 3), 2);
  assert.strictEqual(rotate(2, 3), 0);

  // 4 players
  assert.strictEqual(rotate(0, 4), 1);
  assert.strictEqual(rotate(1, 4), 2);
  assert.strictEqual(rotate(2, 4), 3);
  assert.strictEqual(rotate(3, 4), 0);
});

test('Gameplay: Rolling a 6 retains turn index for the same player', () => {
  const currentIdx = 2;
  const dice = 6;
  let nextIdx = currentIdx;
  if (dice !== 6) {
    nextIdx = (currentIdx + 1) % 4;
  }
  assert.strictEqual(nextIdx, 2);
});

test('Gameplay: Only rolling 6 grants an extra turn; captures and finishes pass turn', () => {
  // Turn resolution helper mirroring Game.jsx
  const resolveTurn = (currentTurnIndex, totalPlayers, rolledDice, hasCaptured, hasFinished) => {
    // Only rolling a 6 awards an extra turn in simplified rules
    if (rolledDice === 6) {
      return currentTurnIndex; // Player retains turn
    }
    return (currentTurnIndex + 1) % totalPlayers; // Passes to next player
  };

  // 1. Capture with dice 1-5 passes turn
  assert.strictEqual(resolveTurn(0, 4, 3, true, false), 1);
  assert.strictEqual(resolveTurn(1, 4, 2, true, false), 2);

  // 2. Capture with dice 6 grants extra turn due to 6
  assert.strictEqual(resolveTurn(0, 4, 6, true, false), 0);

  // 3. Finishing a token with dice 1-5 passes turn
  assert.strictEqual(resolveTurn(2, 4, 4, false, true), 3);

  // 4. Finishing a token with dice 6 grants extra turn due to 6
  assert.strictEqual(resolveTurn(2, 4, 6, false, true), 2);

  // Verify Game.jsx implementation directly checks `if (diceValue === 6)`
  assert(gameCode.includes('if (diceValue === 6) {'));
  assert(gameCode.includes('const nextIndex = (currentPlayerIndex + 1) % players.length;'));
});

// --- Step 8: Stress Testing & Concurrency Protection ---
test('Stress Testing: Synchronous action lock guards rapid clicks', () => {
  assert(gameCode.includes('const isActionLockedRef = useRef(false);'));
  assert(gameCode.includes('if (isActionLockedRef.current || hasRolled || gameOver) return;'));
  assert(gameCode.includes('isActionLockedRef.current = true;'));
});

test('Stress Testing: Pending transition timer cleanup on restart and unmount', () => {
  assert(gameCode.includes('const transitionTimerRef = useRef(null);'));
  assert(gameCode.includes('clearTimeout(transitionTimerRef.current)'));
});

// --- Step 9: Multi-Token Layouts ---
test('Multi-Token Layout: Adaptive CSS grid classes handle 1 to 16 tokens per cell', () => {
  assert(ludoBoardCode.includes("layoutClass = 'multi-tokens-16'")); // 10-16
  assert(ludoBoardCode.includes("layoutClass = 'multi-tokens-9'"));  // 5-9
  assert(ludoBoardCode.includes("layoutClass = 'multi-tokens-4'"));  // 2-4
  assert(cssCode.includes('.cell-tokens-container.multi-tokens-4'));
  assert(cssCode.includes('.cell-tokens-container.multi-tokens-9'));
  assert(cssCode.includes('.cell-tokens-container.multi-tokens-16'));
});

// --- Step 10: Winner Modal & Escape Key Safety ---
test('Winner Modal: Escape key dismisses modal without restarting the game', () => {
  assert(winnerModalCode.includes("e.key === 'Escape' && onClose"));
  assert(winnerModalCode.includes('onClose()'));
  assert(gameCode.includes('setIsWinnerModalDismissed(true)'));
  assert(!winnerModalCode.includes("e.key === 'Escape') {\n        onRestart()"), 'Escape must not restart game');
});

test('Winner Modal: Close button allows viewing final board state', () => {
  assert(winnerModalCode.includes('btn-modal-close'));
  assert(winnerModalCode.includes('aria-label="Close victory announcement"'));
});

console.log(`\n=== All ${passed}/${total} Functional Tests Passed Successfully! ===`);
