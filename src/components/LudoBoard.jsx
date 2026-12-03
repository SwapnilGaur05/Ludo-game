import {
  SHARED_PATH,
  HOME_LANES,
  SAFE_CELLS,
  START_POSITIONS,
  BOARD_COLORS
} from '../boardConfig.js';
import { getTokenPosition } from '../gameLogic.js';

function LudoBoard({ players, tokens = [], movableTokenIds = [], onTokenClick }) {
  // Precompute visual board positions for tokens in active motion (progress 0 to 55)
  const tokensOnBoard = tokens
    .filter((t) => t.progress >= 0 && t.progress <= 55)
    .map((t) => ({ ...t, position: getTokenPosition(t) }));

  const getTokensAtCell = (row, col) => {
    return tokensOnBoard.filter((t) => t.position.row === row && t.position.col === col);
  };

  const isSafeCell = (row, col) => {
    return SAFE_CELLS.some((c) => c.row === row && c.col === col);
  };

  const getStartCellColor = (row, col) => {
    for (const [color, pos] of Object.entries(START_POSITIONS)) {
      if (pos.row === row && pos.col === col) return color;
    }
    return null;
  };

  // Render a corner home with 4 circular pockets
  const renderHome = (colorName, gridAreaClass) => {
    const hex = BOARD_COLORS[colorName];

    return (
      <div className={`ludo-home ${gridAreaClass}`} style={{ backgroundColor: hex }}>
        <div className="home-inner-box">
          {[0, 1, 2, 3].map((pocketIndex) => {
            const token = tokens.find(
              (t) => t.playerColor === colorName && t.tokenIndex === pocketIndex
            );
            const isTokenInPocket = token && token.progress === -1;
            const isMovable = token && movableTokenIds.includes(token.id);

            return (
              <div key={pocketIndex} className="token-pocket">
                {isTokenInPocket && (
                  <button
                    type="button"
                    className={`ludo-token ${isMovable ? 'movable-token' : ''}`}
                    style={{ backgroundColor: hex }}
                    onClick={() => isMovable && onTokenClick(token.id)}
                    disabled={!isMovable}
                    title={`${colorName} Token ${pocketIndex + 1}${isMovable ? ' (Click to move)' : ''}`}
                    aria-label={`Select ${colorName} Token ${pocketIndex + 1}`}
                  >
                    <span className="token-inner-dot"></span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Render finished tokens inside a center triangle
  const renderFinishedTokens = (colorName) => {
    const finishedTokens = tokens.filter(
      (t) => t.playerColor === colorName && t.progress === 56
    );
    if (finishedTokens.length === 0) return null;

    return (
      <div className="finished-tokens-group" title={`${finishedTokens.length} ${colorName} token(s) finished`}>
        {finishedTokens.map((t) => (
          <span key={t.id} className="mini-finished-token" title={`${colorName} Token Finished`}>
            &#10003;
          </span>
        ))}
      </div>
    );
  };

  // Render tokens on a cell (adaptive grid: 1 to 16 tokens)
  const renderCellTokens = (cellTokens) => {
    if (cellTokens.length === 0) return null;

    const count = cellTokens.length;
    let layoutClass = 'single-token';
    if (count > 9) {
      layoutClass = 'multi-tokens-16';
    } else if (count > 4) {
      layoutClass = 'multi-tokens-9';
    } else if (count > 1) {
      layoutClass = 'multi-tokens-4';
    }

    return (
      <div className={`cell-tokens-container ${layoutClass}`} title={`${count} token(s) on this cell`}>
        {cellTokens.map((token) => {
          const isMovable = movableTokenIds.includes(token.id);
          const hex = BOARD_COLORS[token.playerColor];

          return (
            <button
              key={token.id}
              type="button"
              className={`ludo-token ${isMovable ? 'movable-token' : ''}`}
              style={{ backgroundColor: hex }}
              onClick={() => isMovable && onTokenClick(token.id)}
              disabled={!isMovable}
              title={`${token.playerColor} Token ${token.tokenIndex + 1}${isMovable ? ' (Click to move)' : ''}`}
              aria-label={`Select ${token.playerColor} Token ${token.tokenIndex + 1}`}
            >
              <span className="token-inner-dot"></span>
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div className="ludo-board-wrapper">
      <div className="ludo-board" role="region" aria-label="15 by 15 Ludo Board">
        {/* Four Corner Homes (6x6 each) */}
        {renderHome('Red', 'home-red')}
        {renderHome('Green', 'home-green')}
        {renderHome('Blue', 'home-blue')}
        {renderHome('Yellow', 'home-yellow')}

        {/* Center 3x3 Goal Area */}
        <div className="center-goal">
          <div className="triangle triangle-green" title="Green Goal">{renderFinishedTokens('Green')}</div>
          <div className="triangle triangle-yellow" title="Yellow Goal">{renderFinishedTokens('Yellow')}</div>
          <div className="triangle triangle-blue" title="Blue Goal">{renderFinishedTokens('Blue')}</div>
          <div className="triangle triangle-red" title="Red Goal">{renderFinishedTokens('Red')}</div>
        </div>

        {/* 52 Shared Path Movement Cells */}
        {SHARED_PATH.map((cell, index) => {
          const startColor = getStartCellColor(cell.row, cell.col);
          const safe = isSafeCell(cell.row, cell.col);
          const isColoredStart = startColor !== null;
          const cellTokens = getTokensAtCell(cell.row, cell.col);

          return (
            <div
              key={`path-${index}`}
              className={`board-cell ${isColoredStart ? 'start-cell' : ''} ${safe ? 'safe-cell' : ''}`}
              style={{
                gridRow: cell.row + 1,
                gridColumn: cell.col + 1,
                backgroundColor: isColoredStart ? BOARD_COLORS[startColor] : '#ffffff'
              }}
              title={`Cell ${index} (${cell.row}, ${cell.col})`}
            >
              {safe && cellTokens.length === 0 && (
                <span className={`star-icon ${isColoredStart ? 'white-star' : ''}`}>&#9733;</span>
              )}
              {renderCellTokens(cellTokens)}
            </div>
          );
        })}

        {/* Four Colored Home Lanes (5 cells each) */}
        {Object.entries(HOME_LANES).map(([colorName, cells]) =>
          cells.map((cell, index) => {
            const cellTokens = getTokensAtCell(cell.row, cell.col);
            return (
              <div
                key={`lane-${colorName}-${index}`}
                className="board-cell home-lane-cell"
                style={{
                  gridRow: cell.row + 1,
                  gridColumn: cell.col + 1,
                  backgroundColor: BOARD_COLORS[colorName]
                }}
                title={`${colorName} Home Lane ${index + 1}`}
              >
                {renderCellTokens(cellTokens)}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default LudoBoard;
