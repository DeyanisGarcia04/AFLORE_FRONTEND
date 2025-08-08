import React, { useEffect, useState } from 'react';
import './carstyle.css';
import '../GlobalStyles/table.css';
import '../GlobalStyles/Forms.css';
import { CarreraAPI, FacultadAPI } from '../../API';
import { IoAddCircleOutline, IoClose } from 'react-icons/io5';
import { CiEdit } from 'react-icons/ci';
import { AiOutlineClose, AiOutlineDelete } from 'react-icons/ai';

function Carrera() {
    const [selectFac, setSelectFac] = useState('');
    const [siglas, setSiglas] = useState('');
    const [nombre, setNombre] = useState('');
    const [facultad, setFacultad] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showFacForm, setShowFacForm] = useState(false);
    const [carreraList, setCarreraList] = useState([]);
    const [newFacultad, setNewFacultad] = useState({
        siglas: '',
        nombre: '',
    });
    const [editingCarrera, setEditingCarrera] = useState(null);

    //Obtiene facultades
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

    //Obtener carreras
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

    //Funcion paara abrir y cerrar formulario de nueva facultad
    const toggleFacForm = () => setShowFacForm(!showFacForm);

    //Guardar facultad
    const handleSaveFacultad = async (e) => {
        e.preventDefault();
        try {
            await FacultadAPI.saveFacultad(newFacultad);

            const data = await FacultadAPI.getFacultades();
            setFacultad(data);

            //Seleccionar automaticamente la nueva facultad
            setSelectFac(newFacultad.siglas);
            
            toggleFacForm();
            setNewFacultad({siglas: '', nombre: ''})
        } catch (error) {
            alert(`Error al guardar ${error.message}`);
        }
    }
    
    //Guardar carrera
    const handleSaveCarrera = async (e) => {
        e.preventDefault();

        if(!siglas || !nombre || !selectFac) {
            alert('Campos obligatorios');
            return;
        }

        //Crear objeto carrera
        const nuevaCarrera = {
            siglas: siglas,
            nombre: nombre,
            facultad: {siglas: selectFac}
        };

        try {
            await CarreraAPI.saveCarrera(nuevaCarrera);
            alert('Carrera guardada exitosamente');
            const updatedList = await CarreraAPI.getCarreras();
            setCarreraList(updatedList);

            //Resetear formulario
            setSiglas('');
            setNombre('');
            setSelectFac('');
        } catch (error) {
            setError(error.message);
            alert(`Error al guardar: ${error.message}`);
        }
    }

    //Manejar edicion
    const handleEdit = (carrera) => {
        setEditingCarrera({
            ...carrera,
            originalSiglas: carrera.siglas,
            facultadSiglas: carrera.facultad?.siglas || ''
        });
    }

    //Actualizar carrera
    const handleUpdate = async (e) => {
        e.preventDefault();

        if (
            !editingCarrera?.siglas?.trim() || 
            !editingCarrera?.nombre?.trim() || 
            !editingCarrera?.facultadSiglas?.trim()
        ) {
        alert('Por favor complete todos los campos');
        return;
        }

        try {
            const updatedCarrera = await CarreraAPI.updateCarrera(
                editingCarrera.originalSiglas,
                {
                    siglas: editingCarrera.siglas,
                    nombre: editingCarrera.nombre,
                    facultad: { siglas: editingCarrera.facultadSiglas}
                }
            );

            if(editingCarrera.originalSiglas === updatedCarrera.siglas) {
                setCarreraList(prev => prev.map(car =>
                    car.siglas === updatedCarrera.siglas ? updatedCarrera : car
                ));
            } else {
                setCarreraList(prev => [
                    ...prev.filter(car => car.siglas !== editingCarrera.originalSiglas),
                    updatedCarrera
                ]);
            }

            setEditingCarrera(null);
            alert('Carrera actualizada correctamente');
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
            setEditingCarrera(null);
        }
    };

    //Manejar eliminar
    const handleDelete = async (siglas) => {
        if (window.confirm('Estas seguro que deseas eliminar la carrera')) {
            try {
                await CarreraAPI.deleteCarrera(siglas);
                setCarreraList(carreraList.filter(car => car.siglas !== siglas));
                alert('Carrera eliminada correctamente');
            } catch (error) {
                console.error("Error eliminando carrera ", error);
                alert('Error al eliminar carrera ' + error.message);
            }
        }
    }

    //Efecto para manehar el color dinamicamente
    useEffect(() => {
        const facultadSelect = document.querySelector('.facultad-select');
        if(facultadSelect) {
        facultadSelect.style.color = selectFac === '' ? 'red' : 'black';
        }
    }, [selectFac]);

    return(
        <div className="container">
            <h1>Carrera</h1>
            <div className="carAdd-container">
                <form  className="add-container">
                    <div className="input-row">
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
                    
                    <div className="dropdown-button-container">
                        <div className="dropdown-new">
                            <select 
                                value={selectFac} 
                                onChange={(e) => setSelectFac(e.target.value)} 
                                className="facultad-select"
                                disabled={loading}
                            >
                                <option value="">FACULTAD</option>
                                {loading && <option>Cargando...</option>}
                                {error && <option style={{color: 'red'}}>Error: {error}</option>}
                                {facultad.map((fac) => (
                                    <option
                                        key={fac.siglas}
                                        value={fac.siglas}
                                    >
                                        {fac.siglas}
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
            <div className='table-wrapper' style={{maxHeight: '40vh'}}>
                <table className='table'>
                    <thead>
                        <tr>
                            <th>Siglas</th>
                            <th>Nombre</th>
                            <th>Facultad</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {carreraList.map((carrera) => (
                            <tr key={carrera.siglas}>
                                <td>{carrera.siglas}</td>{}
                                <td>{carrera.nombre}</td>{}
                                <td>{carrera.facultad?.siglas}</td>{}
                                <td>
                                    <button
                                        className='edit-button'
                                        onClick={() => handleEdit(carrera)}
                                    >
                                        <CiEdit />
                                    </button>
                                    <button
                                        className='delete-button'
                                        onClick={() => handleDelete(carrera.siglas)}
                                    >
                                        <AiOutlineDelete />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/*Formulario flotante agregar facultad*/}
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

            {/*Formulario flotante de edicion*/}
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

                            <div className='dropdown-button-container'>
                                <select
                                    value={editingCarrera.facultadSiglas || ''}
                                    onChange={(e) => setEditingCarrera({
                                        ...editingCarrera,
                                        facultadSiglas: e.target.value
                                    })}
                                    className='select'
                                >
                                    <option value=''>FACULTAD</option>
                                    {facultad.map((fac) => (
                                        <option
                                            key={fac.siglas}
                                            value={fac.siglas}
                                        >
                                            {fac.siglas}
                                        </option>
                                    ))}
                                </select>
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
        </div>
    )
}

export default Carrera;