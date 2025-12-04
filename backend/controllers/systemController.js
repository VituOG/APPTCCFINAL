// Simulação de métricas do sistema
// Em produção, isso seria integrado com APIs nativas do dispositivo

// Armazenar conexões de streaming ativas
const activeStreams = new Set();

class SystemController {
  // Obter métricas atuais do sistema
  static getMetrics(req, res) {
    try {
      // Simular métricas do sistema
      const metrics = {
        cpu: Math.floor(Math.random() * 30) + 50, // 50-80%
        ram: {
          used: (Math.random() * 2 + 3).toFixed(1), // 3-5 GB
          total: 6.0,
          percentage: Math.floor(Math.random() * 30) + 50, // 50-80%
          available: (Math.random() * 2 + 1).toFixed(1), // 1-3 GB
        },
        storage: {
          used: (Math.random() * 20 + 50).toFixed(1), // 50-70 GB
          total: 128.0,
          percentage: Math.floor(Math.random() * 30) + 40, // 40-70%
          available: (Math.random() * 50 + 58).toFixed(1), // 58-108 GB
        },
        battery: Math.floor(Math.random() * 30) + 50, // 50-80%
        timestamp: new Date().toISOString(),
      };

      res.json({
        success: true,
        data: metrics,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Erro ao obter métricas do sistema',
        message: error.message,
      });
    }
  }

  // Streaming de métricas em tempo real (Server-Sent Events)
  static streamMetrics(req, res) {
    // Configurar headers para Server-Sent Events
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no'); // Desabilitar buffering do nginx

    // Adicionar esta conexão ao conjunto de streams ativos
    activeStreams.add(res);

    // Enviar métricas a cada 2 segundos
    const interval = setInterval(() => {
      try {
        const metrics = {
          cpu: Math.floor(Math.random() * 30) + 50,
          ram: {
            used: parseFloat((Math.random() * 2 + 3).toFixed(1)),
            total: 6.0,
            percentage: Math.floor(Math.random() * 30) + 50,
            available: parseFloat((Math.random() * 2 + 1).toFixed(1)),
          },
          storage: {
            used: parseFloat((Math.random() * 20 + 50).toFixed(1)),
            total: 128.0,
            percentage: Math.floor(Math.random() * 30) + 40,
            available: parseFloat((Math.random() * 50 + 58).toFixed(1)),
          },
          battery: Math.floor(Math.random() * 30) + 50,
          timestamp: new Date().toISOString(),
        };

        // Formato Server-Sent Events
        res.write(`data: ${JSON.stringify(metrics)}\n\n`);
      } catch (error) {
        console.error('Erro ao enviar métricas:', error);
        clearInterval(interval);
        activeStreams.delete(res);
        res.end();
      }
    }, 2000); // Atualizar a cada 2 segundos

    // Limpar quando a conexão for fechada
    req.on('close', () => {
      clearInterval(interval);
      activeStreams.delete(res);
      res.end();
    });

    // Enviar métricas iniciais imediatamente
    const initialMetrics = {
      cpu: Math.floor(Math.random() * 30) + 50,
      ram: {
        used: parseFloat((Math.random() * 2 + 3).toFixed(1)),
        total: 6.0,
        percentage: Math.floor(Math.random() * 30) + 50,
        available: parseFloat((Math.random() * 2 + 1).toFixed(1)),
      },
      storage: {
        used: parseFloat((Math.random() * 20 + 50).toFixed(1)),
        total: 128.0,
        percentage: Math.floor(Math.random() * 30) + 40,
        available: parseFloat((Math.random() * 50 + 58).toFixed(1)),
      },
      battery: Math.floor(Math.random() * 30) + 50,
      timestamp: new Date().toISOString(),
    };
    res.write(`data: ${JSON.stringify(initialMetrics)}\n\n`);
  }

  // Otimizar sistema
  static optimize(req, res) {
    try {
      // Simular processo de otimização
      const optimizationResults = {
        cpuGain: Math.floor(Math.random() * 15) + 10, // 10-25%
        ramGain: (Math.random() * 1.5 + 0.5).toFixed(1), // 0.5-2.0 GB
        storageGain: (Math.random() * 2 + 1).toFixed(1), // 1-3 GB
        cacheCleared: Math.floor(Math.random() * 500 + 200), // 200-700 MB
        appsClosed: Math.floor(Math.random() * 5 + 2), // 2-7 apps
        timestamp: new Date().toISOString(),
      };

      // Simular delay de processamento
      setTimeout(() => {
        res.json({
          success: true,
          message: 'Otimização concluída com sucesso!',
          data: optimizationResults,
        });
      }, 1500);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Erro ao otimizar sistema',
        message: error.message,
      });
    }
  }

  // Obter histórico de otimizações
  static getHistory(req, res) {
    try {
      // Simular histórico
      const history = [
        {
          id: 1,
          date: new Date(Date.now() - 86400000).toISOString(), // 1 dia atrás
          cpuGain: 18,
          ramGain: 1.2,
          storageGain: 2.1,
        },
        {
          id: 2,
          date: new Date(Date.now() - 172800000).toISOString(), // 2 dias atrás
          cpuGain: 22,
          ramGain: 1.5,
          storageGain: 2.8,
        },
        {
          id: 3,
          date: new Date(Date.now() - 259200000).toISOString(), // 3 dias atrás
          cpuGain: 15,
          ramGain: 0.8,
          storageGain: 1.5,
        },
      ];

      res.json({
        success: true,
        data: history,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Erro ao obter histórico',
        message: error.message,
      });
    }
  }
}

module.exports = SystemController;

