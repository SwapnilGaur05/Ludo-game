import assert from 'node:assert';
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
import {
  SHARED_PATH,
  SAFE_CELLS,
  HOME_LANES,
  START_POSITIONS
} from '../src/boardConfig.js';

console.log('=== Running Phase 9 Comprehensive Game Logic Tests ===\n');

let passedCount = 0;
let totalCount = 0;

function runTest(name, fn) {
  totalCount++;
  try {
    fn();
    passedCount++;
    console.log(`  [PASS] ${name}`);
  } catch (err) {
    console.error(`  [FAIL] ${name}:`, err.message);
    throw err;
  }
}

const twoPlayers = [
  { id: 1, name: 'Alice', color: 'Red', colorHex: '#d32f2f' },
  { id: 2, name: 'Bob', color: 'Yellow', colorHex: '#fbc02d' }
];

const threePlayers = [
  { id: 1, name: 'Alice', color: 'Red', colorHex: '#d32f2f' },
  { id: 2, name: 'Bob', color: 'Green', colorHex: '#388e3c' },
  { id: 3, name: 'Charlie', color: 'Yellow', colorHex: '#fbc02d' }
];

const fourPlayers = [
  { id: 1, name: 'Alice', color: 'Red', colorHex: '#d32f2f' },
  { id: 2, name: 'Bob', color: 'Green', colorHex: '#388e3c' },
  { id: 3, name: 'Charlie', color: 'Yellow', colorHex: '#fbc02d' },
  { id: 4, name: 'Diana', color: 'Blue', colorHex: '#1976d2' }
];

// --- 1. Token Initialization ---
runTest('Token Initialization: 2 players produce exactly 8 tokens', () => {
  const tokens = initializeTokens(twoPlayers);
  assert.strictEqual(tokens.length, 8);
});

runTest('Token Initialization: 3 players produce exactly 12 tokens', () => {
  const tokens = initializeTokens(threePlayers);
  assert.strictEqual(tokens.length, 12);
});

runTest('Token Initialization: 4 players produce exactly 16 tokens', () => {
  const tokens = initializeTokens(fourPlayers);
  assert.strictEqual(tokens.length, 16);
});

runTest('Token Initialization: Every token has a unique ID and starts at progress -1', () => {
  const tokens = initializeTokens(fourPlayers);
  const ids = new Set();
  tokens.forEach((t) => {
    assert.strictEqual(t.progress, -1);
    assert(!ids.has(t.id), `Duplicate token ID found: ${t.id}`);
    ids.add(t.id);
  });
  assert.strictEqual(ids.size, 16);
});

// --- 2. Token Entry ---
runTest('Token Entry: Rolls 1 to 5 cannot release a token from home (progress -1)', () => {
  const token = { id: 'Red-0', playerId: 1, playerColor: 'Red', tokenIndex: 0, progress: -1 };
  for (let dice = 1; dice <= 5; dice++) {
    assert.strictEqual(canTokenMove(token, dice), false);
    assert.strictEqual(calculateNewProgress(token.progress, dice), -1);
  }
});

runTest('Token Entry: Rolling 6 releases a token from home to starting cell (progress 0)', () => {
  const token = { id: 'Red-0', playerId: 1, playerColor: 'Red', tokenIndex: 0, progress: -1 };
  assert.strictEqual(canTokenMove(token, 6), true);
  assert.strictEqual(calculateNewProgress(token.progress, 6), 0);
});

// --- 3. Token Movement & Coordinates ---
runTest('Token Movement: Token advances by exact rolled dice value', () => {
  const token = { id: 'Red-0', playerId: 1, playerColor: 'Red', tokenIndex: 0, progress: 0 };
  for (let roll = 1; roll <= 6; roll++) {
    assert.strictEqual(calculateNewProgress(token.progress, roll), roll);
  }
});

