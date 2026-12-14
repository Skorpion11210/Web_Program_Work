<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { getMaster } from '@/api/masters'
import { getMasterSchedule } from '@/api/schedules'
import { createAppointment, getMasterBusySlots } from '@/api/appointments'
import { useRequest } from '@/composables/useRequest'
import { useAuthStore } from '@/stores/auth'
import { formatPrice } from '@/utils/format'
import { getErrorMessage } from '@/utils/errors'
import type { Service, Schedule } from '@/types/api'

const props = defineProps<{ id: number }>()
const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const { data: master, loading, error, run } = useRequest(getMaster)
const { data: schedules, run: loadSchedules } = useRequest(getMasterSchedule)

const selectedServiceId = ref<number | null>(null)
const selectedDate = ref('')
const selectedTime = ref('')
const bookingError = ref('')
const bookingSuccess = ref(false)
const isSubmitting = ref(false)

// Храним занятые слоты для всех дат: { '2026-12-10': [...], '2026-12-11': [...] }
const busySlotsMap = ref<Record<string, { start_time: string; end_time: string }[]>>({})

watch(
  () => props.id,
  (id) => {
    run(id)
    loadSchedules(id)
    busySlotsMap.value = {} // Очищаем при переходе к другому мастеру
  },
  { immediate: true }
)

// Автовыбор услуги из URL
watch(master, (newMaster) => {
  if (newMaster && route.query.serviceId) {
    const sId = Number(route.query.serviceId)
    if (newMaster.services?.some(s => s.id === sId)) {
      selectedServiceId.value = sId 
    }
  }
}, { immediate: true })

// Как только загрузился график, запрашиваем занятые слоты на ВСЕ дни разом
watch(schedules, async (newSchedules) => {
  if (newSchedules && newSchedules.length > 0) {
    const promises = newSchedules.map(sch => 
      getMasterBusySlots(props.id, sch.work_date).then(busy => ({ date: sch.work_date, busy }))
    )
    const results = await Promise.all(promises)
    
    const newMap: Record<string, { start_time: string; end_time: string }[]> = {}
    results.forEach(res => {
      newMap[res.date] = res.busy
    })
    busySlotsMap.value = newMap
  }
})

const selectedService = computed<Service | null>(() => {
  if (!selectedServiceId.value || !master.value?.services) return null
  return master.value.services.find(s => s.id === selectedServiceId.value) || null
})

// Вспомогательная функция: вычисляет свободное время для конкретного дня
function calculateAvailableTimes(dateStr: string, schedule: Schedule, duration: number): string[] {
  const times: string[] = []
  const [startH, startM] = schedule.start_time.split(':').map(Number)
  const [endH, endM] = schedule.end_time.split(':').map(Number)
  
  let currentTotalMin = startH * 60 + startM
  const endTotalMin = endH * 60 + endM
  const step = 30
  const busy = busySlotsMap.value[dateStr] || []

  const now = new Date() 

  while (currentTotalMin + duration <= endTotalMin) {
    const h = Math.floor(currentTotalMin / 60).toString().padStart(2, '0')
    const m = (currentTotalMin % 60).toString().padStart(2, '0')
    const timeStr = `${h}:${m}`
    
    const slotStart = new Date(`${dateStr}T${timeStr}:00`)
    const slotEnd = new Date(slotStart.getTime() + duration * 60000)

    if (slotStart < now) {
      currentTotalMin += step
      continue 
    }

    const isOverlapping = busy.some(busySlot => {
      const busyStart = new Date(busySlot.start_time)
      const busyEnd = new Date(busySlot.end_time)
      return slotStart < busyEnd && slotEnd > busyStart
    })

    if (!isOverlapping) {
      times.push(timeStr)
    }
    currentTotalMin += step
  }
  return times
}

// Вычисляем доступные ДАТЫ (только те, где есть хотя бы одно свободное окно)
const availableDates = computed(() => {
  if (!selectedService.value || !schedules.value) return []
  
  return schedules.value.filter(schedule => {
    const times = calculateAvailableTimes(schedule.work_date, schedule, selectedService.value!.duration)
    return times.length > 0
  })
})

