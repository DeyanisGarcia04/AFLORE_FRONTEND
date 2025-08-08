import React, { useState, useEffect } from 'react';
import { AiOutlineClose, AiOutlineDelete } from 'react-icons/ai';
import { CiEdit } from 'react-icons/ci';
import './entMEstyle.css';
import '../GlobalStyles/table.css';
import '../GlobalStyles/Forms.css';
import { EntidadAPI, OrganismoAPI, TipEntAPI } from '../../API';
import { IoAddCircleOutline, IoClose } from 'react-icons/io5';

function EntME() {
    const [entList, setEntList] = useState([]);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editingEntidad, setEditingEntidad] = useState(null);
    const [organismo, setOrganismos] = useState([]);
    const [selectOrg, setSelectOrg] = useState('');
    const [selectTipEnt, setSelectTipEnt] = useState('');
    const [showOrgForm, setShowOrgForm] = useState(false);
    const [newOrganismo, setNewOrganismo] = useState({
        siglas: '',
        nombre: ''
    });
    const [tipEnt, setTipEnt] = useState([]);
    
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
            setError(error.message);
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
            setError(error.message);
            setLoading(false);
        }
        };
        fetchOrganismos();
    }, [])
    
    //Cargar entidades
    useEffect(() => {
      const fetchEnt = async () => {
        try {
            const data = await EntidadAPI.getEntidades();
            setEntList(data);
        } catch (error) {
            setError(error.message);
        }
      };
      fetchEnt();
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
            
            // Seleccionar automáticamente el nuevo organismo
            setSelectOrg(newOrganismo.siglas);
            
            toggleOrgForm();
            setNewOrganismo({siglas: '', nombre: ''});
            
        } catch (error) {
            alert(`Error al guardar ${error.message}`);
        }
    }

    //Manejar edicion
    const handleEdit = (entidad) => {
        setEditingEntidad({
            ...entidad,
            originalSiglas: entidad.siglas,
            organismoSiglas: entidad.organismo?.siglas || ''
        });
    };

    //Actualizar entidad
    const handleUpdate = async (e) => {
        e.preventDefault();

        if (
            !editingEntidad?.siglas?.trim() ||
            !editingEntidad?.nombre?.trim() ||
            !editingEntidad?.tipoEntidad?.trim() ||
            !editingEntidad?.organismoSiglas?.trim()
        ) {
            alert('Por favor complete los campos')
            return;
        }

        try {
            const updatedEntidad = await EntidadAPI.updateEntidad(
                editingEntidad.originalSiglas,
                {
                    siglas: editingEntidad.siglas,
                    nombre: editingEntidad.nombre,
                    tipoEntidad: editingEntidad.tipoEntidad,
                    organismo: {siglas: editingEntidad.organismoSiglas}
                }
            );

            if (editingEntidad.originalSiglas === updatedEntidad.siglas) {
                setEntList(prev => [
                    ...prev.filter(ent => ent.siglas !== editingEntidad.originalSiglas),
                    updatedEntidad
                ]);
            }

            setEditingEntidad(null);
            alert('Entidad actualizada correctamente');
        } catch (error) {
            let errorMessage = 'Error al actualizar la carrera';
            if (error.response) {
                errorMessage += `: ${error.response.data || error.response.statusText}`;
            } else if (error.request) {
                errorMessage += ': No se recibió respuesta del servidor';
            } else {
                errorMessage += `: ${error.message}`;
            }
            
            alert(errorMessage);
            setEditingEntidad(null)
        }
    }
    
    //Eliminar entidad
    const handleDelete = async (siglas) => {
        if (window.confirm('¿Estás seguro de eliminar la entidad?')) {
            try {
                await EntidadAPI.deleteEntidad(siglas);
                setEntList(entList.filter(ent => ent.siglas !== siglas));
                alert('Entidad eliminada correctamente');
            } catch (error) {
                console.error('Error eliminando empleador:', error);
                alert(`Error al eliminar: ${error.response?.data?.message || error.message}`);
            }
        }
    }

    return(
        <div className="container">
            <h1>Listado de Entidades</h1>
            <div className="table-wrapper" style={{maxHeight: '80vh'}}>
                <table className="table">
                    <thead>
                        <tr>
                            <th>Siglas</th>
                            <th>Nombre</th>
                            <th>Tipo de Entidad</th>
                            <th>Organismo</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {entList.map((ent) => (
                            <tr key={ent.siglas}>
                                <td>{ent.siglas}</td>{}
                                <td>{ent.nombre}</td>{}
                                <td>{ent.tipoEntidad}</td>{}
                                <td>{ent.organismo?.siglas}</td>{}
                                <td>
                                    <button
                                        className='edit-button'
                                        onClick={() => handleEdit(ent)}
                                    >
                                        <CiEdit />
                                    </button>
                                    <button
                                        className='delete-button'
                                        onClick={() => handleDelete(ent.siglas)}
                                    >
                                        <AiOutlineDelete />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/*Formulario flotante de edicion*/}
            {editingEntidad && (
                <div className='modal-overlay'>
                    <div className='edit-modal'>
                        <div className='modal-header'>
                            <h2>Editar entidad</h2>
                            <button
                                className='close-btn'
                                onClick={() => setEditingEntidad(null)}
                            >
                                <AiOutlineClose />
                            </button>
                        </div>

                        <form onSubmit={handleUpdate}>
                            <div className='input-group'>
                                <input 
                                    type='text'
                                    placeholder='Siglas'
                                    value={editingEntidad.siglas}
                                    onChange={(e) => setEditingEntidad({
                                        ...editingEntidad,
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
                                    value={editingEntidad.nombre}
                                    onChange={(e) => setEditingEntidad({
                                        ...editingEntidad,
                                        nombre: e.target.value
                                    })}
                                    maxLength='30'
                                    style={{color: 'black'}}
                                    className='placeholder-red'
                                    required
                                />
                            </div>

                            <div className='dropdown-button-container'>
                                <select
                                    value={editingEntidad.tipoEntidad || ''}
                                    onChange={(e) => setEditingEntidad({
                                        ...editingEntidad,
                                        tipoEntidad: e.target.value
                                    })}
                                    className='select'
                                >
                                    <option value=''>TIPO ENTIDAD</option>
                                    {tipEnt.map((tipoEnt) => (
                                        <option key={tipoEnt.value} value={tipoEnt.value}>
                                            {tipoEnt.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className='dropdown-new full-width'>
                                <select
                                    value={editingEntidad.organismoSiglas || ''}
                                    onChange={(e) => setEditingEntidad({
                                        ...editingEntidad,
                                        organismoSiglas: e.target.value
                                    })}
                                    className='select'
                                >
                                    <option value=''>ORGANISMO</option>
                                    {organismo.map((org) => (
                                        <option
                                            key={org.siglas}
                                            value={org.siglas}
                                        >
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
                            <div className='modal-buttons'>
                                <button
                                    type='button'
                                    className='cancel-btn'
                                    onClick={() => setEditingEntidad(null)}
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
        </div>
    )
}

export default EntME;