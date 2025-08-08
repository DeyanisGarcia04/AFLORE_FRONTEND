import { Navigate, Outlet } from 'react-router-dom';

const RoleRoute = ({ allowedRoles }) => {
  const auth = JSON.parse(localStorage.getItem('auth'));
  
  if (!auth || !auth.token) {
    return <Navigate to="/login" replace />;
  }
  
  try {
    const payload = JSON.parse(atob(auth.token.split('.')[1]));
    const roles = payload.roles || [];
    
    // CORRECCIÓN: Usar roles del token en lugar de auth.roles
    const hasRequiredRole = allowedRoles.some(role => roles.includes(role));
    
    if (!hasRequiredRole) {
      return <Navigate to="/" replace />;
    }
    
    return <Outlet />;
  } catch (e) {
    return <Navigate to="/login" replace />;
  }
};

export default RoleRoute;