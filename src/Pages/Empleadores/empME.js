import React, { useState, useEffect } from 'react';
import { CiEdit } from "react-icons/ci";
import './empMEstyle.css';
import Select from 'react-select';
import '../GlobalStyles/table.css';
import '../GlobalStyles/Forms.css';
import '../GlobalStyles/NotifStyle.css';
import { AiOutlineClose, AiOutlineDelete } from "react-icons/ai";
import { EmpleadorAPI, OrganismoAPI, EntidadAPI, TipEntAPI, SexoAPI, ExpLabAPI, NivEscAPI, CatOcupAPI } from "../../API";
import { IoAddCircleOutline, IoClose } from 'react-icons/io5';

function EmpME() {
    const [empList, setEmpList] = useState([]);
    const [editingEmpleador, setEditingEmpleador] = useState(null);
    const [originalCI, setOriginalCI] = useState('');
    const [organismos, setOrganismos] = useState([]);
    const [selectOrg, setSelectOrg] = useState('');
    const [selectTipEnt, setSelectTipEnt] = useState('');
    const [selectedEntidades, setSelectedEntidades] = useState([]);
    const [EntidadesFiltradas, setEntidadesFiltradas] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingEntidades, setLoadingEntidades] = useState(false);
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
    const [sexo, setSexo] = useState([]);
    const [tipEnt, setTipEnt] = useState([]);
    const [expLab, setExpLab] = useState([]);
    const [nivEsc, setNivEsc] = useState([]);
    const [catOcup, setCatOcup] = useState([]);
    
    // Nuevos estados para manejar todas las entidades disponibles
    const [todasLasEntidades, setTodasLasEntidades] = useState([]);
    const [entidadesCargadas, setEntidadesCargadas] = useState(false);
    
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

    // Función para cerrar el modal y limpiar estados
    const closeModal = () => {
        setEditingEmpleador(null);
        setOriginalCI('');
        setSelectOrg('');
        setSelectTipEnt('');
        setSelectedEntidades([]);
        setEntidadesFiltradas([]);
    };

    // Cargar todas las entidades disponibles
    useEffect(() => {
        const fetchTodasLasEntidades = async () => {
            try {
                // Necesitarás crear este endpoint en el backend o usar el existente
                const data = await EntidadAPI.getTodasLasEntidades();
                setTodasLasEntidades(data);
                setEntidadesCargadas(true);
            } catch (error) {
                console.error("Error cargando todas las entidades:", error);
                // Si no hay endpoint para todas las entidades, intentamos cargar algunas
                setEntidadesCargadas(true);
            }
        };
        fetchTodasLasEntidades();
    }, []);

    //Cargar sexo, tipEnt, expLab, nivEsc, catOcup
    useEffect(() => {
        const fetchData = async () => {
        try {
            setLoading(true);

            const sexoData = await SexoAPI.getSexo();
            setSexo(sexoData);

            const tipEntData = await TipEntAPI.getTipEnt();
            setTipEnt(tipEntData);

            const expLabData = await ExpLabAPI.getExpLab();
            setExpLab(expLabData);

            const nivEscData = await NivEscAPI.getNivEsc();
            setNivEsc(nivEscData);

            const catOcupData = await CatOcupAPI.getCatOcup();
            setCatOcup(catOcupData);

            setLoading(false);
        } catch (error) {
            console.error("Error fetching data:", error);
            showNotificationMessage('Error al cargar los datos: ' + error.message, 'error');
            setLoading(false);
        }
        };
        fetchData();
    }, []);

    // Cargar empleadores
    useEffect(() => {
        const fetchEmp = async () => {
            try {
                const data = await EmpleadorAPI.getEmpleadores();
                setEmpList(data);
            } catch (error) {
                showNotificationMessage('Error al cargar empleadores: ' + error.message, 'error');
            }
        };
        fetchEmp();
    }, []);

    // Cargar organismos
    useEffect(() => {
        const fetchOrganismos = async () => {
            setLoading(true);
            try {
                const data = await OrganismoAPI.getOrganismos();
                setOrganismos(data);
            } catch (error) {
                showNotificationMessage('Error al cargar organismos: ' + error.message, 'error');
            } finally {
                setLoading(false);
            }
        };
        fetchOrganismos();
    }, []);

    // Cargar entidades al cambiar organismo/tipo
    useEffect(() => {
        const fetchEntidades = async () => {
            if (selectOrg && selectTipEnt) {
                setLoadingEntidades(true);
                try {
                    const data = await EntidadAPI.getEntidadesFiltradas(selectOrg, selectTipEnt);
                    setEntidadesFiltradas(data.map(ent => ({ 
                        value: ent.siglas, 
                        label: ent.nombre,
                        data: ent // Guardar el objeto completo de la entidad
                    })));
                } catch (error) {
                    showNotificationMessage('Error al cargar entidades: ' + error.message, 'error');
                } finally {
                    setLoadingEntidades(false);
                }
            } else {
                setEntidadesFiltradas([]);
            }
        };
        fetchEntidades();
    }, [selectOrg, selectTipEnt]);

    // Manejar edición - CORREGIDO
    const handleEdit = (emp) => {
        setEditingEmpleador(emp);
        setOriginalCI(emp.ci);
        
        // Establecer las entidades seleccionadas
        if (emp.entidades && emp.entidades.length > 0) {
            const entidadesSiglas = emp.entidades.map(e => e.siglas);
            setSelectedEntidades(entidadesSiglas);
            
            // Si hay entidades, establecer los primeros valores como referencia
            // pero permitir al usuario cambiar estos filtros
            const primeraEntidad = emp.entidades[0];
            if (primeraEntidad) {
                setSelectOrg(primeraEntidad.organismo?.siglas || '');
                setSelectTipEnt(primeraEntidad.tipoEntidad || '');
            }
        } else {
            setSelectedEntidades([]);
            setSelectOrg('');
            setSelectTipEnt('');
        }
    };

    // Función para obtener todas las opciones de entidades disponibles
    const getOpcionesEntidades = () => {
        // Si hay entidades filtradas, usarlas
        if (EntidadesFiltradas.length > 0) {
            return EntidadesFiltradas;
        }
        
        // Si no hay filtros pero hay entidades cargadas, mostrar entidades que coincidan con las seleccionadas
        if (entidadesCargadas && selectedEntidades.length > 0) {
            return selectedEntidades.map(siglas => {
                const entidad = todasLasEntidades.find(e => e.siglas === siglas) ||
                               editingEmpleador?.entidades?.find(e => e.siglas === siglas);
                return entidad ? {
                    value: entidad.siglas,
                    label: `${entidad.siglas} - ${entidad.nombre}`,
                    data: entidad
                } : null;
            }).filter(Boolean);
        }
        
        return [];
    };

    // Manejar actualización CORREGIDA
    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            // Construir objeto actualizado CORRECTAMENTE
            const empleadorActualizado = {
                ci: editingEmpleador.ci,
                nombre: editingEmpleador.nombre,
                telefono: editingEmpleador.telefono ? parseInt(editingEmpleador.telefono) : 0,
                correo: editingEmpleador.correo || null,
                experienciaLaboral: editingEmpleador.experienciaLaboral,
                sexo: editingEmpleador.sexo,
                nivelEscolar: editingEmpleador.nivelEscolar,
                categoriaOcupacional: editingEmpleador.categoriaOcupacional,
                entidades: selectedEntidades && selectedEntidades.length > 0 
                    ? selectedEntidades.map(siglas => ({ siglas }))
                    : []
            };
            
            // Usar originalCI como oldCI
            await EmpleadorAPI.updateEmpleador(originalCI, empleadorActualizado);
            
            // Actualizar lista y cerrar modal
            const data = await EmpleadorAPI.getEmpleadores();
            setEmpList(data);
            closeModal();
            showNotificationMessage("Empleador actualizado correctamente", 'success');
        } catch (error) {
            console.error('Error actualizando:', error);
            showNotificationMessage('Error al actualizar: ' + error.message, 'error');
        }
    };

    // Manejar eliminación
    const handleDelete = async (CI) => {
        if (window.confirm('¿Estás seguro de eliminar el empleador?')) {
            try {
                await EmpleadorAPI.deleteEmpleador(CI);
                setEmpList(empList.filter(emp => emp.ci !== CI));
                showNotificationMessage("Empleador eliminado correctamente", 'success');
            } catch (error) {
                console.error('Error eliminando empleador:', error);
                showNotificationMessage('Error al eliminar: ' + error.message, 'error');
            }
        }
    };

    //Funcion para abrir y cerrar formulario de nuevo organismo
    const toggleOrgForm = () => setShowOrgForm(!showOrgForm);
    
    //Maneja envio del nuevo organismo
    const handleSaveOrganismo = async (e) => {
        e.preventDefault();
        try {
            await OrganismoAPI.saveOrganismo(newOrganismo);

            const data = await OrganismoAPI.getOrganismos();

            //Seleccionar automaticamente el nuevo organismo
            setSelectOrg(newOrganismo.siglas);

            setOrganismos(data);
            toggleOrgForm();
            setNewOrganismo({siglas: '', nombre: ''});
            showNotificationMessage("Organismo creado correctamente", 'success');
        } catch (error) {
            showNotificationMessage('Error al guardar organismo: ' + error.message, 'error');
        }
    }

    // Función para abrir formulario de entidad con valores preseleccionados
    const toggleEntidadForm = () => {
        if (!selectOrg || !selectTipEnt) {
            showNotificationMessage('Debe seleccionar organismo y tipo de entidad primero', 'error');
            return;
        }
        
        setNewEntidad({
            ...newEntidad,
            tipoEntidad: selectTipEnt,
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

            // Actualizar lista de entidades filtradas
            const data = await EntidadAPI.getEntidadesFiltradas(selectOrg, selectTipEnt);
            const options = data.map(ent => ({
                value: ent.siglas,
                label: ent.nombre,
                data: ent
            }));
            setEntidadesFiltradas(options);

            // Agregar la nueva entidad a las seleccionadas
            setSelectedEntidades(prev => [...prev, newEntidad.siglas]);
            
            toggleEntidadForm();
            setNewEntidad({ siglas: '', nombre: '', tipoEntidad: '', organismo: '' });
            showNotificationMessage("Entidad creada correctamente", 'success');
        } catch (error) {
            showNotificationMessage('Error al guardar entidad: ' + error.message, 'error');
        }
    }

    return(
        <div className="container">
            <h1>Listado de Empleadores</h1>
            <div className='table-wrapper' style={{maxHeight: '80vh'}}>
                <table className="table">
                    <thead>
                        <tr>
                            <th>CI</th>
                            <th>Nombre</th>
                            <th>Teléfono</th>
                            <th>Correo</th>
                            <th>Entidad</th>
                            <th>Nivel Escolar</th>
                            <th>Experiencia Laboral</th>
                            <th>Categoría Ocupacional</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {empList.map((emp) => (
                            <tr key={emp.ci}>
                                <td>{emp.ci}</td>
                                <td>{emp.nombre}</td>
                                <td>{emp.telefono}</td>
                                <td>{emp.correo}</td>
                                <td>
                                    {emp.entidades && emp.entidades.length > 0 
                                        ? emp.entidades.map(ent => ent.siglas).join(', ')
                                        : 'Sin entidad'
                                    }
                                </td>
                                <td>{emp.nivelEscolar}</td>
                                <td>{emp.experienciaLaboral}</td>
                                <td>{emp.categoriaOcupacional}</td>
                                <td>
                                    <button
                                        className="edit-button"
                                        onClick={() => handleEdit(emp)}
                                    >
                                        <CiEdit />
                                    </button>
                                    <button
                                        className="delete-button"
                                        onClick={() => handleDelete(emp.ci)}
                                    >
                                        <AiOutlineDelete />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Modal de edición */}
            {editingEmpleador && (
                <div className='modal-overlay'>
                    <div className='edit-modal'>
                        <div className='modal-header'>
                            <h2>Editar Empleador</h2>
                            <button
                                className='close-btn'
                                onClick={closeModal}
                            >
                                <AiOutlineClose />
                            </button>
                        </div>

                        <form onSubmit={handleUpdate}>
                            <div className='form-scroll-container'>
                                <div className='personal-container'>
                                    <div className='input-box-Empl'>
                                        <div className='input-row-edit'>
                                            <input 
                                                type='text'
                                                placeholder='CI'
                                                value={editingEmpleador.ci || ''}
                                                onChange={(e) => {
                                                    const value = e.target.value.replace(/\D/g, '').slice(0, 11);
                                                setEditingEmpleador({
                                                        ...editingEmpleador,
                                                        ci: value
                                                    });
                                                }}
                                                style={{color: 'black'}}
                                                className='placeholder-red'
                                                required
                                                pattern='\d{11}'
                                                title='El CI debe tener 11 digitos'
                                            />
                                            <input 
                                                type='text'
                                                placeholder='Nombre'
                                                value={editingEmpleador.nombre || ''}
                                                onChange={(e) => setEditingEmpleador({
                                                    ...editingEmpleador,
                                                    nombre: e.target.value
                                                })}
                                                maxLength='50'
                                                style={{color: 'black'}}
                                                className='placeholder-red'
                                                required
                                            />
                                        </div>
                                        
                                        <div className='input-row-edit'>
                                            <input 
                                                type='text'
                                                placeholder='Teléfono'
                                                value={editingEmpleador.telefono || ''}
                                                onChange={(e) => {
                                                    const value = e.target.value.replace(/\D/g, '');
                                                    setEditingEmpleador({
                                                        ...editingEmpleador,
                                                        telefono: value
                                                    })
                                                }}
                                                maxLength='8'
                                            />
                                            <input 
                                                type='email'
                                                placeholder='Correo'
                                                value={editingEmpleador.correo || ''}
                                                onChange={(e) => setEditingEmpleador({
                                                    ...editingEmpleador,
                                                    correo: e.target.value
                                                })}
                                                maxLength='20'
                                            />
                                        </div>
                                        
                                        <div className='input-row-edit'>
                                            <select
                                                value={editingEmpleador.sexo || ''}
                                                onChange={(e) => setEditingEmpleador({
                                                    ...editingEmpleador,
                                                    sexo: e.target.value
                                                })}
                                                className='select'
                                            >
                                                <option value=''>SEXO</option>
                                                {sexo.map((option) => (
                                                    <option key={option.value} value={option.value}>
                                                        {option.label}
                                                    </option>
                                                ))}
                                            </select>
                                            
                                            <select
                                                value={editingEmpleador.nivelEscolar || ''}
                                                onChange={(e) => setEditingEmpleador({
                                                    ...editingEmpleador,
                                                    nivelEscolar: e.target.value
                                                })}
                                                className='select'
                                            >
                                                <option value=''>NIVEL ESCOLAR</option>
                                                {nivEsc.map((option) => (
                                                    <option key={option.value} value={option.value}>
                                                        {option.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="work-container">
                                    <div className="input-row-edit">
                                        <div className="dropdown-new-edit  full-width" style={{position: 'relative'}}>
                                            <select 
                                                value={selectOrg}
                                                onChange={(e) => setSelectOrg(e.target.value)}
                                                className='select'
                                                disabled={loading}
                                            >
                                                <option value=''>ORGANISMO</option>
                                                {loading && <option>Cargando organismos...</option>}
                                                {organismos.map((organismo) => (
                                                    <option
                                                        key={organismo.siglas}
                                                        value={organismo.siglas}
                                                    >
                                                        {organismo.siglas} - {organismo.nombre}
                                                    </option>
                                                ))}
                                            </select>
                                            <button
                                                type='button'
                                                className='new-button-edit'
                                                onClick={toggleOrgForm}
                                            >
                                                <IoAddCircleOutline />
                                            </button>
                                        </div>
                                        
                                        <div className="dropdown-Empl full-width">
                                            <select 
                                                value={selectTipEnt} 
                                                onChange={(e) => setSelectTipEnt(e.target.value)} 
                                                className="select"
                                            >
                                                <option value="">TIPO ENTIDAD</option>
                                                {tipEnt.map((tipoEnt) => (
                                                    <option key={tipoEnt.value} value={tipoEnt.value}>
                                                        {tipoEnt.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                    
                                    <div className="input-row-edit">
                                        <div className="dropdown-new-edit full-width" style={{position: 'relative'}}>
                                            <Select
                                                isMulti
                                                value={getOpcionesEntidades().filter(option =>
                                                    selectedEntidades.includes(option.value)
                                                )}
                                                options={getOpcionesEntidades()}
                                                onChange={(selectedOptions) => {
                                                    const nuevasSiglas = selectedOptions.map(option => option.value);
                                                    setSelectedEntidades(nuevasSiglas);
                                                }}
                                                className='basic-multi-select'
                                                classNamePrefix='select'
                                                placeholder='SELECCIONAR ENTIDADES'
                                                isDisabled={loadingEntidades}
                                                noOptionsMessage={() => "No hay entidades disponibles"}
                                            />
                                            <button
                                                type='button'
                                                className='new-button-edit'
                                                onClick={toggleEntidadForm}
                                                disabled={!selectOrg || !selectTipEnt}
                                                title="Agregar nueva entidad"
                                            >
                                                <IoAddCircleOutline />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Mostrar entidades seleccionadas actualmente */}
                                    {selectedEntidades.length > 0 && (
                                        <div className="entidades-seleccionadas">
                                            <h4>Entidades seleccionadas:</h4>
                                            {selectedEntidades.map(siglas => {
                                                // Buscar la entidad en las entidades del empleador o en las cargadas
                                                const entidad = editingEmpleador.entidades?.find(e => e.siglas === siglas) || 
                                                              todasLasEntidades.find(e => e.siglas === siglas) ||
                                                              EntidadesFiltradas.find(e => e.value === siglas)?.data;
                                                return entidad ? (
                                                    <div key={siglas} className="entidad-item">
                                                        <strong>{entidad.siglas}</strong> - {entidad.nombre}
                                                        {entidad.organismo && ` (${entidad.organismo.siglas} - ${entidad.tipoEntidad})`}
                                                    </div>
                                                ) : (
                                                    <div key={siglas} className="entidad-item">
                                                        {siglas}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                                
                                <div className="work-experience-container">
                                    <div className="input-row-edit">
                                        <select
                                            value={editingEmpleador.experienciaLaboral || ''}
                                            onChange={(e) => setEditingEmpleador({
                                                ...editingEmpleador,
                                                experienciaLaboral: e.target.value
                                            })}
                                            className='select full-width'
                                        >
                                            <option value="">EXPERIENCIA LABORAL</option>
                                            {expLab.map((option) => (
                                                <option key={option.value} value={option.value}>
                                                    {option.label}
                                                </option>
                                            ))}
                                        </select>
                                        
                                        <select
                                            value={editingEmpleador.categoriaOcupacional || ''}
                                            onChange={(e) => setEditingEmpleador({
                                                ...editingEmpleador,
                                                categoriaOcupacional: e.target.value
                                            })}
                                            className='select full-width'
                                        >
                                            <option value="">CATEGORÍA OCUPACIONAL</option>
                                            {catOcup.map((option) => (
                                                <option key={option.value} value={option.value}>
                                                    {option.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className='modal-buttons'>
                                    <button
                                        type='button'
                                        className='cancel-btn'
                                        onClick={closeModal}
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
                                <label>Siglas</label>
                                <input 
                                    type='text'
                                    value={newOrganismo.siglas}
                                    onChange={(e) => setNewOrganismo({
                                        ...newOrganismo,
                                        siglas: e.target.value.toUpperCase()
                                    })}
                                    maxLength='10'
                                    style={{color: 'black'}}
                                    className='placeholder-red'
                                    required
                                />
                            </div>
                            <div className='input-group'>
                                <label>Nombre</label>
                                <input 
                                    type='text'
                                    value={newOrganismo.nombre}
                                    onChange={(e) => setNewOrganismo({
                                        ...newOrganismo,
                                        nombre: e.target.value
                                    })}
                                    maxLength='50'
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
                                    maxLength='50'
                                    style={{color: 'black'}}
                                    className='placeholder-red'
                                    required
                                />
                            </div>
                            <div className='input-group'>
                                <label>Organismo</label>
                                <input 
                                    type='text'
                                    value={organismos.find(o => o.siglas === selectOrg)?.nombre || selectOrg}
                                    disabled
                                />
                            </div>
                            <div className='input-group'>
                                <label>Tipo de Entidad</label>
                                <input 
                                    type='text'
                                    value={tipEnt.find(t => t.value === selectTipEnt)?.label || selectTipEnt}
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

export default EmpME;