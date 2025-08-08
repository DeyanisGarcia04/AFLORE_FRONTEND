import { useState } from "react";
import { ReporteAPI } from "../../API";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import './reporteEgCant.css';

function REgCur() {
    const [ci, setCi] = useState('');
    const [ubicaciones, setUbicaciones] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [filtroAplicado, setFiltroAplicado] = useState(false);
    const [egresadoInfo, setEgresadoInfo] = useState(null);

    const searchUbicaciones = async () => {
        if (!ci) {
            setError('Por favor ingrese el carnet de identidad del egresado');
            return;
        }

        try {
            setLoading(true);
            const data = await ReporteAPI.getUbicacionesLaboralesByEgresado(ci);

            console.log('respuesta de la api', data);

            if (data.length > 0) {
                setEgresadoInfo({
                    nombre: data[0].egresadoNombre || "N/A",
                    ci: data[0].egresadoCi || "N/A",
                    carrera: data[0].carrera || "N/A"
                });
            }

            setUbicaciones(data);
            setFiltroAplicado(true);
            setError('');
            setLoading(false);
        } catch (error) {
            setError('Error al obtener ubicaciones laborales ' + error.message);
            setUbicaciones([]);
            setEgresadoInfo(null);
            setFiltroAplicado(true);
            setLoading(false);
        }
    };

    const exportPDF = () => {
        const doc = new jsPDF();

        doc.setTextColor(19, 154, 67);
        doc.setFontSize(18);
        doc.text('Reporte de Ubicaciones Laborales ', 105, 15, null, null, 'center');
        doc.setFontSize(14);
        doc.text(`Egresado: ${egresadoInfo.nombre}`, 105, 25, null, null, 'center');
        doc.text(`CI ${egresadoInfo.ci} | Carrera ${egresadoInfo.carrera}`, 105, 32, null, null, 'center');

        const headers = [['Entidad', 'Año de Inicio', 'Año de Fin', 'Empleadores']];

        const data = ubicaciones.map(ubicacion => [
            ubicacion.entidad,
            ubicacion.añoInicio,
            ubicacion.añoFin,
            ubicacion.empleadores.join('\n')
        ]);

        autoTable(doc, {
            head: headers,
            body: data,
            startY: 40,
            theme: 'grid',
            styles: {
                fontSize: 10,
                cellPadding: 3,
                lineColor: [46, 196, 182],
                lineWidth: 0.2,
                textColor: [0, 0, 0]
            },
            headStyles: {
                fillColor: [19, 154, 67],
                textColor: 255,
                fontStyle: 'bold',
                fontSize: 11
            },
            alternateRowStyles: {
                fillColor: [245,245,245]
            },
            margin: {top: 40},
            didDrawPage: function (data) {
                doc.setFontSize(10);
                doc.setTextColor(19, 154, 67);
                doc.text(`Página ${doc.internal.getNumberOfPages()}`, 195, doc.internal.pageSize.height - 10, null, null, 'right');
            }
        });

        const fecha = new Date().toLocaleDateString();
        doc.setFontSize(10);
        doc.setTextColor(19, 154, 67);
        doc.text(`Generado el: ${fecha}`, 14, doc.internal.pageSize.height - 10);
        doc.setTextColor(46, 196, 182);
        doc.text(`Total de ubicaciones: ${ubicaciones.length}`, 180, doc.internal.pageSize.height - 10, null, null, 'right');

        doc.save(`ubicaciones-laborales-${ci}.pdf`);
    };

    const resetearFiltros = () => {
        setCi('');
        setUbicaciones([]);
        setFiltroAplicado(false);
        setError('');
        setEgresadoInfo(null);
    };

    return(
        <div className="container">
            <div className="reporte-header">
                <h1>Reporte de Ubicaciones Laborales</h1>
                <p>Busque las ubicaiones laborales de un egresado por CI</p>
            </div>

            <div className="form-scroll-container">
                <div className="filtro-container">
                    <div className="filtro-form">
                        <div className="filtro-group">
                            <label htmlFor="ci">CI DEL EGRESADO</label>
                            <input
                                type="text" 
                                placeholder="CI" 
                                value={ci}
                                onChange={(e) => {
                                    const value = e.target.value.replace(/\D/g, '').slice(0, 11);
                                    setCi(value);
                                }}
                                pattern="\d{11}"
                                title="El CI debe tener 11 dígitos"
                                disabled={loading}
                            />
                        </div>

                        <div className="button-group">
                            <button
                                className="btn-buscar"
                                onClick={searchUbicaciones}
                                disabled={loading}
                            >
                                {loading ? (
                                    <span className="loading-spinner"></span>
                                ) : (
                                    "Buscar"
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
                            {egresadoInfo ? (
                                <>
                                    <h2>
                                        {ubicaciones.length} ubicaciones laborales para  
                                        {egresadoInfo.nombre} (CI: {egresadoInfo.ci})
                                    </h2>
                                    <button
                                        className="btn-export"
                                        onClick={exportPDF}
                                    >
                                        Exportar a PDF
                                    </button>
                                </>
                            ) : (
                                <h2>No se encontraron ubicaciones laborales para el CI {ci}</h2>
                            )}
                        </div>

                        {ubicaciones.length > 0 && (
                            <div className="table-wrapper">
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>Entidad</th>
                                            <th>Año de Inicio</th>
                                            <th>Año de Fin</th>
                                            <th>Empleadores</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {ubicaciones.map((ubicacion, index) => (
                                            <tr key={ubicacion.id}>
                                                <td>{ubicacion.entidad || "N/A"}</td>
                                                <td>{ubicacion.añoInicio || "N/A"}</td>
                                                <td>{ubicacion.añoFin || "Actual"}</td>
                                                <td>
                                                    <ul className="empleadores-list">
                                                        {ubicacion.empleadores && ubicacion.empleadores.length > 0 ? (
                                                            ubicacion.empleadores.map((emp, i) => {
                                                                // Separar nombre y teléfono si existe el guión
                                                                const parts = emp.split(' - ');
                                                                return (
                                                                    <li key={i}>
                                                                        <span className="nombre-empleador">{parts[0]}</span>
                                                                        {parts.length > 1 && (
                                                                            <span className="telefono-empleador"> - {parts[1]}</span>
                                                                        )}
                                                                    </li>
                                                                );
                                                            })
                                                        ) : (
                                                            <li>No registrado</li>
                                                        )}
                                                    </ul>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}
            </div>
            
        </div>
    )
}

export default REgCur;