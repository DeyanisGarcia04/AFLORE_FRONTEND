// SessionWarningModal.jsx
import React, { useEffect, useState } from 'react';
import { useInactivity } from './InactivityContext';
import './SessionWarningModal.css';

const SessionWarningModal = () => {
  const { isWarningActive, handleStayLoggedIn, handleLogout } = useInactivity();
  const [secondsLeft, setSecondsLeft] = useState(300); // 5 minutos en segundos

  useEffect(() => {
    if (!isWarningActive) return;

    const timer = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleLogout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isWarningActive, handleLogout]);

  if (!isWarningActive) return null;

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;

  return (
    <div className="modal-backdrop">
      <div className="session-warning-modal">
        <h2>Sesión por expirar</h2>
        <p>
          Su sesión está inactiva y se cerrará en 
          <strong> {minutes}:{seconds < 10 ? '0' : ''}{seconds}</strong>
        </p>
        <div className="modal-actions">
          <button onClick={handleStayLoggedIn}>Mantener sesión</button>
          <button onClick={handleLogout}>Cerrar sesión</button>
        </div>
      </div>
    </div>
  );
};

export default SessionWarningModal;