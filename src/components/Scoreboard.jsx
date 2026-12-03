function Scoreboard({
  players,
  scores,
  resetScores,
  currentPlayerIndex,
  finishedCounts
}) {
  return (
    <div className="scoreboard-container">
      <div className="scoreboard-header">
        <h3>Scoreboard</h3>
      </div>

      <div className="score-cards-row">
        {players.map((player, index) => {
          const isCurrentTurn = index === currentPlayerIndex;
          const homeCount = finishedCounts ? finishedCounts[player.color] || 0 : 0;

          const activeCardStyle = isCurrentTurn
            ? { borderColor: player.colorHex, boxShadow: `0 0 0 1.5px ${player.colorHex}` }
            : undefined;

          const turnBadgeStyle = isCurrentTurn
            ? { color: player.colorHex, borderColor: player.colorHex, backgroundColor: '#ffffff' }
            : undefined;

          return (
            <div
              key={player.id}
              className={`player-score-card ${isCurrentTurn ? 'active-turn-card' : ''}`}
              style={activeCardStyle}
            >
              <div className="card-top">
                <span
                  className="color-circle"
                  style={{ backgroundColor: player.colorHex }}
                  title={`${player.color} player`}
                ></span>
                <span className="player-card-name" title={player.name}>
                  {player.name}
                </span>
              </div>

              {isCurrentTurn && (
                <span className="turn-badge" style={turnBadgeStyle}>
                  Active Turn
                </span>
              )}

              <span className="tokens-home-badge">
                Home: {homeCount}/4
              </span>

              <div className="score-number">
                {scores[player.id] !== undefined ? scores[player.id] : 0}
              </div>

              <div className="score-label">PTS</div>
            </div>
          );
        })}
      </div>

      <div className="reset-container">
        <button
          type="button"
          className="btn-reset"
          onClick={resetScores}
          title="Reset scores back to 0"
        >
          Reset Scores
        </button>
      </div>
    </div>
  );
}

export default Scoreboard;
