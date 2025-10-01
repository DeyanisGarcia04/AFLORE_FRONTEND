import React, { useState, useEffect } from 'react';
import './tcstyle.css';
import '../GlobalStyles/table.css';
import '../GlobalStyles/Forms.css';
import { TCAPI } from '../../API';
import { CiEdit } from 'react-icons/ci';
import { AiOutlineClose, AiOutlineDelete } from 'react-icons/ai';
import '../GlobalStyles/NotifStyle.css';

function TC() {
   const [siglas, setSiglas] = useState('');
   const [nombre, setNombre] = useState('');
   const [tcList, setTcList] = useState([]);
   const [editingTC, setEditingTC] = useState(null);
   
   // Estados para notificaciones
   const [showNotification, setShowNotification] = useState(false);
   const [notificationMessage, setNotificationMessage] = useState('');
   const [notificationType, setNotificationType] = useState(''); // 'success' o 'error'

   // Función para mostrar notificaciones
   const showNotificationMessage = (message, type) => {
      setNotificationMessage(message);
      setNotificationType(type);
      setShowNotification(true);
      
      // Ocultar automáticamente después de 5 segundos
      setTimeout(() => {
         setShowNotification(false);
      }, 5000);
   };

   // Obtiene TCs
   useEffect(() => {
     const fetchTC = async () => {
      try {
         const data = await TCAPI.getTCs();
         setTcList(data);
      } catch (error) {
         showNotificationMessage('Error cargando tipos de curso: ' + error.message, 'error');
      }
     };
     fetchTC();
   }, []);
   
   // Guardar TC
   const handleSaveTC = async (e) => {
      e.preventDefault();
      
      if(!siglas || !nombre) {
         showNotificationMessage('Todos los campos son obligatorios', 'error');
         return;
      }

      const newTC = {
         siglas: siglas,
         nombre: nombre
      };

      try {
         await TCAPI.saveTC(newTC);
         showNotificationMessage('Tipo de curso guardado correctamente', 'success');

         const updatedList = await TCAPI.getTCs();
         setTcList(updatedList);

         // Resetear formulario
         setSiglas('');
         setNombre('');
      } catch (error) {
         showNotificationMessage('Error al guardar: ' + error.message, 'error');
      }
   };

   // Manejar edición
   const handleEdit = (TC) => {
      setEditingTC(TC);
   }

   // Actualizar TC
   const handleUpdate = async (e) => {
      e.preventDefault();

      if (!editingTC?.siglas?.trim() || !editingTC?.nombre?.trim()) {
         showNotificationMessage('Por favor complete todos los campos', 'error');
         return;
      }

      try {
         const updatedTC = await TCAPI.updateTC(
            editingTC.id,
            { siglas: editingTC.siglas, nombre: editingTC.nombre }
         );

         setTcList(prev => 
            prev.map(tc => tc.id === editingTC.id ? updatedTC : tc)
         );
         
         setEditingTC(null);
         showNotificationMessage('Tipo de curso actualizado correctamente', 'success');
      } catch (error) {
         let errorMessage = 'Error al actualizar el tipo de curso';
         if (error.response) {
            errorMessage += `: ${error.response.data || error.response.statusText}`;
         } else if (error.request) {
            errorMessage += ': No se recibió respuesta del servidor';
         } else {
            errorMessage += `: ${error.message}`;
         }
         
         showNotificationMessage(errorMessage, 'error');
         setEditingTC(null);
      }
   }

   // Eliminar TC
   const handleDelete = async (id) => {
      if(window.confirm('¿Está seguro que desea eliminar el tipo de curso?')) {
         try {
            await TCAPI.deleteTC(id);
            setTcList(tcList.filter(tc => tc.id !== id));
            showNotificationMessage('Tipo de curso eliminado correctamente', 'success');
         } catch (error) {
            console.error('Error eliminando Tipo de curso', error);
            showNotificationMessage('Error al eliminar el tipo de curso: ' + error.message, 'error');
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
         <div className='table-wrapper' style={{maxHeight: '30vh'}}>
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
                     <tr key={tc.id}>
                        <td>{tc.siglas}</td>
                        <td>{tc.nombre}</td>
                        <td>
                           <button
                              className='edit-button'
                              onClick={() => handleEdit(tc)}
                           >
                              <CiEdit />
                           </button>
                           <button
                              className='delete-button'
                              onClick={() => handleDelete(tc.id)}
                           >
                              <AiOutlineDelete />
                           </button>
                        </td>
                     </tr>
                  ))}
               </tbody>
            </table>
         </div>

         {/* Formulario flotante de edición */}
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

         {/* Notificación flotante */}
         {showNotification && (
            <div className={`notification ${notificationType}`}>
               <div className="notification-content">
                  <span className="notification-message">{notificationMessage}</span>
                  <button 
                     className="notification-close"
                     onClick={() => setShowNotification(false)}
                  >
                     ×
                  </button>
               </div>
            </div>
         )}
      </div>
   )
}

export default TC;