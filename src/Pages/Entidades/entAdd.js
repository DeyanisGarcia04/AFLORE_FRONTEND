import React, { useState, useEffect } from 'react';
import './entstyle.css';
import '../GlobalStyles/Forms.css';
import { OrganismoAPI , EntidadAPI, TipEntAPI, UbicacionAPI} from '../../API';
import { IoAddCircleOutline, IoClose } from "react-icons/io5";
import '../GlobalStyles/NotifStyle.css';

function EntAdd() {
    const [selectOrg, setSelectOrg] = useState("");
    const [selectTipEnt, setSelectTipEnt] = useState('');
    const [selectProv, setSelectProv] = useState("");
    const [organismos, setOrganismos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showOrgForm, setShowOrgForm] = useState(false);
    const [newOrganismo, setNewOrganismo] = useState({
        siglas: '',
        nombre: ''
    });
    const [siglas, setSiglas] = useState('');
    const [nombreEntidad, setNombreEntidad] = useState('');
    const [provincia, setProvincia] = useState([]);
    const [selectProvincia, setSelectProvincia] = useState('');
    const [municipiosFiltrados, setMunicipiosFiltrados] = useState([]);
    const [selectMunicipio, setSelectMunicipio] = useState('');
    const [tipEnt, setTipEnt] = useState([]);
    const [loadingMunicipio, setLoadingMunicipio] = useState(false);
    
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

    //Cargar tipEnt
    useEffect(() => {
      const fetchData = async () => {
        try {
            setLoading(true);

            const tipEntData = await TipEntAPI.getTipEnt();
            setTipEnt(tipEntData);

            setLoading(false);
        } catch (error) {
            console.error("Error fetching data:", error);
            showNotificationMessage('Error al cargar tipos de entidad: ' + error.message, 'error');
            setLoading(false);
        }
      };
      fetchData();
    }, []);

    //Funcion para abrir y cerrar formulario de nuevo organismo
    const toggleOrgForm = () => setShowOrgForm(!showOrgForm);

    //Maneja envio del nuevo organismo
    const handleSaveOrganismo = async (e) => {
        e.preventDefault();
        try {
            await OrganismoAPI.saveOrganismo(newOrganismo);

            const data = await OrganismoAPI.getOrganismos();
            setOrganismos(data);

            //Seleccionar automaticamente nuevo organismo
            setSelectOrg(newOrganismo.siglas);

            toggleOrgForm();
            setNewOrganismo({siglas: '', nombre: ''});
            showNotificationMessage("Organismo creado correctamente", 'success');
        } catch (error) {
            showNotificationMessage('Error al guardar organismo: ' + error.message, 'error');
        }
    }

    //Obtiene organismos desde la API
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
    }, [])

    // Obtener provincia
    useEffect(() => {
        const fetchProvincia = async () => {
            try {
                const data = await UbicacionAPI.getProvincias();
                setProvincia(data);
            } catch (error) {
                console.error("Error cargando provincias:", error);
                showNotificationMessage('Error al cargar provincias: ' + error.message, 'error');
            }
        };
        fetchProvincia();
    }, []);

    // Obtener municipios filtrados
    useEffect(() => {
        const loadMunicipios = async () => {
            if(selectProvincia) {
                setLoadingMunicipio(true);
                try {
                    const data = await UbicacionAPI.getMunicipiosFiltradas(selectProvincia);
                    const options = data.map(mun => ({
                        value: mun.id,
                        label: mun.nombre
                    }));
                    setMunicipiosFiltrados(options);
                } catch (error) {
                    showNotificationMessage('Error al cargar municipios: ' + error.message, 'error');
                    setMunicipiosFiltrados([]);
                } finally {
                    setLoadingMunicipio(false);
                }
            } else {
                setMunicipiosFiltrados([]);
                setSelectMunicipio('');
            }
        };
        loadMunicipios();
    }, [selectProvincia]);
    
    //Maneja el guardado de la entidad
    const handleSaveEntidad = async (e) => {
        e.preventDefault();

        if(!siglas || !nombreEntidad || !selectOrg || !selectTipEnt) {
            showNotificationMessage('Todos los campos obligatorios deben estar completos', 'error');
            return;
        }

        //Crea objeto entidad
         const nuevaEntidad = {
            siglas: siglas,
            nombre: nombreEntidad,
            organismo: {siglas: selectOrg} ,
            tipoEntidad: selectTipEnt,
            provincia: selectProv
        };

        try {
            await EntidadAPI.saveEntidad(nuevaEntidad);
            showNotificationMessage('Entidad guardada exitosamente', 'success');

            //Resetear formulario
            setSiglas('');
            setNombreEntidad('');
            setSelectOrg('');
            setSelectTipEnt('');
            setSelectProv('');
        } catch (error) {
            showNotificationMessage('Error al guardar: ' + error.message, 'error');
        }
    }

    //Manejar efectos de color dinamicamente
    useEffect(() => {
      const organismoSelect = document.querySelector('.organismo-select');
      if (organismoSelect) {
        organismoSelect.style.color = selectOrg === '' ? 'red' : 'black';
      }
    }, [selectOrg]);
    
    useEffect(() => {
      const tipEntSelect = document.querySelector('.tipEnt-select');
      if (tipEntSelect) {
        tipEntSelect.style.color = selectTipEnt === '' ? 'red' : 'black';
      }
    }, [selectTipEnt]);
    

    return(
        <div className="container">
            <h1>Entidad Añadir</h1>
            <div className="form-scroll-container">
                <div className="name-container">
                    <input 
                        type="text" 
                        placeholder="Siglas" 
                        value={siglas}
                        onChange={(e) => setSiglas(e.target.value.toUpperCase())}
                        maxLength='10'
                        style={{color: 'black'}}
                        className='placeholder-red'
                        required 
                    />
                    <input 
                        type="text" 
                        placeholder="Nombre" 
                        value={nombreEntidad}
                        onChange={(e) => setNombreEntidad(e.target.value)}
                        maxLength='50'
                        style={{color: 'black'}}
                        className='placeholder-red'
                        required 
                    />
                </div>

                <div className="location-container">
                    <div className="input-row full-width-group">
                        <div className="dropdown-Egr full-width">
                            <select 
                                value={selectProvincia} 
                                onChange={(e) => setSelectProvincia(e.target.value)} 
                                className="select"
                            >
                                <option value=''>PROVINCIA</option>
                                {provincia.map((prov) => (
                                <option key={prov.id} value={prov.id}>
                                    {prov.nombre}
                                </option>
                                ))}
                            </select>
                        </div>
                        
                        <div className="dropdown-Egr full-width">
                            <select 
                                value={selectMunicipio} 
                                onChange={(e) => setSelectMunicipio(e.target.value)} 
                                className="municipio-select"
                                disabled={!selectProvincia || loadingMunicipio}
                            >
                                <option value=''>MUNICIPIO</option>
                                {loadingMunicipio ? (
                                <option>Cargando municipios...</option>
                                ) : (
                                municipiosFiltrados.map((mun) => (
                                    <option key={mun.value} value={mun.value}>
                                    {mun.label}
                                    </option>
                                ))
                                )}
                            </select>
                        </div>
                    </div>
                </div>
                
                <div className='ent-container'>
                    <div className="dropdown-Ent">
                        <select
                            value={selectOrg}
                            onChange={(e) => setSelectOrg(e.target.value)}
                            className='organismo-select'
                            disabled={loading}
                        >
                            <option value=''>ORGANISMO</option>
                            {loading && <option>Cargando...</option>}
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
                            className='new-org-button'
                            onClick={toggleOrgForm}
                        >
                            <IoAddCircleOutline />
                        </button>
                    </div>
                    <div className="dropdown-Ent">
                        <select value={selectTipEnt} onChange={(e) => setSelectTipEnt(e.target.value)} className="tipEnt-select">
                            <option value="">TIPO ENTIDAD</option>
                            {tipEnt.map((TipEnt) => <option key={TipEnt.value} value={TipEnt.value}>{TipEnt.label}</option>)}
                        </select>
                    </div>
                </div>

                <div className="button-container">
                    <button 
                        className="button" 
                        type="button"
                        onClick={handleSaveEntidad}
                    >Guardar</button>
                </div>
            </div>
            {/*Formulario flotante*/}
            {showOrgForm && (
                <div className='modal-overlay'>
                    <div className='org-form-modal'>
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
                                    placeholder='Siglas'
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
                                <input 
                                    type='text'
                                    placeholder='Nombre'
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

export default EntAdd;