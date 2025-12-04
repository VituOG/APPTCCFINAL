import { auth } from '../config/firebase';
import { Platform } from 'react-native';

// Durante desenvolvimento o emulador Android não resolve 'localhost' para a máquina host.
let DEV_API_HOST = 'http://localhost:3000/api';
if (Platform.OS === 'android') {
  DEV_API_HOST = 'http://10.0.2.2:3000/api';
}

const API_BASE_URL = __DEV__
  ? DEV_API_HOST
  : 'https://seu-backend-producao.com/api';

class MetricsService {
  constructor() {
    this.eventSource = null;
    this.listeners = new Set();
    this.isConnected = false;
  }

  // Obter token de autenticação
  async getAuthToken() {
    try {
      const user = auth.currentUser;
      if (!user) {
        throw new Error('Usuário não autenticado');
      }
      return await user.getIdToken();
    } catch (error) {
      throw error;
    }
  }

  // Conectar ao streaming de métricas
  async connect(onMetrics) {
    if (this.isConnected) {
      return;
    }

    try {
      const url = `${API_BASE_URL}/system/metrics/stream`;
      this.startFetchStream(url, onMetrics);
    } catch (error) {
      throw error;
    }
  }

  // Implementar streaming usando fetch (para suportar autenticação)
  async startFetchStream(url, onMetrics) {
    try {
      const token = await this.getAuthToken();
      
      // Adicionar token na query string para SSE
      const streamUrl = `${url}${url.includes('?') ? '&' : '?'}token=${encodeURIComponent(token)}`;
      
      const response = await fetch(streamUrl, {
        method: 'GET',
        headers: {
          'Accept': 'text/event-stream',
          'Cache-Control': 'no-cache',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      this.isConnected = true;

      const readStream = async () => {
        try {
          while (this.isConnected) {
            const { done, value } = await reader.read();
            
            if (done) {
              this.isConnected = false;
              break;
            }

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
              if (line.startsWith('data: ')) {
                try {
                  const data = JSON.parse(line.slice(6));
                  onMetrics(data);
                } catch (e) {
                  // Ignorar linhas inválidas
                }
              }
            }
          }
        } catch (error) {
          this.isConnected = false;
          // Tentar reconectar após 5 segundos
          setTimeout(() => {
            if (!this.isConnected) {
              this.connect(onMetrics).catch(() => {
                // Falha ao reconectar
              });
            }
          }, 5000);
        }
      };

      readStream();
    } catch (error) {
      this.isConnected = false;
      throw error;
    }
  }

  // Desconectar do streaming
  disconnect() {
    this.isConnected = false;
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
  }

  // Adicionar listener
  addListener(callback) {
    this.listeners.add(callback);
  }

  // Remover listener
  removeListener(callback) {
    this.listeners.delete(callback);
  }
}

export default new MetricsService();

