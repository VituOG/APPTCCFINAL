import React from 'react'
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Platform } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { getAppCacheSize, clearAppCache, scanAppCache, getAppStorageStats, startMetricsStreaming, stopMetricsStreaming, addMetricsListener, addActionListener, SmartOptimizer, startBackgroundOptimizer, stopBackgroundOptimizer, fullOptimizeNow, isBackgroundOptimizerRunning, runShellCommand } from '../../services/optimizer/optimizerService'
import { clearWebViewData, performSmartOptimize } from '../../services/optimizer/optimizerService'
import { colors } from '../../theme/colors'

type LogEntry = {
  ts: string
  op: 'get' | 'clear'
  input: { packageName: string }
  output?: any
  durationMs?: number
  error?: string
}

export default function NativeCacheDebugScreen() {
  const [packageName, setPackageName] = React.useState('com.whatsapp')
  const [logs, setLogs] = React.useState<LogEntry[]>([])
  const scrollRef = React.useRef<ScrollView | null>(null)
  const metricsSub = React.useRef<any | null>(null)
  const actionSub = React.useRef<any | null>(null)
  const [latestMetrics, setLatestMetrics] = React.useState<any | null>(null)
  const smartOptRef = React.useRef<SmartOptimizer | null>(null)
  const [pssHistory, setPssHistory] = React.useState<number[]>([])
  const [thresholdMbState, setThresholdMbState] = React.useState<string>('50')
  const [cooldownMinState, setCooldownMinState] = React.useState<string>('10')
  const [autoOptimizeEnabled, setAutoOptimizeEnabled] = React.useState<boolean>(false)
  const [lastCycle, setLastCycle] = React.useState<any | null>(null)
  const [commandText, setCommandText] = React.useState<string>('df -h')
  const [commandOutput, setCommandOutput] = React.useState<string | null>(null)

  function pushLog(entry: LogEntry) {
    setLogs(prev => {
      const next = [entry, ...prev].slice(0, 200)
      return next
    })
    try {
      console.log('[NATIVE_CACHE_DEBUG]', JSON.stringify(entry, null, 2))
    } catch (e) {
      console.log('[NATIVE_CACHE_DEBUG] (log error)', e)
    }
  }

  async function handleGet() {
    const ts = new Date().toISOString()
    const start = (global as any).performance ? (global as any).performance.now() : Date.now()
    const entry: LogEntry = { ts, op: 'get', input: { packageName } }
    try {
      const out = await getAppCacheSize(packageName)
      const duration = ((global as any).performance ? (global as any).performance.now() : Date.now()) - start
      entry.output = out
      entry.durationMs = Math.round(duration)
      pushLog(entry)
    } catch (err: any) {
      entry.error = err ? String(err) : 'unknown error'
      entry.durationMs = Math.round(((global as any).performance ? (global as any).performance.now() : Date.now()) - start)
      pushLog(entry)
    }
  }

  async function handleClear() {
    const ts = new Date().toISOString()
    const start = (global as any).performance ? (global as any).performance.now() : Date.now()
    const entry: LogEntry = { ts, op: 'clear', input: { packageName } }
    try {
      const out = await clearAppCache(packageName)
      const duration = ((global as any).performance ? (global as any).performance.now() : Date.now()) - start
      // Validate invariants locally as well
      const before = out.beforeBytes
      const after = out.afterBytes
      const freed = out.freedBytes
      let ok = true
      if (typeof before !== 'number' || typeof after !== 'number' || typeof freed !== 'number') {
        throw new Error('Malformed native response: numeric fields missing')
      }
      if (isNaN(before) || isNaN(after) || isNaN(freed)) throw new Error('Numeric fields contain NaN')
      if (before < after) throw new Error('Invariant violated: beforeBytes < afterBytes')
      if (Math.abs(freed - (before - after)) > 1) throw new Error('Invariant violated: freedBytes != beforeBytes - afterBytes')

      entry.output = out
      entry.durationMs = Math.round(duration)
      pushLog(entry)
    } catch (err: any) {
      entry.error = err ? String(err) : 'unknown error'
      entry.durationMs = Math.round(((global as any).performance ? (global as any).performance.now() : Date.now()) - start)
      pushLog(entry)
    }
  }

  async function handleScan() {
    const ts = new Date().toISOString()
    const start = (global as any).performance ? (global as any).performance.now() : Date.now()
    const entry: LogEntry = { ts, op: 'get', input: { packageName } }
    try {
      const out = await scanAppCache(packageName)
      const duration = ((global as any).performance ? (global as any).performance.now() : Date.now()) - start
      entry.output = out
      entry.durationMs = Math.round(duration)
      pushLog(entry)
      // Mirror to AndroidOptimizer tag via console prefix
      console.log('[AndroidOptimizer]', JSON.stringify({ event: 'scanAppCache', packageName, result: out }, null, 2))
    } catch (err: any) {
      entry.error = err ? String(err) : 'unknown error'
      entry.durationMs = Math.round(((global as any).performance ? (global as any).performance.now() : Date.now()) - start)
      pushLog(entry)
      console.log('[AndroidOptimizer]', JSON.stringify({ event: 'scanAppCache', packageName, error: entry.error }, null, 2))
    }
  }

  async function handleStartMetrics() {
    try {
      await startMetricsStreaming(1000)
      if (!metricsSub.current) {
        metricsSub.current = addMetricsListener((data: any) => {
          const ts = new Date().toISOString()
          const entry: LogEntry = { ts, op: 'get', input: { packageName }, output: data }
          pushLog(entry)
          setLatestMetrics(data)
          // update PSS history
          try {
            const pss = Number(data?.totalPssKb || data?.nativePssKb || 0)
            setPssHistory(prev => {
              const next = [pss, ...prev].slice(0, 60)
              return next
            })
          } catch (_: any) {}
          console.log('[AndroidOptimizer]', JSON.stringify({ event: 'metrics', data }, null, 2))
        })
      }
      pushLog({ ts: new Date().toISOString(), op: 'get', input: { packageName }, output: { msg: 'metrics_started' } })
    } catch (e: any) {
      pushLog({ ts: new Date().toISOString(), op: 'get', input: { packageName }, error: String(e) })
    }
  }

  async function handleStopMetrics() {
    try {
      await stopMetricsStreaming()
      if (metricsSub.current) {
        try { metricsSub.current.remove() } catch (_: any) {}
        metricsSub.current = null
      }
      setLatestMetrics(null)
      pushLog({ ts: new Date().toISOString(), op: 'get', input: { packageName }, output: { msg: 'metrics_stopped' } })
    } catch (e: any) {
      pushLog({ ts: new Date().toISOString(), op: 'get', input: { packageName }, error: String(e) })
    }
  }

  // Smart optimizer controls
  function toggleSmartOptimizer() {
    if (!smartOptRef.current) smartOptRef.current = new SmartOptimizer(50, 10)
    const s = smartOptRef.current
    if ((s as any).running) {
      s.stop()
      pushLog({ ts: new Date().toISOString(), op: 'get', input: { packageName }, output: { msg: 'smart_stop' } })
    } else {
      // apply saved settings if present
      try {
        const thr = Number(thresholdMbState || '50')
        const cd = Number(cooldownMinState || '10')
        smartOptRef.current = new SmartOptimizer(thr, cd)
      } catch (_: any) {}
      s.start()
      pushLog({ ts: new Date().toISOString(), op: 'get', input: { packageName }, output: { msg: 'smart_start' } })
    }
  }

  // Persist settings
  const SETTINGS_KEY = '@nova:simple_opt_settings'
  React.useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(SETTINGS_KEY)
        if (raw) {
          const parsed = JSON.parse(raw)
          if (parsed?.thresholdMb) setThresholdMbState(String(parsed.thresholdMb))
          if (parsed?.cooldownMin) setCooldownMinState(String(parsed.cooldownMin))
        }
      } catch (_: any) {}
    })()
    ;(async () => {
      try {
        const v = await AsyncStorage.getItem('@nova:auto_opt_enabled')
        if (v === '1') setAutoOptimizeEnabled(true)
      } catch (_: any) {}
      // also query native service status as authoritative
      try {
        const running = await isBackgroundOptimizerRunning()
        if (running) setAutoOptimizeEnabled(true)
      } catch (_: any) {}
    })()

    // subscribe to action events (last-cycle summary)
    if (!actionSub.current) {
      try {
        actionSub.current = addActionListener((data: any) => {
          try {
            setLastCycle(data)
            pushLog({ ts: new Date().toISOString(), op: 'get', input: { packageName }, output: { msg: 'action_event', data } })
          } catch (_: any) {}
        })
      } catch (_: any) {}
    }
  }, [])

  async function toggleAutoOptimize() {
    try {
      if (autoOptimizeEnabled) {
        await stopBackgroundOptimizer()
        setAutoOptimizeEnabled(false)
        await AsyncStorage.setItem('@nova:auto_opt_enabled', '0')
        pushLog({ ts: new Date().toISOString(), op: 'get', input: { packageName }, output: { msg: 'auto_opt_stopped' } })
      } else {
        await startBackgroundOptimizer(5 * 60 * 1000)
        setAutoOptimizeEnabled(true)
        await AsyncStorage.setItem('@nova:auto_opt_enabled', '1')
        pushLog({ ts: new Date().toISOString(), op: 'get', input: { packageName }, output: { msg: 'auto_opt_started' } })
      }
    } catch (e:any) {
      pushLog({ ts: new Date().toISOString(), op: 'get', input: { packageName }, error: String(e) })
    }
  }

  async function handleOptimizeNow() {
    const ts = new Date().toISOString()
    const entry: LogEntry = { ts, op: 'get', input: { packageName } }
    try {
      await fullOptimizeNow()
      entry.output = { msg: 'full_opt_triggered' }
      pushLog(entry)
    } catch (e:any) {
      entry.error = String(e)
      pushLog(entry)
    }
  }

  function renderLastCycle() {
    if (!lastCycle) return null
    const ts = new Date(Math.round((lastCycle.timestamp || Date.now())))
    const beforeMem = (lastCycle.availMemBefore || 0) / 1024.0 / 1024.0
    const afterMem = (lastCycle.availMemAfter || 0) / 1024.0 / 1024.0
    const totalMem = (lastCycle.totalMem || 0) / 1024.0 / 1024.0
    const beforeStorage = (lastCycle.freeStorageBefore || 0) / 1024.0 / 1024.0
    const afterStorage = (lastCycle.freeStorageAfter || 0) / 1024.0 / 1024.0
    const ownFreed = (lastCycle.ownFreedBytes || 0) / 1024.0
    const accessibility = !!lastCycle.accessibilityEnabled
    const targets = Array.isArray(lastCycle.targets) ? lastCycle.targets : []

    return (
      <View style={{ marginTop: 12, padding: 10, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.03)' }}>
        <Text style={{ color: colors.textPrimary, fontWeight: '700', marginBottom: 6 }}>Último ciclo</Text>
        <Text style={{ color: colors.textSecondary }}>Hora: {ts.toLocaleString()}</Text>
        <Text style={{ color: colors.textSecondary, marginTop: 6 }}>RAM livre: {beforeMem.toFixed(1)}MB → {afterMem.toFixed(1)}MB (total {totalMem.toFixed(0)}MB)</Text>
        <Text style={{ color: colors.textSecondary, marginTop: 2 }}>Storage livre: {beforeStorage.toFixed(1)}MB → {afterStorage.toFixed(1)}MB</Text>
        <Text style={{ color: accessibility ? '#16a34a' : '#dc2626', marginTop: 6 }}>Accessibility: {accessibility ? 'ON' : 'OFF'}</Text>
        <Text style={{ color: colors.textSecondary, marginTop: 6 }}>Apps alvos:</Text>
        {targets.length === 0 && <Text style={{ color: colors.textSecondary }}>— nenhum —</Text>}
        {targets.length > 0 && targets.map((t: any, i: number) => (
          <Text key={i} style={{ color: colors.textPrimary, fontSize: 12 }}>• {t.packageName} — {Math.round((t.cacheBytes || 0)/1024)} KB</Text>
        ))}
        <Text style={{ color: colors.textSecondary, marginTop: 6 }}>ownFreed: {ownFreed.toFixed(1)} KB</Text>
      </View>
    )
  }

  async function saveSettings() {
    try {
      const obj = { thresholdMb: Number(thresholdMbState || '50'), cooldownMin: Number(cooldownMinState || '10') }
      await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(obj))
      pushLog({ ts: new Date().toISOString(), op: 'get', input: { packageName }, output: { msg: 'settings_saved', obj } })
      // If SmartOptimizer is running, restart it with new settings
      try {
        const running = smartOptRef.current && (smartOptRef.current as any).running
        const thr = Number(thresholdMbState || '50')
        const cd = Number(cooldownMinState || '10')
        if (smartOptRef.current) {
          try { if ((smartOptRef.current as any).running) (smartOptRef.current as any).stop() } catch (_: any) {}
        }
        smartOptRef.current = new SmartOptimizer(thr, cd)
        if (running) {
          try { smartOptRef.current.start() } catch (_: any) {}
          pushLog({ ts: new Date().toISOString(), op: 'get', input: { packageName }, output: { msg: 'smart_restarted', thr, cd } })
        }
      } catch (_: any) {}
    } catch (e:any) { pushLog({ ts: new Date().toISOString(), op: 'get', input: { packageName }, error: String(e) }) }
  }

  async function handleStats() {
    const ts = new Date().toISOString()
    const start = (global as any).performance ? (global as any).performance.now() : Date.now()
    const entry: LogEntry = { ts, op: 'get', input: { packageName } }
    try {
      const out = await getAppStorageStats(packageName)
      const duration = ((global as any).performance ? (global as any).performance.now() : Date.now()) - start
      entry.output = out
      entry.durationMs = Math.round(duration)
      pushLog(entry)
      console.log('[AndroidOptimizer]', JSON.stringify({ event: 'getAppStorageStats', packageName, result: out }, null, 2))
    } catch (err: any) {
      entry.error = err ? String(err) : 'unknown error'
      entry.durationMs = Math.round(((global as any).performance ? (global as any).performance.now() : Date.now()) - start)
      pushLog(entry)
      console.log('[AndroidOptimizer]', JSON.stringify({ event: 'getAppStorageStats', packageName, error: entry.error }, null, 2))
    }
  }

  function renderLog(e: LogEntry, idx: number) {
    const bg = '#071128'
    let color = colors.textSecondary
    let prefix = ''
    if (e.op === 'clear' && e.output && typeof e.output.freedBytes === 'number') {
      const freed = e.output.freedBytes
      if (freed > 0) {
        color = '#16a34a' // green
        prefix = 'CLEARED'
      } else if (freed === 0) {
        color = '#f59e0b' // yellow
        prefix = 'NO-FREE'
      }
    }
    if (e.error) color = '#dc2626' // red for errors

    return (
      <View key={`${e.ts}-${idx}`} style={[styles.logRow, { backgroundColor: bg }]}> 
        <Text style={[styles.logText, { color }]}>{prefix ? `[${prefix}] ` : ''}{e.ts} — {e.op.toUpperCase()} — {e.durationMs}ms</Text>
        <Text style={styles.logJson}>{JSON.stringify(e, null, 2)}</Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Native Cache Debug</Text>
        <Text style={styles.subtitle}>Calls native cache APIs and shows structured logs</Text>
      </View>

      <View style={styles.controls}>
        <TextInput
          value={packageName}
          onChangeText={setPackageName}
          style={styles.input}
          placeholder="package name"
          autoCapitalize="none"
        />
        <View style={styles.row}>
          <TouchableOpacity style={styles.btn} onPress={handleGet}>
            <Text style={styles.btnText}>GET_CACHE_SIZE</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.btn, { marginLeft: 8 }]} onPress={handleClear}>
            <Text style={styles.btnText}>CLEAR_CACHE</Text>
          </TouchableOpacity>
        </View>
        <View style={[styles.row, { marginTop: 8 }]}> 
          <TouchableOpacity style={styles.btn} onPress={handleScan}>
            <Text style={styles.btnText}>SCAN_APP_CACHE</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.btn, { marginLeft: 8 }]} onPress={handleStats}>
            <Text style={styles.btnText}>GET_STORAGE_STATS</Text>
          </TouchableOpacity>
        </View>
        <View style={[styles.row, { marginTop: 8 }]}> 
          <TouchableOpacity style={styles.btn} onPress={handleStartMetrics}>
            <Text style={styles.btnText}>START_METRICS</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.btn, { marginLeft: 8 }]} onPress={handleStopMetrics}>
            <Text style={styles.btnText}>STOP_METRICS</Text>
          </TouchableOpacity>
        </View>
        <View style={{ marginTop: 8 }}>
          <Text style={{ color: colors.textSecondary, marginBottom: 6 }}>Dev Shell (dev-only, whitelist)</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TextInput value={commandText} onChangeText={setCommandText} style={[styles.input, { flex: 1 }]} placeholder='df -h' autoCapitalize='none' />
            <View style={{ width: 8 }} />
            <TouchableOpacity style={[styles.btn, { width: 120 }]} onPress={async () => {
              try {
                setCommandOutput(null)
                const res: any = await runShellCommand(commandText)
                setCommandOutput(`exit=${res.exitCode}\n${res.stdout}`)
                pushLog({ ts: new Date().toISOString(), op: 'get', input: { packageName }, output: { msg: 'run_cmd', cmd: commandText } })
              } catch (e:any) {
                setCommandOutput(String(e))
                pushLog({ ts: new Date().toISOString(), op: 'get', input: { packageName }, error: String(e) })
              }
            }}>
              <Text style={styles.btnText}>RUN</Text>
            </TouchableOpacity>
          </View>
          {commandOutput !== null && (
            <View style={{ marginTop: 8, padding: 8, borderRadius: 6, backgroundColor: 'rgba(0,0,0,0.3)' }}>
              <Text style={{ color: colors.textSecondary, fontFamily: Platform.OS === 'android' ? 'monospace' : 'Menlo' }}>{commandOutput}</Text>
            </View>
          )}
        </View>
        <View style={[styles.row, { marginTop: 8, alignItems: 'center' }]}> 
          <TouchableOpacity style={styles.btn} onPress={toggleSmartOptimizer}>
            <Text style={styles.btnText}>TOGGLE_SMART_OPT</Text>
          </TouchableOpacity>
          <View style={{ width: 8 }} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.textSecondary, fontSize: 12 }}>{latestMetrics ? `Top: ${Array.isArray(latestMetrics.topProcesses) ? latestMetrics.topProcesses.length : 0} procs` : 'No metrics'}</Text>
            {latestMetrics && Array.isArray(latestMetrics.topProcesses) && (
              <View style={{ marginTop: 6 }}>
                {latestMetrics.topProcesses.slice(0,5).map((p:any, idx:number) => (
                  <Text key={idx} style={{ color: colors.textPrimary, fontSize: 12 }}>{p.packageName || p.processName} — {Math.round((p.pssKb||0))}KB — {Math.round((p.cpuPercent||0)*100)/100}%</Text>
                ))}
              </View>
            )}
          </View>
        </View>
        <View style={{ marginTop: 10 }}>
          <View style={{ marginBottom: 8, flexDirection: 'row', alignItems: 'center' }}>
            <TouchableOpacity style={[styles.btn, { flex: 0.5 }]} onPress={toggleAutoOptimize}>
              <Text style={styles.btnText}>{autoOptimizeEnabled ? 'AUTO OPT: ON' : 'AUTO OPT: OFF'}</Text>
            </TouchableOpacity>
            <View style={{ width: 8 }} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.textSecondary, fontSize: 12 }}>{autoOptimizeEnabled ? 'Background optimizer running' : 'Background optimizer stopped'}</Text>
            </View>
          </View>
          <Text style={{ color: colors.textSecondary, fontSize: 12 }}>PSS (KB) history</Text>
          <View style={styles.sparkline}>
            {pssHistory.length === 0 && <Text style={{ color: colors.textSecondary, fontSize: 12 }}>no data</Text>}
            {pssHistory.length > 0 && (() => {
              const max = Math.max(...pssHistory, 1)
              return (
                <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 48 }}>
                  {pssHistory.slice(0, 40).reverse().map((v, i) => (
                    <View key={i} style={{ width: 4, marginRight: 2, backgroundColor: '#60a5fa', height: Math.max(2, Math.round((v / max) * 44)) }} />
                  ))}
                </View>
              )
            })()}
          </View>
        </View>

        <View style={{ marginTop: 8, flexDirection: 'row', alignItems: 'center' }}>
          <Text style={{ color: colors.textSecondary, width: 120 }}>Threshold MB</Text>
          <TextInput value={thresholdMbState} onChangeText={setThresholdMbState} style={[styles.input, { flex: 1 }]} keyboardType='numeric' />
          <View style={{ width: 8 }} />
          <Text style={{ color: colors.textSecondary, width: 120 }}>Cooldown min</Text>
          <TextInput value={cooldownMinState} onChangeText={setCooldownMinState} style={[styles.input, { width: 80 }]} keyboardType='numeric' />
          <TouchableOpacity style={[styles.btn, { marginLeft: 8 }]} onPress={saveSettings}><Text style={styles.btnText}>SAVE</Text></TouchableOpacity>
        </View>
        <View style={[styles.row, { marginTop: 8 }]}> 
          <TouchableOpacity style={styles.btn} onPress={async () => {
            try { await clearWebViewData(); pushLog({ ts: new Date().toISOString(), op: 'get', input: { packageName }, output: { msg: 'webview_cleared' } }) } catch (e:any) { pushLog({ ts: new Date().toISOString(), op: 'get', input: { packageName }, error: String(e) }) }
          }}>
            <Text style={styles.btnText}>CLEAR_WEBVIEW</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.btn, { marginLeft: 8 }]} onPress={async () => {
            try { await performSmartOptimize([packageName]); pushLog({ ts: new Date().toISOString(), op: 'clear', input: { packageName }, output: { msg: 'smart_opt_triggered' } }) } catch (e:any) { pushLog({ ts: new Date().toISOString(), op: 'clear', input: { packageName }, error: String(e) }) }
          }}>
            <Text style={styles.btnText}>SMART_OPT</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.btn, { marginLeft: 8 }]} onPress={handleOptimizeNow}>
            <Text style={styles.btnText}>OTIMIZAR AGORA</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView ref={scrollRef} style={styles.logPanel} contentContainerStyle={{padding:8}}>
        {logs.map((l, i) => renderLog(l, i))}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex:1, backgroundColor: colors.background, padding: 12 },
  header: { marginBottom: 8 },
  title: { color: colors.textPrimary, fontSize: 20, fontWeight: '700' },
  subtitle: { color: colors.textSecondary, fontSize: 12, marginTop: 4 },
  controls: { marginTop: 12 },
  input: { backgroundColor: 'rgba(255,255,255,0.03)', padding: 10, borderRadius: 8, color: colors.textPrimary },
  row: { flexDirection: 'row', marginTop: 8 },
  btn: { flex: 1, backgroundColor: colors.primary, padding: 12, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '700' },
  logPanel: { marginTop: 12, backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: 8, flex: 1 },
  logRow: { marginBottom: 8, padding: 8, borderRadius: 6 },
  logText: { fontSize: 12, fontWeight: '700' },
  logJson: { marginTop: 6, fontSize: 11, fontFamily: Platform.OS === 'android' ? 'monospace' : 'Menlo', color: colors.textSecondary }
  ,
  sparkline: { marginTop: 6, height: 48, padding: 6 }
})
