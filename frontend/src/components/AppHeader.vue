<script setup lang="ts">
import { RouterLink, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()

function logout() {
  auth.logout()
  router.push('/')
}

function onImageError(event: Event) {
  const img = event.target as HTMLImageElement;
  
  // Если это локальное превью
  if (img.src.startsWith('blob:')) return;

  // Если картинка не загрузилась и это НЕ заглушка, ставим заглушку
  if (!img.src.includes('Default_Avatar.png')) {
    img.src = '/uploads/images/Default_Avatar.png';
  }
}
</script>

<template>
  <header class="header">
    <div class="container header-inner">
      <RouterLink to="/" class="logo">Салон красоты</RouterLink>
      
      <nav class="nav">
        <RouterLink to="/">Главная</RouterLink>
        <template v-if="!auth.isAuthenticated || auth.hasRole('client')">
          <RouterLink to="/services">Услуги</RouterLink>
          <RouterLink to="/masters">Мастера</RouterLink>
        </template>
      </nav>

      <div class="header-user">
        <template v-if="auth.isAuthenticated">
          <RouterLink v-if="auth.hasRole('client')" to="/my-appointments" class="btn btn-sm">
            Мои записи
          </RouterLink>
          <RouterLink v-if="auth.hasRole('master')" to="/master-schedule" class="btn btn-sm btn-primary" style="color: #fff">
            Мое расписание
          </RouterLink>
          <RouterLink v-if="auth.hasRole('admin')" to="/admin" class="btn btn-sm">
            Управление
          </RouterLink>
          
          <RouterLink to="/profile" class="muted" style="display: flex; align-items: center; gap: 8px;">
            <img 
              :src="auth.user?.avatar || '/uploads/images/Default_Avatar.png'" 
              alt="Аватар" 
              style="width: 32px; height: 32px; border-radius: 50%; object-fit: cover; border: 1px solid var(--color-border);"
              @error="onImageError" 
            />
            {{ auth.user?.name || 'Профиль' }}
          </RouterLink>

          <button class="btn btn-sm btn-danger" type="button" @click="logout">Выйти</button>
        </template>
        
        <template v-else>
          <RouterLink to="/login">Вход</RouterLink>
          <RouterLink to="/register" class="btn btn-sm btn-primary" style="color: #fff">
            Регистрация
          </RouterLink>
        </template>
      </div>
    </div>
  </header>
</template>