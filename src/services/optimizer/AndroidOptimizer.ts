import { NativeModules, Platform } from 'react-native'

export type HeavyApp = {
  packageName: string
  sizeMb: number
  foregroundMinutes: number
}

export type AndroidOptimizerModule = {
  clearAllCache(): Promise<boolean>
  clearAppCache(packageName: string): Promise<boolean>
  killBackgroundApps(): Promise<boolean>
  // kills heavy processes above threshold (MB) and returns array of results
  killHeavyProcesses?(thresholdMb: number): Promise<Array<{ packageName: string; memoryMb: number; killed: boolean }>>
  getHeavyApps(thresholdMb?: number): Promise<HeavyApp[]>
  getSystemStats?(): Promise<{ totalRamGb: number; availRamGb: number; totalStorageGb: number; freeStorageGb: number }>
  trimMemory(level: number): Promise<boolean>
  openUsageAccessSettings(): void
  openAccessibilitySettings(): void
  openAssistant(): void
  startAutoOptimize?(packages: string[]): Promise<boolean>
  startMetricsStreaming?(intervalMs: number): Promise<boolean>
  stopMetricsStreaming?(): Promise<boolean>
  startBackgroundOptimizer?(periodMs: number): Promise<boolean>
  stopBackgroundOptimizer?(): Promise<boolean>
  fullOptimize?(): Promise<boolean>
  isBackgroundOptimizerRunning?(): Promise<boolean>
  runShellCommand?(cmd: string): Promise<{ cmd: string; stdout: string; exitCode: number }>
  clearWebViewData?(): Promise<boolean>
  performSmartOptimize?(packages: string[]): Promise<boolean>
  isAccessibilityEnabled?(): Promise<boolean>
}

const unsupported = () => {
  throw new Error('AndroidOptimizer está disponível apenas em dispositivos Android nativos.')
}

// For non-Android platforms return undefined for properties so
// callers that check `typeof prop === 'function'` will skip calls.
const AndroidOptimizer: AndroidOptimizerModule = Platform.select({
  android: NativeModules.AndroidOptimizer,
  default: new Proxy(
    {},
    {
      get: () => undefined,
    }
  ),
}) as AndroidOptimizerModule

export default AndroidOptimizer




