import { useState, useEffect } from "react";
import "./ARstyle.css";
import { UsuarioAPI, FacultadAPI, RoleAPI } from "../../API"
import { FiEdit2, FiTrash2 } from 'react-icons/fi';
import '../GlobalStyles/NotifStyle.css';

function AsignarRol() {
  const [userName, setUserName] = useState('');
  const [selectedRole, setSelectedRole] = useState("");
  const [selectedFac, setSelectedFac] = useState('');
  const [facultades, setFacultad] = useState([]);
  const [roles, setRoles] = useState([]);
  const [userList, setUserList] = useState([]);
  const [editingUser, setEditingUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const [notificationType, setNotificationType] = useState(''); // 'success' o 'error'
  
  // Obtiene facultades, roles y lista de usuarios
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Obtener facultades
        const facultadesResponse = await FacultadAPI.getFacultades();
        // Diferentes formatos que podría tener la respuesta
        const facultadesData = facultadesResponse.data || facultadesResponse.body || facultadesResponse;
        setFacultad(Array.isArray(facultadesData) ? facultadesData : []);
        
        // Repite el mismo patrón para roles y usuarios
        const rolesResponse = await RoleAPI.getAvailableRoles();
        const rolesData = rolesResponse.data || rolesResponse.body || rolesResponse;
        setRoles(Array.isArray(rolesData) ? rolesData : []);
        
        const usuariosResponse = await UsuarioAPI.getUsuarios();
        const usuariosData = usuariosResponse.data || usuariosResponse.body || usuariosResponse;
        setUserList(Array.isArray(usuariosData) ? usuariosData : []);
        
        setLoading(false);
      } catch (error) {
        console.error("Error fetching data:", error);
        showNotificationMessage('Error al cargar los datos: ' + error.message, 'error');
        setFacultad([]);
        setRoles([]);
        setUserList([]);
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Función para mostrar notificaciones
  const showNotificationMessage = (message, type) => {
    setNotificationMessage(message);
    setNotificationType(type);
    setShowNotification(true);
    
    // Ocultar automáticamente después de 5 segundos
    setTimeout(() => {
      setShowNotification(false);
    }, 5000);
  };

  const handleAsignarRol = async (e) => {
    e.preventDefault();

    if(!userName || !selectedRole || !selectedFac) {
      showNotificationMessage('Todos los campos son obligatorios', 'error');
      return;
    }

    // Obtener la facultad seleccionada
    const facultadSeleccionada = facultades.find(f => f.id === selectedFac);
    
    if (!facultadSeleccionada) {
      showNotificationMessage('Facultad no encontrada', 'error');
      return;
    }

    // Crear nuevo rol con credenciales
    const newUsuario = {
      usuario: userName,
      rol: selectedRole,
      facultad: {
        id: selectedFac,
        siglas: facultadSeleccionada.siglas,
        nombre: facultadSeleccionada.nombre
      }
    }

    try {
      setLoading(true);
      
      await UsuarioAPI.asignarRol(newUsuario);
      showNotificationMessage('Credenciales asignadas correctamente', 'success');

      // Actualizar lista de usuarios
      const usuariosData = await UsuarioAPI.getUsuarios();
      setUserList(usuariosData);

      // Resetear formulario
      setUserName('');
      setSelectedRole('');
      setSelectedFac('');
      setEditingUser(null);
    } catch (error) {
      showNotificationMessage('Error: ' + error.message, 'error');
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
    <div className="container">
      <h1 className="title">Asignar Rol</h1>
      
      {/* Formulario de asignación/edición */}
      <div className="add-container">
        <form onSubmit={handleAsignarRol}>
          <div className="input-row">
            <input 
              type="text" 
              placeholder="Usuario" 
              value={userName} 
              onChange={(e) => setUserName(e.target.value)}
              required 
              disabled={loading || editingUser !== null}
              style={{color: 'black'}}
              className='placeholder-red'
            />
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="rol-select"
              disabled={loading || roles.length === 0}
              style={{color: selectedRole === '' ? 'red' : 'black'}}
            >
              <option value="">{roles.length ? "Seleccionar rol..." : "Cargando roles..."}</option>
              {roles.map((role) => (
                <option key={role.value} value={role.value}>
                  {role.label}
                </option>
              ))}
            </select>
            <select 
              value={selectedFac}
              onChange={(e) => setSelectedFac(e.target.value)}
              className="facultad-select"
              disabled={loading || !Array.isArray(facultades) || facultades.length === 0}
              style={{color: selectedFac === '' ? 'red' : 'black'}}
            >
              <option value="">
                {Array.isArray(facultades) && facultades.length ? "Seleccionar facultad..." : "Cargando facultades..."}
              </option>
              {Array.isArray(facultades) && facultades.map((facul) => (
                <option key={facul.id} value={facul.id}>
                  {facul.siglas} - {facul.nombre}
                </option>
              ))}
            </select>
          </div>
          <div className="button-container">
            <button className="button" type="submit" disabled={loading}>
              Guardar
            </button>
          </div>
        </form>
      </div>

      {/* Lista de usuarios */}
      <div className='table-wrapper' style={{maxHeight: '45vh'}}>
        <table className='table'>
          <thead>
            <tr>
              <th>Usuario</th>
              <th>Rol</th>
              <th>Facultad</th>
            </tr>
          </thead>
          <tbody>
            {userList.map((user) => (
              <tr key={user.usuario}>
                <td>{user.usuario}</td>
                <td>{user.rol?.replace('ROLE_', '')}</td>
                <td>{user.facultad ? user.facultad.siglas : 'N/A'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {userList.length === 0 && !loading && (
          <div style={{ textAlign: 'center', padding: '20px' }}>
            No se encontraron usuarios
          </div>
        )}
      </div>

      {/* Mostrar estado de carga */}
      {loading && <p>Cargando datos...</p>}

      {/* Notificación flotante */}
      {showNotification && (
        <div className={`notification ${notificationType}`}>
          <div className="notification-content">
            <span className="notification-message">{notificationMessage}</span>
            <button 
              className="notification-close"
              onClick={() => setShowNotification(false)}
            >
              ×
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AsignarRol;