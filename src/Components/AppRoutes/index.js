import { Routes, Route, Outlet, Navigate, useNavigate } from 'react-router-dom';
import AsignarRol from '../../Pages/AsignarRol/ARindex';
import Organismo from '../../Pages/Organismo/Orgindex';
import EntAdd from '../../Pages/Entidades/entAdd';
import EntME from '../../Pages/Entidades/entME';
import EmpAdd from '../../Pages/Empleadores/empAdd';
import EmpME from '../../Pages/Empleadores/empME';
import Facultades from '../../Pages/Facultades/Facindex';
import Carreras from '../../Pages/Carreras/Carindex';
import TC from '../../Pages/TipoCurso/TCindex';
import EgAddM from '../../Pages/Egresados/egAddM';
import EgAddI from '../../Pages/Egresados/egAddI';
import EgME from '../../Pages/Egresados/egME';
import UlAdd from '../../Pages/UbicacionLaboral/ulAdd';
import REntCantEg from '../../Pages/Reportes/rEntCantEg';
import REgAC from '../../Pages/Reportes/rEgAC';
import REgCur from '../../Pages/Reportes/rEgCur';
import WelcomePage from '../Assets/WelcomePage';
import LoginForm from '../Login/Login';
import App from '../../App';
import RoleRoute from './RoleRoute';
import AuthRoute from './AuthRoutes';
import { useCallback, useState } from 'react';
import { AuthAPI } from '../../API/index';

function AppRoutes() {
  const [auth, setAuth] = useState(() => {
    const savedAuth = localStorage.getItem('auth');
    return savedAuth ? JSON.parse(savedAuth) : null;
  });

  const handleLogin = (authData) => {
    setAuth(authData);
    localStorage.setItem('auth', JSON.stringify(authData));
  };

  const handleLogout = () => {
    // Esta función solo actualiza el estado en AppRoutes
    // El logout real se maneja en App.js
    localStorage.removeItem('auth');
    setAuth(null);
  };

  return (
    <Routes>
      <Route path='/login' element={
        auth ? <Navigate to="/dashboard" replace /> : 
        <LoginForm onLogin={handleLogin} onVisitorLogin={handleLogin} />
      } />
      
      <Route element={<AuthRoute />}>
        <Route path='/dashboard/*' element={<App onLogout={handleLogout} />} />
      </Route>

      <Route path="/" element={<WelcomePage />} />
      
      {/* Rutas con roles específicos */}
      <Route element={<RoleRoute allowedRoles={['ROLE_ADMINISTRADOR']} />}>
        <Route path='/asignarRol' element={<AsignarRol />} />
        <Route path='/facultades' element={<Facultades />} />
      </Route>
      
      <Route element={<RoleRoute allowedRoles={['ROLE_ADMINISTRADOR', 'ROLE_SECRETARIA']} />}>
        <Route path="/organismo" element={<Organismo />} />
        <Route path='/entidades' element={<EntidadesLayout />}>
          <Route path="add" element={<EntAdd />} />
          <Route path="me" element={<EntME />} />
        </Route>
        <Route path="/empleadores" element={<EmpleadoresLayout />}>
          <Route path="add" element={<EmpAdd />} />
          <Route path="me" element={<EmpME />} /> 
        </Route>
        <Route path='/carreras' element={<Carreras />} />
        <Route path='/tipoCurso' element={<TC />} />
        <Route path="/egresados" element={<EgresadosLayout />}>
          <Route path="addM" element={<EgAddM />} />
          <Route path="addI" element={<EgAddI />} />
          <Route path="me" element={<EgME />} />
        </Route>
        <Route path="/ubicacionLaboral" element={<ULLayout />}>
          <Route path="add" element={<UlAdd />} />
        </Route>
      </Route>
      
      <Route element={<AuthRoute />}>
        <Route path="/reporte" element={<ReporteLayout />}>
          <Route path="entCantEg" element={<REntCantEg />} />
          <Route path="egAñoCarr" element={<REgAC />} />
          <Route path="egCur" element={<REgCur />} />
        </Route>
      </Route>
    </Routes>
  );
}

// Layouts
function EntidadesLayout() { return <Outlet /> }
function EmpleadoresLayout() { return <Outlet /> }
function EgresadosLayout() { return <Outlet /> }
function ULLayout() { return <Outlet /> }
function ReporteLayout() { return <Outlet /> }

export default AppRoutes;