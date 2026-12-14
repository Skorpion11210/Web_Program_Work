<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { getMyAppointments, updateAppointmentStatus } from '@/api/appointments'
import { useRequest } from '@/composables/useRequest'
import { formatPrice } from '@/utils/format'
import { getErrorMessage } from '@/utils/errors'
import type { AppointmentStatus } from '@/types/api'

const { data: appointments, loading, error, run } = useRequest(getMyAppointments)
const actionError = ref('')
const actionLoading = ref<number | null>(null)

onMounted(() => run())

async function cancelAppointment(id: number) {
  if (!confirm('Вы уверены, что хотите отменить эту запись?')) return
  actionError.value = ''
  actionLoading.value = id
  try {
    await updateAppointmentStatus(id, 'cancelled')
    await run()
  } catch (e) {
    actionError.value = getErrorMessage(e)
  } finally {
    actionLoading.value = null
  }
}

function formatDate(isoString: string) {
  const date = new Date(isoString)
  return date.toLocaleString('ru-RU', {
    day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
  })
}

function getStatusLabel(status: AppointmentStatus) {
  if (status === 'active') return 'Активна'
  if (status === 'completed') return 'Выполнено'
  return 'Отменено'
}
</script>

<template>
  <div class="page container">
    <div class="admin-head">
      <h1>Мои записи</h1>
      <RouterLink to="/masters" class="btn btn-primary">Записаться еще</RouterLink>
    </div>

    <p v-if="actionError" class="alert alert-error">{{ actionError }}</p>
    <p v-if="loading && !appointments" class="muted">Загрузка записей…</p>
    <p v-else-if="error" class="alert alert-error">{{ error }}</p>

    <template v-else-if="appointments">
      <div v-if="appointments.length === 0" class="empty">
        <p>У вас пока нет записей.</p>
        <RouterLink to="/masters" class="btn btn-primary">Выбрать мастера</RouterLink>
      </div>

      <div v-else class="list">
        <div 
          v-for="apt in appointments" 
          :key="apt.id" 
          class="panel appointment"
          :class="'is-' + apt.status"
        >
          <div class="appointment-info">
            <h3>{{ apt.service?.name }}</h3>
            <p class="muted">
              Мастер: <strong>{{ apt.master?.user?.name }}</strong>
            </p>
            <p class="muted">
              Когда: <strong>{{ formatDate(apt.start_time) }}</strong>
            </p>
            <p class="muted appointment-last">
              Стоимость: <strong>{{ formatPrice(apt.service?.price || 0) }}</strong>
            </p>
          </div>

          <div class="appointment-side">
            <span class="badge badge-status" :class="'status-' + apt.status">
              {{ getStatusLabel(apt.status) }}
            </span>

            <button
              v-if="apt.status === 'active'"
              class="btn btn-sm btn-danger"
              :disabled="actionLoading === apt.id"
              @click="cancelAppointment(apt.id)"
            >
              {{ actionLoading === apt.id ? 'Отмена...' : 'Отменить запись' }}
            </button>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>