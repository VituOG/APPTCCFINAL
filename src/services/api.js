import axios from 'axios';
import { auth } from '../config/firebase';
import { Platform } from 'react-native';

// Durante desenvolvimento o emulador Android não resolve 'localhost' para a máquina host.
// Use 10.0.2.2 para o emulador padrão do Android, 10.0.3.2 para Genymotion, e localhost para iOS/simulador.
let DEV_API_HOST = 'http://localhost:3000/api';
if (Platform.OS === 'android') {
  DEV_API_HOST = 'http://10.0.2.2:3000/api';
}

const API_BASE_URL = __DEV__
  ? DEV_API_HOST
  : 'https://seu-backend-producao.com/api'; // Altere para sua URL de produção

// Criar instância do axios com timeout
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Interceptador para erros
apiClient.interceptors.response.use(
  response => response,
  error => {
    if (error.message === 'Network Error') {
      console.error('❌ Erro de rede: Verifique se o backend está rodando em', API_BASE_URL);
    }
    return Promise.reject(error);
  }
);

const api = {
  // Obter token de autenticação
  async getAuthToken() {
    try {
      const user = auth.currentUser;
      if (!user) {
        throw new Error('Usuário não autenticado');
      }
      return await user.getIdToken();
    } catch (error) {
      console.error('Erro ao obter token:', error);
      throw error;
    }
  },

  // Fazer requisição autenticada
  async makeRequest(endpoint, options = {}) {
    try {
      const token = await this.getAuthToken();
      
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          ...options.headers,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erro na requisição');
      }

      return await response.json();
    } catch (error) {
      console.error('Erro na requisição:', error);
      throw error;
    }
  },

  // Carregar métricas do sistema
  getSystemMetrics: async () => {
    try {
      const response = await apiClient.get('/metrics');
      return response.data;
    } catch (error) {
      console.error('Erro na requisição:', error.message);
      throw new Error(error.response?.data?.message || 'Erro ao carregar métricas');
    }
  },

  // Otimizar sistema
  optimizeSystem: async () => {
    try {
      const response = await apiClient.post('/optimize');
      return response.data;
    } catch (error) {
      console.error('Erro ao otimizar:', error.message);
      throw new Error(error.response?.data?.message || 'Erro ao otimizar o sistema');
    }
  },

  // Obter apps pesados
  getHeavyApps: async () => {
    try {
      const response = await apiClient.get('/heavy-apps');
      return response.data;
    } catch (error) {
      console.error('Erro ao carregar apps:', error.message);
      throw new Error(error.response?.data?.message || 'Erro ao carregar apps');
    }
  },

  // Limpar cache de um app específico
  clearAppCache: async (appId) => {
    try {
      const response = await apiClient.post('/clear-cache', { appId });
      return response.data;
    } catch (error) {
      console.error('Erro ao limpar cache:', error.message);
      throw new Error(error.response?.data?.message || 'Erro ao limpar cache');
    }
  },
};

export default api;

