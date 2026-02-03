<template>
  <div class="progress-demo">
    <h1>Круговой Прогресс-Бар</h1>
    
    <div class="demo-container">
      <div class="examples-grid">
        <div class="example-card">
          <h3>Базовый прогресс-бар</h3>
          <CircularProgressBar 
            :value="progressValue"
            :status="currentStatus"
          />
        </div>
        
        <div class="example-card">
          <h3>Dashboard тип</h3>
          <CircularProgressBar 
            :value="progressValue"
            :status="currentStatus"
            type="dashboard"
          />
        </div>
        
        <div class="example-card">
          <h3>Маленький размер</h3>
          <CircularProgressBar 
            :value="progressValue"
            :status="currentStatus"
            :size="80"
            :stroke-width="8"
          />
        </div>
        
        <div class="example-card">
          <h3>Большой размер</h3>
          <CircularProgressBar 
            :value="progressValue"
            :status="currentStatus"
            :size="160"
            :stroke-width="12"
          />
        </div>
      </div>
      
      <div class="controls">
        <button @click="resetState" class="reset-progress-button" title="Сбросить настройки">
          🔄 Сбросить
        </button>
        
        <div class="control-group">
          <label>Прогресс: {{ progressValue }}%</label>
          <input 
            type="range" 
            v-model.number="progressValue" 
            min="0" 
            max="100" 
            step="1"
            class="slider"
          />
          <div class="quick-buttons">
            <button @click="progressValue = 0">0%</button>
            <button @click="progressValue = 25">25%</button>
            <button @click="progressValue = 50">50%</button>
            <button @click="progressValue = 75">75%</button>
            <button @click="progressValue = 100">100%</button>
          </div>
        </div>
        
        <div class="control-group">
          <label>Статус:</label>
          <div class="status-buttons">
            <button 
              v-for="status in statuses" 
              :key="status.value"
              :class="{ active: currentStatus === status.value }"
              @click="currentStatus = status.value"
            >
              {{ status.label }}
            </button>
          </div>
        </div>
        
      </div>
      
      <div class="all-statuses">
        <h3>Все состояния прогресс-бара</h3>
        
        <div class="type-tabs">
          <button 
            :class="{ active: displayType === 'circular' }"
            @click="displayType = 'circular'"
          >
            Circular тип
          </button>
          <button 
            :class="{ active: displayType === 'dashboard' }"
            @click="displayType = 'dashboard'"
          >
            Dashboard тип
          </button>
        </div>
        
        <div class="status-grid">
          <div class="status-item" v-for="status in statuses" :key="status.value">
            <h4>{{ status.label }}</h4>
            <CircularProgressBar 
              :value="75"
              :status="status.value"
              :type="displayType"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import CircularProgressBar from '@/components/CircularProgressBar.vue'
import type { ProgressStatus, ProgressType } from '@/types'

const STORAGE_KEY = 'progress-demo-state'


const loadState = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      return JSON.parse(saved)
    }
  } catch (e) {
    console.error('Error loading state from localStorage:', e)
  }
  return null
}

const saveState = (state: any) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch (e) {
    console.error('Error saving state to localStorage:', e)
  }
}

const defaultState = {
  progressValue: 50,
  currentStatus: 'in-progress' as ProgressStatus,
  currentType: 'circular' as ProgressType,
  displayType: 'circular' as ProgressType
}

const savedState = loadState() || defaultState

const progressValue = ref(savedState.progressValue)
const currentStatus = ref<ProgressStatus>(savedState.currentStatus)
const currentType = ref<ProgressType>(savedState.currentType)
const displayType = ref<ProgressType>(savedState.displayType)

const statuses = [
  { value: 'in-progress' as ProgressStatus, label: 'В процессе' },
  { value: 'success' as ProgressStatus, label: 'Успешно' },
  { value: 'warning' as ProgressStatus, label: 'Предупреждение' },
  { value: 'error' as ProgressStatus, label: 'Ошибка' }
]

// Функция для сохранения состояния
const saveCurrentState = () => {
  const state = {
    progressValue: progressValue.value,
    currentStatus: currentStatus.value,
    currentType: currentType.value,
    displayType: displayType.value
  }
  saveState(state)
}

watch(progressValue, () => {
  setTimeout(saveCurrentState, 0)
}, { immediate: false })

watch(currentStatus, () => {
  setTimeout(saveCurrentState, 0)
}, { immediate: false })

watch(currentType, () => {
  setTimeout(saveCurrentState, 0)
}, { immediate: false })

watch(displayType, () => {
  setTimeout(saveCurrentState, 0)
}, { immediate: false })

onMounted(() => {
  window.addEventListener('beforeunload', saveCurrentState)
})

onBeforeUnmount(() => {
  window.removeEventListener('beforeunload', saveCurrentState)
  saveCurrentState()
})


const resetState = () => {
  if (confirm('Сбросить настройки прогресс-бара к значениям по умолчанию?')) {
    progressValue.value = defaultState.progressValue
    currentStatus.value = defaultState.currentStatus
    currentType.value = defaultState.currentType
    displayType.value = defaultState.displayType
    setTimeout(saveCurrentState, 0)
  }
}
</script>

<style scoped>
.progress-demo {
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
}

h1 {
  text-align: center;
  color: #333;
  margin-bottom: 32px;
}

.demo-container {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.examples-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 24px;
}

.example-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.example-card h3 {
  margin: 0;
  color: #333;
  font-size: 16px;
}

.controls {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  position: relative;
}

.reset-progress-button {
  position: absolute;
  top: 20px;
  right: 20px;
  padding: 6px 12px;
  background-color: #f5f5f5;
  border: 1px solid #ddd;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
  color: #666;
  transition: all 0.2s;
}

.reset-progress-button:hover {
  background-color: #e0e0e0;
  color: #333;
}

.control-group {
  margin-bottom: 24px;
}

.control-group:last-child {
  margin-bottom: 0;
}

.control-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #333;
}

.slider {
  width: 100%;
  margin-bottom: 12px;
}

.quick-buttons,
.status-buttons,
.type-buttons {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.quick-buttons button,
.status-buttons button,
.type-buttons button {
  padding: 8px 16px;
  border: 2px solid #e0e0e0;
  background: white;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s;
}

.quick-buttons button:hover,
.status-buttons button:hover,
.type-buttons button:hover {
  border-color: #4caf50;
  background: #f5f5f5;
}

.quick-buttons button.active,
.status-buttons button.active,
.type-buttons button.active {
  background: #4caf50;
  color: white;
  border-color: #4caf50;
}

.all-statuses {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.all-statuses h3 {
  margin-top: 0;
  margin-bottom: 24px;
  color: #333;
}

.type-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
  border-bottom: 1px solid #e0e0e0;
  padding-bottom: 16px;
}

.type-tabs button {
  padding: 8px 16px;
  border: none;
  background: none;
  cursor: pointer;
  font-size: 14px;
  color: #666;
  border-bottom: 2px solid transparent;
  transition: all 0.2s;
}

.type-tabs button:hover {
  color: #4caf50;
}

.type-tabs button.active {
  color: #4caf50;
  border-bottom-color: #4caf50;
  font-weight: 500;
}

.status-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 24px;
}

.status-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.status-item h4 {
  margin: 0;
  color: #666;
  font-size: 14px;
}

@media (max-width: 768px) {
  .progress-demo {
    padding: 16px;
  }
  
  .examples-grid {
    grid-template-columns: 1fr;
  }
  
  .quick-buttons,
  .status-buttons,
  .type-buttons {
    justify-content: center;
  }
  
  .status-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .type-tabs {
    justify-content: center;
  }
}
</style>