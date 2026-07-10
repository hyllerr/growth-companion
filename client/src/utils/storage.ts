const STORAGE_PREFIX = 'growth_app_'

export const storage = {
  get<T = unknown>(key: string): T | null {
    try {
      const fullKey = STORAGE_PREFIX + key
      const value = localStorage.getItem(fullKey)
      return value ? (JSON.parse(value) as T) : null
    } catch {
      return null
    }
  },

  set(key: string, value: unknown): void {
    try {
      const fullKey = STORAGE_PREFIX + key
      localStorage.setItem(fullKey, JSON.stringify(value))
    } catch {
      console.error('localStorage set error')
    }
  },

  remove(key: string): void {
    try {
      const fullKey = STORAGE_PREFIX + key
      localStorage.removeItem(fullKey)
    } catch {
      console.error('localStorage remove error')
    }
  },

  clear(): void {
    try {
      const keys: string[] = []
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (key && key.startsWith(STORAGE_PREFIX)) {
          keys.push(key)
        }
      }
      keys.forEach((key) => localStorage.removeItem(key))
    } catch {
      console.error('localStorage clear error')
    }
  },
}
