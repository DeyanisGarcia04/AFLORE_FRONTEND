import React, { useState, useEffect } from 'react';
import { EgresadoAPI, UbicacionAPI, FacultadAPI, CarreraAPI, TCAPI, SexoAPI, UsuarioAPI } from '../../API/index';
import '../GlobalStyles/NotifStyle.css';
import '../GlobalStyles/ComboRed.css';

function EgAddM() {
  const [ci, setCi] = useState('');
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [correo, setCorreo] = useState('');
  const [direccion, setDireccion] = useState('');
  const [selectSex, setSelectSex] = useState("");
  const [selectProv, setSelectProv] = useState("");
  const [selectMun, setSelectMun] = useState("");
  const [selectCar, setSelectCar] = useState('');
  const [añoGraduacion, setAñoGraduacion] = useState('');
  const [errorGuardado, setErrorGuardado] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Opciones para selects
  const [sexoOptions, setSexoOptions] = useState([]);
  const [provinciaOptions, setProvinciaOptions] = useState([]);
  const [municipioOptions, setMunicipioOptions] = useState([]);
  const [facultadUsuario, setFacultadUsuario] = useState(null);
  const [carrerasFiltradas, setCarrerasFiltradas] = useState([]);
  const [cargandoFacultad, setCargandoFacultad] = useState(true);
  const [cargandoCarreras, setCargandoCarreras] = useState(false);
  
  // Estados para notificaciones
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const [notificationType, setNotificationType] = useState('');

  // Función para mostrar notificaciones
  const showNotificationMessage = (message, type) => {
    setNotificationMessage(message);
    setNotificationType(type);
    setShowNotification(true);
    
    setTimeout(() => {
      setShowNotification(false);
    }, 5000);
  };

  // Obtener facultad del usuario al cargar el componente
  const fetchFacultad = async () => {
    try {
      setCargandoFacultad(true);
      const facultad = await UsuarioAPI.getFacultadActual();
      setFacultadUsuario(facultad);
      setCargandoFacultad(false);
    } catch (error) {
      console.error('Error obteniendo facultad:', error);
      showNotificationMessage('Error al obtener la facultad del usuario: ' + error.message, 'error');
      setCargandoFacultad(false);
    }
  };

  useEffect(() => {
    fetchFacultad();
  }, []);

  // Cargar carreras filtradas por facultad
  useEffect(() => {
    const fetchCarrerasPorFacultad = async () => {
      if (facultadUsuario && facultadUsuario.id) {
        try {
          setCargandoCarreras(true);
          const data = await CarreraAPI.getCarrerasByFacultad(facultadUsuario.id);
          
          if (Array.isArray(data)) {
            setCarrerasFiltradas(data);
          } else if (data && Array.isArray(data.content)) {
            setCarrerasFiltradas(data.content);
          } else {
            setCarrerasFiltradas([]);
          }
          
          setCargandoCarreras(false);
        } catch (error) {
          console.error('Error cargando carreras:', error);
          showNotificationMessage('Error al cargar las carreras', 'error');
          setCarrerasFiltradas([]);
          setCargandoCarreras(false);
        }
      } else {
        setCarrerasFiltradas([]);
      }
    };
    fetchCarrerasPorFacultad();
  }, [facultadUsuario]);

  // Cargar opciones para los selects
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const sexoData = await SexoAPI.getSexo();
        setSexoOptions(sexoData);

        const provData = await UbicacionAPI.getProvincias();
        setProvinciaOptions(provData);

        setLoading(false);
      } catch (error) {
        console.error("Error fetching data:", error);
        showNotificationMessage('Error al cargar datos: ' + error.message, 'error');
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Cargar municipios cuando se selecciona una provincia
  useEffect(() => {
    const fetchMunicipios = async () => {
      if (selectProv) {
        try {
          const munData = await UbicacionAPI.getMunicipiosFiltradas(selectProv);
          setMunicipioOptions(munData);
          setSelectMun('');
        } catch (error) {
          console.error("Error fetching municipios:", error);
          setMunicipioOptions([]);
        }
      } else {
        setMunicipioOptions([]);
        setSelectMun('');
      }
    };
    fetchMunicipios();
  }, [selectProv]);

  // Función para verificar si un campo es obligatorio y está vacío
  const isFieldRequiredAndEmpty = (value) => {
    return !value || value === '';
  };

  // Crear Egresado
  const handleSaveEgresado = async (e) => {
    e.preventDefault();
    if (!ci || !nombre || !selectSex || !añoGraduacion || !selectCar || !selectMun) {
      showNotificationMessage('Faltan campos obligatorios', 'error');
      return;
    }

    if (ci.length !== 11) {
      showNotificationMessage('El carnet debe tener 11 dígitos', 'error');
      return;
    }

    const nuevoEgresado = {
      ci: ci,
      nombre: nombre,
      telefono: telefono || null,
      correo: correo || null,
      direccion: direccion || null,
      sexo: selectSex,
      añoGraduacion: parseInt(añoGraduacion),
      carrera: { id: selectCar },
      municipio: { id: selectMun }
    };

    try {
      await EgresadoAPI.saveEgresado(nuevoEgresado);
      showNotificationMessage('Egresado guardado exitosamente', 'success');

      // Resetear formulario
      setCi('');
      setNombre('');
      setTelefono('');
      setCorreo('');
      setSelectSex('');
      setDireccion('');
      setSelectProv('');
      setSelectMun('');
      setSelectCar('');
      setAñoGraduacion('');
    } catch (error) {
      setErrorGuardado(error.message);
      showNotificationMessage(`Error al guardar: ${error.message}`, 'error');
    }
  };

  // Generar opciones de años (desde 2010 hasta el año actual)
  const currentYear = new Date().getFullYear();
  const startYear = 2010;
  const yearOptions = Array.from(
    { length: currentYear - startYear + 1 },
    (_, index) => currentYear - index
  );

  return (
    <div className="Empl-container">
      <h1 className="Empl-title">Adicionar Egresado Manualmente</h1>
      
      {facultadUsuario && (
        <div className="facultad-info">
          Facultad del usuario: {facultadUsuario.nombre}
        </div>
      )}
      
      {error && (
        <div className="error-message">
          Error: {error}
        </div>
      )}
      
      <div className="form-scroll-container">
        <div className="personal-container">
          <div className="input-box-Empl">
            <div className="input-row">
              <input 
                type="text" 
                placeholder="CI" 
                value={ci}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '').slice(0, 11);
                  setCi(value);
                }}
                style={{color: 'black'}}
                className='placeholder-red'
                required
                pattern="\d{11}"
                title="El CI debe tener 11 dígitos"
              />
              <input 
                type="text" 
                placeholder="Nombre" 
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                maxLength='50'
                style={{color: 'black'}}
                className='placeholder-red'
                required 
              />
            </div>
            
            <div className="input-row">
              <input 
                type="text" 
                placeholder="Teléfono" 
                value={telefono}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, '');
                  setTelefono(value);
                }}
                maxLength='8'
              />
              <input 
                type="email" 
                placeholder="Correo" 
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                maxLength='50'
              />
            </div>
            
            <div className="input-row">
              <div className="dropdown-Empl full-width">
                <select 
                  value={selectSex} 
                  onChange={(e) => setSelectSex(e.target.value)} 
                  className={`select ${isFieldRequiredAndEmpty(selectSex) ? 'placeholder-red' : ''}`}
                  required
                >
                  <option value="">SEXO</option>
                  {sexoOptions.map((sexo) => (
                    <option key={sexo.value} value={sexo.value}>
                      {sexo.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
        
        <div className="location-container">
          <h3>Ubicación</h3>
          <div className="input-row">
            <div className="dropdown-Empl full-width">
              <select 
                value={selectProv} 
                onChange={(e) => setSelectProv(e.target.value)} 
                className={`select ${isFieldRequiredAndEmpty(selectProv) ? 'placeholder-red' : ''}`}
                disabled={loading}
                required
              >
                <option value="">PROVINCIA</option>
                {provinciaOptions.map((prov) => (
                  <option key={prov.id} value={prov.id}>
                    {prov.nombre}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="dropdown-Empl full-width">
              <select 
                value={selectMun} 
                onChange={(e) => setSelectMun(e.target.value)} 
                className={`select ${isFieldRequiredAndEmpty(selectMun) ? 'placeholder-red' : ''}`}
                disabled={!selectProv || loading}
                required
              >
                <option value="">MUNICIPIO</option>
                {municipioOptions.map((mun) => (
                  <option key={mun.id} value={mun.id}>
                    {mun.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="input-row">
              <input 
                type="text" 
                placeholder="Dirección" 
                value={direccion}
                onChange={(e) => setDireccion(e.target.value)}
                maxLength='50'
              />
            </div>
          </div>
        </div>
        
        <div className="curse-container">
          <h3>Información Académica</h3>
          
          <div className="input-row">
            <div className="dropdown-Empl full-width">
              <select 
                value={añoGraduacion} 
                onChange={(e) => setAñoGraduacion(e.target.value)} 
                className={`select ${isFieldRequiredAndEmpty(añoGraduacion) ? 'placeholder-red' : ''}`}
                required
              >
                <option value="">AÑO DE GRADUACIÓN</option>
                {yearOptions.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>
            <div className="dropdown-Empl full-width">
              <select 
                value={selectCar} 
                onChange={(e) => setSelectCar(e.target.value)} 
                className={`select ${isFieldRequiredAndEmpty(selectCar) ? 'placeholder-red' : ''}`}
                disabled={cargandoCarreras}
                required
              >
                <option value="">CARRERA</option>
                {cargandoCarreras ? (
                  <option value="">Cargando carreras...</option>
                ) : carrerasFiltradas.length === 0 ? (
                  <option value="">No hay carreras disponibles</option>
                ) : (
                  carrerasFiltradas.map((carrera) => (
                    <option key={carrera.id} value={carrera.id}>
                      {carrera.nombre}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>
        </div>

        <div className="button-container">
          <button 
            className="button" 
            type="button"
            onClick={handleSaveEgresado}
            disabled={cargandoCarreras}
          >
            {cargandoCarreras ? 'Cargando...' : 'Guardar'}
          </button>
        </div>
      </div>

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

export default EgAddM;