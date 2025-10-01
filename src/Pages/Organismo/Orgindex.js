import { useState, useEffect } from 'react';
import { OrganismoAPI } from '../../API';
import './orgstyle.css'; 
import '../GlobalStyles/table.css';
import '../GlobalStyles/Forms.css';
import { CiEdit } from 'react-icons/ci';
import { AiOutlineClose, AiOutlineDelete } from 'react-icons/ai';
import '../GlobalStyles/NotifStyle.css';

function Organismo() {
    const [siglas, setSiglas] = useState('');
    const [nombre, setNombre] = useState('');
    const [organismoList, setOrganismoList] = useState([]);
    const [editingOrganismo, setEditingOrganismo] = useState(null);
    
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

    // Cargar lista de organismos al montar el componente
    useEffect(() => {
        const cargarOrganismos = async () => {
            try {
                const data = await OrganismoAPI.getOrganismos();
                setOrganismoList(data);
            } catch (error) {
                showNotificationMessage('Error cargando organismos: ' + error.message, 'error');
            }
        };
        cargarOrganismos();
    }, []);

    // Guardar Organismo
    const handleSave = async (e) => {
        e.preventDefault();
        
        if(!siglas || !nombre) {
            showNotificationMessage('Todos los campos son obligatorios', 'error');
            return;
        }

        const newOrganismo = {
            siglas: siglas,
            nombre: nombre
        };

        try {
            await OrganismoAPI.saveOrganismo(newOrganismo);
            showNotificationMessage('Organismo guardado correctamente', 'success');

            // Recargar lista actualizada
            const updatedList = await OrganismoAPI.getOrganismos();
            setOrganismoList(updatedList);

            // Resetear formulario
            setSiglas('');
            setNombre('');
        } catch (error) {
            showNotificationMessage('Error al guardar: ' + error.message, 'error');
        }
    };

    //Manejar edicion
    const handleEdit = (organismo) => {
        setEditingOrganismo({
            ...organismo,
            originalSiglas: organismo.siglas
        });
    }

    //Actualizar organismo
    const handleUpdate = async (e) => {
        e.preventDefault();
        
        if (!editingOrganismo?.siglas?.trim() || !editingOrganismo?.nombre?.trim()) {
            showNotificationMessage('Por favor complete todos los campos', 'error');
            return;
        }

        try {
            const updatedOrganismo = await OrganismoAPI.updateOrganismo(
                editingOrganismo.originalSiglas,
                {
                    siglas: editingOrganismo.siglas,
                    nombre: editingOrganismo.nombre
                }
            );

            // Actualizar lista local
            setOrganismoList(prev => 
                prev.map(org => 
                    org.siglas === editingOrganismo.originalSiglas ? updatedOrganismo : org
                )
            );

            setEditingOrganismo(null);
            showNotificationMessage('Organismo actualizado exitosamente', 'success');
            
        } catch (error) {
            let errorMessage = 'Error al actualizar el organismo';
            if (error.response) {
                errorMessage += `: ${error.response.data.message || error.response.statusText}`;
            } else if (error.request) {
                errorMessage += ': No se recibió respuesta del servidor';
            } else {
                errorMessage += `: ${error.message}`;
            }
            
            showNotificationMessage(errorMessage, 'error');
            setEditingOrganismo(null);
        }
    };

    //Maneja el eliminar
    const handleDelete = async (siglas) => {
        if (window.confirm('¿Estás seguro de eliminar este organismo?')){
            try {
                await OrganismoAPI.deleteOrganismo(siglas);
                setOrganismoList(organismoList.filter(org => org.siglas !== siglas));
                showNotificationMessage('Organismo eliminado correctamente', 'success');
            }catch (error) {
                console.error("Error eliminando organismo ", error);
                showNotificationMessage('Error al eliminar organismo: ' + error.message, 'error');
            }
        }
    };

    return(
        <div className="container">
            <h1>Organismos</h1>

            <div className="add-container">
                <div className="input-row">
                    <input 
                        type="text" 
                        placeholder="Siglas" 
                        required 
                        value={siglas}
                        onChange={(e) => setSiglas(e.target.value.toUpperCase())}
                        maxLength="10"
                        style={{color: 'black'}}
                        className='placeholder-red'
                    />
                    <input 
                        type="text" 
                        placeholder="Nombre" 
                        required 
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        maxLength='50'
                        style={{color: 'black'}}
                        className='placeholder-red'
                    />
                </div>
                
                <button 
                    className="save-btn" 
                    type="button"
                    onClick={handleSave}
                >
                    Guardar
                </button>
            </div>

            <div className='table-wrapper' style={{maxHeight: '55vh'}}>
                <table className='table'>
                    <thead>
                        <tr>
                            <th>Siglas</th>
                            <th>Nombre</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {organismoList.map((organismo) => (
                            <tr key={organismo.siglas}>
                                <td>{organismo.siglas}</td>
                                <td>{organismo.nombre}</td>
                                <td>
                                    <button 
                                        className='edit-button'
                                        onClick={() => handleEdit(organismo)}
                                        aria-label="Editar organismo"
                                    >
                                        <CiEdit />
                                    </button>
                                    <button 
                                        className='delete-button'
                                        onClick={() => handleDelete(organismo.siglas)}
                                        aria-label="Eliminar organismo"
                                    >
                                        <AiOutlineDelete />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/*Modal de Edicion*/}
            {editingOrganismo && (
                <div className='modal-overlay'>
                    <div className='edit-modal'>
                        <div className='modal-header'>
                            <h2>Editar Organismo</h2>
                            <button
                                className='close-btn'
                                onClick={() => setEditingOrganismo(null)}
                                aria-label="Cerrar modal"
                            >
                                <AiOutlineClose />
                            </button>
                        </div>

                        <form onSubmit={handleUpdate}>
                            <div className='input-row'>
                                <input
                                    type='text'
                                    placeholder='Siglas'
                                    value={editingOrganismo.siglas}
                                    onChange={(e) => setEditingOrganismo({
                                        ...editingOrganismo,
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
                                    value={editingOrganismo.nombre}
                                    onChange={(e) => setEditingOrganismo({
                                        ...editingOrganismo,
                                        nombre: e.target.value
                                    })}
                                    maxLength='50'
                                    style={{color: 'black'}}
                                    className='placeholder-red'
                                    required
                                />
                            </div>

                            <div className='modal-buttons'>
                                <button 
                                    type='button'
                                    className='cancel-btn'
                                    onClick={() => setEditingOrganismo(null)}
                                >
                                    Cancelar
                                </button>
                                <button 
                                    type='submit' 
                                    className='save-btn'
                                >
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

export default Organismo;