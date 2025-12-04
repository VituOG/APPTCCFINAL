import React from 'react'
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native'
import AndroidOptimizer from '../services/optimizer/AndroidOptimizer'
import { isAccessibilityEnabled, autoOptimizeAutomatic } from '../services/optimizer/optimizerService'

export default function AccessibilityOnboard({ navigation }: any) {
  const [enabled, setEnabled] = React.useState<boolean | null>(null)
  const [checking, setChecking] = React.useState(false)

  React.useEffect(() => {
    let mounted = true
    const check = async () => {
      setChecking(true)
      try {
        const ok = await isAccessibilityEnabled()
        if (mounted) setEnabled(!!ok)
      } catch (e) {
        if (mounted) setEnabled(false)
      } finally {
        if (mounted) setChecking(false)
      }
    }
    check()
    const id = setInterval(check, 3000)
    return () => { mounted = false; clearInterval(id) }
  }, [])

  async function openSettings() {
    try {
      AndroidOptimizer.openAccessibilitySettings()
    } catch (e) {
      // fallback: open generic settings
    }
  }

  async function runAutoOptimize() {
    try {
      // For safety, run with the current app as target (or you can adapt)
      await autoOptimizeAutomatic([ 'com.whatsapp' ])
    } catch (e: any) {
      console.warn('startAutoOptimize failed', e)
      alert(String(e))
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Ativar Automação (Acessibilidade)</Text>
      <Text style={styles.body}>
        Para que o aplicativo possa limpar cache e automatizar ações no sistema, precisamos que você habilite o serviço de Acessibilidade "Nova Optimizer" nas configurações do seu aparelho.
      </Text>
      <View style={{height:12}} />
      <TouchableOpacity style={styles.btn} onPress={openSettings}>
        <Text style={styles.btnText}>Abrir Configurações de Acessibilidade</Text>
      </TouchableOpacity>

      <View style={{height:18}} />
      <Text style={styles.status}>Status: {checking ? 'Verificando...' : enabled ? 'Ativado' : 'Desativado'}</Text>

      <View style={{height:18}} />
      <TouchableOpacity style={[styles.btn, {backgroundColor: enabled ? '#16a34a' : '#999'}]} onPress={runAutoOptimize} disabled={!enabled}>
        <Text style={styles.btnText}>Executar Otimização Automática (exemplo)</Text>
      </TouchableOpacity>

      <View style={{height:18}} />
      <TouchableOpacity style={[styles.link]} onPress={() => navigation.goBack()}>
        <Text style={{color:'#8ea'}}>Voltar</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#061022' },
  title: { color: '#fff', fontSize: 18, fontWeight: '700' },
  body: { color: '#ddd', marginTop: 12 },
  btn: { backgroundColor: '#0ea5a4', padding: 12, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '700' },
  status: { color: '#fff', fontWeight: '700' },
  link: { marginTop: 6, alignItems: 'center' }
})
