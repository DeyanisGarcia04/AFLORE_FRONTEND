// AuthRoutes.js
import { Navigate, Outlet } from 'react-router-dom';

const AuthRoute = () => {
  const auth = JSON.parse(localStorage.getItem('auth'));
  
  if (!auth || !auth.token) {
    return <Navigate to="/login" replace />;
  }
  
  try {
    const payload = JSON.parse(atob(auth.token.split('.')[1]));
    const isTokenValid = payload.exp * 1000 > Date.now();
    
    if (!isTokenValid) {
      localStorage.removeItem('auth');
      return <Navigate to="/login" replace />;
    }
    
    return <Outlet />;
  } catch (e) {
    localStorage.removeItem('auth');
    return <Navigate to="/login" replace />;
  }
};

export default AuthRoute;