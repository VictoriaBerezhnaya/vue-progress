export type ProgressStatus = 'in-progress' | 'success' | 'warning' | 'error'
export type ProgressType = 'circular' | 'dashboard'

export interface PieChartItem {
  id: string
  name: string
  value: number
  color: string
}


export function loadFromLocalStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue
  
  try {
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : defaultValue
  } catch (error) {
    console.error(`Error loading from localStorage key "${key}":`, error)
    return defaultValue
  }
}


export function saveToLocalStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return
  
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.error(`Error saving to localStorage key "${key}":`, error)
  }
}