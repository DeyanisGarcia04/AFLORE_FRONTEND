import React, { useEffect, useState } from 'react';
import "./empstyle.css";
import '../GlobalStyles/Forms.css';
import { CatOcupAPI, EmpleadorAPI, EntidadAPI, ExpLabAPI, NivEscAPI, OrganismoAPI, SexoAPI, TipEntAPI } from '../../API';
import { IoAddCircleOutline, IoClose } from 'react-icons/io5';
import Select from 'react-select';
import '../GlobalStyles/NotifStyle.css';

function EmpAdd() {
    const [selectSex, setSelectSex] = useState("");
    const [selectProv, setSelectProv] = useState("");
    const [selectTipEnt, setSelectTipEnt] = useState('');
    const [selectExp, setSelectExp] = useState("");
    const [selectNivEsc, setSelectNivEsc] = useState('');
    const [selectCatOcup, setSelectCatOcup] = useState('');
    const [selectOrg, setSelectOrg] = useState('');
    const [selectedEntidades, setSelectedEntidades] = useState([]);
    const [organismos, setOrganismos] = useState([]);
    const [entidades, setEntidades] = useState([]);
    const [EntidadesFiltradas, setEntidadesFiltradas] = useState([]);
    const [loadingEntidades, setLoadingEntidades] = useState(false);
    const [ci, setCi] = useState('');
    const [nombre, setNombre] = useState('');
    const [telefono, setTelefono] = useState('');
    const [correo, setCorreo] = useState('');
    const [errorGuardado, setErrorGuardado] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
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
    
    // Estados para notificaciones
    const [showNotification, setShowNotification] = useState(false);
    const [notificationMessage, setNotificationMessage] = useState('');
    const [notificationType, setNotificationType] = useState(''); // 'success' o 'error'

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
            showNotificationMessage('Error al cargar datos: ' + error.message, 'error');
            setLoading(false);
        }
      };
      fetchData();
    }, []);

    //Cargar organismos
    useEffect(() => {
        const fetchOrganismos = async () => {
            try {
                const data = await OrganismoAPI.getOrganismos();
                setOrganismos(data);
                setLoading(false);
            } catch (error) {
                showNotificationMessage('Error al cargar organismos: ' + error.message, 'error');
                setLoading(false);
            }
        };
        fetchOrganismos();
    }, []);

    //Cargar entidades filtradas
    useEffect(() => {
        const loadEntidades = async () => {
            if(selectOrg && selectTipEnt) {
                setLoadingEntidades(true);
                try {
                    const data = await EntidadAPI.getEntidadesFiltradas(selectOrg, selectTipEnt);
                    setEntidadesFiltradas(data.map(ent => ({
                        value: ent.siglas,
                        label: ent.nombre
                    })));
                } catch (error) {
                    console.error('Error cargando entidades ',error);
                    showNotificationMessage('Error al cargar entidades: ' + error.message, 'error');
                    setEntidadesFiltradas([]);
                } finally {
                    setLoadingEntidades(false);
                }
            } else {
                setEntidadesFiltradas([]);
                setSelectedEntidades([]);
            }
        };
        loadEntidades();
    }, [selectOrg, selectTipEnt]);

    //Crear Empleador
    const handleSaveEmpleador = async (e) => {
        e.preventDefault();
        if(!ci || !nombre || selectedEntidades.length === 0) {
            showNotificationMessage('Faltan campos obligatorios', 'error');
            return;
        }

        if (ci.length !== 11) {
            showNotificationMessage('El carnet debe tener 11 dígitos', 'error');
            return;
        }

        //crea objeto empleador
        const nuevoEmpleador = {
            ci: ci,
            nombre: nombre,
            telefono: telefono,
            correo: correo,
            sexo: selectSex,
            entidades: selectedEntidades,
            experienciaLaboral: selectExp,
            nivelEscolar: selectNivEsc,
            categoriaOcupacional: selectCatOcup,
            provincia: selectProv,
        };

        try {
            await EmpleadorAPI.saveEmpleador(nuevoEmpleador);
            showNotificationMessage('Empleador guardado exitosamente', 'success');

            //Resetear formulario
            setCi('');
            setNombre('');
            setTelefono('');
            setCorreo('');
            setSelectExp('');
            setSelectSex('');
            setSelectedEntidades([]);
            setSelectOrg('');
            setSelectTipEnt('');
            setSelectNivEsc('');
            setSelectCatOcup('');
            setSelectProv('');
        } catch (error) {
            setErrorGuardado(error.message);
            showNotificationMessage(`Error al guardar: ${error.message}`, 'error');
        }
    }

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
            setNewOrganismo({siglas: '', nombre: ''})
            showNotificationMessage('Organismo creado correctamente', 'success');
        } catch (error) {
            showNotificationMessage(`Error al crear organismo: ${error.message}`, 'error');
        }
    }

    // Función para abrir formulario de entidad con valores preseleccionados
    const toggleEntidadForm = () => {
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

            // Actualizar lista de entidades
            const data = await EntidadAPI.getEntidadesFiltradas(selectOrg, selectTipEnt);
            const options = data.map(ent => ({
                value: ent.siglas,
                label: ent.nombre
            }));
            setEntidadesFiltradas(options);

            //Seleccionar automaticamente la nueva entidad
            setSelectedEntidades(prev => [...prev, newEntidad.siglas])
            
            toggleEntidadForm();
            setNewEntidad({ siglas: '', nombre: '', tipoEntidad: '', organismo: '' });
            showNotificationMessage('Entidad creada correctamente', 'success');
        } catch (error) {
            showNotificationMessage(`Error al crear entidad: ${error.message}`, 'error');
        }
    }

    //Efecto de color dinamico
    useEffect(() => {
      const entidadSelect = document.querySelector('.entidad-select');
      if (entidadSelect) {
        entidadSelect.style.color = selectedEntidades === '' ? 'red' : 'black';
      }
    }, [selectedEntidades])
    

    return(
        <div className="Empl-container">
            <h1 className="Empl-title">Adicionar Empleador</h1>
            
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
                        <div className='input-row'>
                            <div className="dropdown-Empl full-width">
                                <select value={selectSex} onChange={(e) => setSelectSex(e.target.value)} className="select">
                                    <option value="">SEXO</option>
                                    {sexo.map((sexo) => <option key={sexo.value} value={sexo.value}>{sexo.label}</option>)}
                                </select>
                            </div>
                            <div className="dropdown-Empl full-width">
                                <select value={selectNivEsc} onChange={(e) => setSelectNivEsc(e.target.value)} className="select">
                                    <option value="">NIVEL ESCOLAR</option>
                                    {nivEsc.map((NivEsc) => <option key={NivEsc.value} value={NivEsc.value}>{NivEsc.label}</option>)}
                                </select>
                            </div>
                        </div>
                        
                        <div className="input-row">
                            <input 
                                type="text" 
                                placeholder="Telefono" 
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
                                maxLength='20'
                            />
                        </div>
                        
                    </div>
                </div>
                <div className="work-container">
                    <div className="input-row">
                        <div className="dropdown-new full-width">
                            <select 
                                value={selectOrg}
                                onChange={(e) => setSelectOrg(e.target.value)}
                                className='select'
                                disabled={loading}
                            >
                                <option value=''>ORGANISMO</option>
                                {loading && <option>Cargando organismos...</option>}
                                {error && (
                                    <option value="" disabled style={{ color: 'red' }}>
                                        Error: {error}
                                    </option>
                                )}
                                {organismos.map((organismo) => (
                                    <option
                                        key={organismo.siglas}
                                        value={organismo.siglas}
                                    >
                                        {organismo.siglas}
                                    </option>
                                ))}
                            </select>
                            <button
                                type='button'
                                className='new-button'
                                onClick={toggleOrgForm}
                            >
                                <IoAddCircleOutline />
                            </button>
                        </div>
                        <div className="dropdown-Empl full-width">
                            <select value={selectTipEnt} onChange={(e) => setSelectTipEnt(e.target.value)} className="select">
                                <option value="">TIPO ENTIDAD</option>
                                {tipEnt.map((tipoEnt) => <option key={tipoEnt.value} value={tipoEnt.value}>{tipoEnt.label}</option>)}
                            </select>
                        </div>
                    </div>
                    
                    <div className="input-row">
                        <div className="dropdown-new full-width">
                            <Select 
                                isMulti
                                value={EntidadesFiltradas.filter(option => 
                                    selectedEntidades.includes(option.value)
                                )}
                                options={EntidadesFiltradas}
                                onChange={(selectedOptions) => {
                                    const selectedValues = selectedOptions 
                                    ? Array.isArray(selectedOptions)
                                        ? selectedOptions.map(option => option.value)
                                        : [selectedOptions.value]
                                    : [];
                                    
                                    setSelectedEntidades(selectedValues);
                                }}
                                className='basic-multi-select'
                                classNamePrefix="entidad-select"
                                placeholder="ENTIDAD"
                                isDisabled={!selectOrg || !selectTipEnt || loadingEntidades}
                                styles={{
                                    placeholder: (provided) => ({
                                    ...provided,
                                    color: selectedEntidades.length === 0 ? 'red' : '#999'
                                    })
                                }}
                            />
                            <button
                                type='button'
                                className='new-button'
                                onClick={toggleEntidadForm}
                                disabled={!selectOrg || !selectTipEnt}
                            >
                                <IoAddCircleOutline />
                            </button>
                        </div>
                    </div>
                </div>

                <div className="work-experience-container">
                    <div className="input-row">
                        <div className="dropdown-Empl full-width">
                            <select value={selectExp} onChange={(e) => setSelectExp(e.target.value)} className="select">
                                <option value="">EXPERIENCIA LABORAL</option>
                                {expLab.map((experiencia) => <option key={experiencia.value} value={experiencia.value}>{experiencia.label}</option>)}
                            </select>
                        </div>
                        <div className="dropdown-Empl full-width">
                            <select value={selectCatOcup} onChange={(e) => setSelectCatOcup(e.target.value)} className="select">
                                <option value="">CATEGORIA OCUPACIONAL</option>
                                {catOcup.map((CatOcup) => <option key={CatOcup.value} value={CatOcup.value}>{CatOcup.label}</option>)}
                            </select>
                        </div>
                    </div>
                </div>

                <div className="button-container">
                    <button 
                        className="button" 
                        type="button"
                        onClick={handleSaveEmpleador}
                    >Guardar</button>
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
        </div>
    )
}

export default EmpAdd;