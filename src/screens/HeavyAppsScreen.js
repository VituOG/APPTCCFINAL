import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AnimatedBackground from '../components/AnimatedBackground';
import { colors } from '../theme/colors';
import { globalStyles } from '../theme/styles';
import { optimizeDevice, clearSpecificAppCache } from '../services/optimizer/optimizerService';

export default function HeavyAppsScreen() {
  const [apps, setApps] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadHeavyApps();
  }, []);

  const loadHeavyApps = async () => {
    try {
      setIsLoading(true);
      const heavy = await optimizeDevice(50);
      
      if (!Array.isArray(heavy)) {
        setApps([]);
        return;
      }

      const mapped = heavy.map((app, idx) => ({
        id: app.packageName || String(idx),
        packageName: app.packageName,
        name: app.packageName?.split('.').pop() || 'App Desconhecido',
        size: `${Math.round((app.sizeMb || 0) * 10) / 10} MB`,
        icon: 'apps',
      }));
      setApps(mapped);
    } catch (error) {
      setApps([]);
      Alert.alert(
        'Erro ao Carregar Apps',
        'Não foi possível carregar a lista de apps pesados. Verifique as permissões do app.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearCache = async (packageName, appName) => {
    if (!packageName) {
      Alert.alert('Erro', 'Nome do pacote inválido');
      return;
    }

    try {
      await clearSpecificAppCache(packageName);
      Alert.alert(
        'Cache Limpo',
        `Limpeza do cache solicitada para ${appName || 'o app'}.`,
        [{ text: 'OK' }]
      );
      // Refresh list after clearing cache
      await loadHeavyApps();
    } catch (error) {
      const errorCode = error?.code || '';
      const errorMessage = error?.message || 'Não foi possível limpar o cache';
      
      if (errorCode === 'UNSUPPORTED') {
        Alert.alert(
          'Limpeza Manual Necessária',
          'O Android requer que você limpe o cache manualmente. Abra as configurações do app para fazer isso.',
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert('Erro', errorMessage, [{ text: 'OK' }]);
      }
    }
  };

  return (
    <View style={styles.container}>
      <AnimatedBackground />
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Apps Pesados</Text>
          <Text style={styles.subtitle}>Aplicativos consumindo mais espaço</Text>
        </View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Carregando apps...</Text>
          </View>
        ) : apps.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="apps" size={64} color={colors.textLight} />
            <Text style={styles.emptyText}>Nenhum app pesado encontrado</Text>
          </View>
        ) : (
          <View style={styles.appsList}>
            {apps.map((app) => (
              <View key={app.id} style={styles.appCard}>
                <View style={styles.appIconContainer}>
                  <Ionicons name={app.icon} size={32} color={colors.primary} />
                </View>
                
                <View style={styles.appInfo}>
                  <Text style={styles.appName}>{app.name}</Text>
                  <Text style={styles.appSize}>{app.size}</Text>
                </View>

                <TouchableOpacity
                  style={styles.clearButton}
                  onPress={() => handleClearCache(app.packageName || app.id, app.name)}
                  activeOpacity={0.8}
                >
                  <Ionicons name="trash" size={18} color={colors.textWhite} />
                  <Text style={styles.clearButtonText}>Limpar</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        <View style={styles.infoCard}>
          <Ionicons name="information-circle" size={24} color={colors.primary} />
          <Text style={styles.infoText}>
            Limpar o cache dos apps pode liberar espaço significativo no seu dispositivo
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingTop: 40,
    paddingBottom: 100,
    zIndex: 1,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    ...globalStyles.title,
    marginBottom: 8,
  },
  subtitle: {
    ...globalStyles.subtitle,
  },
  appsList: {
    marginBottom: 24,
  },
  appCard: {
    ...globalStyles.card,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
  },
  appIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: colors.backgroundCardElevated,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  appInfo: {
    flex: 1,
  },
  appName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  appSize: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  clearButton: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 6,
  },
  clearButtonText: {
    color: colors.textWhite,
    fontSize: 14,
    fontWeight: '600',
  },
  infoCard: {
    ...globalStyles.card,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  infoText: {
    ...globalStyles.cardText,
    marginLeft: 12,
    flex: 1,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: colors.textSecondary,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    marginTop: 24,
    fontSize: 18,
    fontWeight: '600',
    color: colors.textPrimary,
  },
});

