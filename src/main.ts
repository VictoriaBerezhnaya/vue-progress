// src/main.ts
import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import ProgressDemo from './views/ProgressDemo.vue'
import PieChartDemo from './views/PieChartDemo.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/progress' },
    { path: '/progress', component: ProgressDemo },
    { path: '/pie-chart', component: PieChartDemo }
  ]
})

const app = createApp(App)
app.use(router)
app.mount('#app')