runTest('Token Movement: All four starting offsets match traditional start cells', () => {
  assert.strictEqual(START_OFFSETS.Red, 0);
  assert.strictEqual(START_OFFSETS.Green, 13);
  assert.strictEqual(START_OFFSETS.Yellow, 26);
  assert.strictEqual(START_OFFSETS.Blue, 39);

  // Check progress 0 coordinates match starting positions in boardConfig
  fourPlayers.forEach((p) => {
    const t = { id: `${p.color}-0`, playerId: p.id, playerColor: p.color, tokenIndex: 0, progress: 0 };
    const pos = getTokenPosition(t);
    assert.strictEqual(pos.type, 'shared');
    assert.strictEqual(pos.row, START_POSITIONS[p.color].row);
    assert.strictEqual(pos.col, START_POSITIONS[p.color].col);
  });
});

runTest('Token Movement: Shared path wraparound calculation works correctly', () => {
  // Blue starts at 39. After 20 steps: (39 + 20) % 52 = 59 % 52 = 7
  const blueToken = { id: 'Blue-0', playerId: 4, playerColor: 'Blue', tokenIndex: 0, progress: 20 };
  const pos = getTokenPosition(blueToken);
  assert.strictEqual(pos.pathIndex, 7);
  assert.deepStrictEqual(pos, {
    row: SHARED_PATH[7].row,
    col: SHARED_PATH[7].col,
    type: 'shared',
    pathIndex: 7
  });
});

runTest('Token Movement: All four home lane transitions (progress 50 to 51) are correct', () => {
  fourPlayers.forEach((p) => {
    const atSharedEnd = { id: `${p.color}-0`, playerId: p.id, playerColor: p.color, tokenIndex: 0, progress: 50 };
    const inHomeLane = { id: `${p.color}-0`, playerId: p.id, playerColor: p.color, tokenIndex: 0, progress: 51 };

    const posShared = getTokenPosition(atSharedEnd);
    const posLane = getTokenPosition(inHomeLane);

    assert.strictEqual(posShared.type, 'shared');
    assert.strictEqual(posLane.type, 'home_lane');
    assert.strictEqual(posLane.laneIndex, 0);
    assert.strictEqual(posLane.row, HOME_LANES[p.color][0].row);
    assert.strictEqual(posLane.col, HOME_LANES[p.color][0].col);
  });
});

runTest('Token Movement: Finished tokens (progress 56) cannot move', () => {
  const finishedToken = { id: 'Red-0', playerId: 1, playerColor: 'Red', tokenIndex: 0, progress: 56 };
  for (let roll = 1; roll <= 6; roll++) {
    assert.strictEqual(canTokenMove(finishedToken, roll), false);
    assert.strictEqual(calculateNewProgress(finishedToken.progress, roll), 56);
  }
});

runTest('Token Movement: Invalid overshooting moves past progress 56 are rejected', () => {
  const nearEndToken = { id: 'Red-0', playerId: 1, playerColor: 'Red', tokenIndex: 0, progress: 53 };
  // Needs 3 to finish. Rolls 4, 5, 6 should be rejected
  assert.strictEqual(canTokenMove(nearEndToken, 4), false);
  assert.strictEqual(canTokenMove(nearEndToken, 5), false);
  assert.strictEqual(canTokenMove(nearEndToken, 6), false);

  // Exact roll of 3 must be valid
  assert.strictEqual(canTokenMove(nearEndToken, 3), true);
  assert.strictEqual(calculateNewProgress(nearEndToken.progress, 3), 56);
});

// --- 4. Capture Logic ---
runTest('Capture Logic: Opponent tokens on unsafe cells are captured', () => {
  const redAttacker = { id: 'Red-0', playerId: 1, playerColor: 'Red', tokenIndex: 0, progress: 2 };
  // Land on progress 5 (path index 5). Cell (5, 6) is unsafe
  assert(!isSafeCell(SHARED_PATH[5].row, SHARED_PATH[5].col));

  // Green opponent token at path index 5 (start offset 13 + progress 44 = 57 % 52 = 5)
  const greenVictim = { id: 'Green-0', playerId: 2, playerColor: 'Green', tokenIndex: 0, progress: 44 };
  const captured = checkCapture(redAttacker, 5, [redAttacker, greenVictim]);

  assert.strictEqual(captured.length, 1);
  assert.strictEqual(captured[0].id, 'Green-0');
});

