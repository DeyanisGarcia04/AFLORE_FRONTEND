import React, { useEffect, useState } from 'react';
import './facstyle.css';
import '../GlobalStyles/table.css';
import '../GlobalStyles/Forms.css';
import { FacultadAPI } from '../../API';
import { CiEdit } from 'react-icons/ci';
import { AiOutlineClose, AiOutlineDelete } from 'react-icons/ai';

function Facultad() {
    const [siglas, setSiglas] = useState('');
    const [nombre, setNombre] = useState('');
    const [facultadList, setFacultadList] = useState([]);
    const [editingFacultad, setEditingFacultad] = useState(null);

    //Cargar lista de facultades al montar componente
    useEffect(() => {
      const cargarFacultades = async () => {
        try {
           const data = await FacultadAPI.getFacultades();
           setFacultadList(data); 
        } catch (error) {
            console.error('Error detallado ',error);
            alert('Error cargando facultades ' + error.message);
        }
      };
      cargarFacultades();
    }, []);
    
    //Crear facultad
    const handleSave = async (e) => {
        e.preventDefault();
        if(!siglas || !nombre) return;

        try {
            const respuesta = await FacultadAPI.saveFacultad({
                siglas: siglas,
                nombre: nombre
            });

            setFacultadList([...facultadList, {siglas, nombre}]);

            //Limpiar formulario
            setSiglas('');
            setNombre('');

            alert('Facultad guardada correctamente');
        } catch (error) {
            console.error('Error guardar ', error);
            alert(error.message);
        }
    }

    //Manejar edicion
    const handleEdit = (facultad) => {
        setEditingFacultad({
            ...facultad,
            originalSiglas: facultad.siglas
        });
    }

    //Actualizar facultad
    const handleUpdate = async (e) => {
        e.preventDefault();

        if(!editingFacultad?.siglas || !editingFacultad?.nombre) {
            alert('Por favor complete todos los campos');
            return;
        }

        try {
            const updatedFacultad = await FacultadAPI.updateFacultad(
                editingFacultad.originalSiglas,
                {
                    siglas: editingFacultad.siglas,
                    nombre: editingFacultad.nombre
                }
            );

            if(editingFacultad.originalSiglas === updatedFacultad.siglas) {
                setFacultadList(prev => prev.map(fac =>
                    fac.siglas === updatedFacultad.siglas ? updatedFacultad : fac
                ));
            } else {
                setFacultadList(prev => [
                    ...prev.filter(fac => fac.siglas !== editingFacultad.originalSiglas),
                    updatedFacultad
                ]);
            }

            setEditingFacultad(null);
            alert('Facultad actualizada exitosamente')
        } catch (error) {
            let errorMessage = 'Error al actualizar la facultad';
            if (error.response) {
                errorMessage += `: ${error.response.data.message || error.response.statusText}`;
            } else if (error.request) {
                errorMessage += ': No se recibió respuesta del servidor';
            } else {
                errorMessage += `: ${error.message}`;
            }
            
            alert(errorMessage);
            setEditingFacultad(null);
        }
    }

    //Eliminar facultad
    const handleDelete = async (siglas) => {
        if(window.confirm('Estas seguro de eliminar la facultad ?')) {
            try {
                await FacultadAPI.deleteFacultad(siglas);
                setFacultadList(facultadList.filter(fac => fac.siglas !== siglas));
                alert('Facultad eliminada correctamente');
            } catch (error) {
                console.error('Error eliminando facultad', error);
                alert('Error al eliminar facultad ' + error.message);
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

            
            <div className='table-wrapper' style={{maxHeight: '45vh'}}>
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
                            <tr key={facultad.siglas}>
                                <td>{facultad.siglas}</td>{}
                                <td>{facultad.nombre}</td>{}
                                <td>
                                    <button
                                        className='edit-button'
                                        onClick={() => handleEdit(facultad)}
                                    >
                                        <CiEdit />
                                    </button>
                                    <button
                                        className='delete-button'
                                        onClick={() => handleDelete(facultad.siglas)}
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
                                    onChange={(e) => setEditingFacultad ({
                                        ...editingFacultad,
                                        siglas: e.target.value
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
                                    onChange={(e) => setEditingFacultad ({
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
        </div>
    )
}

export default Facultad;