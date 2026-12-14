<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { getMasters } from '@/api/masters'
import { useRequest } from '@/composables/useRequest'

const route = useRoute()
const { data: masters, loading, error, run } = useRequest(getMasters)

onMounted(() => run())

const selectedServiceId = computed(() => {
  const id = route.query.serviceId
  return id ? Number(id) : null
})

const filteredMasters = computed(() => {
  if (!masters.value) return []
  if (!selectedServiceId.value) return masters.value
  
  return masters.value.filter(master => 
    master.services?.some(service => service.id === selectedServiceId.value)
  )
})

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
  <div class="page container">
    <div class="admin-head">
      <h1>Наши мастера</h1>
    </div>

    <p v-if="loading" class="muted">Загрузка мастеров…</p>
    <p v-else-if="error" class="alert alert-error">{{ error }}</p>

    <div v-else-if="filteredMasters.length" class="grid">
      <article v-for="master in filteredMasters" :key="master.id" class="panel card">
        
        <div class="card-image">
          <img 
            :src="master.user?.avatar || '/uploads/images/Default_Avatar.png'" 
            :alt="master.user?.name || 'Мастер'" 
            @error="onImageError"
          />
        </div>
        
        <h3 class="card-title">{{ master.user?.name || 'Мастер #' + master.id }}</h3>
        
        <div class="card-body">
          <p class="muted card-label">Оказывает услуги:</p>
          <ul class="card-list">
            <li v-for="service in master.services" :key="service.id">
              {{ service.name }}
            </li>
          </ul>
        </div>
        
        <RouterLink 
          :to="{ name: 'master-detail', params: { id: master.id }, query: { serviceId: selectedServiceId } }" 
          class="btn btn-sm btn-primary" 
        >
          Записаться
        </RouterLink>
      </article>
    </div>
    
    <div v-else class="empty">
      <p>К сожалению, на данный момент нет мастеров, оказывающих эту услугу.</p>
      <RouterLink to="/masters" class="btn btn-primary">Посмотреть всех мастеров</RouterLink>
    </div>
  </div>
</template>