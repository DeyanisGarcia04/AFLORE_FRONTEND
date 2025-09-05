import React, { useState, useEffect } from 'react';
import { CiEdit } from "react-icons/ci";
import './empMEstyle.css';
import Select from 'react-select';
import '../GlobalStyles/table.css';
import '../GlobalStyles/Forms.css';
import { AiOutlineClose, AiOutlineDelete } from "react-icons/ai";
import { EmpleadorAPI, OrganismoAPI, EntidadAPI, TipEntAPI, SexoAPI, ExpLabAPI, NivEscAPI, CatOcupAPI } from "../../API";
import { IoAddCircleOutline, IoClose } from 'react-icons/io5';

function EmpME() {
    const [empList, setEmpList] = useState([]);
    const [editingEmpleador, setEditingEmpleador] = useState(null);
    const [error, setError] = useState(null);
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
            setError(error.message);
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
                setError(error.message);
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
                setError(error.message);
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
                        label: ent.nombre 
                    })));
                } catch (error) {
                    setError(error.message);
                } finally {
                    setLoadingEntidades(false);
                }
            }
        };
        fetchEntidades();
    }, [selectOrg, selectTipEnt]);

    // Manejar edición
    const handleEdit = (emp) => {
        setEditingEmpleador(emp);
        
        // Si tiene entidad asociada, pre-seleccionar valores
        if (emp.entidades) {
            setSelectOrg(emp.entidades.organismo?.siglas || '');
            setSelectTipEnt(emp.entidades.tipoEntidad || '');
            //Establecer todas las entidades seleccionadas'
            setSelectedEntidades(emp.entidades.map(e => e.siglas));
        } else {
            setSelectOrg('');
            setSelectTipEnt('');
            setSelectedEntidades([]);
        }
    };

    // Manejar actualización
    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            // Construir objeto actualizado
            const empleadorActualizado = {
                ...editingEmpleador,
                entidades: selectedEntidades.map(siglas => ({siglas}))
            };
            
            // Enviar actualización
            await EmpleadorAPI.updateEmpleador(
                editingEmpleador.ci, 
                empleadorActualizado
            );
            
            // Actualizar lista y cerrar modal
            const data = await EmpleadorAPI.getEmpleadores();
            setEmpList(data);
            setEditingEmpleador(null);
            alert("Empleador actualizado correctamente");
        } catch (error) {
            console.error('Error actualizando:', error);
            alert(`Error: ${error.message}`);
        }
    };

    // Manejar eliminación
    const handleDelete = async (CI) => {
        if (window.confirm('¿Estás seguro de eliminar el empleador?')) {
            try {
                await EmpleadorAPI.deleteEmpleador(CI);
                setEmpList(empList.filter(emp => emp.ci !== CI));
                alert("Empleador eliminado correctamente");
            } catch (error) {
                console.error('Error eliminando empleador:', error);
                alert(`Error al eliminar: ${error.response?.data?.message || error.message}`);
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
            setNewOrganismo({siglas: '', nombre: ''})
        } catch (error) {
            alert(`Error al guardar ${error.message}`);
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
            setSelectedEntidades(prev => [...prev, newEntidad.siglas]);
            
            toggleEntidadForm();
            setNewEntidad({ siglas: '', nombre: '', tipoEntidad: '', organismo: '' });
        } catch (error) {
            alert(`Error al guardar: ${error.message}`);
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
                                <td>{emp.entidades && emp.entidades.map(ent => ent.siglas).join(', ')}</td>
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
                                onClick={() => setEditingEmpleador(null)}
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
                                                    })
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
                                                required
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
                                                        {organismo.siglas}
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
                                                value={EntidadesFiltradas.filter(option =>
                                                    selectedEntidades.includes(option.value)
                                                )}
                                                options={EntidadesFiltradas}
                                                onChange={(selectedOptions) => {
                                                    setSelectedEntidades(
                                                        selectedOptions.map(option => option.value)
                                                    );
                                                }}
                                                className='basic-multi-select'
                                                classNamePrefix='select'
                                                placeholder='ENTIDAD'
                                                isDisabled={!selectOrg || !selectTipEnt || loadingEntidades}
                                            />
                                            <button
                                                type='button'
                                                className='new-button-edit'
                                                onClick={toggleEntidadForm}
                                                disabled={!selectOrg || !selectTipEnt}
                                            >
                                                <IoAddCircleOutline />
                                            </button>
                                        </div>
                                    </div>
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
                                        onClick={() => setEditingEmpleador(null)}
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
        </div>
    )
}

export default EmpME;