// Вычисляем доступное ВРЕМЯ для выбранной даты
const availableTimes = computed(() => {
  if (!selectedDate.value || !selectedService.value || !schedules.value) return []
  const schedule = schedules.value.find(s => s.work_date === selectedDate.value)
  if (!schedule) return []
  
  return calculateAvailableTimes(selectedDate.value, schedule, selectedService.value.duration)
})

// Сброс времени при смене услуги или даты
watch([selectedServiceId, selectedDate], () => {
  selectedTime.value = ''
  bookingError.value = ''
})

// Если выбранная дата вдруг стала недоступна (например, выбрали другую услугу), сбрасываем её
watch(availableDates, (dates) => {
  if (selectedDate.value && !dates.find(d => d.work_date === selectedDate.value)) {
    selectedDate.value = ''
  }
})

async function book() {
  bookingError.value = ''
  bookingSuccess.value = false

  if (!auth.isAuthenticated) {
    router.push({ name: 'login', query: { redirect: `/masters/${props.id}` } })
    return
  }

  if (!selectedServiceId.value || !selectedDate.value || !selectedTime.value) {
    bookingError.value = 'Пожалуйста, выберите услугу, дату и время'
    return
  }

  isSubmitting.value = true
  try {
    const startTimeISO = `${selectedDate.value}T${selectedTime.value}:00`
    await createAppointment({
      master_id: props.id,
      service_id: selectedServiceId.value,
      start_time: startTimeISO
    })

    bookingSuccess.value = true
    selectedTime.value = ''
    
    // Обновляем занятые слоты для текущей даты после успешной записи
    if (selectedDate.value) {
      const newBusy = await getMasterBusySlots(props.id, selectedDate.value)
      busySlotsMap.value[selectedDate.value] = newBusy
    }

    setTimeout(() => {
      router.push('/my-appointments')
    }, 3000)

  } catch (e) {
    bookingError.value = getErrorMessage(e)
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="page container">
    <p v-if="loading" class="muted">Загрузка мастера…</p>
    <p v-else-if="error" class="alert alert-error">{{ error }}</p>

    <template v-else-if="master">
      <h1>Запись к мастеру: {{ master.user?.name }}</h1>

      <div class="panel booking-panel">
        <div class="alert alert-success" v-if="bookingSuccess">
          Вы успешно записаны! Перенаправляем в личный кабинет…
        </div>
        <p v-if="bookingError" class="alert alert-error">{{ bookingError }}</p>

        <div class="form">
          <label class="field">
            Выберите услугу:
            <select v-model="selectedServiceId" class="input">
              <option :value="null" disabled>-- Выберите услугу --</option>
              <option v-for="srv in master.services" :key="srv.id" :value="srv.id">
                {{ srv.name }} — {{ formatPrice(srv.price) }} ({{ srv.duration }} мин.)
              </option>
            </select>
          </label>

          <label class="field" v-if="selectedServiceId">
            Выберите дату:
            <select v-model="selectedDate" class="input">
              <option value="" disabled>-- Выберите день --</option>
              <!-- Изменено: перебираем availableDates вместо schedules -->
              <option v-for="sched in availableDates" :key="sched.id" :value="sched.work_date">
                {{ sched.work_date }} (с {{ sched.start_time.slice(0, 5) }} до {{ sched.end_time.slice(0, 5) }})
              </option>
            </select>
            <!-- Предупреждение, если все дни заняты -->
            <span v-if="availableDates.length === 0" class="field-error mt-8">
              У мастера нет свободных мест для этой услуги в ближайшее время.
            </span>
          </label>

          <div class="field" v-if="selectedDate">
            Выберите время:
            <div v-if="availableTimes.length === 0" class="muted mt-8">
              На эту дату нет свободного времени.
            </div>
            <div v-else class="time-slots">
              <button
                v-for="time in availableTimes"
                :key="time"
                type="button"
                class="btn btn-sm"
                :class="{ 'btn-primary': selectedTime === time }"
                @click="selectedTime = time"
              >
                {{ time }}
              </button>
            </div>
          </div>

          <button 
            v-if="selectedTime" 
            class="btn btn-primary mt-16"
            :disabled="isSubmitting"
            @click="book"
          >
            {{ isSubmitting ? 'Запись...' : 'Записаться' }}
          </button>
        </div>
      </div>
    </template>
  </div>
</template>