runTest('Capture Logic: Opponent tokens on safe cells are protected', () => {
  const redAttacker = { id: 'Red-0', playerId: 1, playerColor: 'Red', tokenIndex: 0, progress: 0 };
  // Cell (6, 1) is Red start (index 0), which is a safe cell
  assert(isSafeCell(SHARED_PATH[0].row, SHARED_PATH[0].col));

  // Blue opponent at index 0 (start 39 + 13 = 52 % 52 = 0)
  const blueOnSafe = { id: 'Blue-0', playerId: 4, playerColor: 'Blue', tokenIndex: 0, progress: 13 };
  const captured = checkCapture(redAttacker, 0, [redAttacker, blueOnSafe]);

  assert.strictEqual(captured.length, 0);
});

runTest('Capture Logic: Same-player tokens occupying the same cell are not captured', () => {
  const red1 = { id: 'Red-0', playerId: 1, playerColor: 'Red', tokenIndex: 0, progress: 2 };
  const red2 = { id: 'Red-1', playerId: 1, playerColor: 'Red', tokenIndex: 1, progress: 5 };
  const captured = checkCapture(red1, 5, [red1, red2]);

  assert.strictEqual(captured.length, 0);
});

runTest('Capture Logic: Opponent tokens inside home (progress -1) cannot be captured', () => {
  const redAttacker = { id: 'Red-0', playerId: 1, playerColor: 'Red', tokenIndex: 0, progress: 0 };
  const opponentInHome = { id: 'Yellow-0', playerId: 3, playerColor: 'Yellow', tokenIndex: 0, progress: -1 };
  const captured = checkCapture(redAttacker, 5, [redAttacker, opponentInHome]);

  assert.strictEqual(captured.length, 0);
});

runTest('Capture Logic: Opponent tokens inside home lanes (51 to 55) cannot be captured', () => {
  const redAttacker = { id: 'Red-0', playerId: 1, playerColor: 'Red', tokenIndex: 0, progress: 10 };
  const opponentInHomeLane = { id: 'Yellow-0', playerId: 3, playerColor: 'Yellow', tokenIndex: 0, progress: 53 };
  const captured = checkCapture(redAttacker, 15, [redAttacker, opponentInHomeLane]);

  assert.strictEqual(captured.length, 0);
});

runTest('Capture Logic: Finished opponent tokens (progress 56) cannot be captured', () => {
  const redAttacker = { id: 'Red-0', playerId: 1, playerColor: 'Red', tokenIndex: 0, progress: 10 };
  const finishedOpponent = { id: 'Green-0', playerId: 2, playerColor: 'Green', tokenIndex: 0, progress: 56 };
  const captured = checkCapture(redAttacker, 15, [redAttacker, finishedOpponent]);

  assert.strictEqual(captured.length, 0);
});

runTest('Capture Logic: Multiple opponent tokens on an unsafe cell are captured', () => {
  const redAttacker = { id: 'Red-0', playerId: 1, playerColor: 'Red', tokenIndex: 0, progress: 2 };
  // Target index = 5 (unsafe)
  // Two opponents at index 5:
  const green1 = { id: 'Green-0', playerId: 2, playerColor: 'Green', tokenIndex: 0, progress: 44 }; // (13 + 44) % 52 = 5
  const yellow1 = { id: 'Yellow-0', playerId: 3, playerColor: 'Yellow', tokenIndex: 0, progress: 31 }; // (26 + 31) % 52 = 5
  const captured = checkCapture(redAttacker, 5, [redAttacker, green1, yellow1]);

  assert.strictEqual(captured.length, 2);
  const capturedIds = captured.map((c) => c.id);
  assert(capturedIds.includes('Green-0'));
  assert(capturedIds.includes('Yellow-0'));
});

