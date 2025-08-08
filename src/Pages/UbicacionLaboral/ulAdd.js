import { useEffect, useState } from "react";
import { AiOutlineDelete } from "react-icons/ai";
import { CiEdit } from "react-icons/ci";
import { IoAddCircleOutline, IoClose } from "react-icons/io5";
import { EgresadoAPI, EmpleadorAPI, EntidadAPI, OrganismoAPI, ULAPI } from "../../API";
import './ulstyle.css';
import '../GlobalStyles/table.css';
import '../GlobalStyles/Forms.css';
import Select from 'react-select';

function UlAdd() {
    const [ci, setCi] = useState('');
    const [organismo, setOrganismo] = useState([]);
    const [selectOrg, setSelectOrg] = useState('');
    const [selectTipoEntidad, setSelectTipoEntidad] = useState('');
    const [entidad, setEntidad] = useState([]);
    const [entidadesFiltradas, setEntidadesFiltradas] = useState([]);
    const [loadingEntidades, setLoadingEntidades] = useState(false);
    const [selectEntidad, setSelectEntidad] = useState([]);
    const [empleador, setEmpleador] = useState('');
    const [empleadoresFiltrados, setEmpleadoresFiltrados] = useState([]);
    const [loadingEmpleador, setLoadingEmpleador] = useState(false);
    const [selectEmpleador, setSelectEmpleador] = useState('');
    const [ulList, setUlList] = useState([]);
    const [error, setError] = useState(null);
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
    const tipoEntidad = [
        {value: 'ESTATAL', label: 'ESTATAL'},
        {value: 'COOPERATIVA', label: 'COOPERATIVA'},
        {value: 'PRIVADA', label: 'PRIVADA'},
        {value: 'MIXTA', label: 'MIXTA'},
        {value: 'MYPIME', label: 'MYPIME'},
    ];
    const [showEmplForm, setShowEmplForm] = useState(false);
    const [empleadoresSeleccionados, setEmpleadoresSeleccionados] = useState([]);
    const [newEmpleador, setNewEmpleador] = useState({
        ci: '',
        nombre: '',
        telefono: '',
        entidades: [], 
        correo: '',
        nivelEscolar: '',
        categoriaOcupacional: '',
        experienciaLaboral: '',
        sexo: '',
    });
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

    const sex = [
        {value: 'FEMENINO', label: 'FEMENINO'},
        {value: 'MASCULINO', label: 'MASCULINO'}
    ];
    const tipEnt = [
        {value: 'ESTATAL', label: 'ESTATAL'},
        {value: 'COOPERATIVA', label: 'COOPERATIVA'},
        {value: 'PRIVADA', label: 'PRIVADA'},
        {value: 'MIXTA', label: 'MIXTA'},
        {value: 'MYPIME', label: 'MYPIME'},
    ];
    const exp = [
        {value: '1-5', label: '1-5'},
        {value: '6-10', label: '6-10'},
        {value: '11-15', label: '11-15'},
        {value: '16-20', label: '16-20'},
        {value: '+20', label: '+20'}
    ];
    const nivEsc = [
        {value: 'SUPERIOR', label: 'SUPERIOR'},
        {value: 'MEDIO SUPERIOR', label: 'MEDIO SUPERIOR'},
        {value: 'MEDIO', label: 'MEDIO'},
        {value: 'OBRERO CALIFICADO', label: 'OBRERO CALIFICADO'},
    ];
    const catOcup = [
        {value: 'CUADRO', label: 'CUADRO'},
        {value: 'TÉCNICO', label: 'TÉCNICO'},
        {value: 'ADMINISTRATIVO', label: 'ADMINISTRATIVO'},
    ];

    //Cargar UL del egresado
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
            setError(error.message);
        }
      };
      fetchUL();
    }, [egresadoData]);
    

    //Cargar organismo
    useEffect(() => {
      const fetchOrganismo = async () => {
        try {
            const data = await OrganismoAPI.getOrganismos();
            setOrganismo(data);
        } catch (error) {
            setError(error.message);
        }
      };
      fetchOrganismo();
    }, []);
    
    // Cargar entidades filtradas
    useEffect(() => {
    const loadEntidades = async () => {
        if(selectOrg && selectTipoEntidad) {
        setLoadingEntidades(true);
        try {
            const data = await EntidadAPI.getEntidadesFiltradas(selectOrg, selectTipoEntidad);
            const options = data.map(ent => ({
            value: ent.siglas,
            label: ent.nombre
            }));
            setEntidadesFiltradas(options);
        } catch (error) {
            console.error('Error cargando entidades ',error);
            setEntidadesFiltradas([]);
        } finally {
            setLoadingEntidades(false);
        }
        } else {
        setEntidadesFiltradas([]);
        setSelectEntidad('');
        }
    };
    loadEntidades();
    }, [selectOrg, selectTipoEntidad]);

    // Cargar empleadores filtrados
    useEffect(() => {
    const loadEmpleadores = async () => {
        if (selectEntidad) {
        setLoadingEmpleador(true);
        try {
            const data = await EmpleadorAPI.getEmpleadoresFiltrados(selectEntidad);
            const options = data.map(emp => ({
                value: emp.ci,
                label: emp.nombre
            }));
            setEmpleadoresFiltrados(options);
        } catch (error) {
            console.error('Error cargando empleadores ',error);
            setEmpleadoresFiltrados([]);
        } finally {
            setLoadingEmpleador(false);
        }
        } else {
        setEmpleadoresFiltrados([]);
        setSelectEmpleador('');
        }
    };
    loadEmpleadores();
    }, [selectEntidad]);

    //Validar ci automaticamente cuando cambia
    useEffect(() => {
      const valid = /^\d{11}$/.test(ci);
      setCiValid(valid);

      //Limpiar datos si el ci cambiar
      if (egresadoData && egresadoData.ci !== ci) {
        setEgresadoData(null);
      }
    }, [ci, egresadoData]);
    

    //Funcion para obtener datos del egresado
    const fetchEgresadoData = async (ci) => {
        try {
            const data = await EgresadoAPI.getEgresadoByCI(ci);
            return data;
        } catch (error) {
            setError('Egresado no encontrado');
            return null;
        }
    };

    //Cargar UL del egresado
    const fetchUL = async (ciValue) => {
        try {
            const data = await ULAPI.getULfiltradas(ciValue);
            setUlList(data);
        } catch (error) {
            setError(error.message);
        }
    };

    //Efecto para caargar datos cuando el ci cambia y es valido
    useEffect(() => {
        const valid = /^\d{11}$/.test(ci);
        setCiValid(valid);

        if (valid) {
            const loadData = async () => {
                try {
                    // Cargar datos del egresado
                    const data = await fetchEgresadoData(ci);
                    if (data) {
                        setEgresadoData(data);
                        setError(null);
                        
                        // Cargar ubicaciones laborales
                        await fetchUL(ci);
                    } else {
                        setEgresadoData(null);
                        setUlList([]);
                    }
                } catch (error) {
                    setError('Error al cargar los datos');
                    setEgresadoData(null);
                    setUlList([]);
                }
            };
            loadData();
        } else {
            setEgresadoData(null);
            setUlList([]);
            setShowModal(false);
        }
    }, [ci]);

    //Funcion para cancelar
    const handleCancel = () => {
        setCi('');
        setShowModal(false);
        setEgresadoData(null);
    }

    //Funcion para aceptar
    const handleAccept = () => {
        setShowModal(false);
    }

    //Funcion para abrir y cerrar formulario de nuevo organismo
    const toggleOrgForm = () => setShowOrgForm(!showOrgForm);
    
    //Maneja envio del nuevo organismo
    const handleSaveOrganismo = async (e) => {
        e.preventDefault();
        try {
            await OrganismoAPI.saveOrganismo(newOrganismo);
            
            const data = await OrganismoAPI.getOrganismos();
            setOrganismo(data);
            
            // Seleccionar automáticamente el nuevo organismo
            setSelectOrg(newOrganismo.siglas);
            
            toggleOrgForm();
            setNewOrganismo({siglas: '', nombre: ''});
            
        } catch (error) {
            alert(`Error al guardar ${error.message}`);
        }
    }

    // Función para abrir formulario de entidad con valores preseleccionados
    const toggleEntidadForm = () => {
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

            // Actualizar lista de entidades
            const data = await EntidadAPI.getEntidadesFiltradas(selectOrg, selectTipoEntidad);
            const options = data.map(ent => ({
                value: ent.siglas,
                label: ent.nombre
            }));
            setEntidadesFiltradas(options);

            //Seleccionar automaticamente la nueva entidad
            setSelectEntidad(newEntidad.siglas);
            
            toggleEntidadForm();
            setNewEntidad({ siglas: '', nombre: '', tipoEntidad: '', organismo: '' });
        } catch (error) {
            alert(`Error al guardar: ${error.message}`);
        }
    }

    //Funcion para abrir y cerrar formulario de empleador con valores predeterminados
    const toggleEmpleadorForm = () => {
        setNewEmpleador({
            ...newEmpleador,
            entidades: [selectEntidad]
        });
        setShowEmplForm(!showEmplForm);
    };

    //Manejar envio de nuevo empleador
    const handleSaveEmpleador = async (e) => {
        e.preventDefault();

        // Validaciones básicas
        if (!newEmpleador.ci || !newEmpleador.nombre || newEmpleador.entidades.length === 0) {
            alert('Faltan campos obligatorios: CI, Nombre y Entidad');
            return;
        }

        if (newEmpleador.ci.length !== 11) {
            alert('El carnet debe tener 11 dígitos');
            return;
        }

        // Construir objeto empleador
        const nuevoEmpleador = {
            ci: newEmpleador.ci,
            nombre: newEmpleador.nombre,
            telefono: newEmpleador.telefono,
            correo: newEmpleador.correo,
            sexo: newEmpleador.sexo,
            entidades: newEmpleador.entidades,
            experienciaLaboral: newEmpleador.experienciaLaboral,
            nivelEscolar: newEmpleador.nivelEscolar,
            categoriaOcupacional: newEmpleador.categoriaOcupacional,
            provincia: newEmpleador.provincia || '', // No está en el formulario modal
        };

        try {
            // Guardar empleador
            await EmpleadorAPI.saveEmpleador(nuevoEmpleador);
            alert('Empleador guardado con éxito');

            // Cerrar modal y resetear
            setShowEmplForm(false);
            setNewEmpleador({
                ci: '',
                nombre: '',
                telefono: '',
                entidades: [], 
                correo: '',
                nivelEscolar: '',
                categoriaOcupacional: '',
                experienciaLaboral: '',
                sexo: '',
            });

            // Actualizar lista de empleadores
            const data = await EmpleadorAPI.getEmpleadoresFiltrados(selectEntidad);
            const options = data.map(emp => ({
                value: emp.ci,
                label: emp.nombre
            }));
            setEmpleadoresFiltrados(options);
            
            // Seleccionar automáticamente el nuevo empleador
            setEmpleadoresSeleccionados(prev => [...prev, nuevoEmpleador.ci]);

        } catch (error) {
            alert(`Error al guardar: ${error.message}`);
        }
    };

    //Generar opciones de años
    const currentYear = new Date().getFullYear();
    const startYears = Array.from(
        { length: currentYear - 2009 }, 
        (_, index) => 2010 + index);
    // Convertir startYear a numero para calculos
    const startYearNum = startYear ? parseInt(startYear, 10) : null;
    //Generar años finales
    const endYears = startYearNum ? Array.from(
        {length: currentYear - startYearNum + 1},
        (_, index) => startYearNum + index
    ) : [];

    // Agrega este efecto para manejar el color dinámicamente
    useEffect(() => {
        const entidadSelect = document.querySelector('.entidad-select');
        if (entidadSelect) {
            entidadSelect.style.color = selectEntidad === '' ? 'red' : 'black';
        }
    }, [selectEntidad]);

    useEffect(() => {
        const empleadorSelect = document.querySelector('.empleador-select');
        if (empleadorSelect) {
            empleadorSelect.style.color = selectEmpleador === '' ? 'red' : 'black';
        }
    }, [selectEmpleador]);

    useEffect(() => {
        const yearSelect = document.querySelector('.year-select');
        if (yearSelect) {
            yearSelect.style.color = startYear === '' ? 'red' : 'black';
        }
    }, [startYear]);

    //Crear UL
    const handleSaveUL = async (e) => {
        //Validar ci antes de continuar
        if (!ciValid) {
            alert('Carnet de identidad inválido o no encontrado');
            return;
        }

        //Obtener datos del egresado si no estan disponibles
        let egresado = egresadoData;
        if (!egresado) {
            egresado = await fetchEgresadoData(ci);
            if (!egresado) return;
            setEgresadoData(egresado);
        }

        e.preventDefault();
        if(!egresadoData || !selectEntidad) {
            alert('Faltan campos obligatorios');
            return;
        }

        //Crear nueva UL
        const nuevaUL = {
            egresado: {ci: egresadoData.ci},
            entidad: {siglas: selectEntidad},
            empleadores: empleadoresSeleccionados.map(ci => ({ ci })),
            añoInicio: startYear,
            añoFin: endYear,
        };

        try {
            await ULAPI.saveUL(nuevaUL);
            alert('Ubicación Laboral guardada exitosamente');

            await fetchUL(egresadoData.ci);

            //Resetear formulario
            setSelectOrg('');
            setSelectTipoEntidad('');
            setSelectEntidad('');
            setSelectEmpleador('')
            setStartYear('');
            setEndYear('');
        } catch (error) {
            setError(error.message);
            alert(`Error al guardar : ${error.message}`);
        }
    }

    //Manejar edicion
    const handleEdit = async (ul) => {
        try {
            // Obtener detalles completos de la entidad
            const entidadCompleta = await EntidadAPI.getEntidadBySiglas(ul.entidad.siglas);
            
            setEditingUL(ul);
            setEditOrg(entidadCompleta.organismo.siglas);
            setEditTipoEntidad(entidadCompleta.tipoEntidad);
            setEditEntidad(entidadCompleta.siglas);
            
            const empleadoresCIs = ul.empleadores.map(emp => emp.ci);
            setEditEmpleadoresSeleccionados(empleadoresCIs);
            
            setEditStartYear(ul.añoInicio);
            setEditEndYear(ul.añoFin);
        } catch (error) {
            alert('Error al cargar detalles de la entidad: ' + error.message);
        }
    };

    //Manejar actualizacion
    const handleUpdate = async (e) => {
        e.preventDefault();

        if (!editingUL || !egresadoData) {
            alert('No se ha seleccionado una ubicacion laboral para edit');
            return;
        }

        if (!editEntidad) {
            alert('La entidad es obligatoria');
            return;
        }

        //construir objeto actualizado
        const updatedUL = {
            id: editingUL.id,
            egresado: {ci: egresadoData.ci},
            entidad: {siglas: editEntidad},
            empleadores: editEmpleadoresSeleccionados.map(ci => ({ci})),
            añoInicio: editStartYear,
            añoFin: editEndYear,
        };

        try {
            await ULAPI.updateUL(updatedUL);
            alert('Ubicación Laboral actualizada con éxito');

            //actualizar lista
            await fetchUL(egresadoData.ci);

            setEditingUL(null);
        } catch (error) {
            alert(`Error al actualizar: ${error.message}`);
        }
    };

    //Cargar entidades filtradas para la edicion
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
                console.error('Error cargando entidades para edicion ', error);
                setEditEntidadesFiltradas([]);
            }
        } else {
            setEditEntidadesFiltradas([]);
        }
      };
      loadEditEntidades();
    }, [editOrg, editTipoEntidad]);
    
    //Cargar empleadores filtrados para edicion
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
                console.error('Error cargando empleadores para edicion ', error);
                setEditEmpleadoresFiltrados([]);
            }
        } else {
            setEditEmpleadoresFiltrados([]);
        }
      };
      loadEditEmpleadores();
    }, [editEntidad]);
   
    //Manejar eliminacion
    const handleDelete = async (id) => {
        if (window.confirm('¿Está seguro de que desea eliminar esta ubicación laboral?')) {
            try {
                await ULAPI.deleteUL(id);
                alert('Ubicación Laboral eliminada exitosamente');

                if (egresadoData) {
                    await fetchUL(egresadoData.ci);
                }
            } catch (error) {
                alert(`Error al eliminar: ${error.message}`);
            }
        }
    };

    return(
        <div className="container">
        {/*Modal de confirmacion*/}
        {showModal && egresadoData && (
            <div className="modal-overlay-search">
                <div className="modal-content-search">
                    <h3>Confirmar Egresado</h3>

                    <div className="egresado-info">
                        <p><strong>Nombre: </strong> {egresadoData.nombre}</p>
                        <p><strong>Año de Graduación: </strong> {egresadoData.añoGraduacion}</p>
                        <p><strong>Carrera: </strong> {egresadoData.carrera?.siglas || 'No disponible'}</p>
                        <p><strong>Tipo de Curso: </strong> {egresadoData.tipoCurso?.siglas || 'No disponible'}</p>
                        <p><strong>Municipio: </strong> {egresadoData.municipio?.nombre || 'No disponible'}</p>
                        <p><strong>Teléfono: </strong> {egresadoData.telefono}</p>
                        <p><strong>Correo: </strong> {egresadoData.correo}</p>
                        <p><strong>Sexo: </strong> {egresadoData.sexo}</p>
                        </div>
                    <div className="modal-buttons">
                        <button
                            className="cancel-btn"
                            onClick={handleCancel}
                        >
                            Cancelar
                        </button>
                        <button
                            className="save-btn"
                            onClick={handleAccept}
                        >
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

            {/*Mostrar informacion basica del egresado si esta disponible*/}
            {egresadoData && !showModal && (
                <div className="egresado-summary">
                    <h3>Egresado seleccionado</h3>
                    <p><strong>Nombre: </strong>{egresadoData.nombre}</p>
                    <button
                        className="edit-btn"
                        onClick={() => setShowModal(true)}
                    >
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
                            {organismo.map((org) => (
                            <option key={org.siglas} value={org.siglas}>
                                {org.nombre}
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
                            {tipoEntidad.map((te) => (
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
                        >
                            <IoAddCircleOutline />
                        </button>
                    </div>

                    <div className="dropdown-new combo-item">
                        <select
                            multiple
                            value={empleadoresSeleccionados}
                            onChange={(e) => {
                            const selected = Array.from(e.target.selectedOptions, option => option.value);
                            setEmpleadoresSeleccionados(selected);
                            }}
                            className="select empleador-select"
                            disabled={!selectEntidad || loadingEmpleador}
                            size={3} // Muestra 3 opciones a la vez
                            style={{ 
                            height: 'auto', 
                            minHeight: '36px',
                            padding: '0.5rem 2.5rem 0.5rem 0.8rem'
                            }}
                        >
                            <option value="" disabled>EMPLEADORES</option>
                            {loadingEmpleador ? (
                            <option>Cargando empleadores...</option>
                            ) : (
                            empleadoresFiltrados.map((emp) => (
                                <option key={emp.value} value={emp.value}>
                                {emp.label}
                                </option>
                            ))
                            )}
                        </select>
                        <button 
                            type="button" 
                            className="new-button"
                            onClick={toggleEmpleadorForm}
                        >
                            <IoAddCircleOutline />
                        </button>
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
                                <option
                                    key={year}
                                    value={year}
                                >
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
                                <option
                                    key={year}
                                    value={year}
                                >
                                    {year}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="button-container">
                    <button
                        onClick={handleSaveUL}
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
                                <td>{ul.empleadores.map(emp => (<div key={emp.ci}>{emp.nombre}</div>))}</td>
                                <td>{ul.añoInicio}</td>
                                <td>{ul.añoFin}</td>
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

            {/*Formulario flotante organismo*/}
            {showOrgForm && (
                <div className='modal-overlay'>
                    <div className='form-modal'>
                        <div className='modal-header'>
                            <h3>Nuevo Organismo</h3>
                            <button
                                className='close-btn'
                                onClick={toggleOrgForm}
                            >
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
                                <button
                                    type='button'
                                    className='cancel-btn'
                                    onClick={toggleOrgForm}
                                >
                                    Cancelar
                                </button>
                                <button
                                    type='submit'
                                    className='save-btn'
                                >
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
                            <button 
                                className='close-btn' 
                                onClick={toggleEntidadForm}
                            >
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
                                <input 
                                    type='text'
                                    value={selectOrg}
                                    disabled
                                />
                            </div>
                            <div className='input-group'>
                                <label>Tipo de Entidad</label>
                                <input 
                                    type='text'
                                    value={selectTipoEntidad}
                                    disabled
                                />
                            </div>
                            <div className='form-buttons'>
                                <button
                                    type='button'
                                    className='cancel-btn'
                                    onClick={toggleEntidadForm}
                                >
                                    Cancelar
                                </button>
                                <button
                                    type='submit'
                                    className='save-btn'
                                >
                                    Guardar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/*Formulario flotante para Empleador*/}
            {showEmplForm && (
            <div className="modal-overlay">
                <div className="form-modal">
                    <div className="modal-header">
                        <h2>Nuevo Empleador</h2>
                        <button
                            className="close-btn"
                            onClick={toggleEmpleadorForm}
                        >
                            <IoClose />
                        </button>
                    </div>
                    <form onSubmit={handleSaveEmpleador}>
                        <div className="form-scroll-container">
                            <div className="personal-container">
                                <div className="input-box-Empl">
                                    <div className="input-row">
                                        <input 
                                            type='text' 
                                            placeholder='CI' 
                                            value={newEmpleador.ci}
                                            onChange={(e) => {
                                                const value = e.target.value.replace(/\D/g, '').slice(0, 11);
                                                setNewEmpleador({
                                                    ...newEmpleador,
                                                    ci: value
                                                })
                                            }}
                                            required 
                                            style={{color: 'black'}}
                                            className='placeholder-red'
                                            pattern="\d{11}"
                                            title="El CI debe tener 11 digitos"
                                        />
                                        <input 
                                            type="text" 
                                            placeholder="Nombre" 
                                            value={newEmpleador.nombre}
                                            onChange={(e) => setNewEmpleador({
                                                ...newEmpleador,
                                                nombre: e.target.value
                                            })}
                                            maxLength='50'
                                            style={{color: 'black'}}
                                            className='placeholder-red'
                                            required 
                                        />
                                    </div>
                                    
                                    <div className="input-row">
                                        <div className="dropdown-Empl full-width">
                                            <select 
                                                value={newEmpleador.sexo} 
                                                onChange={(e) => setNewEmpleador({
                                                    ...newEmpleador,
                                                    sexo: e.target.value
                                                })} 
                                                className="select"
                                            >
                                                <option value="">SEXO</option>
                                                {sex.map((sexo) => (
                                                    <option key={sexo.value} value={sexo.value}>
                                                        {sexo.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="dropdown-Empl full-width">
                                            <select 
                                                value={newEmpleador.nivelEscolar} 
                                                onChange={(e) => setNewEmpleador({
                                                    ...newEmpleador,
                                                    nivelEscolar: e.target.value
                                                })} 
                                                className="select"
                                            >
                                                <option value="">NIVEL ESCOLAR</option>
                                                {nivEsc.map((NivEsc) => (
                                                    <option key={NivEsc.value} value={NivEsc.value}>
                                                        {NivEsc.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                    
                                    <div className="input-row">
                                        <input 
                                            type="text" 
                                            placeholder="Telefono" 
                                            value={newEmpleador.telefono}
                                            onChange={(e) => {
                                                const value = e.target.value.replace(/\D/g, '');
                                                setNewEmpleador({
                                                    ...newEmpleador,
                                                    telefono: value
                                                })
                                            }}
                                            maxLength='8'
                                        />
                                        <input 
                                            type="email" 
                                            placeholder="Correo" 
                                            value={newEmpleador.correo}
                                            onChange={(e) => setNewEmpleador({
                                                ...newEmpleador,
                                                correo: e.target.value
                                            })}
                                            maxLength='20'
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="work-experience-container">
                                <div className="input-row">
                                    <div className="dropdown-Empl full-width">
                                        <select 
                                            value={newEmpleador.experienciaLaboral} 
                                            onChange={(e) => setNewEmpleador({
                                                ...newEmpleador,
                                                experienciaLaboral: e.target.value
                                            })} 
                                            className="select"
                                        >
                                            <option value="">EXPERIENCIA LABORAL</option>
                                            {exp.map((experiencia) => (
                                                <option key={experiencia.value} value={experiencia.value}>
                                                    {experiencia.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="dropdown-Empl full-width">
                                        <select 
                                            value={newEmpleador.categoriaOcupacional} 
                                            onChange={(e) => setNewEmpleador({
                                                ...newEmpleador,
                                                categoriaOcupacional: e.target.value
                                            })} 
                                            className="select"
                                        >
                                            <option value="">CATEGORIA OCUPACIONAL</option>
                                            {catOcup.map((CatOcup) => (
                                                <option key={CatOcup.value} value={CatOcup.value}>
                                                    {CatOcup.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="input-row">
                                <div className="input-group full-width">
                                    <label>Entidad Asociada</label>
                                    <input 
                                        type="text"
                                        value={entidadesFiltradas.find(e => e.value === newEmpleador.entidades[0])?.label || ''}
                                        disabled
                                    />
                                </div>
                            </div>
                
                            <div className='form-buttons'>
                                <button
                                    type='button'
                                    className='cancel-btn'
                                    onClick={toggleEmpleadorForm}
                                >
                                    Cancelar
                                </button>
                                <button
                                    type='submit'
                                    className='save-btn'
                                >
                                    Guardar
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
            )}

            {/*Formulario flotante de editar ubicacion laboral*/}
            {editingUL && (
                <div className="modal-overlay">
                    <div className="edit-modal">
                        <div className="modal-header">
                            <h2>Editar Ubicación Laboral</h2>
                            <button
                                className="close-btn"
                                onClick={() => setEditingUL(null)}
                            >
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
                                        {organismo.map((org) => (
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
                                        {tipoEntidad.map((te) => (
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
                                <div className="dropdown-new combo-item">
                                    <Select
                                        isMulti
                                        value={editEmpleadoresSeleccionados.map(ci => ({
                                            value: ci,
                                            label: editEmpleadoresFiltrados.find(e => e.value === ci)?.label || ci
                                        }))}
                                        options={editEmpleadoresFiltrados}
                                        onChange={(selected) => setEditEmpleadoresSeleccionados(selected.map(opt => opt.value))}
                                        placeholder='EMPLEADORES'
                                        className="empleador-select"
                                    />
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
                                <button
                                    type='button'
                                    className='cancel-btn'
                                    onClick={() => setEditingUL(null)}
                                >
                                    Cancelar
                                </button>
                                <button
                                    type='submit'
                                    className='save-btn'
                                >
                                    Guardar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

export default UlAdd;