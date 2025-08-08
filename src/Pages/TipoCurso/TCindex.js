import React, { useState, useEffect } from 'react';
import './tcstyle.css';
import '../GlobalStyles/table.css';
import '../GlobalStyles/Forms.css';
import { TCAPI } from '../../API';
import { CiEdit } from 'react-icons/ci';
import { AiOutlineClose, AiOutlineDelete } from 'react-icons/ai';

function TC() {
   const [siglas, setSiglas] = useState('');
   const [nombre, setNombre] = useState('');
   const [tcList, setTcList] = useState([]);
   const [error, setError] = useState(null);
   const [tC, setTC] = useState([]);
   const [editingTC, setEditingTC] = useState(null);

   //Obtiene TCs
   useEffect(() => {
     const fetchTC = async () => {
      try {
         const data = await TCAPI.getTCs();
         setTcList(data);
      } catch (error) {
         setError(error.message);
      }
     };
     fetchTC();
   }, []);
   
   //Guardar TC
   const handleSaveTC = async (e) => {
      e.preventDefault();
      
      if(!siglas || !nombre) {
         alert('Campos obligatorios');
         return;
      }

      const newTC = {
         siglas: siglas,
         nombre: nombre
      };

      try {
         await TCAPI.saveTC(newTC);
         alert('Tipo de curso guardada correctamente');

         const updatedList = await TCAPI.getTCs();
         setTcList(updatedList);

         //Resetear formulario
         setSiglas('');
         setNombre('');
      } catch (error) {
         alert(`Error al guardar ${error.message}`);
      }
   };

   //Manejar edicion 
   const handleEdit = (TC) => {
      setEditingTC({
         ...TC,
         originalSiglas: TC.siglas
      });
   }

   //Actualizar TC
   const handleUpdate = async (e) => {
      e.preventDefault();

      if (!editingTC?.siglas?.trim() || !editingTC?.nombre?.trim()) {
         alert('Por favor complete todos los campos');
         return;
      }

      try {
         if (!editingTC.siglas.trim() || !editingTC.nombre.trim()) {
            alert("Ambos campos son obligatorios");
            return;
         }

         const updatedTC = await TCAPI.updateTC(
         editingTC.originalSiglas,
         { siglas: editingTC.siglas, nombre: editingTC.nombre }
         );

         setTcList(prev => 
         prev.map(tc => 
            tc.siglas === editingTC.originalSiglas ? updatedTC : tc
         )
         );
         
         setEditingTC(null);
         alert('Tipo de curso actualizado correctamente');
      } catch (error) {
         let errorMessage = 'Error al actualizar el tipo de curso';
            if (error.response) {
                errorMessage += `: ${error.response.data || error.response.statusText}`;
            } else if (error.request) {
                errorMessage += ': No se recibió respuesta del servidor';
            } else {
                errorMessage += `: ${error.message}`;
            }
            
            alert(errorMessage);
            setEditingTC(null);
      }
   }

   //Eliminar TC
   const handleDelete = async (siglas) => {
      if(window.confirm('Estas seguro que desea eliminar el tipo de curso')) {
         try {
            await TCAPI.deleteTC(siglas);
            setTcList(tcList.filter(tc => tc.siglas !== siglas));
            alert('Tipo de curso eliminado correctamente')
         } catch (error) {
            console.error('Error eliminando Tipo de curso',error);
            alert('Error al eliminar el tipo de curso ' + error.message);
         }
      }
   }

   return(
      <div className="container">
         <h1>Tipo de Curso</h1>
         <div className='TCadd-container'>
            <form className='add-container'>
               <div className='input-row'>
                  <input 
                     type='text'
                     placeholder='Siglas'
                     value={siglas}
                     onChange={(e) => setSiglas(e.target.value.toUpperCase())}
                     className='siglas-input placeholder-red'
                     maxLength='10'
                     style={{color: 'black'}}
                     required
                  />
                  <input 
                     type='text'
                     placeholder='Nombre'
                     value={nombre}
                     onChange={(e) => setNombre(e.target.value)}
                     className='nombre-input placeholder-red'
                     maxLength='30'
                     style={{color: 'black'}}
                     required
                  />
               </div>
               <button
                  type='button'
                  className='button'
                  onClick={handleSaveTC}
               >
                  Guardar
               </button>
            </form>
         </div>

         <h2>Lista de Tipos de Curso</h2>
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
                  {tcList.map((tc) => (
                     <tr key={tc.siglas}>
                        <td>{tc.siglas}</td>{}
                        <td>{tc.nombre}</td>{}
                        <td>
                           <button
                              className='edit-button'
                              onClick={() => handleEdit(tc)}
                           >
                              <CiEdit />
                           </button>
                           <button
                              className='delete-button'
                              onClick={() => handleDelete(tc.siglas)}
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
         {editingTC && (
            <div className='modal-overlay'>
               <div className='edit-modal'>
                  <div className='modal-header'>
                     <h2>Editar Tipo de Curso</h2>
                     <button
                        className='close-btn'
                        onClick={() => setEditingTC(null)}
                     >
                        <AiOutlineClose />
                     </button>
                  </div>

                  <form onSubmit={handleUpdate}>
                     <div className='input-row'>
                        <input 
                           type='text'
                           placeholder='Siglas'
                           value={editingTC.siglas}
                           onChange={(e) => setEditingTC({
                              ...editingTC,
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
                           value={editingTC.nombre}
                           onChange={(e) => setEditingTC({
                              ...editingTC,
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
                           onClick={() => setEditingTC(null)}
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

export default TC;