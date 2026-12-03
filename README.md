# Ludo Game

A responsive, beginner-friendly multiplayer Ludo game and scoreboard built with **React**, **Vite**, and plain **CSS**. Designed specifically for a college mini-project with clear, readable code and simple state management using standard React hooks.

---

## Screenshots

### 1. Player Setup & Selection Page
Select 2, 3, or 4 players with custom names and traditional Ludo color assignments.

![Player Selection Screen](screenshots/home-preview.png)

---

### 2. Traditional 15x15 Ludo Board & Interactive Scoreboard
Includes automatic gameplay points scoreboard (`+1` on rolling 6, `+5` on capturing, `-4` when captured, `+10` on reaching home), 3D animated dice, turn indicators, and token home yard positions.

![Ludo Board and Scoreboard](screenshots/game-board.png)

---

## Features

- **Multiplayer Support**: Configure 2, 3, or 4 players with customized names and traditional colors (Red, Green, Yellow, Blue).
- **Automatic Gameplay Scoreboard**:
  - Automatically awards points during gameplay:
    - **+1 Point**: Rolling a 6.
    - **+5 Points**: Capturing an opponent token.
    - **-4 Points**: When a player's token is captured by an opponent (clamped at 0).
    - **+10 Points**: Bringing a token into the home goal.
  - `Reset Scores` button to reset score tallies to 0 at any time.
- **Traditional 15x15 Board Grid**:
  - CSS Grid-based board matching authentic Ludo specifications.
  - 4 corner home yards with 4 token pockets each.
  - 52-cell circular shared movement track.
  - 8 safe cells (4 starting positions + 4 shield star cells).
  - 4 dedicated 5-cell colored home lanes leading to the center goal.
- **Realistic Game Rules**:
  - Roll a **6** to release tokens from home yards to the starting track cell.
  - Rolling a **6** grants an **extra turn**.
  - Move tokens forward along the 52 shared cells and into the colored home lane.
  - **Opponent Capturing**: Landing on an opponent token on an unsafe cell sends it back to its home pocket.
  - **Exact Finish**: Tokens require an exact roll to land in the center triangle (`progress: 56`).
- **Adaptive Multi-Token Display**:
  - Dynamically displays 1 to 16 tokens per cell without overflowing using adaptive grid sizing.
- **Victory Announcement**:
  - Accessible winner dialog displayed when all 4 tokens of a player reach the center goal.
  - Dismissible with close button or `Escape` key to inspect the final board layout.
- **Safe State & Race Condition Protections**:
  - Synchronous action lock to prevent rapid double-clicks on tokens and the roll button.
  - Safe timer cleanup preventing memory leaks upon unmounting or restarting.

---

## Tech Stack

- **Framework**: [React 18](https://react.dev/)
- **Bundler**: [Vite](https://vitejs.dev/)
- **Routing**: [React Router DOM v6](https://reactrouter.com/)
- **Styling**: Pure CSS (No Tailwind, Bootstrap, or UI component libraries)
- **State Management**: React Functional Components & standard Hooks (`useState`, `useEffect`, `useRef`)

---

## Project Structure

```
Ludo/
├── screenshots/                     # Preview images for documentation
│   ├── home-preview.png
│   └── game-board.png
├── tests/                           # Automated test suites
│   ├── gameLogic.test.js            # 26 unit tests for movement, capture, and rules
│   └── functional.test.js           # 18 functional requirement and stress tests
├── src/
│   ├── components/
│   │   ├── Dice.jsx                 # 3D animated CSS dice and roll trigger
│   │   ├── LudoBoard.jsx            # 15x15 CSS Grid traditional board & tokens
│   │   ├── Scoreboard.jsx           # Independent manual scoreboard (+1, -1, Reset)
│   │   └── WinnerModal.jsx          # Accessible victory modal dialog
│   ├── pages/
│   │   ├── Home.jsx                 # Player count selection & custom name inputs
│   │   └── Game.jsx                 # Game page, turn manager, and action controls
│   ├── boardConfig.js               # Board coordinates, safe cells, and home lanes
│   ├── gameLogic.js                 # Pure helper functions for movement & capture
│   ├── App.css                      # Traditional styling, responsive media queries
│   ├── App.jsx                      # Route definitions (/ and /game)
│   ├── index.css                    # Base CSS reset
│   └── main.jsx                     # Vite entry point
├── package.json
└── vite.config.js
```

---

## Getting Started

### Prerequisites

Ensure you have [Node.js](https://nodejs.org/) (v18 or higher recommended) installed on your system.

### Installation

1. Clone or download the repository to your local machine.
2. Open your terminal and navigate to the project directory:
   ```bash
   cd Ludo
   ```
3. Install the dependencies:
   ```bash
   npm install
   ```

### Running Locally

Start the Vite development server:
```bash
npm run dev
```
Open your browser and visit the local server URL (typically `http://localhost:5173`).

---

## Running Tests & Build

To run the automated test suite (44 automated tests):
```bash
node --test tests/gameLogic.test.js tests/functional.test.js
```

To create a production build:
```bash
npm run build
```
