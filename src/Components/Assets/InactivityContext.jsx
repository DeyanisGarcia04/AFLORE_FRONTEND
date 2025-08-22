// InactivityContext.jsx
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { API_BASE_URL } from '../../API/index';

const InactivityContext = createContext();

export const InactivityProvider = ({ children }) => {
  const [isWarningActive, setIsWarningActive] = useState(false);
  const [logoutTimer, setLogoutTimer] = useState(null);
  const [warningTimer, setWarningTimer] = useState(null);
  const [serverCheckInterval, setServerCheckInterval] = useState(null);
  
  const WARNING_TIME = 15 * 60 * 1000; 
  const LOGOUT_TIME = 5 * 60 * 1000;
  const SERVER_CHECK_INTERVAL = 10000; // 10 segundos

  const startTimers = () => {
    resetTimers();
    
    const warningTimerId = setTimeout(() => {
      setIsWarningActive(true);
      
      const logoutTimerId = setTimeout(() => {
        handleLogout();
      }, LOGOUT_TIME);
      
      setLogoutTimer(logoutTimerId);
    }, WARNING_TIME);
    
    setWarningTimer(warningTimerId);
  };

  const resetTimers = () => {
    if (warningTimer) clearTimeout(warningTimer);
    if (logoutTimer) clearTimeout(logoutTimer);
    setIsWarningActive(false);
  };

  const handleActivity = () => {
    resetTimers();
    startTimers();
  };

  const handleLogout = useCallback(() => {
    console.log("[InactivityProvider] Ejecutando logout automático");
    
    const auth = JSON.parse(localStorage.getItem('auth'));
    const token = auth?.token;
    
    console.log("Token encontrado:", token ? "Sí" : "No");
    
    if (token) {
      console.log("Enviando solicitud a /auth/token-expired");
      
      // Usar fetch directamente con URL completa
      fetch('http://localhost:8080/auth/token-expired', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        credentials: 'include'
      })
      .then(response => {
        console.log("Respuesta recibida - Estado:", response.status);
        return response.text();
      })
      .then(data => console.log("Contenido de la respuesta:", data))
      .catch(error => console.error("Error en la solicitud:", error));
    } else {
      console.warn("No se encontró token para enviar solicitud de token expirado");
    }
    
    localStorage.clear();
    console.log("LocalStorage limpiado, redirigiendo a login");
    window.location.href = '/login';
  }, []);

  const checkServerStatus = async () => {
    try {
      const response = await fetch('/egresados/health-check', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        cache: 'no-cache'
      });
      
      if (!response.ok) {
        console.error("Backend no responde - cerrando sesión");
        handleLogout();
      }
    } catch (error) {
      console.error("Error de conexión con backend - cerrando sesión", error);
      handleLogout();
    }
  };

  const startServerChecks = () => {
    // Verificar servidor inmediatamente al inicio
    checkServerStatus();
    
    // Configurar verificación periódica
    const intervalId = setInterval(checkServerStatus, SERVER_CHECK_INTERVAL);
    setServerCheckInterval(intervalId);
  };

  const stopServerChecks = () => {
    if (serverCheckInterval) {
      clearInterval(serverCheckInterval);
      setServerCheckInterval(null);
    }
  };

  useEffect(() => {
    const events = ['mousemove', 'keydown', 'click', 'scroll'];
    
    const handleUserActivity = () => {
      if (localStorage.getItem('token')) {
        handleActivity();
      }
    };

    events.forEach(event => {
      window.addEventListener(event, handleUserActivity);
    });

    // Iniciar timers y verificaciones
    startTimers();
    startServerChecks();

    return () => {
      events.forEach(event => {
        window.removeEventListener(event, handleUserActivity);
      });
      resetTimers();
      stopServerChecks();
    };
  }, []);

  return (
    <InactivityContext.Provider value={{ isWarningActive, handleStayLoggedIn: handleActivity, handleLogout }}>
      {children}
    </InactivityContext.Provider>
  );
};

export const useInactivity = () => useContext(InactivityContext);