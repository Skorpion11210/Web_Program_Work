<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { getServices } from '@/api/services'
import { useRequest } from '@/composables/useRequest'
import { formatPrice } from '@/utils/format'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const { data: services, loading, error, run } = useRequest(getServices)

onMounted(() => run())

function onServiceImageError(event: Event) {
  const img = event.target as HTMLImageElement;
  if (img.src.startsWith('blob:')) return; 
  
  if (!img.src.includes('Default_Service.png')) {
    img.src = '/uploads/images/Default_Service.png';
  }
}

</script>

<template>
  <div class="page container">
    <div class="admin-head">
      <h1>Наши услуги</h1>
      <RouterLink v-if="auth.hasRole('admin')" to="/admin" class="btn btn-primary">
        Управление услугами
      </RouterLink>
    </div>

    <p v-if="loading" class="muted">Загрузка услуг…</p>
    <p v-else-if="error" class="alert alert-error">{{ error }}</p>

    <div v-else-if="services && services.length" class="grid">
      <article v-for="service in services" :key="service.id" class="panel card">
        
        <!-- Блок вывода картинки -->
        <div class="card-image">
          <img 
          :src="service.image || '/uploads/images/Default_Service.png'" 
          alt="" 
          @error="onServiceImageError"
          />
        </div>
        <!-- ------------------- -->

        <h3 class="card-title">{{ service.name }}</h3>
        <p class="muted card-meta">
          Длительность: {{ service.duration }} мин.
        </p>
        <p class="card-text">{{ service.description || 'Описание отсутствует' }}</p>
        
        <div class="card-footer">
          <span class="price">{{ formatPrice(service.price) }}</span>
          <!-- Передаем ID услуги в query -->
          <RouterLink 
            :to="{ name: 'masters', query: { serviceId: service.id } }" 
            class="btn btn-sm btn-primary"
          >
            Записаться
          </RouterLink>
        </div>
      </article>
    </div>
    
    <p v-else class="empty">Услуг пока нет.</p>
  </div>
</template>