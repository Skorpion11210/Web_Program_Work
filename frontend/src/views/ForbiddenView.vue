<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <div class="page container">
    <div class="empty">
      <h1>403</h1>
      <h2>Доступ запрещён</h2>
      <p class="muted">У вас недостаточно прав для просмотра этой страницы.</p>
      <RouterLink to="/" class="btn btn-primary mt-16">
        Вернуться на главную
      </RouterLink>
    </div>
  </div>
</template>