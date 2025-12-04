// Temporarily replace optimizer implementations with safe no-op stubs
// to avoid runtime TypeErrors coming from native calls while debugging.
// These stubs keep the UI functional and return sensible defaults.

import { NativeEventEmitter, NativeModules } from 'react-native'
import AndroidOptimizer, { HeavyApp } from './AndroidOptimizer'

let _nativeModule = (NativeModules as any).AndroidOptimizer
let optimizerEventEmitter = _nativeModule ? new NativeEventEmitter(_nativeModule) : null

function ensureEmitter() {
  if (!optimizerEventEmitter) {
    _nativeModule = (NativeModules as any).AndroidOptimizer
    if (_nativeModule) optimizerEventEmitter = new NativeEventEmitter(_nativeModule)
  }
  return optimizerEventEmitter
}

// No automatic dev auto-start to avoid runtime ordering issues; start SmartOptimizer from UI when needed.

// Dev auto-start is added at file bottom after SmartOptimizer declaration

// New JS wrappers for native cache management implemented natively
export async function getAppCacheSize(packageName: string): Promise<{ packageName: string; cacheBytes: number }> {
  if (!AndroidOptimizer || typeof (AndroidOptimizer as any).getAppCacheSize !== 'function') {
    throw new Error('Native getAppCacheSize is not available on this platform')
  }
  const res = await (AndroidOptimizer as any).getAppCacheSize(packageName)
  if (!res || typeof res.packageName !== 'string' || typeof res.cacheBytes !== 'number') {
    throw new Error('Malformed response from native getAppCacheSize')
  }
  if (isNaN(res.cacheBytes)) throw new Error('cacheBytes is NaN')
  return { packageName: res.packageName, cacheBytes: res.cacheBytes }
}

export async function clearAppCache(packageName: string): Promise<{ packageName: string; beforeBytes: number; afterBytes: number; freedBytes: number }> {
  if (!AndroidOptimizer || typeof (AndroidOptimizer as any).clearCache !== 'function') {
    throw new Error('Native clearCache is not available on this platform')
  }
  const res = await (AndroidOptimizer as any).clearCache(packageName)
  if (!res) throw new Error('Native clearCache returned null')
  const { packageName: pkg, beforeBytes, afterBytes, freedBytes } = res as any
  if (typeof pkg !== 'string') throw new Error('Malformed response: packageName missing')
  if (typeof beforeBytes !== 'number' || typeof afterBytes !== 'number' || typeof freedBytes !== 'number') {
    throw new Error('Malformed response: numeric fields missing')
  }
  if (isNaN(beforeBytes) || isNaN(afterBytes) || isNaN(freedBytes)) throw new Error('Numeric fields contain NaN')
  if (beforeBytes < afterBytes) throw new Error('Invariant violated: beforeBytes < afterBytes')
  if (Math.abs(freedBytes - (beforeBytes - afterBytes)) > 1) {
    // allow 1 byte margin due to rounding
    throw new Error('Invariant violated: freedBytes != beforeBytes - afterBytes')
  }
  return { packageName: pkg, beforeBytes, afterBytes, freedBytes }
}

// New wrappers for additional native methods
export async function scanAppCache(packageName: string): Promise<{ packageName: string; cacheBytes: number; fileCount: number }> {
  if (!AndroidOptimizer || typeof (AndroidOptimizer as any).scanAppCache !== 'function') {
    throw new Error('Native scanAppCache is not available on this platform')
  }
  const res = await (AndroidOptimizer as any).scanAppCache(packageName)
  if (!res || typeof res.packageName !== 'string' || typeof res.cacheBytes !== 'number' || typeof res.fileCount !== 'number') {
    throw new Error('Malformed response from native scanAppCache')
  }
  if (isNaN(res.cacheBytes) || isNaN(res.fileCount)) throw new Error('scanAppCache returned NaN')
  return { packageName: res.packageName, cacheBytes: res.cacheBytes, fileCount: res.fileCount }
}

