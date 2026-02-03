<template>
  <div id="app">
    <nav class="main-nav">
      <router-link to="/progress">Прогресс-Бар</router-link>
      <router-link to="/pie-chart">Круговая Диаграмма</router-link>
    </nav>
    <router-view />
  </div>
</template>

<script setup lang="ts">
import { RouterView, RouterLink } from 'vue-router'
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  background-color: #f8f9fa;
  color: #333;
}

#app {
  min-height: 100vh;
}

.main-nav {
  background: white;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  padding: 16px 24px;
  display: flex;
  gap: 24px;
  position: sticky;
  top: 0;
  z-index: 1000;
}

.main-nav a {
  text-decoration: none;
  color: #666;
  font-weight: 500;
  padding: 8px 16px;
  border-radius: 6px;
  transition: all 0.2s;
}

.main-nav a:hover {
  color: #4F46E5;
  background-color: #f5f5f5;
}

.main-nav a.router-link-active {
  color: #4F46E5;
  background-color: #eef2ff;
}
</style>