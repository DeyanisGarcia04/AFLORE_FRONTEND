import React, { useState, useEffect, useRef } from 'react';
import { Bar } from 'react-chartjs-2';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  BarElement, 
  Title, 
  Tooltip, 
  Legend, 
  plugins
} from 'chart.js';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ReporteAPI } from "../../API";

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
);

function REntCantEg() {
    const [top10, setTop10] = useState([]);
    const [allEntidades, setAllEntidades] = useState([]);
    const [loading, setLoading] = useState(true);
    const chartRef = useRef();

    useEffect(() => {
      const fetchData = async () => {
        try {
            const [top10Data, allData] = await Promise.all([
                ReporteAPI.getTop10Entidades(),
                ReporteAPI.getAllEntidades()
            ]);
            setTop10(top10Data);
            setAllEntidades(allData);
            setLoading(false);
        } catch (error) {
            console.error('Error cargando datos ', error);
            setLoading(false);
        }
      };
      fetchData();
    }, []);

    const chartData = {
        labels: top10.map(entidad => entidad.siglas),
        datasets: [
            {
                label: 'Cantidad de Egresados',
                data: top10.map(entidad => entidad.cantidadEgresados),
                backgroundColor: '#2EC4B6',
                borderColor: '# 139A43',
                borderWidth: 1,
            }
        ]
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top',
            },
            title: {
                display: true,
                text: 'Top 10 Entidades con Mayor Cantidad de Egresados',
                font: {
                    size: 16
                }
            },
            tooltip: {
                callbacks: {
                    label: function (context) {
                        return `Egresados: ${context.parsed.y}`;
                    },
                    title: function (context) {
                        const entidad = top10[context[0].dataIndex];
                        return `${entidad.nombre} (${entidad.siglas})`;
                    }
                }
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                title: {
                    display: true,
                    text: 'Cantidad de Egresados',
                }
            },
            x: {
                title: {
                    display: true,
                    text: 'Entidades'
                }
            }
        }
    };
    
    const exportTop10ToPDF = () => {
        if (!chartRef.current || top10.length === 0) return;

        const doc = new jsPDF();
        const canvas = chartRef.current.canvas;
        const imgData = canvas.toDataURL('image/png');

        doc.setFontSize(16);
        doc.setTextColor(19, 154, 67);
        doc.text('Top 10 Entidad con mayor cantidad de egresados', 14, 15);

        const imgWidth = doc.internal.pageSize.getWidth() - 30;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        doc.addImage(imgData, 'PNG', 15, 25, imgWidth, imgHeight);

        const tableData = top10.map(item => [
            item.siglas,
            item.nombre,
            item.cantidadEgresados
        ]);

        autoTable(doc, {
            head: [['Siglas', 'Nombre', 'Cantidad de Egresados']],
            body: tableData,
            startY: imgHeight + 35,
            theme: 'grid',
            styles: {
                fontSize: 10,
                lineColor: [46, 196, 182], 
                lineWidth: 0.2,
                textColor: [0, 0, 0] 
            },
            headStyles: {
                fillColor: [19, 154, 67], 
                textColor: 255, 
                fontStyle: 'bold'
            },
            bodyStyles: {
                fillColor: 255 
            },
            alternateRowStyles: {
                fillColor: [203, 243, 240] 
            }
        });

        const fecha = new Date().toLocaleDateString();
        doc.setFontSize(10);
        doc.setTextColor(19, 154, 67); // #139A43
        doc.text(`Generado el: ${fecha}`, 14, doc.internal.pageSize.height - 10);
        doc.setTextColor(46, 196, 182); // #2EC4B6
        doc.text(
            `Total de entidades: ${top10.length}`,
            180,
            doc.internal.pageSize.height - 10,
            null,
            null,
            'right'
        );

        doc.save('top10_entidades.pdf');
    };

    const exportAllToPDF = () => {
        if (allEntidades.length === 0) return;
        
        const doc = new jsPDF();

        // Título en color principal
        doc.setTextColor(19, 154, 67); // #139A43
        doc.setFontSize(16);
        doc.text('Todas las entidades con cantidad de egresados', 14, 15);

        const tableData = allEntidades.map(item => [
            item.siglas,
            item.nombre,
            item.cantidadEgresados
        ]);

        autoTable(doc, {
            head: [['Siglas', 'Nombre', 'Cantidad de Egresados']],
            body: tableData,
            startY: 25,
            theme: 'grid',
            styles: {
                fontSize: 9,
                lineColor: [46, 196, 182], // #2EC4B6 (bordes)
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
            }
        });

        const fecha = new Date().toLocaleDateString();
        doc.setFontSize(10);
        doc.setTextColor(19, 154, 67); // #139A43
        doc.text(`Generado el: ${fecha}`, 14, doc.internal.pageSize.height - 10);
        doc.setTextColor(46, 196, 182); // #2EC4B6
        doc.text(
            `Total de entidades: ${allEntidades.length}`,
            180,
            doc.internal.pageSize.height - 10,
            null,
            null,
            'right'
        );

        doc.save('todas_entidades.pdf');
    };


    if (loading) return <div className="text-center py-5">Cargando reporte...</div>;
    if (!top10.length || !allEntidades.length) 
        return <div className="alert alert-warning">No se encontraron datos</div>;

    return(
        <div className="container-fluid py-4">
            <div className="card shadow mb-4">
                <div className="card-header py-3 d-flex justify-content-between align-items-center">
                    <h2 className="m-0">Reporte de Entidades por Cantidad de Egresados</h2>
                    </div>
                    <div className='form-scroll-container'>
                        <div className="card-body">
                        {/*Top 10 Entidades*/}
                        <div className="mb-5">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <button
                                    onClick={exportTop10ToPDF}
                                    className="btn btn-primary"
                                >
                                    <i className="fas fa-file-pdf me-2"></i>
                                    Exportar a PDF
                                </button>
                            </div>
                            
                            <div style={{ height: '500px' }}>
                                <Bar
                                    ref={chartRef}
                                    data={chartData}
                                    options={chartOptions}
                                />
                            </div>
                        </div>

                        {/*Todas las entidades*/}
                        <div>
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h3>Todas las Entidades</h3>
                                <button
                                    onClick={exportAllToPDF}
                                    className="btn btn-primary"
                                >
                                    Exportar a PDF
                                </button>
                            </div>
                            
                            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                                <table className="table table-striped table-bordered">
                                    <thead className="sticky-top bg-light">
                                        <tr>
                                            <th>Siglas</th>
                                            <th>Nombre</th>
                                            <th>Cantidad de Egresados</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {allEntidades.map((entidad, index) => (
                                            <tr key={index}>
                                                <td>{entidad.siglas}</td>
                                                <td>{entidad.nombre}</td>
                                                <td>{entidad.cantidadEgresados}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default REntCantEg;