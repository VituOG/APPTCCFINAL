import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import AnimatedBackground from '../components/AnimatedBackground';
import { colors } from '../theme/colors';
import { globalStyles } from '../theme/styles';
import { performFullOptimize, performAdvancedOptimize } from '../services/optimizer/optimizerService';

export default function TweaksScreen() {
  const navigation = useNavigation();
  const [running, setRunning] = React.useState(false)
  const [progress, setProgress] = React.useState(0)
  const [status, setStatus] = React.useState('Pronto')
  const [report, setReport] = React.useState(null)

  async function runFullOptimize() {
    setRunning(true)
    setProgress(0)
    setStatus('Iniciando')
    try {
      await performFullOptimize((p, msg) => {
        setProgress(p)
        if (msg) setStatus(msg)
      })
      Alert.alert('OK', 'Otimização concluída')
    } catch (e) {
      Alert.alert(
        'Erro na Otimização',
        e?.message || 'Não foi possível executar a otimização completa. Tente novamente.',
        [{ text: 'OK' }]
      );
    } finally {
      setRunning(false)
      setTimeout(() => { setProgress(0); setStatus('Pronto') }, 800)
    }
  }

  async function runAdvancedOptimize() {
    setRunning(true)
    setProgress(0)
    setStatus('Iniciando otimização nerd')
    setReport(null)
    try {
      const result = await performAdvancedOptimize((p, msg) => {
        setProgress(p)
        if (msg) setStatus(msg)
      }, { thresholdMb: 80, maxApps: 8, useAccessibility: true })
      setReport(result && result.report ? result.report : result)
      Alert.alert('Otimização avançada', 'Concluída — ver relatório abaixo')
    } catch (e) {
      Alert.alert(
        'Erro na Otimização Avançada',
        e?.message || 'Não foi possível executar a otimização avançada. Verifique as permissões do app.',
        [{ text: 'OK' }]
      );
    } finally {
      setRunning(false)
      setTimeout(() => { setProgress(0); setStatus('Pronto') }, 1200)
    }
  }

  return (
    <View style={styles.container}>
      <AnimatedBackground />
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Tweaks</Text>
        <Text style={styles.subtitle}>Ajustes rápidos para otimização</Text>

        <View style={{marginBottom:12}}>
          {__DEV__ ? (
            <TouchableOpacity 
              style={styles.card} 
              onPress={() => {
                try {
                  navigation.navigate('NativeCacheDebug');
                } catch (e) {
                  Alert.alert('Erro', 'Tela de debug não disponível');
                }
              }}
            >
              <Ionicons name="bug" size={24} color={colors.primary} />
              <View style={{marginLeft:12}}>
                <Text style={styles.cardTitle}>Dev: Native Cache Debug</Text>
                <Text style={styles.cardDesc}>Open the native cache test harness (dev only)</Text>
              </View>
            </TouchableOpacity>
          ) : null}
          <TouchableOpacity style={styles.card} disabled={running} onPress={runFullOptimize}>
            <Ionicons name="browsers" size={24} color={colors.primary} />
            <View style={{marginLeft:12}}>
              <Text style={styles.cardTitle}>Otimização Completa</Text>
              <Text style={styles.cardDesc}>Executa limpeza, encerra apps e trim de memória</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.card} disabled={running} onPress={runAdvancedOptimize}>
            <Ionicons name="ellipsis-vertical" size={24} color={colors.primary} />
            <View style={{marginLeft:12}}>
              <Text style={styles.cardTitle}>Otimização Nerd (Automática)</Text>
              <Text style={styles.cardDesc}>Detecção inteligente, limpeza por prioridade e relatório detalhado</Text>
            </View>
          </TouchableOpacity>

          {running ? (
            <View style={{marginTop:12}}>
              <View style={styles.progressBarBackground}>
                <View style={[styles.progressBarFill, {width: `${progress}%`}]} />
              </View>
              <Text style={{color: colors.textSecondary, marginTop:8}}>{status} — {progress}%</Text>
            </View>
          ) : null}

          {report ? (
            <View style={{marginTop:12, maxHeight:220}}>
              <Text style={{color: colors.textPrimary, fontWeight:'600', marginBottom:6}}>Relatório</Text>
              <ScrollView style={{backgroundColor:'rgba(255,255,255,0.02)', padding:8, borderRadius:8}}>
                <Text style={{color: colors.textSecondary, fontSize:12}}>{JSON.stringify(report, null, 2)}</Text>
              </ScrollView>
            </View>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scrollView: { flex: 1 },
  content: { padding: 20, paddingTop: 60, paddingBottom: 100 },
  title: { ...globalStyles.title, marginBottom:6 },
  subtitle: { ...globalStyles.subtitle, marginBottom:20 },
  card: { ...globalStyles.card, flexDirection:'row', alignItems:'center', padding:16, marginBottom:12 },
  cardTitle: { fontSize:16, fontWeight:'600', color: colors.textPrimary },
  cardDesc: { fontSize:13, color: colors.textSecondary }
  ,
  progressBarBackground: { height: 8, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 8, overflow:'hidden' },
  progressBarFill: { height: 8, backgroundColor: colors.primary, borderRadius: 8 }
})