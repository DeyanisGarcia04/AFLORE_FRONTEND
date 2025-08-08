import React, { useState } from "react";
import { useNavigate } from 'react-router-dom';
import './Login.css';
import { AuthAPI } from "../../API";
import { FaLock, FaUser } from "react-icons/fa";

function LoginForm({ onLogin, onVisitorLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await AuthAPI.login({ username, password });
      
      // CORRECCIÓN: Usar response.user en lugar de response.usuario
      const authData = {
        user: response.user,  // Cambiado de response.usuario a response.user
        token: response.token,
        roles: response.roles,
        isVisitor: false
      };
      
      localStorage.setItem('auth', JSON.stringify(authData));
      onLogin(authData);
    } catch (err) {
      setError(err.message || "Error en el inicio de sesión");
    } finally {
      setLoading(false);
    }
  };

  const handleGuestLogin = async () => {
    setLoading(true);
    
    try {
      const response = await AuthAPI.loginAsGuest();
      
      const authData = {
        user: { username: "visitante" },
        token: response.token,
        roles: response.roles,
        isVisitor: true
      };
      
      localStorage.setItem('auth', JSON.stringify(authData));
      onVisitorLogin(authData);
    } catch (err) {
      setError(err.message || "Error al acceder como visitante");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="wrapper">
        <div className="form-box login">
          <form onSubmit={handleSubmit}>
            <h2 className="title">Iniciar Sesión</h2>
            {error && <div className="error-message">{error}</div>}

            <div className="input-box">
              <input
                type="text"
                value={username}
                name="username"
                placeholder="Usuario"
                onChange={(e) => setUsername(e.target.value)}
                required
                disabled={loading}
              />
              <FaUser className="icon" />
            </div>
            <div className="input-box">
              <input
                type="password"
                name="password"
                placeholder="Contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
              />
              <FaLock className="icon" />
            </div>
            <button type="submit" disabled={loading}>
              {loading ? "Cargando..." : "Iniciar Sesión"}
            </button>
            <button 
              type="button" 
              onClick={handleGuestLogin}
              disabled={loading}
            >
              {loading ? "Cargando..." : "Visitante"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default LoginForm;