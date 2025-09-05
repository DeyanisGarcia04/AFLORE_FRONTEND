import axios from 'axios';

export const API_BASE_URL = 'http://localhost:8080'; 

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  withCredentials: true
});

let isRedirecting = false;

api.interceptors.request.use(config => {
  const auth = JSON.parse(localStorage.getItem('auth'));
  
  if (auth && auth.token) {
    config.headers.Authorization = `Bearer ${auth.token}`;
  }
  
  return config;
}, error => {
  return Promise.reject(error);
});

api.interceptors.response.use(response => response, error => {
  // Ignorar errores durante el proceso de logout
  if (error.config && error.config.url.includes('/auth/logout')) {
    return Promise.reject(error);
  }
  
  if (error.response?.status === 401 && !isRedirecting) {
    console.log("Interceptor detectó error 401, redirigiendo a login");
    isRedirecting = true;
    localStorage.removeItem('auth');
    
    // Redirigir a login con recarga completa para limpiar estado
    setTimeout(() => {
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }, 100);
  }
  
  return Promise.reject(error);
});

export const UsuarioAPI = {
  asignarRol : async (usuario) => {
    try {
      const response = await api.post(`/egresados/usuario/asignarRol`, usuario);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message;
      throw new Error(errorMessage);
    }
  },

  getFacultadActual: async () => {
    try {
      const response = await api.get("/egresados/usuario/facultad-actual");
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message;
      throw new Error(errorMessage);
    }
  }
}

