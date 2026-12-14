<script setup lang="ts">
import { RouterView } from 'vue-router'
import AppHeader from '@/components/AppHeader.vue'
</script>

<template>
  <div class="layout">
    <AppHeader />
    <main class="layout-main">
      <RouterView />
    </main>
    <footer class="footer">
      <div class="container muted">Учебный проект «Салон красоты»</div>
    </footer>
  </div>
</template>