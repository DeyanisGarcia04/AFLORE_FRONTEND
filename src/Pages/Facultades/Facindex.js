import React, { useEffect, useState } from 'react';
import './facstyle.css';
import '../GlobalStyles/table.css';
import '../GlobalStyles/Forms.css';
import { FacultadAPI } from '../../API';
import { CiEdit } from 'react-icons/ci';
import { AiOutlineClose, AiOutlineDelete } from 'react-icons/ai';
import '../GlobalStyles/NotifStyle.css';

function Facultad() {
    const [siglas, setSiglas] = useState('');
    const [nombre, setNombre] = useState('');
    const [facultadList, setFacultadList] = useState([]);
    const [editingFacultad, setEditingFacultad] = useState(null);
    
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

    // Cargar lista de facultades al montar componente
    useEffect(() => {
      const cargarFacultades = async () => {
        try {
           const data = await FacultadAPI.getFacultades();
           setFacultadList(data); 
        } catch (error) {
            console.error('Error detallado ',error);
            showNotificationMessage('Error cargando facultades: ' + error.message, 'error');
        }
      };
      cargarFacultades();
    }, []);
    
    // Crear facultad
    const handleSave = async (e) => {
        e.preventDefault();
        if(!siglas || !nombre) {
            showNotificationMessage('Por favor complete todos los campos', 'error');
            return;
        }

        try {
            const respuesta = await FacultadAPI.saveFacultad({
                siglas: siglas,
                nombre: nombre
            });

            setFacultadList([...facultadList, respuesta]);

            // Limpiar formulario
            setSiglas('');
            setNombre('');

            showNotificationMessage('Facultad guardada correctamente', 'success');
        } catch (error) {
            console.error('Error guardar ', error);
            showNotificationMessage('Error al guardar: ' + error.message, 'error');
        }
    }

    // Manejar edicion
    const handleEdit = (facultad) => {
        setEditingFacultad(facultad);
    }

    // Actualizar facultad
    const handleUpdate = async (e) => {
        e.preventDefault();

        if(!editingFacultad?.siglas || !editingFacultad?.nombre) {
            showNotificationMessage('Por favor complete todos los campos', 'error');
            return;
        }

        try {
            const updatedFacultad = await FacultadAPI.updateFacultad(editingFacultad);

            setFacultadList(prev => prev.map(fac =>
                fac.id === updatedFacultad.id ? updatedFacultad : fac
            ));

            setEditingFacultad(null);
            showNotificationMessage('Facultad actualizada exitosamente', 'success');
        } catch (error) {
            let errorMessage = 'Error al actualizar la facultad';
            if (error.response) {
                errorMessage += `: ${error.response.data.message || error.response.statusText}`;
            } else if (error.request) {
                errorMessage += ': No se recibió respuesta del servidor';
            } else {
                errorMessage += `: ${error.message}`;
            }
            
            showNotificationMessage(errorMessage, 'error');
            setEditingFacultad(null);
        }
    }

    // Eliminar facultad
    const handleDelete = async (id) => {
        if(window.confirm('¿Estás seguro de eliminar la facultad?')) {
            try {
                await FacultadAPI.deleteFacultad(id);
                setFacultadList(facultadList.filter(fac => fac.id !== id));
                showNotificationMessage('Facultad eliminada correctamente', 'success');
            } catch (error) {
                console.error('Error eliminando facultad', error);
                showNotificationMessage('Error al eliminar facultad: ' + error.message, 'error');
            }
        }
    }

    return(
        <div className="container">
            <h1 className="title">Facultad</h1>
            <div className="add-container">
                <form onSubmit={handleSave}>
                    <div className="input-row">
                        <input 
                            type="text" 
                            placeholder="Siglas" 
                            required 
                            value={siglas}
                            onChange={(e) => setSiglas(e.target.value.toUpperCase())}
                            maxLength='10'
                            style={{color: 'black'}}
                            className='placeholder-red'
                        />
                        <input 
                            type="text" 
                            placeholder="Nombre" 
                            required 
                            value={nombre}
                            onChange={(e) => setNombre(e.target.value)}
                            maxLength='30'
                            style={{color: 'black'}}
                            className='placeholder-red'
                        />
                    </div>
                    <div className="button-container">
                        <button className="button" type="submit">Guardar</button>
                    </div>
                </form>
            </div>

            
            <div className='table-wrapper' style={{maxHeight: '35vh'}}>
                <table className='table'>
                    <thead>
                        <tr>
                            <th>Siglas</th>
                            <th>Nombre</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {facultadList.map((facultad) => (
                            <tr key={facultad.id}>
                                <td>{facultad.siglas}</td>
                                <td>{facultad.nombre}</td>
                                <td>
                                    <button
                                        className='edit-button'
                                        onClick={() => handleEdit(facultad)}
                                    >
                                        <CiEdit />
                                    </button>
                                    <button
                                        className='delete-button'
                                        onClick={() => handleDelete(facultad.id)}
                                    >
                                        <AiOutlineDelete />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Modal de Edicion */}
            {editingFacultad && (
                <div className='modal-overlay'>
                    <div className='edit-modal'>
                        <div className='modal-header'>
                            <h2>Editar Facultad</h2>
                            <button
                                className='close-btn'
                                onClick={() => setEditingFacultad(null)}
                            >
                                <AiOutlineClose />
                            </button>
                        </div>
                        <form onSubmit={handleUpdate}>
                            <div className='input-row'>
                                <input 
                                    type='text'
                                    placeholder='Siglas'
                                    value={editingFacultad.siglas}
                                    onChange={(e) => setEditingFacultad({
                                        ...editingFacultad,
                                        siglas: e.target.value.toUpperCase()
                                    })}
                                    maxLength='10'
                                    style={{color: 'black'}}
                                    className='placeholder-red'
                                    required
                                />
                                <input 
                                    type='text'
                                    placeholder='Nombre'
                                    value={editingFacultad.nombre}
                                    onChange={(e) => setEditingFacultad({
                                        ...editingFacultad,
                                        nombre: e.target.value
                                    })}
                                    maxLength='30'
                                    style={{color: 'black'}}
                                    className='placeholder-red'
                                    required
                                />
                            </div>

                            <div className='modal-buttons'>
                                <button
                                    type='button'
                                    className='cancel-btn'
                                    onClick={() => setEditingFacultad(null)}
                                >
                                    Cancelar
                                </button>
                                <button type='submit' className='save-btn'>
                                    Guardar Cambios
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

export default Facultad;