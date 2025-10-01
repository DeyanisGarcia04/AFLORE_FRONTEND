import { useEffect, useState } from "react";
import { AiOutlineDelete } from "react-icons/ai";
import { CiEdit } from "react-icons/ci";
import { IoAddCircleOutline, IoClose } from "react-icons/io5";
import { CatOcupAPI, EgresadoAPI, EmpleadorAPI, EntidadAPI, ExpLabAPI, NivEscAPI, OrganismoAPI, SexoAPI, TipEntAPI, ULAPI } from "../../API";
import './ulstyle.css';
import '../GlobalStyles/table.css';
import '../GlobalStyles/Forms.css';

function UlAdd() {
    const [ci, setCi] = useState('');
    const [selectOrg, setSelectOrg] = useState('');
    const [selectTipoEntidad, setSelectTipoEntidad] = useState('');
    const [entidadesFiltradas, setEntidadesFiltradas] = useState([]);
    const [loadingEntidades, setLoadingEntidades] = useState(false);
    const [selectEntidad, setSelectEntidad] = useState('');
    const [empleadoresFiltrados, setEmpleadoresFiltrados] = useState([]);
    const [loadingEmpleador, setLoadingEmpleador] = useState(false);
    const [ulList, setUlList] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [egresadoData, setEgresadoData] = useState(null);
    const [organismos, setOrganismos] = useState([]);
    const [showOrgForm, setShowOrgForm] = useState(false);
    const [newOrganismo, setNewOrganismo] = useState({
        siglas: '',
        nombre: ''
    });
    const [showEntidadForm, setShowEntidadForm] = useState(false);
    const [newEntidad, setNewEntidad] = useState({
        siglas: '',
        nombre: '',
        tipoEntidad: '',
        organismo: ''
    });
    
    // Estados para las opciones de los enums
    const [sexoOptions, setSexoOptions] = useState([]);
    const [tipoEntidadOptions, setTipoEntidadOptions] = useState([]);
    const [expLaboralOptions, setExpLaboralOptions] = useState([]);
    const [nivelEscolarOptions, setNivelEscolarOptions] = useState([]);
    const [catOcupOptions, setCatOcupOptions] = useState([]);
    
    const [empleadoresSeleccionados, setEmpleadoresSeleccionados] = useState([]);
    const [startYear, setStartYear] = useState('');
    const [endYear, setEndYear] = useState('');
    const [ciValid, setCiValid] = useState(false);
    const [editingUL, setEditingUL] = useState(null);

    const [editOrg, setEditOrg] = useState('');
    const [editTipoEntidad, setEditTipoEntidad] = useState('');
    const [editEntidad, setEditEntidad] = useState('');
    const [editEmpleadoresSeleccionados, setEditEmpleadoresSeleccionados] = useState([]);
    const [editStartYear, setEditStartYear] = useState('');
    const [editEndYear, setEditEndYear] = useState('');
    const [editEntidadesFiltradas, setEditEntidadesFiltradas] = useState([]);
    const [editEmpleadoresFiltrados, setEditEmpleadoresFiltrados] = useState([]);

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

    // Cargar enums
    useEffect(() => {
        const loadEnumData = async () => {
            try {
                const [sexoData, tipoEntidadData, expLabData, nivEscData, catOcupData] = await Promise.all([
                    SexoAPI.getSexo(),
                    TipEntAPI.getTipEnt(),
                    ExpLabAPI.getExpLab(),
                    NivEscAPI.getNivEsc(),
                    CatOcupAPI.getCatOcup()
                ]);
                
                setSexoOptions(sexoData);
                setTipoEntidadOptions(tipoEntidadData);
                setExpLaboralOptions(expLabData);
                setNivelEscolarOptions(nivEscData);
                setCatOcupOptions(catOcupData);
            } catch (error) {
                console.error('Error loading enum data:', error);
                showNotificationMessage('Error cargando datos de enumeraciones: ' + error.message, 'error');
            }
        };

        loadEnumData();
    }, []);

    // Cargar UL del egresado
    useEffect(() => {
      const fetchUL = async () => {
        if (!egresadoData?.ci) {
            setUlList([]);
            return;
        }

        try {
            const data = await ULAPI.getULfiltradas(egresadoData.ci);
            setUlList(data);
        } catch (error) {
            showNotificationMessage('Error cargando ubicaciones laborales: ' + error.message, 'error');
        }
      };
      fetchUL();
    }, [egresadoData]);
    

    // Cargar organismo
    useEffect(() => {
      const fetchOrganismo = async () => {
        try {
            const data = await OrganismoAPI.getOrganismos();
            setOrganismos(data);
        } catch (error) {
            showNotificationMessage('Error cargando organismos: ' + error.message, 'error');
        }
      };
      fetchOrganismo();
    }, []);
    
    // Cargar entidades filtradas
    useEffect(() => {
        const loadEntidades = async () => {
            if(selectOrg && selectOrg !== '' && selectTipoEntidad && selectTipoEntidad !== '') {
                setLoadingEntidades(true);
                try {
                    const data = await EntidadAPI.getEntidadesFiltradas(selectOrg, selectTipoEntidad);
                    const options = data.map(ent => ({
                        value: ent.siglas,
                        label: ent.nombre
                    }));
                    setEntidadesFiltradas(options);
                } catch (error) {
                    console.error('Error cargando entidades:', error);
                    if (!error.message.includes('403')) {
                        showNotificationMessage('Error cargando entidades: ' + error.message, 'error');
                    }
                    setEntidadesFiltradas([]);
                } finally {
                    setLoadingEntidades(false);
                }
            } else {
                setEntidadesFiltradas([]);
                setSelectEntidad('');
                setEmpleadoresFiltrados([]);
                setEmpleadoresSeleccionados([]);
            }
        };
        
        const timer = setTimeout(loadEntidades, 300);
        return () => clearTimeout(timer);
    }, [selectOrg, selectTipoEntidad]);

    // Cargar empleadores filtrados
    useEffect(() => {
        const loadEmpleadores = async () => {
            if (selectEntidad && selectEntidad !== '') {
                setLoadingEmpleador(true);
                try {
                    const data = await EmpleadorAPI.getEmpleadoresFiltrados(selectEntidad);
                    const options = data.map(emp => ({
                        value: emp.ci,
                        label: emp.nombre
                    }));
                    setEmpleadoresFiltrados(options);
                } catch (error) {
                    console.error('Error cargando empleadores:', error);
                    if (!error.message.includes('403')) {
                        showNotificationMessage('Error cargando empleadores: ' + error.message, 'error');
                    }
                    setEmpleadoresFiltrados([]);
                } finally {
                    setLoadingEmpleador(false);
                }
            } else {
                setEmpleadoresFiltrados([]);
                setEmpleadoresSeleccionados([]);
            }
        };
        
        const timer = setTimeout(loadEmpleadores, 300);
        return () => clearTimeout(timer);
    }, [selectEntidad]);

    // Validar CI automáticamente cuando cambia
    useEffect(() => {
      const valid = /^\d{11}$/.test(ci);
      setCiValid(valid);

      if (egresadoData && egresadoData.ci !== ci) {
        setEgresadoData(null);
      }
    }, [ci, egresadoData]);
    

    // Función para obtener datos del egresado 
    const fetchEgresadoData = async (ci) => {
        try {
            const data = await EgresadoAPI.getEgresadoByCI(ci);
            
            if (data && data.ci) {
                return data;
            } else {
                showNotificationMessage('Egresado no encontrado en la base de datos', 'error');
                return null;
            }
        } catch (error) {
            console.error('Error fetching egresado:', error);
            if (error.response && error.response.status === 404) {
                showNotificationMessage('Egresado no encontrado', 'error');
            } else {
                showNotificationMessage('Error al buscar el egresado: ' + error.message, 'error');
            }
            return null;
        }
    };

    // Cargar UL del egresado
    const fetchUL = async (ciValue) => {
        try {
            const data = await ULAPI.getULfiltradas(ciValue);
            setUlList(data);
        } catch (error) {
            showNotificationMessage('Error cargando ubicaciones laborales: ' + error.message, 'error');
        }
    };

    // Efecto para cargar datos cuando el CI cambia y es válido
    useEffect(() => {
        const valid = /^\d{11}$/.test(ci);
        setCiValid(valid);

        if (valid) {
            const loadData = async () => {
                try {
                    const data = await fetchEgresadoData(ci);
                    if (data) {
                        setEgresadoData(data);
                        await fetchUL(ci);
                    } else {
                        setEgresadoData(null);
                        setUlList([]);
                        setShowModal(false);
                    }
                } catch (error) {
                    console.error('Error al cargar los datos del egresado:', error);
                    setEgresadoData(null);
                    setUlList([]);
                    setShowModal(false);
                }
            };
            loadData();
        } else {
            setEgresadoData(null);
            setUlList([]);
            setShowModal(false);
        }
    }, [ci]);

    // Función para cancelar
    const handleCancel = () => {
        setCi('');
        setShowModal(false);
        setEgresadoData(null);
    }

    // Función para aceptar
    const handleAccept = () => {
        setShowModal(false);
    }

    // Función para abrir y cerrar formulario de nuevo organismo
    const toggleOrgForm = () => setShowOrgForm(!showOrgForm);
    
    // Manejar envío del nuevo organismo
    const handleSaveOrganismo = async (e) => {
        e.preventDefault();
        try {
            await OrganismoAPI.saveOrganismo(newOrganismo);
            
            const data = await OrganismoAPI.getOrganismos();
            setOrganismos(data);
            
            setSelectOrg(newOrganismo.siglas);
            toggleOrgForm();
            setNewOrganismo({siglas: '', nombre: ''});
            showNotificationMessage('Organismo creado correctamente', 'success');
            
        } catch (error) {
            showNotificationMessage('Error al guardar organismo: ' + error.message, 'error');
        }
    }

    // Función para abrir formulario de entidad con valores preseleccionados
    const toggleEntidadForm = () => {
        if (!selectOrg || !selectTipoEntidad) {
            showNotificationMessage('Debe seleccionar organismo y tipo de entidad primero', 'error');
            return;
        }
        
        setNewEntidad({
            ...newEntidad,
            tipoEntidad: selectTipoEntidad,
            organismo: selectOrg
        });
        setShowEntidadForm(!showEntidadForm);
    }

    // Manejar envío de nueva entidad
    const handleSaveEntidad = async (e) => {
        e.preventDefault();
        try {
            await EntidadAPI.saveEntidad({
                siglas: newEntidad.siglas,
                nombre: newEntidad.nombre,
                tipoEntidad: newEntidad.tipoEntidad,
                organismo: { siglas: newEntidad.organismo }
            });

            const data = await EntidadAPI.getEntidadesFiltradas(selectOrg, selectTipoEntidad);
            const options = data.map(ent => ({
                value: ent.siglas,
                label: ent.nombre
            }));
            setEntidadesFiltradas(options);

            setSelectEntidad(newEntidad.siglas);
            toggleEntidadForm();
            setNewEntidad({ siglas: '', nombre: '', tipoEntidad: '', organismo: '' });
            showNotificationMessage('Entidad creada correctamente', 'success');
        } catch (error) {
            showNotificationMessage('Error al guardar entidad: ' + error.message, 'error');
        }
    }

    // Generar opciones de años
    const currentYear = new Date().getFullYear();
    const startYears = Array.from(
        { length: currentYear - 2009 }, 
        (_, index) => 2010 + index
    );
    const startYearNum = startYear ? parseInt(startYear, 10) : null;
    const endYears = startYearNum ? Array.from(
        {length: currentYear - startYearNum + 1},
        (_, index) => startYearNum + index
    ) : [];

    // CREAR UL
    const handleSaveUL = async (e) => {
        e.preventDefault();
        
        // Validación (empleador no es obligatorio)
        if (!ciValid) {
            showNotificationMessage('Carnet de identidad inválido o no encontrado', 'error');
            return;
        }

        if (!egresadoData || !egresadoData.ci) {
            showNotificationMessage('No se han podido cargar los datos del egresado', 'error');
            return;
        }

        if (!selectEntidad || selectEntidad.trim() === '') {
            showNotificationMessage('Debe seleccionar una entidad', 'error');
            return;
        }

        if (!startYear || startYear === '') {
            showNotificationMessage('El año de inicio es obligatorio', 'error');
            return;
        }

        try {
            // Construir el objeto EXACTAMENTE como espera el DTO del backend
            const nuevaUL = {
                egresadoCI: egresadoData.ci,
                entidadSiglas: selectEntidad,
                empleadoresCIs: empleadoresSeleccionados.length > 0 
                    ? Array.from(new Set(empleadoresSeleccionados))
                    : [],
                añoInicio: parseInt(startYear),
                añoFin: endYear ? parseInt(endYear) : null
            };

            const response = await ULAPI.saveUL(nuevaUL);
            
            showNotificationMessage('Ubicación Laboral guardada exitosamente', 'success');

            // Recargar la lista
            await fetchUL(egresadoData.ci);

            // Resetear formulario
            setSelectOrg('');
            setSelectTipoEntidad('');
            setSelectEntidad('');
            setEmpleadoresSeleccionados([]);
            setStartYear('');
            setEndYear('');
            
        } catch (error) {
            if (error.response) {
                if (error.response.status === 400) {
                    showNotificationMessage('Error en los datos: ' + (error.response.data.message || error.response.data), 'error');
                } else {
                    showNotificationMessage('Error del servidor: ' + error.response.status, 'error');
                }
            } else {
                showNotificationMessage('Error: ' + error.message, 'error');
            }
        }
    }

    // Manejar edición
    const handleEdit = (ul) => {
        setEditingUL(ul);
        setEditOrg(ul.entidad.organismo.siglas);
        setEditTipoEntidad(ul.entidad.tipoEntidad);
        setEditEntidad(ul.entidad.siglas);
        
        const empleadoresCIs = ul.empleadores.map(emp => emp.ci);
        setEditEmpleadoresSeleccionados(empleadoresCIs);
        
        setEditStartYear(ul.añoInicio);
        setEditEndYear(ul.añoFin);
    };

    // Actualizar ubicación laboral
    const handleUpdate = async (e) => {
        e.preventDefault();

        if (!editingUL || !egresadoData) {
            showNotificationMessage('No se ha seleccionado una ubicación laboral para editar', 'error');
            return;
        }

        if (!editEntidad) {
            showNotificationMessage('La entidad es obligatoria', 'error');
            return;
        }

        try {
            const updatedUL = {
                id: editingUL.id,
                egresado: { 
                    ci: egresadoData.ci,
                    nombre: egresadoData.nombre 
                },
                entidad: { 
                    siglas: editEntidad,
                    nombre: editEntidadesFiltradas.find(e => e.value === editEntidad)?.label || editEntidad,
                    tipoEntidad: editTipoEntidad
                },
                empleadores: editEmpleadoresSeleccionados.map(ci => ({
                    ci: ci,
                    nombre: editEmpleadoresFiltrados.find(e => e.value === ci)?.label || ci
                })),
                añoInicio: parseInt(editStartYear),
                añoFin: editEndYear ? parseInt(editEndYear) : null,
            };

            await ULAPI.updateUL(updatedUL);
            showNotificationMessage('Ubicación Laboral actualizada con éxito', 'success');
            await fetchUL(egresadoData.ci);
            setEditingUL(null);
        } catch (error) {
            showNotificationMessage('Error al actualizar ubicación laboral: ' + error.message, 'error');
        }
    };

    // Cargar entidades filtradas para la edición
    useEffect(() => {
      const loadEditEntidades = async () => {
        if (editOrg && editTipoEntidad) {
            try {
                const data = await EntidadAPI.getEntidadesFiltradas(editOrg, editTipoEntidad);
                const options = data.map(ent => ({
                    value: ent.siglas,
                    label: ent.nombre
                }));
                setEditEntidadesFiltradas(options);
            } catch (error) {
                console.error('Error cargando entidades para edición:', error);
                setEditEntidadesFiltradas([]);
            }
        } else {
            setEditEntidadesFiltradas([]);
        }
      };
      loadEditEntidades();
    }, [editOrg, editTipoEntidad]);
    
    // Cargar empleadores filtrados para edición
    useEffect(() => {
      const loadEditEmpleadores = async () => {
        if (editEntidad) {
            try {
                const data = await EmpleadorAPI.getEmpleadoresFiltrados(editEntidad);
                const options = data.map(emp => ({
                    value: emp.ci,
                    label: emp.nombre
                }));
                setEditEmpleadoresFiltrados(options);
            } catch (error) {
                console.error('Error cargando empleadores para edición:', error);
                setEditEmpleadoresFiltrados([]);
            }
        } else {
            setEditEmpleadoresFiltrados([]);
        }
      };
      loadEditEmpleadores();
    }, [editEntidad]);
   
    // Manejar eliminación
    const handleDelete = async (id) => {
        if (window.confirm('¿Está seguro de que desea eliminar esta ubicación laboral?')) {
            try {
                await ULAPI.deleteUL(id);
                showNotificationMessage('Ubicación Laboral eliminada exitosamente', 'success');

                if (egresadoData) {
                    await fetchUL(egresadoData.ci);
                }
            } catch (error) {
                showNotificationMessage('Error al eliminar ubicación laboral: ' + error.message, 'error');
            }
        }
    };

    return(
        <div className="container">
        {/* Modal de confirmación */}
        {showModal && egresadoData && (
            <div className="modal-overlay-search">
                <div className="modal-content-search">
                    <h3>Confirmar Egresado</h3>
                    <div className="egresado-info">
                        <p><strong>Nombre: </strong> {egresadoData.nombre}</p>
                        <p><strong>Año de Graduación: </strong> {egresadoData.añoGraduacion}</p>
                        <p><strong>Municipio: </strong> {egresadoData.municipio?.nombre || 'No disponible'}</p>
                        <p><strong>Teléfono: </strong> {egresadoData.telefono}</p>
                        <p><strong>Correo: </strong> {egresadoData.correo}</p>
                        <p><strong>Sexo: </strong> {egresadoData.sexo}</p>
                    </div>
                    <div className="modal-buttons">
                        <button className="cancel-btn" onClick={handleCancel}>
                            Cancelar
                        </button>
                        <button className="save-btn" onClick={handleAccept}>
                            Aceptar
                        </button>
                    </div>
                </div>
            </div>
        )}

        <div className="form-scroll-container">
            <h1>Ubicación Laboral</h1>
            <div className="search-container-wrapper">
                <div className="search-container">
                    <input
                        type="text"
                        placeholder="Carnet de Identidad"
                        value={ci}
                        onChange={(e) => {
                            const value = e.target.value.replace(/\D/g, '').slice(0, 11);
                            setCi(value);
                        }}
                        className={`ci-input ${ciValid ? 'valid' : 'invalid'}`}
                        required
                        pattern="\d{11}"
                        title="El CI debe tener 11 dígitos"
                    />
                    {!ciValid && ci.length > 0 && (
                        <p className="error-message">CI inválido</p>
                    )}
                </div>
            </div>

            {/* Mostrar información básica del egresado si está disponible */}
            {egresadoData && !showModal && (
                <div className="egresado-summary">
                    <h3>Egresado seleccionado</h3>
                    <p><strong>Nombre: </strong>{egresadoData.nombre}</p>
                    <button className="edit-btn" onClick={() => setShowModal(true)}>
                        Ver detalles completos
                    </button>
                </div>
            )}

            <div className="new-UL-container">
                <div className="combo-row">
                    <div className="dropdown-new combo-item">
                        <select
                            value={selectOrg}
                            onChange={(e) => setSelectOrg(e.target.value)}
                            className="select" 
                        >
                            <option value=''>ORGANISMO</option>
                            {organismos.map((org) => (
                            <option key={org.siglas} value={org.siglas}>
                                {org.siglas}
                            </option>
                            ))}
                        </select>
                        <button 
                            type="button" 
                            className="new-button"
                            onClick={toggleOrgForm}
                        >
                            <IoAddCircleOutline />
                        </button>
                    </div>

                    <div className="dropdown combo-item">
                        <select
                            value={selectTipoEntidad}
                            onChange={(e) => setSelectTipoEntidad(e.target.value)}
                            className="select"
                        >
                            <option value='' className="placeholder-option">TIPO ENTIDAD</option>
                            {tipoEntidadOptions.map((te) => (
                                <option key={te.value} value={te.value}>
                                {te.label}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="combo-row">
                    <div className="dropdown-new combo-item">
                        <select
                            value={selectEntidad}
                            onChange={(e) => setSelectEntidad(e.target.value)}
                            className="entidad-select"
                            disabled={!selectOrg || !selectTipoEntidad || loadingEntidades}
                        >
                            <option value=''>ENTIDAD</option>
                            {loadingEntidades ? (
                                <option>Cargando entidades...</option>
                            ) : (
                                entidadesFiltradas.map((ent) => (
                                    <option key={ent.value} value={ent.value}>
                                        {ent.label}
                                    </option>
                                ))
                            )}
                        </select>
                        <button 
                            type="button" 
                            className="new-button"
                            onClick={toggleEntidadForm}
                            disabled={!selectOrg || !selectTipoEntidad}
                            title={!selectOrg || !selectTipoEntidad ? "Seleccione organismo y tipo de entidad primero" : "Agregar nueva entidad"}
                        >
                            <IoAddCircleOutline />
                        </button>
                    </div>

                    <div className="dropdown combo-item">
                        <select
                            multiple
                            value={empleadoresSeleccionados}
                            onChange={(e) => {
                            const selected = Array.from(e.target.selectedOptions, option => option.value);
                            setEmpleadoresSeleccionados(selected);
                            }}
                            className="select empleador-select"
                            disabled={!selectEntidad || loadingEmpleador}
                            size={3}
                            style={{ 
                            height: 'auto', 
                            minHeight: '36px',
                            padding: '0.5rem 2.5rem 0.5rem 0.8rem'
                            }}
                        >
                            <option value="" disabled>EMPLEADORES</option>
                            {loadingEmpleador ? (
                            <option>Cargando empleadores...</option>
                            ) : empleadoresFiltrados.length > 0 ? (
                            empleadoresFiltrados.map((emp) => (
                                <option key={emp.value} value={emp.value}>
                                {emp.label}
                                </option>
                            ))
                            ) : (
                            <option disabled>No hay empleadores para esta entidad</option>
                            )}
                        </select>
                    </div>
                </div>

                <div className="combo-row">
                    <div className="dropdown combo-item">
                        <select
                            value={startYear}
                            onChange={(e) => setStartYear(e.target.value ? parseInt(e.target.value, 10) : '')}
                            className="year-select"
                        >
                            <option value=''>Año de Inicio</option>
                            {startYears.map(year => (
                                <option key={year} value={year}>
                                    {year}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="dropdown combo-item">
                        <select
                            value={endYear}
                            onChange={(e) => setEndYear(e.target.value ? parseInt(e.target.value, 10) : '')}
                            className="select"
                            disabled={!startYear}
                        >
                            <option value=''>Año de Fin</option>
                            {endYears.map(year => (
                                <option key={year} value={year}>
                                    {year}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="button-container">
                    <button
                        type="button"
                        onClick={handleSaveUL}
                        disabled={!ciValid || !selectEntidad || !startYear}
                    >
                        Guardar
                    </button>
                </div>
            </div>

            <h2>Ubicaciones anteriores</h2>
            <div className="table-wrapper" style={{minHeight: '55vh', maxHeight: '70vh'}}>
                <table className="table">
                    <thead>
                        <tr>
                            <th>Entidad</th>
                            <th>Empleador</th>
                            <th>Año de Inicio</th>
                            <th>Año de Fin</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {ulList.map((ul) => (
                            <tr key={ul.id}>
                                <td>{ul.entidad.siglas}</td>
                                <td>
                                    {ul.empleadores && ul.empleadores.length > 0 
                                        ? ul.empleadores.map(emp => (<div key={emp.ci}>{emp.nombre}</div>))
                                        : 'Sin empleador'
                                    }
                                </td>
                                <td>{ul.añoInicio}</td>
                                <td>{ul.añoFin || 'Actual'}</td>
                                <td>
                                    <button 
                                        className="edit-button"
                                        onClick={() => handleEdit(ul)}
                                    >
                                        <CiEdit />
                                    </button>
                                    <button 
                                        className="delete-button"
                                        onClick={() => handleDelete(ul.id)}
                                    >
                                        <AiOutlineDelete />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>    

        {/* Formulario flotante organismo */}
        {showOrgForm && (
            <div className='modal-overlay'>
                <div className='form-modal'>
                    <div className='modal-header'>
                        <h3>Nuevo Organismo</h3>
                        <button className='close-btn' onClick={toggleOrgForm}>
                            <IoClose />
                        </button>
                    </div>
                    <form onSubmit={handleSaveOrganismo}>
                        <div className='input-group'>
                            <input 
                                type='text'
                                value={newOrganismo.siglas}
                                onChange={(e) => setNewOrganismo({
                                    ...newOrganismo,
                                    siglas: e.target.value.toUpperCase()
                                })}
                                placeholder="Siglas"
                                maxLength='10'
                                style={{color: 'black'}}
                                className='placeholder-red'
                                required
                            />
                        </div>
                        <div className='input-group'>
                            <input 
                                type='text'
                                value={newOrganismo.nombre}
                                onChange={(e) => setNewOrganismo({
                                    ...newOrganismo,
                                    nombre: e.target.value
                                })}
                                placeholder="Nombre"
                                maxLength='30'
                                style={{color: 'black'}}
                                className='placeholder-red'
                                required
                            />
                        </div>
                        <div className='form-buttons'>
                            <button type='button' className='cancel-btn' onClick={toggleOrgForm}>
                                Cancelar
                            </button>
                            <button type='submit' className='save-btn'>
                                Guardar
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        )}

        {/* Formulario flotante para Entidad */}
        {showEntidadForm && (
            <div className='modal-overlay'>
                <div className='form-modal'>
                    <div className='modal-header'>
                        <h2>Nueva Entidad</h2>
                        <button className='close-btn' onClick={toggleEntidadForm}>
                            <IoClose />
                        </button>
                    </div>
                    <form onSubmit={handleSaveEntidad}>
                        <div className='input-group'>
                            <input 
                                type='text'
                                placeholder='Siglas'
                                value={newEntidad.siglas}
                                onChange={(e) => setNewEntidad({
                                    ...newEntidad,
                                    siglas: e.target.value.toUpperCase()
                                })}
                                maxLength='10'
                                style={{color: 'black'}}
                                className='placeholder-red'
                                required
                            />
                        </div>
                        <div className='input-group'>
                            <input 
                                type='text'
                                placeholder='Nombre'
                                value={newEntidad.nombre}
                                onChange={(e) => setNewEntidad({
                                    ...newEntidad,
                                    nombre: e.target.value
                                })}
                                maxLength='30'
                                style={{color: 'black'}}
                                className='placeholder-red'
                                required
                            />
                        </div>
                        <div className='input-group'>
                            <label>Organismo</label>
                            <input type='text' value={selectOrg} disabled />
                        </div>
                        <div className='input-group'>
                            <label>Tipo de Entidad</label>
                            <input type='text' value={selectTipoEntidad} disabled />
                        </div>
                        <div className='form-buttons'>
                            <button type='button' className='cancel-btn' onClick={toggleEntidadForm}>
                                Cancelar
                            </button>
                            <button type='submit' className='save-btn'>
                                Guardar
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        )}

        {/* Formulario flotante de editar ubicación laboral */}
        {editingUL && (
            <div className="modal-overlay">
                <div className="edit-modal">
                    <div className="modal-header">
                        <h2>Editar Ubicación Laboral</h2>
                        <button className="close-btn" onClick={() => setEditingUL(null)}>
                            <IoClose />
                        </button>
                    </div>

                    <form onSubmit={handleUpdate}>
                        <div className="combo-row">
                            <div className="dropdown-new combo-item">
                                <select
                                    value={editOrg}
                                    onChange={(e) => setEditOrg(e.target.value)}
                                    className="select"
                                >
                                    <option value=''>ORGANISMO</option>
                                    {organismos.map((org) => (
                                        <option key={org.siglas} value={org.siglas}>
                                            {org.nombre}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="dropdown combo-item">
                                <select
                                    value={editTipoEntidad}
                                    onChange={(e) => setEditTipoEntidad(e.target.value)}
                                    className="select"
                                >
                                    <option value=''>TIPO ENTIDAD</option>
                                    {tipoEntidadOptions.map((te) => (
                                        <option key={te.value} value={te.value}>
                                            {te.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="combo-row">
                            <div className="dropdown-new combo-item">
                                <select
                                    value={editEntidad}
                                    onChange={(e) => setEditEntidad(e.target.value)}
                                    className="entidad-select"
                                >
                                    <option value=''>ENTIDAD</option>
                                    {editEntidadesFiltradas.map((ent) => (
                                        <option key={ent.value} value={ent.value}>
                                            {ent.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="dropdown combo-item">
                                <select
                                    multiple
                                    value={editEmpleadoresSeleccionados}
                                    onChange={(e) => {
                                        const selected = Array.from(e.target.selectedOptions, option => option.value);
                                        setEditEmpleadoresSeleccionados(selected);
                                    }}
                                    className="select empleador-select"
                                    size={3}
                                    style={{ 
                                        height: 'auto', 
                                        minHeight: '36px',
                                        padding: '0.5rem 2.5rem 0.5rem 0.8rem'
                                    }}
                                >
                                    <option value="" disabled>EMPLEADORES</option>
                                    {editEmpleadoresFiltrados.map((emp) => (
                                        <option key={emp.value} value={emp.value}>
                                            {emp.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="combo-row">
                            <div className="dropdown combo-item">
                                <select
                                    value={editStartYear}
                                    onChange={(e) => setEditStartYear(e.target.value)}
                                    className="year-select"
                                >
                                    <option value=''>AÑO DE INICIO</option>
                                    {startYears.map(year => (
                                        <option key={year} value={year}>
                                            {year}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="dropdown combo-item">
                                <select
                                    value={editEndYear}
                                    onChange={(e) => setEditEndYear(e.target.value)}
                                    className="select"
                                    disabled={!editStartYear}
                                >
                                    <option value=''>AÑO DE FIN</option>
                                    {editStartYear && Array.from(
                                        {length: currentYear - editStartYear + 1},
                                        (_, index) => editStartYear + index
                                    ).map(year => (
                                        <option key={year} value={year}>
                                            {year}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className='modal-buttons'>
                            <button type='button' className='cancel-btn' onClick={() => setEditingUL(null)}>
                                Cancelar
                            </button>
                            <button type='submit' className='save-btn'>
                                Guardar
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        )}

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
    )
}

export default UlAdd;