export async function getAppStorageStats(packageName: string): Promise<{ packageName: string; cacheBytes: number; dataBytes: number; appBytes: number; source: string }> {
  if (!AndroidOptimizer || typeof (AndroidOptimizer as any).getAppStorageStats !== 'function') {
    throw new Error('Native getAppStorageStats is not available on this platform')
  }
  const res = await (AndroidOptimizer as any).getAppStorageStats(packageName)
  if (!res || typeof res.packageName !== 'string') throw new Error('Malformed response from native getAppStorageStats')
  const { cacheBytes, dataBytes, appBytes, source } = res as any
  if (typeof cacheBytes !== 'number' || typeof dataBytes !== 'number' || typeof appBytes !== 'number') throw new Error('getAppStorageStats numeric fields missing')
  if (isNaN(cacheBytes) || isNaN(dataBytes) || isNaN(appBytes)) throw new Error('getAppStorageStats returned NaN')
  return { packageName: res.packageName, cacheBytes, dataBytes, appBytes, source: source || 'unknown' }
}

// Expose friendly API for other callers
export async function clearOwnCache(): Promise<void> {
  // This is a no-op warning in JS; native clearOwnCache not implemented separately
  console.warn('[AndroidOptimizer][stub] clearOwnCache called — no-op')
}

export async function clearAllCache(): Promise<never> {
  // Intentional: Android 6.0+ blocks clearing all cache programmatically
  const e: any = new Error('UNSUPPORTED')
  e.code = 'UNSUPPORTED'
  e.message = 'Android 6.0+ blocks clearing all apps cache programmatically'
  throw e
}

// Helper to detect whether native method exists
function hasNative(fnName: keyof typeof AndroidOptimizer) {
  try {
    return typeof (AndroidOptimizer as any)[fnName] === 'function'
  } catch (e) {
    return false
  }
}

export async function optimizeDevice(_thresholdMb = 200): Promise<HeavyApp[]> {
  if (hasNative('getHeavyApps')) {
    try {
      return await (AndroidOptimizer as any).getHeavyApps(_thresholdMb)
    } catch (e) {
      console.warn('[AndroidOptimizer] native getHeavyApps failed', e)
      return []
    }
  }
  console.warn('[AndroidOptimizer][stub] optimizeDevice called — returning empty list')
  return []
}

export async function getSystemStats() {
  if (hasNative('getSystemStats')) {
    try {
      return await (AndroidOptimizer as any).getSystemStats()
    } catch (e) {
      console.warn('[AndroidOptimizer] native getSystemStats failed', e)
      return null
    }
  }
  console.warn('[AndroidOptimizer][stub] getSystemStats called — returning null')
  return null
}

// Metrics streaming controls
export async function startMetricsStreaming(intervalMs = 1000) {
  if (!AndroidOptimizer || typeof (AndroidOptimizer as any).startMetricsStreaming !== 'function') {
    throw new Error('Native startMetricsStreaming is not available on this platform')
  }
  return await (AndroidOptimizer as any).startMetricsStreaming(intervalMs)
}

export async function stopMetricsStreaming() {
  if (!AndroidOptimizer || typeof (AndroidOptimizer as any).stopMetricsStreaming !== 'function') {
    throw new Error('Native stopMetricsStreaming is not available on this platform')
  }
  return await (AndroidOptimizer as any).stopMetricsStreaming()
}

export function addMetricsListener(cb: (data: any) => void) {
  const e = ensureEmitter()
  if (!e) throw new Error('Native event emitter not available')
  return e.addListener('AndroidOptimizerMetrics', cb)
}

export function addActionListener(cb: (data: any) => void) {
  const e = ensureEmitter()
  if (!e) throw new Error('Native event emitter not available')
  return e.addListener('AndroidOptimizerAction', cb)
}

export async function clearWebViewData() {
  if (!AndroidOptimizer || typeof (AndroidOptimizer as any).clearWebViewData !== 'function') {
    throw new Error('Native clearWebViewData is not available on this platform')
  }
  return await (AndroidOptimizer as any).clearWebViewData()
}

export async function performSmartOptimize(packages: string[]) {
  if (!AndroidOptimizer || typeof (AndroidOptimizer as any).performSmartOptimize !== 'function') {
    throw new Error('Native performSmartOptimize is not available on this platform')
  }
  return await (AndroidOptimizer as any).performSmartOptimize(packages)
}

export async function isAccessibilityEnabled() {
  if (!AndroidOptimizer || typeof (AndroidOptimizer as any).isAccessibilityEnabled !== 'function') {
    // If native API missing, fallback to false
    return false
  }
  try {
    return await (AndroidOptimizer as any).isAccessibilityEnabled()
  } catch (e) {
    return false
  }
}

