<template>
  <div class="circular-progress" :class="[status, type]">
    <svg
      :width="size"
      :height="size"
      viewBox="0 0 100 100"
      class="progress-svg"
      :style="{
        '--progress-color': progressColor,
        '--bg-color': bgColor,
        '--stroke-width': strokeWidth + 'px'
      }"
    >
      <circle
        v-if="type === 'dashboard'"
        class="progress-bg dashboard-bg"
        cx="50"
        cy="50"
        :r="radius"
        :stroke-width="strokeWidth"
        fill="none"
        :stroke-dasharray="dashArray"
        :stroke-dashoffset="dashOffsetBg"
        :transform="rotationTransform"
      />
      
      <circle
        v-else
        class="progress-bg"
        cx="50"
        cy="50"
        :r="radius"
        :stroke-width="strokeWidth"
        fill="none"
      />
      
      <circle
        class="progress-circle"
        cx="50"
        cy="50"
        :r="radius"
        :stroke-width="strokeWidth"
        fill="none"
        :stroke-dasharray="dashArray"
        :stroke-dashoffset="dashOffset"
        :transform="rotationTransform"
        :stroke-linecap="type === 'dashboard' ? 'round' : 'round'"
      />
      
      <text
        x="50"
        y="50"
        text-anchor="middle"
        dy="0.3em"
        class="progress-text"
      >
        {{ displayedValue }}%
      </text>
    </svg>
    
    <div v-if="showLabel" class="progress-label">
      <slot name="label">
        {{ statusLabel }}
      </slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, onMounted, onBeforeUnmount } from 'vue'
import type { ProgressStatus, ProgressType } from '@/types'

interface Props {
  value: number
  size?: number
  strokeWidth?: number
  status?: ProgressStatus
  type?: ProgressType
  showLabel?: boolean
  animate?: boolean
  animationDuration?: number
}

const props = withDefaults(defineProps<Props>(), {
  size: 120,
  strokeWidth: 10,
  status: 'in-progress',
  type: 'circular',
  showLabel: true,
  animate: true,
  animationDuration: 500
})

const emits = defineEmits<{
  'update:value': [value: number]
  'status-change': [status: ProgressStatus]
}>()

const animatedValue = ref(0)
let animationFrame: number | null = null
let animationStartTime: number | null = null
const previousValue = ref(props.value)


const radius = computed(() => 50 - props.strokeWidth / 2)
const circumference = computed(() => 2 * Math.PI * radius.value)


const dashboardCircumference = computed(() => circumference.value * 0.75)

const normalizedValue = computed(() => Math.min(Math.max(props.value, 0), 100))

const dashArray = computed(() => {
  if (props.type === 'dashboard') {
    return `${dashboardCircumference.value} ${circumference.value}`
  }
  return `${circumference.value} ${circumference.value}`
})

// Смещение для прогресса
const dashOffset = computed(() => {
  if (props.type === 'dashboard') {
    const progress = normalizedValue.value / 100
    return dashboardCircumference.value * (1 - progress)
  } else {

    const progress = normalizedValue.value / 100
    return circumference.value * (1 - progress)
  }
})


const dashOffsetBg = computed(() => {
  if (props.type === 'dashboard') {
    return dashboardCircumference.value
  }
  return 0
})

const rotationTransform = computed(() => {
  if (props.type === 'dashboard') {
    return 'rotate(-225 50 50)' 
  }
  return 'rotate(-90 50 50)'
})


const progressColor = computed(() => {
  if (props.status !== 'in-progress') {
    switch (props.status) {
      case 'success': return '#4caf50'
      case 'warning': return '#ff9800'
      case 'error': return '#f44336'
      default: return '#2196f3'
    }
  }
  
  const hue = normalizedValue.value * 1.2 
  return `hsl(${hue}, 70%, 50%)`
})

const bgColor = computed(() => {
  switch (props.status) {
    case 'success': return '#e8f5e9'
    case 'warning': return '#fff3e0'
    case 'error': return '#ffebee'
    default: return '#f5f5f5'
  }
})

const displayedValue = computed(() => Math.round(animatedValue.value))

const statusLabel = computed(() => {
  const labels = {
    'in-progress': 'В процессе',
    'success': 'Успешно',
    'warning': 'Предупреждение',
    'error': 'Ошибка'
  }
  return labels[props.status]
})

// Анимация
const startAnimation = (from: number, to: number) => {
  if (!props.animate) {
    animatedValue.value = to
    return
  }

  if (animationFrame) {
    cancelAnimationFrame(animationFrame)
  }

  animationStartTime = Date.now()
  const duration = props.animationDuration

  const animate = () => {
    const currentTime = Date.now()
    const elapsed = currentTime - (animationStartTime || currentTime)
    const progress = Math.min(elapsed / duration, 1)

    const easeProgress = progress < 0.5
      ? 4 * progress * progress * progress
      : 1 - Math.pow(-2 * progress + 2, 3) / 2

    animatedValue.value = from + (to - from) * easeProgress

    if (progress < 1) {
      animationFrame = requestAnimationFrame(animate)
    } else {
      animatedValue.value = to
      animationFrame = null
    }
  }

  animationFrame = requestAnimationFrame(animate)
}

watch(
  () => props.value,
  (newValue, oldValue) => {
    startAnimation(animatedValue.value, newValue)
    previousValue.value = oldValue
  },
  { immediate: true }
)

watch(
  () => props.status,
  (newStatus) => {
    emits('status-change', newStatus)
  }
)

onMounted(() => {
  animatedValue.value = props.value
})

onBeforeUnmount(() => {
  if (animationFrame) {
    cancelAnimationFrame(animationFrame)
  }
})

defineExpose({
  animatedValue,
  startAnimation
})
</script>

<style scoped>
.circular-progress {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.progress-svg {
  transition: all 0.3s ease;
}

.progress-bg {
  stroke: var(--bg-color, #f5f5f5);
  transition: stroke 0.3s ease;
}

.dashboard-bg {
  stroke: #e0e0e0;
}

.progress-circle {
  stroke: var(--progress-color, #4caf50);
  stroke-linecap: round;
  transition: 
    stroke-dashoffset 0.3s ease,
    stroke 0.3s ease;
}

.progress-text {
  font-size: 16px;
  font-weight: 600;
  fill: #333;
  transition: fill 0.3s ease;
}

.circular-progress.success .progress-text {
  fill: #2e7d32;
}

.circular-progress.warning .progress-text {
  fill: #f57c00;
}

.circular-progress.error .progress-text {
  fill: #d32f2f;
}

.progress-label {
  font-size: 14px;
  color: #666;
  text-align: center;
}

.circular-progress.success .progress-label {
  color: #2e7d32;
}

.circular-progress.warning .progress-label {
  color: #f57c00;
}

.circular-progress.error .progress-label {
  color: #d32f2f;
}

.circular-progress.dashboard .progress-text {
  font-size: 14px;
}
</style>