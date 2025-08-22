import React, { useState, useEffect, useCallback } from 'react';
import './App.css';
import Header from './Components/Header';
import PageContent from './Components/PageContent';
import SideMenu from './Components/SideMenu';
import { InactivityProvider } from './Components/Assets/InactivityContext';
import SessionWarningModal from './Components/Assets/SessionWarningModal';
import { AuthAPI } from './API';
import { useNavigate } from 'react-router-dom';

function App() {
  const [auth, setAuth] = useState(() => {
    const savedAuth = localStorage.getItem('auth');
    return savedAuth ? JSON.parse(savedAuth) : null;
  });

  const handleLogout = useCallback(async () => {
    console.log("Ejecutando logout desde App.js");
    
    try {
      const authData = JSON.parse(localStorage.getItem('auth'));
      const token = authData?.token;
      
      if (token) {
        console.log("Enviando solicitud de logout al servidor");
        await AuthAPI.logout(token);
      }
    } catch (error) {
      console.error("Error en logout:", error);
    } finally {
      localStorage.removeItem('auth');
      
      window.location.href = '/login';
    }
  }, []);

  if (!auth) {
    return null;
  }

  const normalizedRoles = auth.roles || [];
  
  const isAdmin = normalizedRoles.includes('ROLE_ADMINISTRADOR');
  const isSecretaria = normalizedRoles.includes('ROLE_SECRETARIA');
  const isVisitor = normalizedRoles.includes('ROLE_VISITANTE');

  return (
    <InactivityProvider>
      <div className='App'>
        <Header />
        <div className='SideMenuAndPageContent'>
          <SideMenu 
            isVisitor={isVisitor}
            isAdmin={isAdmin}
            isSecretaria={isSecretaria}
            onLogout={handleLogout} 
          />
          <PageContent />
        </div>
        <SessionWarningModal />
      </div>
    </InactivityProvider>
  );
}

export default App;