export async function startBackgroundOptimizer(periodMs = 5 * 60 * 1000) {
  if (!AndroidOptimizer || typeof (AndroidOptimizer as any).startBackgroundOptimizer !== 'function') {
    throw new Error('Native startBackgroundOptimizer is not available on this platform')
  }
  return await (AndroidOptimizer as any).startBackgroundOptimizer(periodMs)
}

export async function stopBackgroundOptimizer() {
  if (!AndroidOptimizer || typeof (AndroidOptimizer as any).stopBackgroundOptimizer !== 'function') {
    throw new Error('Native stopBackgroundOptimizer is not available on this platform')
  }
  return await (AndroidOptimizer as any).stopBackgroundOptimizer()
}

// Simple SmartOptimizer: listens to metrics and triggers smart optimize when thresholds exceeded.
export class SmartOptimizer {
  private running = false
  private sub: any = null
  private lastAction = new Map<string, number>()
  // stats store per package
  private stats = new Map<string, { emaPssKb: number; emaCpuPct: number; lastFd: number; lastSeen: number; attempts: number }>()
  private thresholdMb: number
  private baseCooldownMs: number

  constructor(thresholdMb = 50, cooldownMinutes = 10) {
    this.thresholdMb = thresholdMb
    this.baseCooldownMs = cooldownMinutes * 60 * 1000
  }

  start() {
    if (this.running) return
    this.running = true
    this.sub = addMetricsListener((m: any) => this.onMetrics(m))
  }

  stop() {
    if (!this.running) return
    this.running = false
    try { this.sub && this.sub.remove() } catch (_: any) {}
    this.sub = null
  }

  private async onMetrics(m: any) {
    try {
      const procs = Array.isArray(m?.topProcesses) ? m.topProcesses : []
      const alpha = 0.3 // EMA smoothing
      const cpuThresholdPct = 5 // percent
      const candidates: string[] = []

      for (const p of procs) {
        try {
          const pssKb = Number(p.pssKb || 0)
          const cpuPct = Number(p.cpuPercent || 0)
          const fdCount = Number(p.fdCount || 0)
          const pkg = p.packageName || p.processName
          const cached = !!p.cached
          if (!pkg) continue

          const prev = this.stats.get(pkg) || { emaPssKb: 0, emaCpuPct: 0, lastFd: 0, lastSeen: 0, attempts: 0 }
          const now = Date.now()
          const emaPss = alpha * pssKb + (1 - alpha) * prev.emaPssKb
          const emaCpu = alpha * cpuPct + (1 - alpha) * prev.emaCpuPct
          this.stats.set(pkg, { emaPssKb: emaPss, emaCpuPct: emaCpu, lastFd: fdCount, lastSeen: now, attempts: prev.attempts })

          // Decision rules: multi-signal
          const pssTrigger = emaPss >= this.thresholdMb * 1024
          const cpuTrigger = emaCpu >= cpuThresholdPct
          const cachedTrigger = cached && emaPss > 5 * 1024

          if (pssTrigger || cpuTrigger || cachedTrigger) {
            // compute cooldown with exponential backoff
            const state = this.stats.get(pkg)!
            const attempts = state.attempts || 0
            const cooldown = Math.min(this.baseCooldownMs * Math.pow(2, Math.max(0, attempts - 1)), 60 * 60 * 1000) // cap 60min
            const last = this.lastAction.get(pkg) || 0
            if (Date.now() - last > cooldown) {
              candidates.push(pkg)
            }
          }
        } catch (_: any) {}
      }

      // Deduplicate and limit
      let uniq = Array.from(new Set(candidates)).slice(0, 6)

      // If no realtime process candidates, fallback to native getHeavyApps (by storage size)
      if (uniq.length === 0) {
        try {
          if (hasNative('getHeavyApps')) {
            const heavy: any[] = await withTimeout((AndroidOptimizer as any).getHeavyApps(this.thresholdMb), 5000, 'getHeavyApps timeout')
            if (Array.isArray(heavy) && heavy.length > 0) {
              uniq = heavy.map(h => h.packageName).filter(Boolean).slice(0, 6)
            }
          }
        } catch (e) {
          console.warn('[SmartOptimizer] getHeavyApps fallback failed', e)
        }
      }

      if (uniq.length === 0) return

      try {
        await performSmartOptimize(uniq)
        const now = Date.now()
        for (const u of uniq) {
          this.lastAction.set(u, now)
          const st = this.stats.get(u)
          if (st) {
            // success: reset attempts
            this.stats.set(u, { ...st, attempts: 0 })
          }
        }
      } catch (e) {
        console.warn('[SmartOptimizer] performSmartOptimize failed', e)
        // Try native startAutoOptimize as a fallback (Accessibility-driven)
        try {
          if (hasNative('startAutoOptimize')) {
            try {
              await withTimeout((AndroidOptimizer as any).startAutoOptimize(uniq), 10000, 'startAutoOptimize timeout')
              const now = Date.now()
              uniq.forEach(u => this.lastAction.set(u, now))
            } catch (e2) {
              console.warn('[SmartOptimizer] startAutoOptimize also failed', e2)
              // increment attempts to increase backoff next time
              for (const u of uniq) {
                const st = this.stats.get(u) || { emaPssKb: 0, emaCpuPct: 0, lastFd: 0, lastSeen: Date.now(), attempts: 0 }
                this.stats.set(u, { ...st, attempts: (st.attempts || 0) + 1 })
              }
            }
          }
        } catch (_: any) {
          for (const u of uniq) {
            const st = this.stats.get(u) || { emaPssKb: 0, emaCpuPct: 0, lastFd: 0, lastSeen: Date.now(), attempts: 0 }
            this.stats.set(u, { ...st, attempts: (st.attempts || 0) + 1 })
          }
        }
      }
    } catch (e) {
      console.warn('[SmartOptimizer] onMetrics error', e)
    }
  }
}

