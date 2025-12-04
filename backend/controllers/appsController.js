// Simulação de dados de apps
// Em produção, isso seria integrado com APIs nativas do dispositivo

const mockApps = [
  { id: 1, name: 'WhatsApp', packageName: 'com.whatsapp', cacheSize: 2.3, icon: 'chatbubbles' },
  { id: 2, name: 'Instagram', packageName: 'com.instagram.android', cacheSize: 1.8, icon: 'logo-instagram' },
  { id: 3, name: 'Facebook', packageName: 'com.facebook.katana', cacheSize: 1.5, icon: 'logo-facebook' },
  { id: 4, name: 'YouTube', packageName: 'com.google.android.youtube', cacheSize: 1.2, icon: 'logo-youtube' },
  { id: 5, name: 'TikTok', packageName: 'com.zhiliaoapp.musically', cacheSize: 0.95, icon: 'musical-notes' },
];

class AppsController {
  // Obter lista de apps pesados
  static getHeavyApps(req, res) {
    try {
      // Ordenar por tamanho de cache (maior primeiro)
      const heavyApps = [...mockApps]
        .sort((a, b) => b.cacheSize - a.cacheSize)
        .map(app => ({
          id: app.id,
          name: app.name,
          packageName: app.packageName,
          cacheSize: app.cacheSize,
          cacheSizeFormatted: `${app.cacheSize} GB`,
          icon: app.icon,
        }));

      res.json({
        success: true,
        data: heavyApps,
        total: heavyApps.length,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Erro ao obter apps pesados',
        message: error.message,
      });
    }
  }

  // Limpar cache de um app específico
  static clearCache(req, res) {
    try {
      const { appId } = req.params;
      const app = mockApps.find(a => a.id === parseInt(appId));

      if (!app) {
        return res.status(404).json({
          success: false,
          error: 'App não encontrado',
        });
      }

      // Simular limpeza de cache
      const clearedSize = (app.cacheSize * 0.7).toFixed(1); // Reduz 70% do cache
      const newCacheSize = (app.cacheSize * 0.3).toFixed(1);

      // Atualizar cache do app
      app.cacheSize = parseFloat(newCacheSize);

      setTimeout(() => {
        res.json({
          success: true,
          message: `Cache do ${app.name} foi limpo com sucesso!`,
          data: {
            appId: app.id,
            appName: app.name,
            clearedSize: `${clearedSize} GB`,
            newCacheSize: `${newCacheSize} GB`,
            timestamp: new Date().toISOString(),
          },
        });
      }, 800);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Erro ao limpar cache do app',
        message: error.message,
      });
    }
  }

  // Obter informações de um app específico
  static getAppInfo(req, res) {
    try {
      const { appId } = req.params;
      const app = mockApps.find(a => a.id === parseInt(appId));

      if (!app) {
        return res.status(404).json({
          success: false,
          error: 'App não encontrado',
        });
      }

      res.json({
        success: true,
        data: {
          id: app.id,
          name: app.name,
          packageName: app.packageName,
          cacheSize: app.cacheSize,
          cacheSizeFormatted: `${app.cacheSize} GB`,
          icon: app.icon,
          lastCleared: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Erro ao obter informações do app',
        message: error.message,
      });
    }
  }
}

module.exports = AppsController;

