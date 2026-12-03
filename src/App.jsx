import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Game from './pages/Game.jsx';
import './App.css';

// Main application component managing the page routes
function App() {
  return (
    <BrowserRouter>
      <div className="app-container">
        <Routes>
          {/* Route for player selection */}
          <Route path="/" element={<Home />} />

          {/* Route for the main game */}
          <Route path="/game" element={<Game />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