export async function autoOptimize(_thresholdMb = 50) {
  // convenience alias that calls performFullOptimize with a noop progress callback
  await performFullOptimize(() => {})
  return { heavy: [], killed: [] }
}

export async function autoOptimizeAutomatic(packages: string[] = []) {
  if (hasNative('startAutoOptimize')) {
    try {
      return await (AndroidOptimizer as any).startAutoOptimize(packages)
    } catch (e) {
      console.warn('[AndroidOptimizer] startAutoOptimize failed', e)
      // fallback to existing best-effort functions
    }
  }

  // Fallback: try to kill background apps and trim memory
  try {
    for (const pkg of packages) {
      try {
        await killBackgroundApps()
      } catch (e) {
        // ignore per-package failures
      }
    }
    await forceTrim(15)
  } catch (e) {
    console.warn('[AndroidOptimizer][fallback] auto optimize failed', e)
  }

  return { ok: true }
}

// Helper: add timeout to promises
function withTimeout<T>(p: Promise<T>, ms: number, msg?: string): Promise<T> {
  let timer: NodeJS.Timeout | null = null
  const timeout = new Promise<never>((_, rej) => {
    timer = setTimeout(() => rej(new Error(msg || `Timeout after ${ms}ms`)), ms)
  })
  return Promise.race([p, timeout]) as Promise<T>
}

