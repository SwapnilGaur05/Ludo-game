import {
  SHARED_PATH,
  HOME_LANES,
  SAFE_CELLS,
  HOME_TOKEN_POSITIONS
} from './boardConfig.js';

// Starting offsets on the 52-cell shared circular path
export const START_OFFSETS = {
  Red: 0,
  Green: 13,
  Yellow: 26,
  Blue: 39
};

// Initialize 4 tokens for each active player with progress = -1 (inside home)
export function initializeTokens(players = []) {
  const tokens = [];
  players.forEach((player) => {
    for (let i = 0; i < 4; i++) {
      tokens.push({
        id: `${player.color}-${i}`,
        playerId: player.id,
        playerColor: player.color,
        tokenIndex: i, // 0 to 3 (pocket index in home)
        progress: -1   // -1 = home, 0 = start cell, 1..50 = shared path, 51..55 = home lane, 56 = finished
      });
    }
  });
  return tokens;
}

// Check if a single token can legally move given the current rolled dice value
export function canTokenMove(token, diceValue) {
  if (!token || typeof diceValue !== 'number') return false;
  // A token in home can only enter the board on a roll of 6
  if (token.progress === -1) return diceValue === 6;
  // Tokens on the board move forward up to exactly progress 56
  return token.progress >= 0 && token.progress + diceValue <= 56;
}

// Get array of token IDs that can legally move for the current player
export function getMovableTokenIds(tokens = [], currentPlayerId, diceValue) {
  return tokens
    .filter((t) => t.playerId === currentPlayerId && canTokenMove(t, diceValue))
    .map((t) => t.id);
}

// Calculate the new progress value for a token given the dice value
export function calculateNewProgress(currentProgress, diceValue) {
  if (currentProgress === -1 && diceValue === 6) return 0;
  if (currentProgress >= 0 && currentProgress + diceValue <= 56) {
    return currentProgress + diceValue;
  }
  return currentProgress;
}

// Determine if a given (row, col) coordinate is a safe cell
export function isSafeCell(row, col) {
  return SAFE_CELLS.some((cell) => cell.row === row && cell.col === col);
}

// Get the visual board position of a token
export function getTokenPosition(token) {
  const { playerColor, tokenIndex, progress } = token;

  // 1. Inside starting home pocket
  if (progress === -1) {
    const pocket = HOME_TOKEN_POSITIONS[playerColor][tokenIndex];
    return { row: pocket.row, col: pocket.col, type: 'home' };
  }

  // 2. On the 52-cell shared path (progress 0 to 50)
  if (progress <= 50) {
    const pathIndex = (START_OFFSETS[playerColor] + progress) % 52;
    const cell = SHARED_PATH[pathIndex];
    return { row: cell.row, col: cell.col, type: 'shared', pathIndex };
  }

  // 3. In the player's 5-cell colored home lane (progress 51 to 55)
  if (progress <= 55) {
    const laneIndex = progress - 51;
    const cell = HOME_LANES[playerColor][laneIndex];
    return { row: cell.row, col: cell.col, type: 'home_lane', laneIndex };
  }

  // 4. Finished goal (progress 56)
  return { type: 'goal', playerColor };
}

// Check if moving a token to targetProgress captures any opponent tokens
export function checkCapture(movedToken, targetProgress, allTokens = []) {
  // Captures only happen on the shared track (progress 0 to 50)
  if (targetProgress < 0 || targetProgress > 50) return [];

  const targetPathIndex = (START_OFFSETS[movedToken.playerColor] + targetProgress) % 52;
  const targetCell = SHARED_PATH[targetPathIndex];

  // Tokens on safe cells cannot be captured
  if (isSafeCell(targetCell.row, targetCell.col)) return [];

  // Find opponent tokens on the exact same shared path cell
  return allTokens.filter((other) => {
    if (other.playerColor === movedToken.playerColor || other.progress < 0 || other.progress > 50) {
      return false;
    }
    const otherPathIndex = (START_OFFSETS[other.playerColor] + other.progress) % 52;
    return otherPathIndex === targetPathIndex;
  });
}

// Calculate how many tokens of a specific color have finished (progress 56)
export function getFinishedCount(tokens = [], playerColor) {
  return tokens.filter((t) => t.playerColor === playerColor && t.progress === 56).length;
}

// Check if a player has won (all 4 tokens finished)
export function hasPlayerWon(tokens, playerColor) {
  return getFinishedCount(tokens, playerColor) === 4;
}
