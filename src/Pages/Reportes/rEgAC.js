import { useEffect, useState } from "react";
import { CarreraAPI, ReporteAPI } from "../../API";
import { jsPDF } from "jspdf";
import './reporteEgCant.css';
import autoTable from "jspdf-autotable";

function REgAC() {
    const [carreras, setCarreras] = useState([]);
    const [carreraSeleccionada, setCarreraSeleccionada] = useState('');
    const [year, setYear] = useState('');
    const [egresados, setEgresados] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [yearsDisponibles, setYearsDisponibles] = useState([]);
    const [filtroAplicado, setFiltroAplicado] = useState(false);

    useEffect(() => {
      const cargarCarreras = async () => {
        try {
            setLoading(true);
            const data = await CarreraAPI.getCarreras();
            setCarreras(data);
            setLoading(false);

            if (data.length > 0) {
              setCarreraSeleccionada(data[0].siglas);
            }
        } catch (error) {
            setError("Error al cargar carreras");
            setLoading(false);
        }
      };
      cargarCarreras();
      const añoActual = new Date().getFullYear();
      const años = [];
      for (let year = 2010; year <= añoActual; year++) {
        años.push(year);
      }
      setYearsDisponibles(años);
      setYear(añoActual.toString());
    }, []);

    const searchEgresados = async () => {
      if (!year || !carreraSeleccionada) {
        setError('Por favor seleccione un año y carrera');
        return;
      }

      try {
        setLoading(true);
        const data = await ReporteAPI.getEgresadosPorYearCarrera(year, carreraSeleccionada);
        setEgresados(data);
        setFiltroAplicado(true);
        setError('');
        setLoading(false);
      } catch (error) {
        setError("Error al obtener los egresados " || error.message);
        setLoading(false);
      }
    };

    const exportPDF = () => {
      const doc = new jsPDF();

      const carreraNombre = carreras.find(c => c.siglas === carreraSeleccionada)?.nombre || carreraSeleccionada;
      // Títulos en color principal
      doc.setTextColor(19, 154, 67); // #139A43
      doc.setFontSize(18);
      doc.text(`Reporte de Egresados - ${carreraNombre}`, 105, 15, null, null, 'center');
      doc.setFontSize(14);
      doc.text(`Año: ${year}`, 105, 25, null, null, 'center');

      const headers = [
          ['CI', 'Nombre', 'Teléfono', 'Sexo', 'Tipo de Curso', 'Municipio']
      ];

      const data = egresados.map(egresado => [
          egresado.ci,
          egresado.nombre,
          egresado.telefono || 'N/A',
          egresado.sexo,
          egresado.tipoCurso,
          egresado.municipio || 'N/A'
      ]);

      autoTable(doc, {
          head: headers,
          body: data,
          startY: 30,
          theme: 'grid',
          styles: {
              fontSize: 10,
              lineColor: [46, 196, 182], // #2EC4B6
              lineWidth: 0.2,
              textColor: [0, 0, 0] // Texto negro
          },
          headStyles: {
              fillColor: [19, 154, 67], // #139A43
              textColor: 255, // blanco
              fontStyle: 'bold'
          },
          bodyStyles: {
              fillColor: 255 // blanco
          },
          alternateRowStyles: {
              fillColor: [203, 243, 240] // #CBF3F0
          },
          margin: { top: 30 }
      });

      const fecha = new Date().toLocaleDateString();
      doc.setFontSize(10);
      doc.setTextColor(19, 154, 67); // #139A43
      doc.text(`Generado el: ${fecha}`, 10, doc.internal.pageSize.height - 10);
      doc.setTextColor(46, 196, 182); // #2EC4B6
      doc.text(`Total de egresados: ${egresados.length}`, 180, doc.internal.pageSize.height - 10, null, null, 'right');

      doc.save(`egresados-${carreraSeleccionada}-${year}.pdf`);
  };

    const resetearFiltros = () => {
      setYear(new Date().getFullYear().toString());
      setCarreraSeleccionada(carreras.length > 0 ? carreras[0].siglas : '');
      setEgresados([]);
      setFiltroAplicado(false);
      setError('');
    }

    return(
      <div className="container">
        <div className="reporte-header">
          <h1>Reporte de Egresados por Año y Carrera</h1>
          <p>Filtre los egresados por año de graduación y carrera para generar reportes detallados</p>
        </div>

        <div className="form-scroll-container">
          <div className="filtro-container">
            <div className="filtro-form">
              <div className="filtro-group">
                <label htmlFor="year">AÑO DE GRADUACIÓN</label>
                <select
                  id="year"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  disabled={loading}
                >
                  {yearsDisponibles.map(año => (
                    <option key={año} value={año}>
                      {año}
                    </option>
                  ))}
                </select>
              </div>
              <div className="filtro-group">
                <label htmlFor="carrera">CARRERA</label>
                <select
                  value={carreraSeleccionada}
                  onChange={(e) => setCarreraSeleccionada(e.target.value)}
                  disabled={loading || carreras.length === 0}
                >
                  {carreras.map(carrera => (
                    <option key={carrera.siglas} value={carrera.siglas}>
                      {carrera.nombre} ({carrera.siglas})
                    </option>
                  ))}
                </select>
              </div>

              <div className="button-group">
                <button
                  className="btn-buscar"
                  onClick={searchEgresados}
                  disabled={loading}
                >
                  {loading ? (
                    <span className="loading-spinner"></span>
                  ) : (
                    "Buscar Egresados"
                  )}
                </button>
                <button
                  className="btn-reset"
                  onClick={resetearFiltros}
                  disabled={loading}
                >
                  Reiniciar
                </button>
              </div>
            </div>
            {error && <div className="error-message">{error}</div>}
          </div>

          {filtroAplicado && (
            <div className="resultados-container">
              <div className="resultados-header">
                <h2>
                  Resultados: {egresados.length} egresados de {
                    carreras.find(c => c.siglas === carreraSeleccionada)?.nombre || carreraSeleccionada
                  } en {year}
                </h2>

                <button
                  className="btn-export"
                  onClick={exportPDF}
                  disabled={egresados.length === 0}
                >
                  Exportar a PDF
                </button>
              </div>

              {egresados.length > 0 ? (
                <div className="table-wrapper" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                  <table className="table">
                    <thead>
                      <tr>
                        <th>CI</th>
                        <th>Nombre</th>
                        <th>Teléfono</th>
                        <th>Sexo</th>
                        <th>Tipo de Curso</th>
                        <th>Municipio</th>
                      </tr>
                    </thead>
                    <tbody>
                      {egresados.map(egresado => (
                        <tr key={egresado.ci}>
                          <td>{egresado.ci}</td>
                          <td>{egresado.nombre}</td>
                          <td>{egresado.telefono || 'N/A'}</td>
                          <td>{egresado.sexo}</td>
                          <td>{egresado.tipoCurso}</td>
                          <td>{egresado.municipio || 'N/A'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="sin-resultados">
                  <p>No se encontraron egresados para los filtros seleccionados</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    )
}

export default REgAC;