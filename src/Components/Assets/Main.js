// src/Main.jsx (nuevo archivo)
import React, { useCallback, useEffect, useState } from 'react';
import Login from '../../Components/Login/Login';
import App from '../../App';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { AuthAPI } from '../../API';

function Main() {
  const [auth, setAuth] = useState(() => {
    const savedAuth = localStorage.getItem('auth');
    if (!savedAuth) return { user: null, token: null, roles: [], isVisitor: false };
    
    const parsedAuth = JSON.parse(savedAuth);
    // Verificar si el token está expirado
    try {
      if (parsedAuth.token) {
        const payload = JSON.parse(atob(parsedAuth.token.split('.')[1]));
        if (payload.exp * 1000 < Date.now()) {
          localStorage.removeItem('auth');
          return { user: null, token: null, roles: [], isVisitor: false };
        }
      }
      return parsedAuth;
    } catch (e) {
      localStorage.removeItem('auth');
      return { user: null, token: null, roles: [], isVisitor: false };
    }
  });

  useEffect(() => {
    if (auth.token) {
      localStorage.setItem('auth', JSON.stringify(auth));
    } else {
      localStorage.removeItem('auth');
    }
  }, [auth]);

  const handleLogin = (response) => {
    console.log("Login response:", response);
    setAuth({
      user: response.usuario,
      token: response.token,
      roles: response.roles,
      isVisitor: false
    });
  };

  const handleVisitorLogin = (response) => {
    console.log("Visitor login response:", response);
    setAuth({
      user: null,
      token: response.token,
      roles: response.roles,
      isVisitor: true
    });
  };

  useEffect(() => {
    console.log("Auth state changed:", auth);
    if (auth.token) {
      localStorage.setItem('auth', JSON.stringify(auth));
      console.log("Saved auth to localStorage");
    } else {
      localStorage.removeItem('auth');
      console.log("Removed auth from localStorage");
    }
  }, [auth]);

  const handleLogout = () => {
    setAuth({ user: null, token: null, roles: [], isVisitor: false });
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route 
          path="/login" 
          element={auth.token ? 
            <Navigate to="/" /> : 
            <Login 
              onLogin={handleLogin} 
              onVisitorLogin={handleVisitorLogin}
            />
          } 
        />
        <Route 
          path="/*" 
          element={auth.token ? 
            <App 
              auth={auth}
              onLogout={handleLogout}
            /> : 
            <Navigate to="/login" />
          } 
        />
      </Routes>
    </BrowserRouter>
  );
}

export default Main;