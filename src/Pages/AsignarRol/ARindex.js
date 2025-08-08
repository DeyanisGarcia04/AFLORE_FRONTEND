import { useState, useEffect } from "react";
import "./ARstyle.css";
import { UsuarioAPI, FacultadAPI, RoleAPI } from "../../API"

function AsignarRol() {
  const [userName, setUserName] = useState('');
  const [selectedRole, setSelectedRole] = useState("");
  const [selectedFac, setSelectedFac] = useState('');
  const [facultades, setFacultad] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Obtiene facultades y roles
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Obtener facultades
        const facultadesData = await FacultadAPI.getFacultades();
        setFacultad(facultadesData);
        
        const rolesData = await RoleAPI.getAvailableRoles();
        setRoles(rolesData);
        
        setLoading(false);
      } catch (error) {
        console.error("Error fetching data:", error);
        setError(error.message);
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleAsignarRol = async (e) => {
    e.preventDefault();

    if(!userName || !selectedRole || !selectedFac) {
      alert('Todos los campos son obligatorios');
      return;
    }

    // Crear nuevo rol con credenciales
    const newUsuario = {
      usuario: userName,
      rol: selectedRole,
      facultad: {siglas: selectedFac}
    }

    try {
      setLoading(true);
      await UsuarioAPI.asignarRol(newUsuario);
      alert('Credenciales asignadas correctamente');

      // Resetear formulario
      setUserName('');
      setSelectedRole('');
      setSelectedFac('');
    } catch (error) {
      setError(error.message);
      alert(`Error al guardar: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }

  // Efecto para manejar el color dinamicamente
  useEffect(() => {
    const facultadSelect = document.querySelector('.facultad-select');
    if(facultadSelect) {
      facultadSelect.style.color = selectedFac === '' ? 'red' : 'black';
    }
  }, [selectedFac]);

  useEffect(() => {
    const rolSelect = document.querySelector('.rol-select');
    if (rolSelect) {
      rolSelect.style.color = selectedRole === '' ? 'red' : 'black';
    }
  }, [selectedRole]);

  return (
    <div className="AR-container">
      <h1 className="AR-title">Asignar Rol</h1>
      
      {/* Mostrar estado de carga */}
      {loading && <p>Cargando roles y facultades...</p>}
      
      {/* Mostrar error si existe */}
      {error && <p className="error-message">Error: {error}</p>}
      
      <div className="search-container-AR">
        <div className="input-box-AR">
          <input 
            type="text" 
            placeholder="Usuario" 
            value={userName} 
            onChange={(e) => setUserName(e.target.value)}
            required 
            disabled={loading}
          />
        </div>
      </div>

      <div className="dropdowns-container">
        {/* Selector de roles */}
        <div className="dropdown">
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="rol-select"
            disabled={loading || roles.length === 0}
          >
            <option value="">{roles.length ? "Seleccionar rol..." : "Cargando roles..."}</option>
            {roles.map((role) => (
              <option key={role.value} value={role.value}>
                {role.label}
              </option>
            ))}
          </select>
        </div>

        {/* Selector de facultad */}
        <div className="dropdown">
          <select 
            value={selectedFac}
            onChange={(e) => setSelectedFac(e.target.value)}
            className="facultad-select"
            disabled={loading || facultades.length === 0}
          >
            <option value="">{facultades.length ? "Seleccionar facultad..." : "Cargando facultades..."}</option>
            {facultades.map((facul) => (
              <option key={facul.siglas} value={facul.siglas}>
                {facul.siglas} - {facul.nombre}
              </option>
            ))}
          </select>
        </div>
      </div>

      <button 
        className="button" 
        type="button"
        onClick={handleAsignarRol}
        disabled={loading}
      >
        {loading ? "Guardando..." : "Guardar"}
      </button>
    </div>
  );
}

export default AsignarRol;