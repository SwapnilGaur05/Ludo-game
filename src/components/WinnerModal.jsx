import { useEffect, useRef } from 'react';

function WinnerModal({ winner, onRestart, onBackToHome, onClose }) {
  const restartButtonRef = useRef(null);

  useEffect(() => {
    if (restartButtonRef.current) restartButtonRef.current.focus();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && onClose) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!winner) return null;

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="winner-title"
    >
      <div className="winner-modal-card">
        {onClose && (
          <button
            type="button"
            className="btn-modal-close"
            onClick={onClose}
            title="Dismiss announcement to view final board"
            aria-label="Close victory announcement"
          >
            &times;
          </button>
        )}

        <div className="trophy-icon" aria-hidden="true">&#127942;</div>
        <h2 id="winner-title">Congratulations!</h2>

        <div className="winner-player-info">
          <span className="color-circle" style={{ backgroundColor: winner.colorHex }}></span>
          <span className="winner-name">
            <strong>{winner.name}</strong> ({winner.color}) Wins!
          </span>
        </div>

        <p className="winner-message">All 4 tokens have successfully reached home!</p>
        <div className="winner-stats-badge">Finished Tokens: <strong>4/4</strong></div>

        <div className="modal-actions">
          <button
            ref={restartButtonRef}
            type="button"
            className="btn-modal-restart"
            onClick={onRestart}
          >
            Restart Game
          </button>
          <button
            type="button"
            className="btn-modal-home"
            onClick={onBackToHome}
          >
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}

export default WinnerModal;
