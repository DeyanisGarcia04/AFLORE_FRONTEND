import React, { useState, useEffect } from 'react';
import { EgresadoAPI, UbicacionAPI, FacultadAPI, CarreraAPI, TCAPI, SexoAPI, UsuarioAPI } from '../../API/index';
import { IoAddCircleOutline, IoClose } from 'react-icons/io5';
import Select from 'react-select';

function EgAddM() {
    const [ci, setCi] = useState('');
    const [nombre, setNombre] = useState('');
    const [telefono, setTelefono] = useState('');
    const [correo, setCorreo] = useState('');
    const [direccion, setDireccion] = useState('');
    const [selectSex, setSelectSex] = useState("");
    const [selectProv, setSelectProv] = useState("");
    const [selectMun, setSelectMun] = useState("");
    const [selectFac, setSelectFac] = useState('');
    const [selectCar, setSelectCar] = useState('');
    const [selectTC, setSelectTC] = useState('');
    const [añoGraduacion, setAñoGraduacion] = useState('');
    const [errorGuardado, setErrorGuardado] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Opciones para selects
    const [sexoOptions, setSexoOptions] = useState([]);
    const [provinciaOptions, setProvinciaOptions] = useState([]);
    const [municipioOptions, setMunicipioOptions] = useState([]);
    const [facultadOptions, setFacultadOptions] = useState([]);
    const [carreraOptions, setCarreraOptions] = useState([]);
    const [tcOptions, setTcOptions] = useState([]);
    const [facultadUsuario, setFacultadUsuario] = useState('');
    const [carrerasFiltradas, setCarrerasFiltradas] = useState([]);
    const [selectCarrera, setSelectCarrera] = useState('');

    // Obtener facultad del usuario al cargar el componente
    useEffect(() => {
        const fetchFacultad = async () => {
            try {
                const facultad = await UsuarioAPI.getFacultadActual();
                setFacultadUsuario(facultad.siglas);
            } catch (error) {
                console.error('Error obteniendo facultad:', error);
            }
        };
        fetchFacultad();
    }, []);

    // Cargar carreras filtradas por facultad
    useEffect(() => {
        const fetchCarrerasPorFacultad = async () => {
            if (facultadUsuario) {
                try {
                    const data = await CarreraAPI.getCarrerasFiltradas(facultadUsuario);
                    setCarrerasFiltradas(data);
                } catch (error) {
                    console.error('Error cargando carreras:', error);
                }
            }
        };
        fetchCarrerasPorFacultad();
    }, [facultadUsuario]);

    // Cargar opciones para los selects
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);

                // Cargar sexo
                const sexoData = await SexoAPI.getSexo();
                setSexoOptions(sexoData);

                // Cargar provincias
                const provData = await UbicacionAPI.getProvincias();
                setProvinciaOptions(provData);

                // Cargar tipos de curso
                const tcData = await TCAPI.getTCs();
                setTcOptions(tcData);

                setLoading(false);
            } catch (error) {
                console.error("Error fetching data:", error);
                setError(error.message);
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    // Cargar municipios cuando se selecciona una provincia
    useEffect(() => {
        const fetchMunicipios = async () => {
            if (selectProv) {
                try {
                    const munData = await UbicacionAPI.getMunicipiosFiltradas(selectProv);
                    setMunicipioOptions(munData);
                    setSelectMun(''); // Resetear municipio al cambiar provincia
                } catch (error) {
                    console.error("Error fetching municipios:", error);
                    setMunicipioOptions([]);
                }
            } else {
                setMunicipioOptions([]);
                setSelectMun('');
            }
        };
        fetchMunicipios();
    }, [selectProv]);

    // Crear Egresado
    const handleSaveEgresado = async (e) => {
        e.preventDefault();
        if (!ci || !nombre || !selectSex || !añoGraduacion || !selectCar || !selectTC || !selectMun) {
            alert('Faltan campos obligatorios');
            return;
        }

        if (ci.length !== 11) {
            alert('El carnet debe tener 11 dígitos');
            return;
        }

        // Crear objeto egresado
        const nuevoEgresado = {
            ci: ci,
            nombre: nombre,
            telefono: telefono,
            correo: correo,
            direccion: direccion,
            sexo: selectSex,
            añoGraduacion: añoGraduacion,
            carrera: { siglas: selectCar },
            tipoCurso: { siglas: selectTC },
            municipio: { id: selectMun },
            provincia: { id: selectProv }
        };

        try {
            await EgresadoAPI.saveEgresado(nuevoEgresado);
            alert('Egresado guardado exitosamente');

            // Resetear formulario
            setCi('');
            setNombre('');
            setTelefono('');
            setCorreo('');
            setSelectSex('');
            setDireccion('');
            setSelectProv('');
            setSelectMun('');
            setSelectFac('');
            setSelectCar('');
            setSelectTC('');
            setAñoGraduacion('');
        } catch (error) {
            setErrorGuardado(error.message);
            alert(`Error al guardar: ${error.message}`);
        }
    };

    // Generar opciones de años (desde 1980 hasta el año actual)
    const currentYear = new Date().getFullYear();
    const startYear = 2010;
    const yearOptions = Array.from(
        { length: currentYear - startYear + 1 },
        (_, index) => currentYear - index
    );

    return (
        <div className="Empl-container">
            <h1 className="Empl-title">Adicionar Egresado Manualmente</h1>
            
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
                        
                        <div className="input-row">
                            <input 
                                type="text" 
                                placeholder="Teléfono" 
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
                                maxLength='50'
                            />
                        </div>
                        
                        <div className="input-row">
                            <div className="dropdown-Empl full-width">
                                <select 
                                    value={selectSex} 
                                    onChange={(e) => setSelectSex(e.target.value)} 
                                    className="select"
                                >
                                    <option value="">SEXO</option>
                                    {sexoOptions.map((sexo) => (
                                        <option key={sexo.value} value={sexo.value}>
                                            {sexo.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div className="location-container">
                    <h3>Ubicación</h3>
                    <div className="input-row">
                        <div className="dropdown-Empl full-width">
                            <select 
                                value={selectProv} 
                                onChange={(e) => setSelectProv(e.target.value)} 
                                className="select"
                                disabled={loading}
                            >
                                <option value="">PROVINCIA</option>
                                {provinciaOptions.map((prov) => (
                                    <option key={prov.id} value={prov.id}>
                                        {prov.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>
                        
                        <div className="dropdown-Empl full-width">
                            <select 
                                value={selectMun} 
                                onChange={(e) => setSelectMun(e.target.value)} 
                                className="select"
                                disabled={!selectProv || loading}
                            >
                                <option value="">MUNICIPIO</option>
                                {municipioOptions.map((mun) => (
                                    <option key={mun.id} value={mun.id}>
                                        {mun.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="input-row">
                            <input 
                                type="text" 
                                placeholder="Dirección" 
                                value={direccion}
                                onChange={(e) => setDireccion(e.target.value)}
                                maxLength='50'
                            />
                        </div>
                    </div>
                </div>
                
                <div className="curse-container">
                    <h3>Información Académica</h3>
                    <div className="input-row">
                        
                        <div className="dropdown-Empl full-width">
                            <select 
                                value={selectCarrera} 
                                onChange={(e) => setSelectCarrera(e.target.value)} 
                                className="select"
                            >
                                <option value="">CARRERA</option>
                                {carrerasFiltradas.map((carrera) => (
                                    <option key={carrera.siglas} value={carrera.siglas}>
                                        {carrera.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                    
                    <div className="input-row">
                        <div className="dropdown-Empl full-width">
                            <select 
                                value={selectTC} 
                                onChange={(e) => setSelectTC(e.target.value)} 
                                className="select"
                                disabled={loading}
                            >
                                <option value="">TIPO DE CURSO</option>
                                {tcOptions.map((tc) => (
                                    <option key={tc.siglas} value={tc.siglas}>
                                        {tc.nombre}
                                    </option>
                                ))}
                            </select>

                            <div className="dropdown-Empl full-width">
                                <select 
                                    value={añoGraduacion} 
                                    onChange={(e) => setAñoGraduacion(e.target.value)} 
                                    className="select"
                                >
                                    <option value="">AÑO DE GRADUACIÓN</option>
                                    {yearOptions.map((year) => (
                                        <option key={year} value={year}>
                                            {year}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="button-container">
                    <button 
                        className="button" 
                        type="button"
                        onClick={handleSaveEgresado}
                    >Guardar</button>
                </div>
            </div>
        </div>
    );
}

export default EgAddM;