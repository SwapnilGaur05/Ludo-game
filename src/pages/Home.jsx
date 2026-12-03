import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// Traditional Ludo colors mapped by player count
const COLOR_CONFIG = {
  2: [
    { name: 'Red', hex: '#d32f2f' },
    { name: 'Yellow', hex: '#fbc02d' }
  ],
  3: [
    { name: 'Red', hex: '#d32f2f' },
    { name: 'Green', hex: '#388e3c' },
    { name: 'Yellow', hex: '#fbc02d' }
  ],
  4: [
    { name: 'Red', hex: '#d32f2f' },
    { name: 'Green', hex: '#388e3c' },
    { name: 'Yellow', hex: '#fbc02d' },
    { name: 'Blue', hex: '#1976d2' }
  ]
};

const DEFAULT_NAMES = ['Player A', 'Player B', 'Player C', 'Player D'];

function Home() {
  const navigate = useNavigate();
  const [playerCount, setPlayerCount] = useState(4);
  const [customNames, setCustomNames] = useState(['', '', '', '']);

  const handleNameChange = (index, value) => {
    const updated = [...customNames];
    updated[index] = value;
    setCustomNames(updated);
  };

  const handleStartGame = (e) => {
    e.preventDefault();
    const activeColors = COLOR_CONFIG[playerCount];

    const players = activeColors.map((colorObj, i) => {
      const trimmed = customNames[i].trim();
      return {
        id: i + 1,
        name: trimmed || DEFAULT_NAMES[i],
        color: colorObj.name,
        colorHex: colorObj.hex
      };
    });

    navigate('/game', {
      state: { players, playerCount }
    });
  };

  const currentColors = COLOR_CONFIG[playerCount];

  return (
    <div className="home-container">
      <div className="header-section">
        <div className="logo-wrapper">
          <div className="ludo-logo">
            <span className="logo-box red"></span>
            <span className="logo-box green"></span>
            <span className="logo-box yellow"></span>
            <span className="logo-box blue"></span>
          </div>
          <h1>Ludo Game</h1>
        </div>
        <p className="subtitle">Welcome! Set up players to start the game.</p>
      </div>

      <form onSubmit={handleStartGame}>
        <div className="selection-section">
          <div className="section-label-row">
            <span className="section-label">Select Number of Players:</span>
            <span className="selected-count-badge">{playerCount} Players Selected</span>
          </div>
          <div className="player-count-buttons">
            {[2, 3, 4].map((count) => (
              <button
                key={count}
                type="button"
                className={`count-btn ${playerCount === count ? 'active' : ''}`}
                onClick={() => setPlayerCount(count)}
                aria-pressed={playerCount === count}
              >
                {count} Players
              </button>
            ))}
          </div>
        </div>

        <div className="selection-section">
          <span className="section-label">Player Names &amp; Colours:</span>
          <div className="player-input-list">
            {currentColors.map((colorObj, index) => (
              <div key={index} className="player-input-row">
                <span
                  className="color-circle"
                  style={{ backgroundColor: colorObj.hex }}
                  title={`${colorObj.name} token`}
                ></span>
                <label
                  htmlFor={`player-input-${index}`}
                  className="player-input-label"
                  title={`${DEFAULT_NAMES[index]} (${colorObj.name})`}
                >
                  {DEFAULT_NAMES[index]} ({colorObj.name}):
                </label>
                <input
                  id={`player-input-${index}`}
                  type="text"
                  placeholder={`e.g. ${DEFAULT_NAMES[index]}`}
                  value={customNames[index]}
                  onChange={(e) => handleNameChange(index, e.target.value)}
                  maxLength={20}
                  className="player-name-field"
                />
              </div>
            ))}
          </div>
        </div>

        <button type="submit" className="btn-primary">
          Start Game
        </button>
      </form>

      <section className="how-to-play">
        <h3>How to Play</h3>
        <ol>
          <li>Choose the number of players (2, 3, or 4).</li>
          <li>Enter custom names if desired, or keep the default names.</li>
          <li>Colours are assigned automatically based on traditional Ludo rules.</li>
          <li>Click &quot;Start Game&quot; to begin playing and tracking scores.</li>
        </ol>
      </section>
    </div>
  );
}

export default Home;
