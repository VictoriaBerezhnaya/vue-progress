<template>
  <div class="pie-chart-container">
    <canvas ref="chartCanvas"></canvas>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, nextTick, onBeforeUnmount } from 'vue'
import { Chart, ArcElement, Tooltip, Legend, Title, PieController } from 'chart.js'
import type { PieChartItem } from '@/types'

Chart.register(PieController, ArcElement, Tooltip, Legend, Title)

interface Props {
  data: PieChartItem[]
  title?: string
}

const props = defineProps<Props>()

const chartCanvas = ref<HTMLCanvasElement | null>(null)
let chartInstance: Chart<'pie'> | null = null

const initChart = () => {
  if (!chartCanvas.value) {
    console.error('Canvas element not found')
    return
  }
  
  if (chartInstance) {
    chartInstance.destroy()
  }
  
  const ctx = chartCanvas.value.getContext('2d')
  if (!ctx) {
    console.error('Could not get 2D context')
    return
  }
  
  try {
    chartInstance = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: props.data.map(item => item.name),
        datasets: [{
          data: props.data.map(item => item.value),
          backgroundColor: props.data.map(item => item.color),
          borderWidth: 2,
          borderColor: '#fff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'right',
            labels: {
              padding: 20,
              usePointStyle: true,
              pointStyle: 'circle'
            }
          },
          tooltip: {
            callbacks: {
              label: (context) => {
                const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0)
                const value = context.raw as number
                const percentage = Math.round((value / total) * 100)
                return `${context.label}: ${value} (${percentage}%)`
              }
            }
          },
          title: {
            display: !!props.title,
            text: props.title,
            font: {
              size: 16
            },
            padding: 20
          }
        }
      }
    })
    
    console.log('Chart initialized successfully')
  } catch (error) {
    console.error('Error initializing chart:', error)
  }
}

watch(() => props.data, (newData) => {
  if (chartInstance) {
    chartInstance.data.labels = newData.map(item => item.name)
    chartInstance.data.datasets[0].data = newData.map(item => item.value)
    chartInstance.data.datasets[0].backgroundColor = newData.map(item => item.color)
    chartInstance.update()
  }
}, { deep: true })

onMounted(() => {
  console.log('PieChartComponent mounted')
  nextTick(() => {
    console.log('Initializing chart...')
    initChart()
  })
})

onBeforeUnmount(() => {
  if (chartInstance) {
    chartInstance.destroy()
    chartInstance = null
  }
})

defineExpose({
  chartInstance
})
</script>

<style scoped>
.pie-chart-container {
  width: 100%;
  height: 100%;
  position: relative;
}

.pie-chart-container canvas {
  width: 100% !important;
  height: 100% !important;
}
</style>