<template>
  <div class="pie-chart-demo">
    <h1>Круговая Диаграмма</h1>
    
    <div class="demo-layout">
      <div class="chart-section">
        <div class="chart-container">
          <PieChartComponent 
            :data="pieData"
            title="Распределение данных"
          />
        </div>
        
        <div class="data-summary">
          <h3>Сводка данных</h3>
          <div class="summary-grid">
            <div class="summary-item">
              <span class="label">Всего элементов:</span>
              <span class="value">{{ pieData.length }}</span>
            </div>
            <div class="summary-item">
              <span class="label">Общая сумма:</span>
              <span class="value">{{ totalValue }}</span>
            </div>
          </div>
        </div>
      </div>
      
      <div class="form-section">
        <div class="form-card">
          <h3>{{ isEditing ? 'Редактировать сектор' : 'Добавить сектор' }}</h3>
          
          <form @submit.prevent="handleSubmit" class="pie-form">
            <div class="form-group">
              <label for="name">Наименование</label>
              <input
                id="name"
                v-model="formData.name"
                type="text"
                placeholder="Сектор-1"
                required
              />
            </div>
            
            <div class="form-group">
              <label for="value">Значение</label>
              <input
                id="value"
                v-model="formData.value"
                type="number"
                min="0"
                step="1"
                placeholder="25"
                required
              />
            </div>
            
            <div class="form-group">
              <label for="color">Цвет</label>
              <div class="color-picker-container">
                <input
                  type="color"
                  v-model="formData.color"
                  class="color-input"
                />
                <input
                  type="text"
                  v-model="formData.color"
                  class="color-text"
                  placeholder="#4F46E5"
                  @input="updateColorFromText"
                />
              </div>
              <div class="color-preview" :style="{ backgroundColor: formData.color }"></div>
            </div>
            
            <div class="form-actions">
              <button type="submit" class="btn-primary">
                {{ isEditing ? 'Обновить сектор' : 'Добавить сектор' }}
              </button>
              <button 
                v-if="isEditing" 
                type="button" 
                class="btn-secondary"
                @click="cancelEdit"
              >
                Отменить
              </button>
            </div>
          </form>
        </div>
        
        <div class="sectors-list">
          <h3>Секторы ({{ pieData.length }})</h3>
          
          <div v-if="pieData.length === 0" class="empty-state">
            Нет добавленных секторов
          </div>
          
          <div v-else class="sectors-grid">
            <div 
              v-for="(item, index) in pieData" 
              :key="item.id"
              class="sector-item"
            >
              <div class="sector-header">
                <div class="sector-color" :style="{ backgroundColor: item.color }"></div>
                <span class="sector-name">{{ item.name }}</span>
                <span class="sector-value">{{ item.value }} ({{ getPercentage(item) }}%)</span>
              </div>
              <div class="sector-actions">
                <button 
                  @click="editItem(index)"
                  class="btn-icon"
                  title="Редактировать"
                >
                  ✏️
                </button>
                <button 
                  @click="deleteItem(index)"
                  class="btn-icon delete"
                  title="Удалить"
                >
                  🗑️
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">

import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import PieChartComponent from '@/components/PieChartComponent.vue'
import type { PieChartItem } from '@/types'
import { loadFromLocalStorage, saveToLocalStorage } from '@/types'

const STORAGE_KEY = 'pie-chart-data'

const generateId = (): string => {
  return 'id-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9)
}

const defaultPieData = [
  { id: generateId(), name: 'Сектор-1', value: 25, color: '#4F46E5' },
  { id: generateId(), name: 'Сектор-2', value: 25, color: '#10B981' },
  { id: generateId(), name: 'Сектор-3', value: 25, color: '#F59E0B' },
  { id: generateId(), name: 'Сектор-4', value: 25, color: '#EF4444' }
]

const pieData = ref<PieChartItem[]>(loadFromLocalStorage(STORAGE_KEY, defaultPieData))

const formData = ref({
  name: '',
  value: 25,
  color: '#4F46E5'
})

const editingIndex = ref<number | null>(null)
const isEditing = computed(() => editingIndex.value !== null)

const totalValue = computed(() => {
  return pieData.value.reduce((sum, item) => sum + item.value, 0)
})

const getPercentage = (item: PieChartItem) => {
  if (totalValue.value === 0) return 0
  return Math.round((item.value / totalValue.value) * 100)
}

const saveData = () => {
  saveToLocalStorage(STORAGE_KEY, pieData.value)
}

const handleSubmit = () => {
  if (isEditing.value && editingIndex.value !== null) {

    pieData.value[editingIndex.value] = {
      id: pieData.value[editingIndex.value].id,
      name: formData.value.name,
      value: formData.value.value,
      color: formData.value.color
    }
    editingIndex.value = null
  } else {

    pieData.value.push({
      id: generateId(),
      ...formData.value
    })
  }
  

  saveData()
  

  resetForm()
}

