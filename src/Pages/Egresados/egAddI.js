import React, { useEffect, useState } from 'react';import { CarreraAPI, EgresadoAPI } from '../../API';
import './egstyle.css';
import { FaExclamationTriangle, FaSync } from 'react-icons/fa';

function EgAddI() {
  const [carreras, setCarreras] = useState([]); 
  const [selectedCarrera, setSelectedCarrera] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingCarreras, setLoadingCarreras] = useState(true); 
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCarreras = async () => {
      try {
        const carrerasData = await CarreraAPI.getCarreras();
        setCarreras(carrerasData);
      } catch (err) {
        setError('Error al cargar las carreras: ' + err.message);
      } finally {
        setLoadingCarreras(false);
      }
    };

    fetchCarreras();
  }, []);

  const handleSync = async () => {
    if (!selectedCarrera) {
      setError('Debe seleccionar una carrera');
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      const data = await EgresadoAPI.syncEgresados(selectedCarrera);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Error al sincronizar egresados');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="eg-add-container">
      {loading && (
        <div className="eg-add-loading-overlay">
          <div className="eg-add-loading-content">
            <FaSync className="spinning large-spinner" />
            <p>Sincronizando egresados...</p>
            <p>Por favor espere, esto puede tomar varios minutos.</p>
          </div>
        </div>
      )}

      <h2 className="eg-add-title">Sincronización de Egresados</h2>
      
      <div className="eg-add-input-group">
        {loadingCarreras ? (
          <div className="eg-add-loading-carreras">
            <FaSync className="spinning" /> Cargando carreras...
          </div>
        ) : (
          <select
            value={selectedCarrera}
            onChange={(e) => setSelectedCarrera(e.target.value)}
            className="eg-add-select"
            disabled={loading}
          >
            <option value="">Seleccione una carrera</option>
            {carreras.map(carrera => (
              <option key={carrera.id} value={carrera.nombre}>
                {carrera.nombre}
              </option>
            ))}
          </select>
        )}
      </div>
      
      <button
        className="eg-add-button"
        onClick={handleSync}
        disabled={loading || loadingCarreras || !selectedCarrera}
      >
        {loading ? (
          <span className="eg-add-spinner">
            <FaSync className="spinning" /> Procesando...
          </span>
        ) : (
          <span><FaSync /> Sincronizar Egresados</span>
        )}
      </button>

      {result && (
        <div className="eg-add-result">
          <h3>Resultados:</h3>
          <p>Nuevos: {result.nuevos || 0}</p>
          <p>Actualizados: {result.actualizados || 0}</p>
          <p>Omitidos: {result.omitidos || 0}</p>
          <p>Total procesados: {result.total || 0}</p>
        </div>
      )}

      {error && (
        <div className="eg-add-error">
          <FaExclamationTriangle /> {error}
        </div>
      )}
    </div>
  );
}

export default EgAddI;