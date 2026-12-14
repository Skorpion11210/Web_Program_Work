<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <div class="page container">
    <div class="empty">
      <h1>404</h1>
      <h2>Страница не найдена</h2>
      <p class="muted">Возможно, она была удалена или вы ошиблись в адресе.</p>
      
      <RouterLink to="/" class="btn btn-primary mt-16">
        Вернуться на главную
      </RouterLink>
    </div>
  </div>
</template>