const editItem = (index: number) => {
  formData.value = {
    name: pieData.value[index].name,
    value: pieData.value[index].value,
    color: pieData.value[index].color
  }
  editingIndex.value = index
}

const deleteItem = (index: number) => {
  pieData.value.splice(index, 1)
  

  saveData()
  
  if (editingIndex.value === index) {
    cancelEdit()
  } else if (editingIndex.value !== null && editingIndex.value > index) {
    editingIndex.value -= 1
  }
}

const cancelEdit = () => {
  editingIndex.value = null
  resetForm()
}

const resetForm = () => {
  formData.value = {
    name: '',
    value: 25,
    color: '#4F46E5'
  }
}

const updateColorFromText = (event: Event) => {
  const input = event.target as HTMLInputElement
  const value = input.value
  
  if (/^#[0-9A-F]{6}$/i.test(value)) {
    formData.value.color = value.toUpperCase()
  }
}

const resetData = () => {
  if (confirm('Вы уверены, что хотите сбросить все данные к значениям по умолчанию?')) {
    pieData.value = [...defaultPieData]
    saveData()
    if (editingIndex.value !== null) {
      cancelEdit()
    }
  }
}

onMounted(() => {
  window.addEventListener('beforeunload', saveData)
})

onBeforeUnmount(() => {
  window.removeEventListener('beforeunload', saveData)
})
</script>


<style scoped>
.pie-chart-demo {
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
}

h1 {
  text-align: center;
  color: #333;
  margin-bottom: 32px;
}

.demo-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 32px;
  align-items: start;
}

.chart-section {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.chart-container {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  height: 500px;
  min-height: 500px;
}

.data-summary {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.data-summary h3 {
  margin-top: 0;
  margin-bottom: 16px;
  color: #333;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.summary-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.summary-item .label {
  font-size: 14px;
  color: #666;
}

.summary-item .value {
  font-size: 24px;
  font-weight: 600;
  color: #333;
}

.form-section {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.form-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.form-card h3 {
  margin-top: 0;
  margin-bottom: 24px;
  color: #333;
}

.pie-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-weight: 500;
  color: #333;
}

.form-group input[type="text"],
.form-group input[type="number"] {
  padding: 12px;
  border: 2px solid #e0e0e0;
  border-radius: 6px;
  font-size: 14px;
  transition: border-color 0.2s;
}

.form-group input[type="text"]:focus,
.form-group input[type="number"]:focus {
  outline: none;
  border-color: #4F46E5;
}

.color-picker-container {
  display: flex;
  gap: 8px;
  align-items: center;
}

.color-input {
  width: 60px;
  height: 40px;
  padding: 0;
  border: none;
  cursor: pointer;
}

.color-text {
  flex: 1;
  padding: 12px;
  border: 2px solid #e0e0e0;
  border-radius: 6px;
  font-family: monospace;
}

.color-preview {
  width: 100%;
  height: 40px;
  border-radius: 6px;
  border: 1px solid #e0e0e0;
  margin-top: 8px;
}

.form-actions {
  display: flex;
  gap: 12px;
  margin-top: 8px;
}

.btn-primary,
.btn-secondary {
  padding: 12px 24px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary {
  background: #4F46E5;
  color: white;
}

.btn-primary:hover {
  background: #4338CA;
}

.btn-secondary {
  background: #f5f5f5;
  color: #333;
}

.btn-secondary:hover {
  background: #e0e0e0;
}

.sectors-list {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.sectors-list h3 {
  margin-top: 0;
  margin-bottom: 20px;
  color: #333;
}

.empty-state {
  text-align: center;
  padding: 40px;
  color: #999;
  font-style: italic;
}

.sectors-grid {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.sector-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  transition: border-color 0.2s;
}

.sector-item:hover {
  border-color: #4F46E5;
}

.sector-header {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
}

.sector-color {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 2px solid #fff;
  box-shadow: 0 0 0 1px #e0e0e0;
}

.sector-name {
  font-weight: 500;
  color: #333;
}

.sector-value {
  margin-left: auto;
  font-family: monospace;
  color: #666;
}

.sector-actions {
  display: flex;
  gap: 8px;
}

.btn-icon {
  width: 32px;
  height: 32px;
  border: none;
  background: none;
  cursor: pointer;
  font-size: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.btn-icon:hover {
  background-color: #f5f5f5;
}

.btn-icon.delete:hover {
  background-color: #ffebee;
  color: #d32f2f;
}

@media (max-width: 1024px) {
  .demo-layout {
    grid-template-columns: 1fr;
  }
  
  .chart-container {
    height: 400px;
    min-height: 400px;
  }
}

@media (max-width: 768px) {
  .pie-chart-demo {
    padding: 16px;
  }
  
  .form-actions {
    flex-direction: column;
  }
  
  .sector-header {
    flex-wrap: wrap;
  }
  
  .sector-value {
    width: 100%;
    margin-left: 28px;
    margin-top: 4px;
  }
}
</style>