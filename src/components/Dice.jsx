const DOT_MAP = {
  1: [5],
  2: [1, 9],
  3: [1, 5, 9],
  4: [1, 3, 7, 9],
  5: [1, 3, 5, 7, 9],
  6: [1, 3, 4, 6, 7, 9]
};

function Dice({
  diceValue,
  onRollDice,
  hasRolled,
  currentPlayer,
  finishedCounts,
  gameOver
}) {
  const activeDots = DOT_MAP[diceValue] || [5];

  return (
    <div className="dice-container" role="region" aria-label="Dice and Turn Controls">
      <div className="turn-indicator">
        <span
          className="color-circle"
          style={{ backgroundColor: currentPlayer.colorHex }}
        ></span>
        <span className="turn-text">
          Current Turn: <strong>{currentPlayer.name}</strong> ({currentPlayer.color})
        </span>
      </div>

      <div className="dice-display-area">
        <div className="dice-face" title={`Dice showing ${diceValue}`}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((pos) => (
            <span
              key={pos}
              className={`dice-dot-cell ${activeDots.includes(pos) ? 'has-dot' : ''}`}
            ></span>
          ))}
        </div>
      </div>

      <div className="dice-controls">
        <button
          type="button"
          className="btn-roll-dice"
          onClick={onRollDice}
          disabled={hasRolled || gameOver}
          aria-label={
            gameOver
              ? 'Game is finished'
              : hasRolled
              ? 'Select a highlighted token to move'
              : `Roll Dice for ${currentPlayer.name}`
          }
        >
          {gameOver ? 'Game Finished' : hasRolled ? 'Select a Token' : 'Roll Dice'}
        </button>
      </div>

      {finishedCounts && (
        <div className="finished-tokens-tracker" title="Finished tokens per player">
          {Object.entries(finishedCounts).map(([color, count]) => (
            <span key={color} className="finished-pill">
              {color}: {count}/4 Home
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export default Dice;