// Advanced, nerdy automatic optimizer:
// - collects system stats
// - finds heavy apps (by size + foreground minutes)
// - prioritizes and attempts cache clear (via native / accessibility)
// - kills background/heavy processes
// - trims memory with staged levels
// - runs GC and reports a detailed result
export async function performAdvancedOptimize(
  onProgress: (p: number, msg?: string) => void,
  options?: { thresholdMb?: number; maxApps?: number; useAccessibility?: boolean }
) {
  const threshold = options?.thresholdMb ?? 100
  const maxApps = options?.maxApps ?? 6
  onProgress(0, 'Iniciando otimização avançada')

  const report: any = { start: Date.now(), scanned: 0, targets: [], actions: [] }

  // Step 1: get system stats
  onProgress(5, 'Coletando estatísticas do sistema')
  const stats = await getSystemStats()
  report.system = stats

  // Step 2: find heavy apps
  onProgress(10, `Buscando apps acima de ${threshold}MB`) 
  let heavy: HeavyApp[] = []
  try {
    if (hasNative('getHeavyApps')) {
      heavy = await withTimeout((AndroidOptimizer as any).getHeavyApps(threshold), 8000, 'getHeavyApps timeout')
    }
  } catch (e) {
    console.warn('[AdvancedOptimizer] getHeavyApps failed', e)
  }

  report.scanned = heavy.length
  // Sort by a score: size * (1 + foregroundMinutes/60)
  heavy.sort((a, b) => (b.sizeMb * (1 + (b.foregroundMinutes || 0) / 60)) - (a.sizeMb * (1 + (a.foregroundMinutes || 0) / 60)))
  const targets = heavy.slice(0, maxApps)
  report.targets = targets

  // If nothing found, expand to attempt general cleaning
  if (targets.length === 0) {
    onProgress(15, 'Nenhum app pesado detectado — limpando cache geral e forçando trim')
    await freeOwnAppCache()
    await forceTrim(20)
    report.actions.push({ type: 'global-clean', ok: true })
    onProgress(40, 'Limpeza global concluída')
    return { ok: true, report }
  }

  // Step 3: iterate targets and attempt per-app actions
  let completed = 0
  for (const t of targets) {
    const pctBase = 20 + Math.floor((completed / targets.length) * 50)
    onProgress(pctBase, `Otimizando ${t.packageName} (${Math.round(t.sizeMb)}MB)`)
    const actionRecord: any = { packageName: t.packageName, sizeMb: t.sizeMb, steps: [] }

    // 3a: try privileged clear via native clearAppCache
    if (hasNative('clearAppCache')) {
      try {
        const ok = await withTimeout((AndroidOptimizer as any).clearAppCache(t.packageName), 8000, 'clearAppCache timeout')
        actionRecord.steps.push({ action: 'clearAppCache', ok: !!ok })
      } catch (e) {
        actionRecord.steps.push({ action: 'clearAppCache', ok: false, error: String(e) })
      }
    } else if (options?.useAccessibility ?? true) {
      // 3b: trigger accessibility-based clear for this package via startAutoOptimize (will broadcast)
      if (hasNative('startAutoOptimize')) {
        try {
          await withTimeout((AndroidOptimizer as any).startAutoOptimize([t.packageName]), 12000, 'startAutoOptimize timeout')
          actionRecord.steps.push({ action: 'accessibility_clear', ok: true })
        } catch (e) {
          actionRecord.steps.push({ action: 'accessibility_clear', ok: false, error: String(e) })
        }
      } else {
        actionRecord.steps.push({ action: 'accessibility_clear', ok: false, error: 'no-native-api' })
      }
    }

    // 3c: attempt to kill background processes for the package
    try {
      if (hasNative('killBackgroundApps')) {
        await withTimeout((AndroidOptimizer as any).killBackgroundApps(), 6000, 'killBackgroundApps timeout')
        actionRecord.steps.push({ action: 'killBackgroundApps', ok: true })
      } else if (hasNative('killHeavyProcesses')) {
        try {
          const arr = await withTimeout((AndroidOptimizer as any).killHeavyProcesses(t.sizeMb), 8000, 'killHeavyProcesses timeout')
          actionRecord.steps.push({ action: 'killHeavyProcesses', ok: true, resultCount: Array.isArray(arr) ? arr.length : 0 })
        } catch (e) {
          actionRecord.steps.push({ action: 'killHeavyProcesses', ok: false, error: String(e) })
        }
      }
    } catch (e) {
      actionRecord.steps.push({ action: 'kill', ok: false, error: String(e) })
    }

    // 3d: small wait and request GC/trim
    try {
      await forceTrim(15)
      actionRecord.steps.push({ action: 'trimMemory', ok: true })
    } catch (e) {
      actionRecord.steps.push({ action: 'trimMemory', ok: false, error: String(e) })
    }

    report.actions.push(actionRecord)
    completed += 1
    onProgress(20 + Math.floor((completed / targets.length) * 60), `Concluído ${completed}/${targets.length}`)
    // brief delay so UI can update
    await new Promise((r) => setTimeout(r, 300))
  }

  // Step 4: run one global cache cleanup and a more aggressive trim
  onProgress(85, 'Executando limpeza final e trim agressivo')
  try {
    await freeOwnAppCache()
    report.actions.push({ action: 'freeOwnAppCache', ok: true })
  } catch (e) {
    report.actions.push({ action: 'freeOwnAppCache', ok: false, error: String(e) })
  }

  try {
    await forceTrim(20)
    report.actions.push({ action: 'finalTrim', ok: true })
  } catch (e) {
    report.actions.push({ action: 'finalTrim', ok: false, error: String(e) })
  }

  onProgress(95, 'Finalizando — rodando GC')
  try {
    // best-effort GC; Runtime may not be available here in JS but keep attempt safe
    // @ts-ignore
    if (typeof (global as any).Runtime !== 'undefined' && (global as any).Runtime.gc) {
      // @ts-ignore
      (global as any).Runtime.gc()
    }
  } catch (e) {}

  onProgress(100, 'Otimização avançada concluída')
  report.end = Date.now()
  return { ok: true, report }
}

