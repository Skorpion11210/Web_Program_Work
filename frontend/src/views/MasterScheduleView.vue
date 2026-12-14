<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { getMasterAppointments, updateAppointmentStatus } from '@/api/appointments'
import { useRequest } from '@/composables/useRequest'
import { getErrorMessage } from '@/utils/errors'
import type { AppointmentStatus } from '@/types/api'

const { data: appointments, loading, error, run } = useRequest(getMasterAppointments)
const actionError = ref('')
const actionLoading = ref<number | null>(null)

onMounted(() => run())

async function changeStatus(id: number, status: AppointmentStatus, confirmMessage: string) {
  if (!confirm(confirmMessage)) return
  actionError.value = ''
  actionLoading.value = id
  try {
    await updateAppointmentStatus(id, status)
    await run()
  } catch (e) {
    actionError.value = getErrorMessage(e)
  } finally {
    actionLoading.value = null
  }
}

function formatDateTime(isoString: string) {
  const date = new Date(isoString)
  return date.toLocaleString('ru-RU', {
    weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
  })
}

function formatTime(isoString: string) {
  const date = new Date(isoString)
  return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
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
      <h1>Мое расписание</h1>
    </div>

    <p v-if="actionError" class="alert alert-error">{{ actionError }}</p>
    <p v-if="loading && !appointments" class="muted">Загрузка расписания…</p>
    <p v-else-if="error" class="alert alert-error">{{ error }}</p>

    <template v-else-if="appointments">
      <div v-if="appointments.length === 0" class="empty">
        <p>У вас пока нет записей. Отдыхайте!</p>
      </div>

      <div v-else class="list">
        <div 
          v-for="apt in appointments" 
          :key="apt.id" 
          class="panel appointment appointment-master"
          :class="'is-' + apt.status"
        >
          <div class="appointment-info">
            <h3>
              {{ formatTime(apt.start_time) }} — {{ formatTime(apt.end_time) }} 
              <span class="muted appointment-date">({{ formatDateTime(apt.start_time) }})</span>
            </h3>
            
            <p>
              Услуга: <strong>{{ apt.service?.name }}</strong>
            </p>
            <p>
              Клиент: <strong>{{ apt.client?.name }}</strong>
            </p>
            <p v-if="apt.client?.phone" class="muted appointment-last appointment-phone">
              Телефон: {{ apt.client.phone }}
            </p>
          </div>

          <div class="appointment-side">
            <span class="badge badge-status" :class="'status-' + apt.status">
              {{ getStatusLabel(apt.status) }}
            </span>

            <div v-if="apt.status === 'active'" class="actions">
              <button
                class="btn btn-sm btn-success"
                :disabled="actionLoading === apt.id"
                @click="changeStatus(apt.id, 'completed', 'Подтвердить, что услуга оказана?')"
              >
                Завершить
              </button>
              
              <button
                class="btn btn-sm btn-danger"
                :disabled="actionLoading === apt.id"
                @click="changeStatus(apt.id, 'cancelled', 'Отменить запись (клиент не пришел)?')"
              >
                Отменить
              </button>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>