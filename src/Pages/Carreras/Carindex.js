import React, { useEffect, useState } from 'react';
import './carstyle.css';
import '../GlobalStyles/table.css';
import '../GlobalStyles/Forms.css';
import '../GlobalStyles/NotifStyle.css';
import { CarreraAPI, FacultadAPI, TCAPI } from '../../API';
import { IoAddCircleOutline, IoClose } from 'react-icons/io5';
import { CiEdit } from 'react-icons/ci';
import { AiOutlineClose, AiOutlineDelete } from 'react-icons/ai';

function Carrera() {
    const [selectFac, setSelectFac] = useState('');
    const [selectTipoCurso, setSelectTipoCurso] = useState('');
    const [siglas, setSiglas] = useState('');
    const [nombre, setNombre] = useState('');
    const [facultad, setFacultad] = useState([]);
    const [tipoCursos, setTipoCursos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showFacForm, setShowFacForm] = useState(false);
    const [carreraList, setCarreraList] = useState([]);
    const [newFacultad, setNewFacultad] = useState({
        siglas: '',
        nombre: '',
    });
    const [editingCarrera, setEditingCarrera] = useState(null);
    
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

    // Obtiene facultades
    useEffect(() => {
      const fetchFacultad = async () => {
        try {
            const data = await FacultadAPI.getFacultades();
            setFacultad(data);
            setLoading(false);
        } catch (error) {
            setError(error.message);
            setLoading(false);
        }
      };
      fetchFacultad();
    }, []);

    // Obtener tipos de curso
    useEffect(() => {
      const fetchTipoCursos = async () => {
        try {
            const data = await TCAPI.getTCs();
            setTipoCursos(data);
        } catch (error) {
            setError(error.message);
        }
      };
      fetchTipoCursos();
    }, []);

    // Obtener carreras
    useEffect(() => {
      const fetchCarreras = async () => {
        try {
            const data = await CarreraAPI.getCarreras();
            setCarreraList(data);
        } catch (error) {
            setError(error.message);
        }
      };
      fetchCarreras();
    }, []);

    // Función para abrir y cerrar formulario de nueva facultad
    const toggleFacForm = () => setShowFacForm(!showFacForm);

    // Guardar facultad
    const handleSaveFacultad = async (e) => {
        e.preventDefault();
        try {
            const savedFacultad = await FacultadAPI.saveFacultad(newFacultad);
            
            // Actualizar lista de facultades
            const data = await FacultadAPI.getFacultades();
            setFacultad(data);

            // Seleccionar automáticamente la nueva facultad por su ID
            setSelectFac(savedFacultad.id);
            
            toggleFacForm();
            setNewFacultad({siglas: '', nombre: ''});
            showNotificationMessage('Facultad creada correctamente', 'success');
        } catch (error) {
            showNotificationMessage('Error al crear facultad: ' + error.message, 'error');
        }
    }
    
    // Guardar carrera
    const handleSaveCarrera = async (e) => {
        e.preventDefault();

        if(!siglas || !nombre || !selectFac || !selectTipoCurso) {
            showNotificationMessage('Todos los campos son obligatorios', 'error');
            return;
        }

        // Crear objeto carrera
        const nuevaCarrera = {
            siglas: siglas,
            nombre: nombre,
            facultad: { id: selectFac },
            tipoCurso: { id: selectTipoCurso }
        };

        try {
            await CarreraAPI.saveCarrera(nuevaCarrera);
            showNotificationMessage('Carrera guardada exitosamente', 'success');
            
            const updatedList = await CarreraAPI.getCarreras();
            setCarreraList(updatedList);

            // Resetear formulario
            setSiglas('');
            setNombre('');
            setSelectFac('');
            setSelectTipoCurso('');
        } catch (error) {
            setError(error.message);
            showNotificationMessage('Error al guardar: ' + error.message, 'error');
        }
    }

    // Manejar edición
    const handleEdit = (carrera) => {
        setEditingCarrera({
            ...carrera,
            id: carrera.id,
            facultadId: carrera.facultad?.id || '',
            tipoCursoId: carrera.tipoCurso?.id || ''
        });
    }

    // Actualizar carrera
    const handleUpdate = async (e) => {
        e.preventDefault();

        if (
            !editingCarrera?.siglas?.trim() || 
            !editingCarrera?.nombre?.trim() || 
            !editingCarrera?.facultadId?.trim() ||
            !editingCarrera?.tipoCursoId?.trim()
        ) {
            showNotificationMessage('Por favor complete todos los campos', 'error');
            return;
        }

        try {
            const updatedCarrera = await CarreraAPI.updateCarrera(
                editingCarrera.id,
                {
                    siglas: editingCarrera.siglas,
                    nombre: editingCarrera.nombre,
                    facultad: { id: editingCarrera.facultadId },
                    tipoCurso: { id: editingCarrera.tipoCursoId }
                }
            );

            setCarreraList(prev => prev.map(car =>
                car.id === updatedCarrera.id ? updatedCarrera : car
            ));

            setEditingCarrera(null);
            showNotificationMessage('Carrera actualizada correctamente', 'success');
        } catch (error) {
            let errorMessage = 'Error al actualizar la carrera';
            if (error.response) {
                errorMessage += `: ${error.response.data || error.response.statusText}`;
            } else if (error.request) {
                errorMessage += ': No se recibió respuesta del servidor';
            } else {
                errorMessage += `: ${error.message}`;
            }
            
            showNotificationMessage(errorMessage, 'error');
            setEditingCarrera(null);
        }
    };

    // Manejar eliminación
    const handleDelete = async (id) => {
        if (window.confirm('¿Está seguro que desea eliminar la carrera?')) {
            try {
                await CarreraAPI.deleteCarrera(id);
                setCarreraList(carreraList.filter(car => car.id !== id));
                showNotificationMessage('Carrera eliminada correctamente', 'success');
            } catch (error) {
                console.error("Error eliminando carrera ", error);
                showNotificationMessage('Error al eliminar carrera: ' + error.message, 'error');
            }
        }
    }

    // Efecto para manejar el color dinámicamente
    useEffect(() => {
        const facultadSelect = document.querySelector('.facultad-select');
        const tipoCursoSelect = document.querySelector('.tipo-curso-select');
        
        if(facultadSelect) {
            facultadSelect.style.color = selectFac === '' ? 'red' : 'black';
        }
        
        if(tipoCursoSelect) {
            tipoCursoSelect.style.color = selectTipoCurso === '' ? 'red' : 'black';
        }
    }, [selectFac, selectTipoCurso]);

    return(
        <div className="container">
            <h1 className="title">Carrera</h1>
            <div className="form-scroll-container">
                <div className="carAdd-container">
                    <form className="add-container">
                        <div className="input-row">
                            <div className="input-group">
                                <input 
                                    type="text" 
                                    placeholder="Siglas" 
                                    required 
                                    value={siglas}
                                    onChange={(e) => setSiglas(e.target.value.toUpperCase())}
                                    className="siglas-input placeholder-red"
                                    style={{color: 'black'}}
                                    maxLength='10'
                                />
                            </div>
                            <div className="input-group">
                                <input 
                                    type="text" 
                                    placeholder="Nombre" 
                                    required 
                                    value={nombre}
                                    onChange={(e) => setNombre(e.target.value)}
                                    className="nombre-input placeholder-red"
                                    style={{color: 'black'}}
                                    maxLength='30'
                                />
                            </div>
                        </div>

                        <div className='input-row'>
                            <div className="input-group combo-group">
                                <div className="dropdown-new combo-item">
                                    <select 
                                        value={selectFac} 
                                        onChange={(e) => setSelectFac(e.target.value)} 
                                        className="facultad-select"
                                        disabled={loading}
                                    >
                                        <option value="">Seleccionar Facultad</option>
                                        {loading && <option>Cargando...</option>}
                                        {error && <option style={{color: 'red'}}>Error: {error}</option>}
                                        {facultad.map((fac) => (
                                            <option
                                                key={fac.id}
                                                value={fac.id}
                                            >
                                                {fac.siglas} - {fac.nombre}
                                            </option>
                                        ))}
                                    </select>
                                    <button
                                        type='button'
                                        className='new-button'
                                        onClick={toggleFacForm}
                                    >
                                        <IoAddCircleOutline />
                                    </button>
                                </div>
                            </div>

                            <div className="input-group combo-group">
                                <div className="dropdown combo-item">
                                    <select 
                                        value={selectTipoCurso} 
                                        onChange={(e) => setSelectTipoCurso(e.target.value)} 
                                        className="tipo-curso-select"
                                        disabled={tipoCursos.length === 0}
                                    >
                                        <option value="">Seleccionar Tipo de Curso</option>
                                        {tipoCursos.map((tc) => (
                                            <option
                                                key={tc.id}
                                                value={tc.id}
                                            >
                                                {tc.nombre}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>
                        
                        <div className="button-container">
                            <button 
                                className="button" 
                                type="button"
                                onClick={handleSaveCarrera}
                            >
                                Guardar
                            </button>
                        </div>
                    </form>
                </div>
                
                
                <h2>Lista de Carreras</h2>
                <div className='table-container'>
                    <div className='table-wrapper'>
                        <table className='table'>
                            <thead>
                                <tr>
                                    <th>Siglas</th>
                                    <th>Nombre</th>
                                    <th>Facultad</th>
                                    <th>Tipo de Curso</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {carreraList.map((carrera) => (
                                    <tr key={carrera.id}>
                                        <td>{carrera.siglas}</td>
                                        <td>{carrera.nombre}</td>
                                        <td>{carrera.facultad?.siglas}</td>
                                        <td>{carrera.tipoCurso?.siglas}</td>
                                        <td>
                                            <button
                                                className='edit-button'
                                                onClick={() => handleEdit(carrera)}
                                            >
                                                <CiEdit />
                                            </button>
                                            <button
                                                className='delete-button'
                                                onClick={() => handleDelete(carrera.id)}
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
            </div>

            {/* Formulario flotante agregar facultad */}
            {showFacForm && (
                <div className='modal-overlay'>
                    <div className='form-modal'>
                        <div className='modal-header'>
                            <h3>Nueva facultad</h3>
                            <button
                                className='close-btn'
                                onClick={toggleFacForm}
                            >
                                <IoClose />
                            </button>
                        </div>
                        <form onSubmit={handleSaveFacultad}>
                            <div className='input-group'>
                                <input 
                                    type='text'
                                    placeholder='Siglas'
                                    value={newFacultad.siglas}
                                    onChange={(e) => setNewFacultad({
                                        ...newFacultad,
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
                                    value={newFacultad.nombre}
                                    onChange={(e) => setNewFacultad({
                                        ...newFacultad,
                                        nombre: e.target.value
                                    })}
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
                                    onClick={toggleFacForm}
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

            {/* Formulario flotante de edición */}
            {editingCarrera && (
                <div className='modal-overlay'>
                    <div className='edit-modal'>
                        <div className='modal-header'>
                            <h2>Editar Carrera</h2>
                            <button
                                className='close-btn'
                                onClick={() => setEditingCarrera(null)}
                            >
                                <AiOutlineClose />
                            </button>
                        </div>

                        <form onSubmit={handleUpdate}>
                            <div className='input-row'>
                                <div className="input-group">
                                    <input 
                                        type='text'
                                        placeholder='Siglas'
                                        value={editingCarrera.siglas}
                                        onChange={(e) => setEditingCarrera({
                                            ...editingCarrera,
                                            siglas: e.target.value.toUpperCase()
                                        })}
                                        maxLength='10'
                                        style={{color: 'black'}}
                                        className='placeholder-red'
                                        required
                                    />
                                </div>
                                <div className="input-group">
                                    <input 
                                        type='text'
                                        placeholder='Nombre'
                                        value={editingCarrera.nombre}
                                        onChange={(e) => setEditingCarrera({
                                            ...editingCarrera,
                                            nombre: e.target.value
                                        })}
                                        maxLength='30'
                                        style={{color: 'black'}}
                                        className='placeholder-red'
                                        required
                                    />
                                </div>
                            </div>

                            <div className="dropdowns-container edit-dropdowns">
                                <div className="input-group">
                                    <select
                                        value={editingCarrera.facultadId || ''}
                                        onChange={(e) => setEditingCarrera({
                                            ...editingCarrera,
                                            facultadId: e.target.value
                                        })}
                                        className='select'
                                    >
                                        <option value=''>Seleccionar Facultad</option>
                                        {facultad.map((fac) => (
                                            <option
                                                key={fac.id}
                                                value={fac.id}
                                            >
                                                {fac.siglas} - {fac.nombre}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                
                                <div className="input-group">
                                    <select
                                        value={editingCarrera.tipoCursoId || ''}
                                        onChange={(e) => setEditingCarrera({
                                            ...editingCarrera,
                                            tipoCursoId: e.target.value
                                        })}
                                        className='select'
                                    >
                                        <option value=''>Seleccionar Tipo de Curso</option>
                                        {tipoCursos.map((tc) => (
                                            <option
                                                key={tc.id}
                                                value={tc.id}
                                            >
                                                {tc.nombre}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className='modal-buttons'>
                                <button
                                    type='button'
                                    className='cancel-btn'
                                    onClick={() => setEditingCarrera(null)}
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

export default Carrera;