export async function clearSpecificAppCache(packageName: string) {
  if (hasNative('clearAppCache')) {
    return await (AndroidOptimizer as any).clearAppCache(packageName)
  }
  console.warn('[AndroidOptimizer][stub] clearSpecificAppCache called — unsupported in stub')
  throw { code: 'UNSUPPORTED', message: 'clearSpecificAppCache is disabled in debug stub' }
}

export async function freeOwnAppCache() {
  if (hasNative('clearAllCache')) {
    try {
      return await (AndroidOptimizer as any).clearAllCache()
    } catch (e) {
      console.warn('[AndroidOptimizer] clearAllCache failed', e)
    }
  }
  console.warn('[AndroidOptimizer][stub] freeOwnAppCache called — no-op')
}

export async function forceTrim(level = 15) {
  if (hasNative('trimMemory')) {
    try {
      return await (AndroidOptimizer as any).trimMemory(level)
    } catch (e) {
      console.warn('[AndroidOptimizer] trimMemory failed', e)
    }
  }
  console.warn('[AndroidOptimizer][stub] forceTrim called — no-op')
}

export async function killBackgroundApps() {
  if (hasNative('killBackgroundApps')) {
    try {
      return await (AndroidOptimizer as any).killBackgroundApps()
    } catch (e) {
      console.warn('[AndroidOptimizer] killBackgroundApps failed', e)
    }
  }
  console.warn('[AndroidOptimizer][stub] killBackgroundApps called — no-op')
}

// Perform a multi-step optimization and report progress via onProgress(percent:number, message:string)
export async function performFullOptimize(onProgress: (p: number, msg?: string) => void) {
  const steps: Array<{ name: string; fn: () => Promise<any>; weight: number }> = [
    { name: 'Cleaning app cache', fn: async () => await freeOwnAppCache(), weight: 30 },
    { name: 'Killing background apps', fn: async () => await killBackgroundApps(), weight: 40 },
    { name: 'Trimming memory', fn: async () => await forceTrim(15), weight: 30 },
  ]

  let accumulated = 0
  onProgress(0, 'Iniciando')

  for (const step of steps) {
    onProgress(accumulated, step.name)
    try {
      await step.fn()
    } catch (e) {
      console.warn('[AndroidOptimizer] step failed', step.name, e)
    }
    accumulated += step.weight
    onProgress(Math.min(100, accumulated), step.name + ' — concluído')
    // small delay to allow UI to animate smoothly
    await new Promise((r) => setTimeout(r, 200))
  }

  onProgress(100, 'Concluído')
  return { ok: true }
}

  export async function fullOptimizeNow() {
    if (!AndroidOptimizer || typeof (AndroidOptimizer as any).fullOptimize !== 'function') {
      throw new Error('Native fullOptimize is not available on this platform')
    }
    return await (AndroidOptimizer as any).fullOptimize()
  }

  export async function isBackgroundOptimizerRunning() {
    if (!AndroidOptimizer || typeof (AndroidOptimizer as any).isBackgroundOptimizerRunning !== 'function') {
      return false
    }
    try {
      return await (AndroidOptimizer as any).isBackgroundOptimizerRunning()
    } catch (e) {
      console.warn('[AndroidOptimizer] isBackgroundOptimizerRunning failed', e)
      return false
    }
  }

export async function runShellCommand(cmd: string) {
  if (!AndroidOptimizer || typeof (AndroidOptimizer as any).runShellCommand !== 'function') {
    throw new Error('Native runShellCommand is not available on this platform')
  }
  return await (AndroidOptimizer as any).runShellCommand(cmd)
}




