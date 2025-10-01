import { CiEdit } from "react-icons/ci";
import { CarreraAPI, EgresadoAPI, SexoAPI, TCAPI, UbicacionAPI } from "../../API";
import { AiOutlineDelete } from "react-icons/ai";
import { IoClose } from "react-icons/io5";
import { useEffect, useState } from "react";
import './egstyle.css';
import '../GlobalStyles/NotifStyle.css';

function EgME() {
    const [egresados, setEgresados] = useState([]);
    const [filteredEgresados, setFilteredEgresados] = useState([]);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editingEgresado, setEditingEgresado] = useState(null);
    const [searchCi, setSearchCi] = useState('');
    
    const [formData, setFormData] = useState({
        ci: '',
        nombre: '',
        telefono: '',
        correo: '',
        sexo: '',
        añoGraduacion: '',
        direccion: '',
        selectCarrera: '',
        selectProvincia: '',
        selectMunicipio: ''
    });
    
    const [municipios, setMunicipios] = useState([]);
    const [carreras, setCarreras] = useState([]);
    const [provincias, setProvincias] = useState([]);
    const [sexoOptions, setSexoOptions] = useState([]);
    
    // Estados para notificaciones
    const [showNotification, setShowNotification] = useState(false);
    const [notificationMessage, setNotificationMessage] = useState('');
    const [notificationType, setNotificationType] = useState(''); 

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

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                
                const [carreraData, provinciaData, egresadoData, sexoData] = await Promise.all([
                    CarreraAPI.getCarreras(),
                    UbicacionAPI.getProvincias(),
                    EgresadoAPI.getAllEgresados(),
                    SexoAPI.getSexo() 
                ]);
                
                setCarreras(carreraData);
                setProvincias(provinciaData);
                setEgresados(egresadoData);
                setFilteredEgresados([]);
                setSexoOptions(sexoData);
            } catch (error) {
                setError(error.message);
                showNotificationMessage('Error al cargar datos: ' + error.message, 'error');
            } finally {
                setLoading(false);
            }
        };
        
        fetchData();
    }, []);
    
    useEffect(() => {
        const search = async () => {
            if (searchCi.length < 3) {
                setFilteredEgresados([]);
                return;
            }
            
            try {
                const response = await EgresadoAPI.searchEgresados(searchCi);
                setFilteredEgresados(response);
            } catch (error) {
                console.error('Error buscando egresados', error);
                showNotificationMessage('Error al buscar egresados: ' + error.message, 'error');
                setFilteredEgresados([]);
            }
        };
        
        // Debounce search
        const handler = setTimeout(search, 300);
        return () => clearTimeout(handler);
    }, [searchCi]);
    
    useEffect(() => {
        const loadMunicipios = async () => {
            if (!formData.selectProvincia) {
                setMunicipios([]);
                return;
            }
            
            try {
                const data = await UbicacionAPI.getMunicipiosFiltradas(formData.selectProvincia);
                setMunicipios(data);
            } catch (error) {
                console.error('Error cargando municipios', error);
                showNotificationMessage('Error al cargar municipios: ' + error.message, 'error');
                setMunicipios([]);
            }
        };
        
        loadMunicipios();
    }, [formData.selectProvincia]);
    
    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };
    
    const handleEdit = (egresado) => {
        setEditingEgresado(egresado);
        setFormData({
            ci: egresado.ci,
            nombre: egresado.nombre,
            telefono: egresado.telefono ? egresado.telefono.toString() : '', 
            correo: egresado.correo || '',
            sexo: egresado.sexo || '',
            modalidadCurso: egresado.modalidadCurso || '',
            añoGraduacion: egresado.añoGraduacion ? egresado.añoGraduacion.toString() : '',
            direccion: egresado.direccion || '',
            selectCarrera: egresado.carrera?.siglas || '',
            selectProvincia: egresado.municipio?.provincia?.id || '',
            selectMunicipio: egresado.municipio?.id || ''
        });
    };
    
    const handleUpdate = async (e) => {
        e.preventDefault();
        
        if (!editingEgresado) return;
        
        const cleanedCI = formData.ci.trim().replace(/\D/g, '');
        
        if (cleanedCI.length !== 11 || !formData.nombre || !formData.selectCarrera) {
            showNotificationMessage('CI inválido o faltan campos obligatorios', 'error');
            return;
        }
        
        try {
            const carreraCompleta = carreras.find(c => c.siglas === formData.selectCarrera);
            
            const updatedData = {
                ci: cleanedCI,
                nombre: formData.nombre,
                telefono: formData.telefono ? parseInt(formData.telefono) : null, 
                correo: formData.correo || null,
                añoGraduacion: formData.añoGraduacion ? parseInt(formData.añoGraduacion) : null, 
                sexo: formData.sexo,
                direccion: formData.direccion || null,
                carrera: { 
                    id: carreraCompleta?.id,
                    siglas: formData.selectCarrera 
                },
                municipio: formData.selectMunicipio ? { id: formData.selectMunicipio } : null
            };

            const oldCI = editingEgresado.ci.trim();
            
            await EgresadoAPI.updateEgresado(oldCI, updatedData);
            
            showNotificationMessage('Egresado actualizado exitosamente', 'success');
            const egresadosData = await EgresadoAPI.getAllEgresados();
            setEgresados(egresadosData);
            setEditingEgresado(null);
        } catch (error) {
            showNotificationMessage(`Error al actualizar: ${error.message}`, 'error');
        }
    };
    
    const handleDelete = async (ci) => {
        if (!window.confirm('¿Está seguro de que desea eliminar este egresado?')) return;
        
        try {
            await EgresadoAPI.deleteEgresado(ci);
            showNotificationMessage('Egresado eliminado exitosamente', 'success');
            const egresadoData = await EgresadoAPI.getAllEgresados();
            setEgresados(egresadoData);
        } catch (error) {
            showNotificationMessage(`Error al eliminar: ${error.message}`, 'error');
        }
    };
    
    const displayData = searchCi.length >= 3 ? filteredEgresados : egresados;

    return (
        <div className="container">
            <h1>Listado de Egresados</h1>
            
            {loading ? (
                <div className="loading-message">
                    <p>Cargando...</p>
                </div>
            ) : error ? (
                <div className="error-message">
                    Error: {error}
                </div>
            ) : (
                <>
                    <div className="search-bar">
                        <input 
                            type="text"
                            placeholder="Buscar por CI..."
                            value={searchCi}
                            onChange={(e) => setSearchCi(e.target.value.replace(/\D/g, ''))}
                            className="search-input"
                            maxLength={11}
                        />
                    </div>

                    <div className="table-wrapper" style={{ minHeight: '55vh', maxHeight: '70vh' }}>
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>CI</th>
                                    <th>Nombre</th>
                                    <th>Teléfono</th>
                                    <th>Correo</th>
                                    <th>Carrera</th>
                                    <th>Año de Graduación</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {displayData.length > 0 ? (
                                    displayData.map((egresado) => (
                                        <tr key={egresado.ci}>
                                            <td>{egresado.ci}</td>
                                            <td>{egresado.nombre}</td>
                                            <td>{egresado.telefono}</td>
                                            <td>{egresado.correo}</td>
                                            <td>{egresado.carrera?.nombre || egresado.carrera?.siglas || 'N/A'}</td>
                                            <td>{egresado.añoGraduacion}</td>
                                            <td>
                                                <button
                                                    className="edit-button"
                                                    onClick={() => handleEdit(egresado)}
                                                >
                                                    <CiEdit />
                                                </button>
                                                <button
                                                    className="delete-button"
                                                    onClick={() => handleDelete(egresado.ci)}
                                                >
                                                    <AiOutlineDelete />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="8" className="no-results">
                                            No se encontraron resultados
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Edit Modal */}
                    {editingEgresado && (
                        <div className="modal-overlay">
                            <div className="edit-modal">
                                <div className="modal-header">
                                    <h2>Editar Egresado</h2>
                                    <button
                                        className="close-btn"
                                        onClick={() => setEditingEgresado(null)}
                                    >
                                        <IoClose />
                                    </button>
                                </div>
                                <div className="form-scroll-container">
                                    <form onSubmit={handleUpdate}>
                                        <div className="input-row">
                                            <input
                                                name="ci"
                                                type="text"
                                                placeholder="Carnet de Identidad"
                                                value={formData.ci}
                                                onChange={handleInputChange}
                                                required
                                                pattern="\d{11}"
                                                title="El CI debe tener 11 dígitos"
                                            />
                                            <input
                                                name="nombre"
                                                type="text"
                                                placeholder="Nombre"
                                                value={formData.nombre}
                                                onChange={handleInputChange}
                                                required
                                                maxLength={50}
                                            />
                                        </div>

                                        <div className="input-row">
                                            <input
                                                name="telefono"
                                                type="text"
                                                placeholder="Teléfono"
                                                value={formData.telefono}
                                                onChange={handleInputChange}
                                                maxLength={8}
                                            />
                                            <input
                                                name="correo"
                                                type="email"
                                                placeholder="Correo"
                                                value={formData.correo}
                                                onChange={handleInputChange}
                                                maxLength={50}
                                            />
                                        </div>

                                        <div className="input-row">
                                            <select
                                                name="sexo"
                                                value={formData.sexo}
                                                onChange={handleInputChange}
                                            >
                                                <option value="">SEXO</option>
                                                {sexoOptions.map(sexo => (
                                                    <option key={sexo.value} value={sexo.value}>
                                                        {sexo.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="input-row">
                                            <select
                                                name="añoGraduacion"
                                                value={formData.añoGraduacion}
                                                onChange={handleInputChange}
                                            >
                                                <option value="">AÑO DE GRADUACIÓN</option>
                                                {Array.from(
                                                    { length: new Date().getFullYear() - 1999 },
                                                    (_, i) => 2000 + i
                                                )
                                                .reverse()
                                                .map(year => (
                                                    <option key={year} value={year}>
                                                        {year}
                                                    </option>
                                                ))}
                                            </select>
                                            <input
                                                name="direccion"
                                                type="text"
                                                placeholder="Dirección"
                                                value={formData.direccion}
                                                onChange={handleInputChange}
                                            />
                                        </div>

                                        <div className="input-row">
                                            <select
                                                name="selectCarrera"
                                                value={formData.selectCarrera}
                                                onChange={handleInputChange}
                                                required
                                            >
                                                <option value="">CARRERA</option>
                                                {carreras.map(carrera => (
                                                    <option key={carrera.siglas} value={carrera.siglas}>
                                                        {carrera.nombre}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="input-row">
                                            <select
                                                name="selectProvincia"
                                                value={formData.selectProvincia}
                                                onChange={handleInputChange}
                                            >
                                                <option value="">PROVINCIA</option>
                                                {provincias.map(provincia => (
                                                    <option key={provincia.id} value={provincia.id}>
                                                        {provincia.nombre}
                                                    </option>
                                                ))}
                                            </select>
                                            <select
                                                name="selectMunicipio"
                                                value={formData.selectMunicipio}
                                                onChange={handleInputChange}
                                                disabled={!formData.selectProvincia}
                                            >
                                                <option value="">MUNICIPIO</option>
                                                {municipios.map(municipio => (
                                                    <option key={municipio.id} value={municipio.id}>
                                                        {municipio.nombre}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="modal-buttons">
                                            <button
                                                type="button"
                                                className="cancel-btn"
                                                onClick={() => setEditingEgresado(null)}
                                            >
                                                Cancelar
                                            </button>
                                            <button
                                                type="submit"
                                                className="save-btn"
                                            >
                                                Guardar
                                            </button>
                                        </div>
                                    </form>
                                </div>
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
                </>
            )}
        </div>
    );
}

export default EgME;