export const OrganismoAPI = {
  getOrganismos: async () => {
    try {
      const response = await api.get("/egresados/organismo");
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },

  saveOrganismo: async (organismo) => {
    try {
      const response = await api.post("/egresados/organismo/save", organismo);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },

  updateOrganismo: async (oldSiglas, organismo) => {
    try {
      const response = await api.put(`/egresados/organismo/edit/${oldSiglas}`,
        organismo
      );
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },

  deleteOrganismo: async (siglas) => {
    try {
      await api.delete(`/egresados/organismo/delete/${siglas}`);
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },
};

export const EntidadAPI = {
  getEntidades : async () => {
    try {
      const response = await api.get("/egresados/entidad");
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },

  getEntidadBySiglas: async (siglas) => {
    try {
      const response = await api.get(`/egresados/entidad/${siglas}`);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },

  getEntidadesFiltradas: async (organismo, tipoEntidad) => {
    try {
      const response = await api.get("/egresados/entidad/filtradas", {
        params: {
          organismo: organismo, 
          tipo: tipoEntidad
        }
      });
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },

  saveEntidad : async (entidad) => {
    try {
      const response = await api.post("/egresados/entidad/save", entidad);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },

  updateEntidad : async (oldSiglas, entidad) => {
    try {
      const response = await api.put(`/egresados/entidad/edit/${oldSiglas}`,
        entidad
      );
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },

  deleteEntidad : async (siglas) => {
    try {
      await api.delete(`/egresados/entidad/delete/${siglas}`);
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },
};

export const EmpleadorAPI = {
  getEmpleadores : async () => {
    try {
      const response = await api.get('/egresados/empleador');
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },

  getEmpleadoresFiltrados : async (entSiglas) => {
    try {
      const response = await api.get("/egresados/empleador/filtrados", {
        params: {entSiglas}
      });
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },

  saveEmpleador: async (empleador) => {
    try {
      const payload = {
        ...empleador,
        entidades: empleador.entidades?.map(siglas => ({ siglas })) || []
      };
      
      const response = await api.post("/egresados/empleador/save", payload);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },

  updateEmpleador : async (oldCI, empleador) => {
    try {
      const payload = {
        ...empleador,
        entidades: empleador.entidades?.map(e => e.siglas ? { siglas: e.siglas } : { siglas: e }) || []
      };
      
      const response = await api.put(`/egresados/empleador/edit/${oldCI}`, payload);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },

  deleteEmpleador : async (CI) => {
    try {
      await api.delete(`/egresados/empleador/delete/${CI}`);
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },
};

export const FacultadAPI = {
  getFacultades : async () => {
    try {
      const response = await api.get("/egresados/facultad");
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },

  saveFacultad : async (facultad) => {
    try {
      const response = await api.post("/egresados/facultad/save", facultad);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },

  updateFacultad : async (oldSiglas, facultad) => {
    try {
      const response = await api.put(`/egresados/facultad/edit/${oldSiglas}`,facultad);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },

  deleteFacultad : async (siglas) => {
    try {
      await api.delete(`/egresados/facultad/delete/${siglas}`);
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  }
};

export const CarreraAPI = {
  getCarreras : async () => {
    try {
      const response = await api.get('/egresados/carrera');
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },

  getCarrerasFiltradas: async (facultadSiglas) => {
    try {
      // Asegúrate que facultadSiglas sea una cadena válida
      if (typeof facultadSiglas !== 'string') {
        throw new Error("Siglas de facultad no válidas");
      }
      
      // Codifica el parámetro para URL segura
      const encodedSiglas = encodeURIComponent(facultadSiglas);
      const response = await api.get(`egresados/carrera/by-facultad/${encodedSiglas}`);
      return response.data;
    } catch (error) {
      // Manejo de errores mejorado
      const errorMessage = error.response?.data?.message || 
                          error.message || 
                          "Error desconocido al obtener carreras";
      throw new Error(errorMessage);
    }
  },

  saveCarrera : async (carrera) => {
    try {
      const response = await api.post('/egresados/carrera/save', carrera);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },

  updateCarrera : async (oldSiglas, carrera) => {
    try {
      const response = await api.put(`/egresados/carrera/edit/${oldSiglas}`,
        carrera
      );
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },

  deleteCarrera : async (siglas) => {
    try {
      await api.delete(`/egresados/carrera/delete/${siglas}`);
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },
};

export const TCAPI = {
  getTCs : async () => {
    try {
      const response = await api.get('/egresados/TC');
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },

  saveTC : async (TC) => {
    try {
      const response = await api.post('/egresados/TC/save', TC);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },

  updateTC : async (oldSiglas, TC) => {
    try {
      const response = await api.put(`/egresados/TC/edit/${oldSiglas}`,
        TC
      );
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },

  deleteTC : async (siglas) => {
    try {
      await api.delete(`/egresados/TC/delete/${siglas}`);
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },
};

export const EgresadoAPI = {
  getAllEgresados : async () => {
    try {
      const response = await api.get('/egresados/egresado');
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },

  getUbicacionLaboralEgresado: async (ci) => {
    try {
      const response = await api.get(`/egresados/UL`, {
        params: { ciEgresado: ci }
      });
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message;
      throw new Error(errorMessage);
    }
  },
  
  getEgresadoByCI : async (ci) => {
    try {
      const response = await api.get(`/egresados/egresado/${ci}`);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },

  saveEgresado : async (egresado) => {
    try {
      const response = await api.post("/egresados/egresado/save", egresado);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },

  updateEgresado : async (oldci, egresado) => {
    try {
      const response = await api.put(`/egresados/egresado/edit/${oldci}`,
        egresado
      );
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },

  deleteEgresado : async (CI) => {
    try {
      await api.delete(`/egresados/egresado/delete/${CI}`);
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },

  searchEgresados: async (ciFragment) => {
    try {
      const response = await api.get(`/egresados/egresado/search`, {
        params: { ciFragment }
      });
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },

  syncEgresados: async (carrera) => {
    try {
      const encodedCarrera = encodeURIComponent(carrera);
      const response = await api.post(
        `/egresados/egresado/sync/${encodedCarrera}`
      );
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data || error.message);
    }
  },
};

export const UbicacionAPI = {
  getProvincias : async () => {
    try {
      const response = await api.get("/egresados/provincia");
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },

  getMunicipiosFiltradas : async (provinciaId) => {
    try {
      const response = await api.get("/egresados/municipio/filtradas", {
        params: {provinciaId}
      });
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  }
};

export const ULAPI = {
  getULfiltradas : async (ciEgresado) => {
    try {
      const response = await api.get('/egresados/UL', {
        params: {ciEgresado}
      });
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },

  saveUL : async (ubicacionLaboral) => {
    try {
      const payload = {
        ...ubicacionLaboral,
        empleadores: ubicacionLaboral.empleadores?.map(e => ({ ci: e.ci })) || []
      };
      
      const response = await api.post("/egresados/UL/save", payload);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },

  updateUL: async (ubicacionLaboral) => {
    try {
        const payload = {
            ...ubicacionLaboral,
            empleadores: ubicacionLaboral.empleadores?.map(e => ({ ci: e.ci })) || []
        };
        
        const response = await api.put('/egresados/UL/edit', payload);
        return response.data;
    } catch (error) {
        const errorMessage = error.response?.data?.message || error.message;
        throw new Error(errorMessage);
    }
  },

  deleteUL : async (id) => {
    try {
      await api.delete(`/egresados/UL/delete/${id}`);
    } catch (error) {
      const errorMessage = error.response?.data || error.message;
      throw new Error(errorMessage);
    }
  },
};

export const ReporteAPI = {
  getTop10Entidades : async () => {
    try {
      const response = await api.get('/egresados/reporte/top10-entidades-egresados');
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message;
      throw new Error(errorMessage);
    }
  },

  getAllEntidades : async () => {
    try {
      const response = await api.get('/egresados/reporte/all-entidades-egresados');
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message;
      throw new Error(errorMessage);
    }
  },

  getEgresadosPorYearCarrera : async (año, carreraSiglas) => {
    try {
      const response = await api.get('/egresados/reporte/egresados-por-year-carrera',{
        params: {
          año: año,
          carreraSiglas: carreraSiglas
        }
      }
      );
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message;
      throw new Error(errorMessage);
    }
  },

  getUbicacionesLaboralesByEgresado: async (ci) => {
    try {
        const response = await api.get('/egresados/reporte/ubicaciones-laborales-egresado', {
            params: { ci }
        });
        
        // Verificar si la respuesta tiene datos
        if (!response.data || response.data.length === 0) {
            return [];
        }
        
        return response.data;
    } catch (error) {
        // Mostrar mensaje más específico
        const errorMessage = error.response?.data?.error || 
          error.message || 
          "Error desconocido al obtener ubicaciones laborales";
        throw new Error(errorMessage);
    }
  },
};

export const AuthAPI = {
  login: async (credentials) => { 
    try {
      const response = await api.post('/auth/login', credentials);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Error de autenticación');
    }
  },

  loginAsGuest: async () => {
    try {
      const response = await api.post('/auth/visitante');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Error al ingresar como visitante');
    }
  },

  logout: async (token) => {
    try {
      console.log("[AuthAPI] Enviando solicitud de logout");
      
      const response = await api.post('/auth/logout', null, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      console.log("[AuthAPI] Logout exitoso:", response.data);
      return response.data;
    } catch (error) {
      console.error('[AuthAPI] Error en logout:', error);
      throw error;
    }
  }
}

export const RoleAPI = {
  getAvailableRoles: async () => {
    try {
      const response = await api.get('/egresados/roles');
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.error || 
                           error.response?.data?.message || 
                           error.message;
      throw new Error(`Error al obtener roles: ${errorMessage}`);
    }
  },
};

export const CatOcupAPI = {
  getCatOcup : async () => {
    try {
      const response = await api.get('/egresados/catgOcup');
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.error || 
                           error.response?.data?.message || 
                           error.message;
      throw new Error(`Error al obtener roles: ${errorMessage}`);
    }
  }
};

export const ExpLabAPI = {
  getExpLab : async () => {
    try {
      const response = await api.get('/egresados/expLab');
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.error || 
                           error.response?.data?.message || 
                           error.message;
      throw new Error(`Error al obtener roles: ${errorMessage}`);
    }
  }
};

export const NivEscAPI = {
  getNivEsc : async () => {
    try {
      const response = await api.get('/egresados/nivEsc');
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.error || 
                           error.response?.data?.message || 
                           error.message;
      throw new Error(`Error al obtener roles: ${errorMessage}`);
    }
  }
};

export const SexoAPI = {
  getSexo : async () => {
    try {
      const response = await api.get('/egresados/sexo');
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.error || 
                           error.response?.data?.message || 
                           error.message;
      throw new Error(`Error al obtener roles: ${errorMessage}`);
    }
  }
};

export const TipEntAPI = {
  getTipEnt : async () => {
    try {
      const response = await api.get('/egresados/tipEnt');
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.error || 
                           error.response?.data?.message || 
                           error.message;
      throw new Error(`Error al obtener roles: ${errorMessage}`);
    }
  }
};