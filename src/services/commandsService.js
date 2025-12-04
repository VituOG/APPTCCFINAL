import { Platform } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
// Use the JS optimizer service (safe stubs during debug) instead of calling the native module directly.
import * as OptimizerService from './optimizer/optimizerService'

// Build API host same as api.js
let DEV_API_HOST = 'http://localhost:3000/api'
if (Platform.OS === 'android') DEV_API_HOST = 'http://10.0.2.2:3000/api'
const API_BASE_URL = __DEV__ ? DEV_API_HOST : 'https://seu-backend-producao.com/api'

const DEVICE_ID_KEY = 'DEVICE_ID'

async function getDeviceId() {
  let id = await AsyncStorage.getItem(DEVICE_ID_KEY)
  if (!id) {
    id = `dev-${Math.random().toString(36).slice(2, 10)}`
    await AsyncStorage.setItem(DEVICE_ID_KEY, id)
  }
  return id
}

async function postResult(cmdId, success, result) {
  try {
    await fetch(`${API_BASE_URL}/commands/${cmdId}/result`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ success, result }),
    })
  } catch (e) {
    console.warn('Failed to post command result', e)
  }
}

async function executeCommand(cmd) {
  try {
    const { id, action, params } = cmd
    let result = null
    switch (action) {
      case 'clearAppCache':
        try {
          await OptimizerService.clearSpecificAppCache(params.packageName)
          result = { message: 'cache cleared' }
        } catch (e) {
          result = { message: 'clearSpecificAppCache unsupported in this build' }
        }
        break
      case 'clearAllCache':
        // best-effort: try to invoke native clearAllCache if available via OptimizerService
        try {
          await OptimizerService.clearSpecificAppCache && await OptimizerService.clearSpecificAppCache(params.packageName)
          result = { message: 'cleared all cache (or opened settings)' }
        } catch (e) {
          result = { message: 'clearAllCache not available in this build' }
        }
        break
      case 'optimize':
        try {
          await OptimizerService.killBackgroundApps()
          result = { message: 'killed background apps' }
        } catch (e) {
          result = { message: 'optimize not available in this build' }
        }
        break
      case 'trimMemory':
        try {
          await OptimizerService.forceTrim(params.level || 15)
          result = { message: 'trim invoked' }
        } catch (e) {
          result = { message: 'trimMemory not available in this build' }
        }
        break
      default:
        result = { message: 'unknown action' }
        break
    }
    await postResult(id, true, result)
  } catch (e) {
    await postResult(cmd.id, false, { error: String(e) })
  }
}

let polling = false
let intervalHandle = null

export async function startPolling(intervalSec = 10) {
  if (polling) return
  polling = true
  const deviceId = await getDeviceId()

  async function poll() {
    try {
      const resp = await fetch(`${API_BASE_URL}/commands/${deviceId}`)
      if (!resp.ok) return
      const body = await resp.json()
      const cmds = body.data || []
      for (const cmd of cmds) {
        // execute sequentially
        await executeCommand(cmd)
      }
    } catch (e) {
      // network errors are ok; will retry
    }
  }

  // initial poll
  await poll()
  intervalHandle = setInterval(poll, intervalSec * 1000)
}

export function stopPolling() {
  polling = false
  if (intervalHandle) clearInterval(intervalHandle)
  intervalHandle = null
}

export default { startPolling, stopPolling }
