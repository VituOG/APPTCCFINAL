import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AnimatedBackground from '../components/AnimatedBackground';
import { colors } from '../theme/colors';
import { globalStyles } from '../theme/styles';
import { getSystemStats, performAdvancedOptimize } from '../services/optimizer/optimizerService';
import metricsService from '../services/metricsService';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [optimizationProgress, setOptimizationProgress] = useState(0);
  const [optimizationStatus, setOptimizationStatus] = useState('');
  const [systemStats, setSystemStats] = useState({
    cpu: 0,
    ram: 0,
    storage: 0,
  });

  // Animações
  const progressAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  // Carregar métricas iniciais e conectar ao streaming
  useEffect(() => {
    let mounted = true;

    // Carregar métricas iniciais do módulo nativo
    (async () => {
      setIsLoading(true);
      try {
        const stats = await getSystemStats();
        if (stats && mounted) {
          setSystemStats({
            cpu: 0,
            ram: parseFloat(stats.availRamGb.toFixed(1)),
            storage: parseFloat(stats.freeStorageGb.toFixed(1)),
          });
        }
      } catch (e) {
        // ignore
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    })();

    // Conectar ao streaming de métricas do backend
    const handleMetrics = (metrics) => {
      if (!mounted) return;

      // Atualizar métricas em tempo real do backend (só se não estiver otimizando)
      // Durante otimização, mantemos as métricas locais para não conflitar
      if (!isOptimizing) {
        setSystemStats({
          cpu: metrics.cpu || 0,
          ram: parseFloat((metrics.ram?.available || 0).toFixed(1)),
          storage: parseFloat((metrics.storage?.available || 0).toFixed(1)),
        });
      }
    };

    // Tentar conectar ao backend para monitoramento em tempo real
    metricsService.connect(handleMetrics).catch(() => {
      // Se o backend não estiver disponível, continuar com métricas locais
    });

    return () => {
      mounted = false;
      metricsService.disconnect();
    };
  }, []);

  // Animação de pulso durante otimização
  useEffect(() => {
    if (isOptimizing) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();

      const rotate = Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        })
      );
      rotate.start();

      return () => {
        pulse.stop();
        rotate.stop();
      };
    } else {
      pulseAnim.setValue(1);
      rotateAnim.setValue(0);
    }
  }, [isOptimizing]);

  // Animar progresso
  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: optimizationProgress,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [optimizationProgress]);

  const handleOptimize = async () => {
    if (isOptimizing) return;

    setIsOptimizing(true);
    setOptimizationProgress(0);
    setOptimizationStatus('Iniciando otimização automática...');

    try {
      const result = await performAdvancedOptimize(
        (progress, message) => {
          setOptimizationProgress(progress);
          setOptimizationStatus(message || 'Otimizando...');
        },
        {
          thresholdMb: 50,
          maxApps: 8,
          useAccessibility: true,
        }
      );

      // Atualizar métricas após otimização (sincronizar backend + nativo)
      // Aguardar um pouco para o sistema processar as mudanças
      setTimeout(async () => {
        try {
          // Priorizar backend se disponível (mais preciso após otimização)
          try {
            const api = require('../services/api').default;
            const backendMetrics = await api.getSystemMetrics();
            if (backendMetrics?.data) {
              setSystemStats({
                cpu: backendMetrics.data.cpu || 0,
                ram: parseFloat((backendMetrics.data.ram?.available || 0).toFixed(1)),
                storage: parseFloat((backendMetrics.data.storage?.available || 0).toFixed(1)),
              });
              return; // Backend atualizado, não precisa do nativo
            }
          } catch (backendError) {
            // Backend não disponível, usar nativo
          }

          // Fallback para módulo nativo
          const stats = await getSystemStats();
          if (stats) {
            setSystemStats({
              cpu: 0,
              ram: parseFloat(stats.availRamGb.toFixed(1)),
              storage: parseFloat(stats.freeStorageGb.toFixed(1)),
            });
          }
        } catch (statsError) {
          // Stats refresh failed
        }
      }, 1000);

      // Mostrar resultado
      const targets = result?.report?.targets?.length || 0;
      const actions = result?.report?.actions?.length || 0;
      
      setOptimizationStatus('Otimização concluída com sucesso!');
      
      // Aguardar um pouco antes de mostrar o alerta e sincronizar métricas
      setTimeout(() => {
        Alert.alert(
          '✨ Otimização Concluída!',
          targets > 0
            ? `${targets} apps otimizados e ${actions} ações executadas. Seu dispositivo está mais rápido!`
            : 'Limpeza geral concluída. Seu dispositivo está otimizado!',
          [{ text: 'Ótimo!', onPress: () => {
            setOptimizationProgress(0);
            setOptimizationStatus('');
            // O streaming do backend já vai atualizar automaticamente
            // Se não houver backend, as métricas já foram atualizadas acima
          }}]
        );
        setIsOptimizing(false);
      }, 500);
    } catch (error) {
      setOptimizationStatus('Erro na otimização');
      Alert.alert(
        'Erro na Otimização',
        error?.message || 'Não foi possível otimizar o sistema. Tente novamente.',
        [{ text: 'OK', onPress: () => {
          setIsOptimizing(false);
          setOptimizationProgress(0);
          setOptimizationStatus('');
        }}]
      );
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
          <Text style={styles.title}>PulseX</Text>
          <Text style={styles.subtitle}>Status do Sistema</Text>
        </View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Carregando métricas...</Text>
          </View>
        ) : (
          <View style={styles.metricsContainer}>
            <View style={styles.metricCard}>
              <Ionicons name="hardware-chip" size={28} color={colors.primary} />
              <Text style={styles.metricValue}>{systemStats.cpu}%</Text>
              <Text style={styles.metricLabel}>CPU</Text>
              <View style={styles.progressBar}>
                <View 
                  style={[
                    styles.progressFill, 
                    { width: `${systemStats.cpu}%`, backgroundColor: colors.primary }
                  ]} 
                />
              </View>
            </View>

            <View style={styles.metricCard}>
              <Ionicons name="speedometer" size={28} color={colors.secondary} />
              <Text style={styles.metricValue}>{systemStats.ram} GB</Text>
              <Text style={styles.metricLabel}>RAM</Text>
              <View style={styles.progressBar}>
                <View 
                  style={[
                    styles.progressFill, 
                    { width: `${(systemStats.ram / 6) * 100}%`, backgroundColor: colors.secondary }
                  ]} 
                />
              </View>
            </View>

            <View style={styles.metricCard}>
              <Ionicons name="server" size={28} color={colors.tertiary} />
              <Text style={styles.metricValue}>{systemStats.storage} GB</Text>
              <Text style={styles.metricLabel}>Armazenamento</Text>
              <View style={styles.progressBar}>
                <View 
                  style={[
                    styles.progressFill, 
                    { width: `${(systemStats.storage / 128) * 100}%`, backgroundColor: colors.tertiary }
                  ]} 
                />
              </View>
            </View>
          </View>
        )}

        {/* Botão de Otimização Automática */}
        <View style={styles.optimizeContainer}>
          {isOptimizing ? (
            <View style={styles.optimizingView}>
              {/* Círculo de Progresso Animado */}
              <Animated.View
                style={[
                  styles.progressCircleContainer,
                  {
                    transform: [{ scale: pulseAnim }],
                  },
                ]}
              >
                {/* Círculo de fundo */}
                <View style={styles.progressCircle}>
                  {/* Preencher baseado no progresso */}
                  <Animated.View
                    style={[
                      styles.progressCircleFill,
                      {
                        height: progressAnim.interpolate({
                          inputRange: [0, 100],
                          outputRange: ['0%', '100%'],
                        }),
                      },
                    ]}
                  />
                </View>
                {/* Ícone rotativo */}
                <Animated.View
                  style={[
                    styles.progressCircleInner,
                    {
                      transform: [
                        {
                          rotate: rotateAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: ['0deg', '360deg'],
                          }),
                        },
                      ],
                    },
                  ]}
                >
                  <Ionicons name="flash" size={48} color={colors.primary} />
                </Animated.View>
                {/* Percentual no centro */}
                <View style={styles.progressPercentContainer}>
                  <Text style={styles.progressPercent}>
                    {Math.round(optimizationProgress)}%
                  </Text>
                </View>
              </Animated.View>

              {/* Barra de Progresso Linear */}
              <View style={styles.progressBarContainer}>
                <Animated.View
                  style={[
                    styles.progressBarFill,
                    {
                      width: progressAnim.interpolate({
                        inputRange: [0, 100],
                        outputRange: ['0%', '100%'],
                      }),
                    },
                  ]}
                />
              </View>

              {/* Status Text */}
              <Text style={styles.optimizationStatus}>
                {optimizationStatus || 'Otimizando...'}
              </Text>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.optimizeButton}
              onPress={handleOptimize}
              disabled={isOptimizing}
              activeOpacity={0.8}
            >
              {isOptimizing ? (
                <>
                  <ActivityIndicator color={colors.textWhite} size="small" />
                  <Text style={styles.optimizeButtonText}>Otimizando...</Text>
                </>
              ) : (
                <>
                  <Ionicons name="flash" size={24} color={colors.textWhite} />
                  <Text style={styles.optimizeButtonText}>Otimizar Agora</Text>
                </>
              )}
            </TouchableOpacity>
          )}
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
    marginBottom: 32,
  },
  title: {
    ...globalStyles.titleLarge,
    fontSize: 42,
    marginBottom: 8,
  },
  subtitle: {
    ...globalStyles.subtitle,
    fontSize: 18,
  },
  metricsContainer: {
    marginBottom: 24,
    gap: 16,
  },
  metricCard: {
    ...globalStyles.card,
    padding: 20,
  },
  metricValue: {
    fontSize: 36,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: 12,
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
    marginBottom: 12,
  },
  progressBar: {
    height: 6,
    backgroundColor: colors.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  optimizeContainer: {
    marginBottom: 32,
    alignItems: 'center',
  },
  optimizeButton: {
    ...globalStyles.button,
    ...globalStyles.buttonPrimary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 32,
    paddingVertical: 18,
  },
  optimizeButtonText: {
    ...globalStyles.buttonText,
    fontSize: 18,
  },
  optimizingView: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: 20,
  },
  progressCircleContainer: {
    width: 180,
    height: 180,
    marginBottom: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressCircle: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: colors.backgroundCard,
    borderWidth: 8,
    borderColor: colors.border,
    overflow: 'hidden',
    position: 'absolute',
  },
  progressCircleFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 90,
    position: 'absolute',
    bottom: 0,
    left: 0,
  },
  progressCircleInner: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    zIndex: 2,
  },
  progressPercentContainer: {
    position: 'absolute',
    zIndex: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressPercent: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  progressBarContainer: {
    width: '100%',
    height: 8,
    backgroundColor: colors.backgroundCard,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 16,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 4,
  },
  optimizationStatus: {
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: '600',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  quickActions: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 16,
  },
  quickActionCard: {
    ...globalStyles.card,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
  },
  quickActionContent: {
    flex: 1,
    marginLeft: 16,
  },
  quickActionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  quickActionDesc: {
    fontSize: 14,
    color: colors.textSecondary,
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
});

