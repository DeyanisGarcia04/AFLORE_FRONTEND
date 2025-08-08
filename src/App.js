import { useEffect } from 'react';
import './App.css';
import Header from './Components/Header';
import PageContent from './Components/PageContent';
import SideMenu from './Components/SideMenu';
import { InactivityProvider } from './Components/Assets/InactivityContext';
import SessionWarningModal from './Components/Assets/SessionWarningModal';

function App({ auth, onLogout }) {
  useEffect(() => {
    if (auth && auth.token) {
      try {
        const payload = JSON.parse(atob(auth.token.split('.')[1]));
        if (payload.exp * 1000 < Date.now()) {
          onLogout();
        }
      } catch (e) {
        console.error("Error decodificando token:", e);
        onLogout();
      }
    }
  }, [auth, onLogout]);

  if (!auth) return null;

  // CORRECCIÓN: Manejo seguro de roles incluso si auth.roles es undefined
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
            onLogout={onLogout} 
          />
          <PageContent />
        </div>
        <SessionWarningModal />
      </div>
    </InactivityProvider>
  );
}

export default App;