// --- 5. Winner Detection ---
runTest('Winner Detection: Zero finished tokens does not trigger victory', () => {
  const tokens = initializeTokens(fourPlayers);
  assert.strictEqual(getFinishedCount(tokens, 'Red'), 0);
  assert.strictEqual(hasPlayerWon(tokens, 'Red'), false);
});

runTest('Winner Detection: Three finished tokens does not trigger victory', () => {
  const tokens = [
    { id: 'Red-0', playerColor: 'Red', progress: 56 },
    { id: 'Red-1', playerColor: 'Red', progress: 56 },
    { id: 'Red-2', playerColor: 'Red', progress: 56 },
    { id: 'Red-3', playerColor: 'Red', progress: 54 }
  ];
  assert.strictEqual(getFinishedCount(tokens, 'Red'), 3);
  assert.strictEqual(hasPlayerWon(tokens, 'Red'), false);
});

runTest('Winner Detection: Exactly four finished tokens triggers victory', () => {
  const tokens = [
    { id: 'Red-0', playerColor: 'Red', progress: 56 },
    { id: 'Red-1', playerColor: 'Red', progress: 56 },
    { id: 'Red-2', playerColor: 'Red', progress: 56 },
    { id: 'Red-3', playerColor: 'Red', progress: 56 }
  ];
  assert.strictEqual(getFinishedCount(tokens, 'Red'), 4);
  assert.strictEqual(hasPlayerWon(tokens, 'Red'), true);
});

runTest('Winner Detection: Other players finished tokens do not affect winner detection', () => {
  const tokens = [
    { id: 'Red-0', playerColor: 'Red', progress: 56 },
    { id: 'Red-1', playerColor: 'Red', progress: 56 },
    { id: 'Green-0', playerColor: 'Green', progress: 56 },
    { id: 'Green-1', playerColor: 'Green', progress: 56 },
    { id: 'Green-2', playerColor: 'Green', progress: 56 },
    { id: 'Green-3', playerColor: 'Green', progress: 56 }
  ];
  assert.strictEqual(hasPlayerWon(tokens, 'Red'), false);
  assert.strictEqual(hasPlayerWon(tokens, 'Green'), true);
});

// --- 6. Board Configuration Checks ---
runTest('Board Config: Exactly 52 unique coordinates, all inside 15x15 board (0 to 14)', () => {
  assert.strictEqual(SHARED_PATH.length, 52);
  const coords = new Set();
  SHARED_PATH.forEach((cell, idx) => {
    assert(cell.row >= 0 && cell.row <= 14, `Row out of bounds at index ${idx}`);
    assert(cell.col >= 0 && cell.col <= 14, `Col out of bounds at index ${idx}`);
    const key = `${cell.row},${cell.col}`;
    assert(!coords.has(key), `Duplicate shared coordinate: ${key}`);
    coords.add(key);
  });
  assert.strictEqual(coords.size, 52);
});

runTest('Board Config: Exactly 5 home lane cells per color, disjoint from shared path', () => {
  const sharedSet = new Set(SHARED_PATH.map((c) => `${c.row},${c.col}`));
  ['Red', 'Green', 'Yellow', 'Blue'].forEach((color) => {
    assert.strictEqual(HOME_LANES[color].length, 5);
    HOME_LANES[color].forEach((cell) => {
      assert(cell.row >= 0 && cell.row <= 14);
      assert(cell.col >= 0 && cell.col <= 14);
      assert(!sharedSet.has(`${cell.row},${cell.col}`), `Overlap between home lane and shared path at (${cell.row},${cell.col})`);
    });
  });
});

runTest('Board Config: Safe cells are exactly 8 coordinates, all on shared path', () => {
  assert.strictEqual(SAFE_CELLS.length, 8);
  const sharedSet = new Set(SHARED_PATH.map((c) => `${c.row},${c.col}`));
  SAFE_CELLS.forEach((safe) => {
    assert(sharedSet.has(`${safe.row},${safe.col}`), `Safe cell (${safe.row},${safe.col}) must be on shared path`);
  });
});

console.log(`\n=== All ${passedCount}/${totalCount} Unit Tests Passed Successfully! ===`);
