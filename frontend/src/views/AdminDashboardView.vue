<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { getServices, createService, updateService, deleteService } from '@/api/services'
import { getMasters, createMaster, updateMasterServices, deleteMaster } from '@/api/masters'
import { getUsers } from '@/api/users'
import { getMasterSchedule, createSchedule, deleteSchedule } from '@/api/schedules'
import { formatPrice } from '@/utils/format'
import { getErrorMessage } from '@/utils/errors'
import type { Service, Master, User, Schedule } from '@/types/api'
import { uploadImage } from '@/api/upload'

const activeTab = ref<'services' | 'masters' | 'schedules'>('services')

const services = ref<Service[]>([])
const masters = ref<Master[]>([])
const users = ref<User[]>([])
const schedules = ref<Schedule[]>([])
const loading = ref(true)
const error = ref('')

async function loadData() {
  loading.value = true
  error.value = ''
  try {
    const [srv, mst, usr, sch] = await Promise.all([
      getServices(),
      getMasters(),
      getUsers(),
      getMasters().then(m => m.length ? getMasterSchedule(m[0].id) : [])
    ])
    services.value = srv
    masters.value = mst
    users.value = usr
    schedules.value = sch
  } catch (e) {
    error.value = getErrorMessage(e)
  } finally {
    loading.value = false
  }
}

onMounted(loadData)

// ==================== УСЛУГИ ====================
const newService = reactive({ name: '', duration: 60, price: 1000, description: '', image: '' as string | null })
const isAddingService = ref(false)
const isUploading = ref(false)
const editingServiceId = ref<number | null>(null) // Если null - создаем, если число - редактируем

// Заполнение формы для редактирования
function editService(s: Service) {
  newService.name = s.name
  newService.duration = s.duration
  newService.price = s.price
  newService.description = s.description || ''
  newService.image = s.image
  editingServiceId.value = s.id
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// Сброс формы
function cancelEditService() {
  newService.name = ''
  newService.duration = 60
  newService.price = 1000
  newService.description = ''
  newService.image = null
  editingServiceId.value = null
}

async function saveService() {
  if (!newService.name || newService.price <= 0) return
  isAddingService.value = true
  try {
    if (editingServiceId.value) {
      await updateService(editingServiceId.value, { ...newService })
    } else {
      await createService({ ...newService })
    }
    cancelEditService()
    await loadData()
  } catch (e) {
    alert(getErrorMessage(e))
  } finally {
    isAddingService.value = false
  }
}

async function removeService(id: number) {
  if (!confirm('Удалить эту услугу? Мастера, оказывающие её, потеряют к ней доступ.')) return
  try {
    await deleteService(id)
    await loadData()
  } catch (e) {
    alert(getErrorMessage(e))
  }
}

async function onImageChange(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return
  isUploading.value = true
  try {
    const url = await uploadImage(file)
    newService.image = url 
  } catch (e) {
    alert(getErrorMessage(e))
  } finally {
    isUploading.value = false
  }
}

// ==================== МАСТЕРА ====================
const newMaster = reactive({ user_id: '', service_ids: [] as number[] })
const isAddingMaster = ref(false)
const editingMasterId = ref<number | null>(null)

const availableUsers = computed(() => users.value.filter(u => u.role !== 'master' && u.role !== 'admin'))

// Заполнение формы для редактирования услуг мастера
function editMaster(m: Master) {
  newMaster.user_id = String(m.user_id)
  newMaster.service_ids = m.services?.map(s => s.id) || []
  editingMasterId.value = m.id
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function cancelEditMaster() {
  newMaster.user_id = ''
  newMaster.service_ids = []
  editingMasterId.value = null
}

async function saveMaster() {
  if (!newMaster.user_id) return
  isAddingMaster.value = true
  try {
    if (editingMasterId.value) {
      // Обновляем только услуги (профиль пользователя не меняем)
      await updateMasterServices(editingMasterId.value, newMaster.service_ids)
    } else {
      // Создаем нового мастера
      await createMaster({ user_id: Number(newMaster.user_id), service_ids: newMaster.service_ids })
    }
    cancelEditMaster()
    await loadData()
  } catch (e) {
    alert(getErrorMessage(e))
  } finally {
    isAddingMaster.value = false
  }
}

async function removeMaster(id: number) {
  if (!confirm('Удалить профиль мастера? Пользователь останется в системе как клиент.')) return
  try {
    await deleteMaster(id)
    await loadData()
  } catch (e) {
    alert(getErrorMessage(e))
  }
}

// ==================== ГРАФИКИ ====================
const newSchedule = reactive({ master_id: '', work_date: '', start_time: '09:00:00', end_time: '18:00:00' })
const isAddingSchedule = ref(false)

async function addSchedule() {
  if (!newSchedule.master_id || !newSchedule.work_date) return
  isAddingSchedule.value = true
  try {
    await createSchedule({ 
      master_id: Number(newSchedule.master_id), 
      work_date: newSchedule.work_date,
      start_time: newSchedule.start_time,
      end_time: newSchedule.end_time
    })
    newSchedule.work_date = ''
    await loadData()
  } catch (e) {
    alert(getErrorMessage(e))
  } finally {
    isAddingSchedule.value = false
  }
}

async function removeSchedule(id: number) {
  if (!confirm('Удалить эту смену?')) return
  try {
    await deleteSchedule(id)
    await loadData()
  } catch (e) {
    alert(getErrorMessage(e))
  }
}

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
    <h1>Панель управления</h1>
    
    <p v-if="error" class="alert alert-error">{{ error }}</p>

    <div class="tabs">
      <button class="btn" :class="{ 'btn-primary': activeTab === 'services' }" @click="activeTab = 'services'">Услуги</button>
      <button class="btn" :class="{ 'btn-primary': activeTab === 'masters' }" @click="activeTab = 'masters'">Мастера</button>
      <button class="btn" :class="{ 'btn-primary': activeTab === 'schedules' }" @click="activeTab = 'schedules'">Графики работы</button>
    </div>

    <div v-if="loading" class="muted">Загрузка данных...</div>

    <template v-else>
      <!-- ==================== УСЛУГИ ==================== -->
      <div v-if="activeTab === 'services'" class="admin-grid">
        <div class="panel form">
          <div class="form-head">
            <h3>{{ editingServiceId ? 'Редактирование услуги' : 'Новая услуга' }}</h3>
            <button v-if="editingServiceId" class="btn btn-sm" @click="cancelEditService">Отмена</button>
          </div>
          
          <label class="field">Название <input v-model="newService.name" class="input" /></label>
          <div class="form-row">
            <label class="field">Длительность (мин) <input v-model.number="newService.duration" type="number" class="input" /></label>
            <label class="field">Цена (руб) <input v-model.number="newService.price" type="number" class="input" /></label>
          </div>
          <label class="field">Описание <textarea v-model="newService.description" class="input" rows="3"></textarea></label>
          
          <label class="field">
            Картинка услуги
            <input type="file" accept="image/jpeg, image/png, image/webp" class="input" @change="onImageChange" :disabled="isUploading" />
            <span v-if="isUploading" class="muted text-sm mt-1">Загрузка...</span>
            <img :src="newService.image || '/uploads/images/Default_Service.png'" alt="" class="image-preview" @error="onServiceImageError" />
          </label>

          <button class="btn btn-primary" :disabled="isAddingService || isUploading" @click="saveService">
            {{ isAddingService ? 'Сохранение...' : (editingServiceId ? 'Сохранить изменения' : 'Добавить') }}
          </button>
        </div>

        <div class="panel table-wrap">
          <table class="table">
            <thead><tr><th>Название</th><th class="num">Цена</th><th class="num">Длит.</th><th>Действия</th></tr></thead>
            <tbody>
              <tr v-for="s in services" :key="s.id">
                <td>{{ s.name }}</td>
                <td class="num">{{ formatPrice(s.price) }}</td>
                <td class="num">{{ s.duration }} мин.</td>
                <td class="table-actions">
                  <button class="btn btn-sm" @click="editService(s)">Изменить</button>
                  <button class="btn btn-sm btn-danger" @click="removeService(s.id)">Удалить</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- ==================== МАСТЕРА ==================== -->
      <div v-if="activeTab === 'masters'" class="admin-grid">
        <div class="panel form">
          <div class="form-head">
            <h3>{{ editingMasterId ? 'Изменение услуг мастера' : 'Назначить мастера' }}</h3>
            <button v-if="editingMasterId" class="btn btn-sm" @click="cancelEditMaster">Отмена</button>
          </div>

          <label class="field">Пользователь
            <select v-model="newMaster.user_id" class="input" :disabled="!!editingMasterId">
              <option value="" disabled>-- Выберите пользователя --</option>
              <option v-for="u in availableUsers" :key="u.id" :value="u.id">{{ u.name }} ({{ u.username }})</option>
            </select>
          </label>
          
          <div class="field">
            Услуги мастера:
            <div class="checklist">
              <label v-for="s in services" :key="s.id" class="checklist-item">
                <input type="checkbox" :value="s.id" v-model="newMaster.service_ids" />
                {{ s.name }}
              </label>
            </div>
          </div>

          <button class="btn btn-primary" :disabled="isAddingMaster" @click="saveMaster">
            {{ isAddingMaster ? 'Сохранение...' : (editingMasterId ? 'Сохранить услуги' : 'Назначить') }}
          </button>
        </div>

        <div class="panel table-wrap">
          <table class="table">
            <thead><tr><th>Имя</th><th>Телефон</th><th>Услуги</th><th>Действия</th></tr></thead>
            <tbody>
              <tr v-for="m in masters" :key="m.id">
                <td>{{ m.user?.name }}</td>
                <td>{{ m.user?.phone || '—' }}</td>
                <td>
                  <span v-for="srv in m.services" :key="srv.id" class="badge badge-muted">{{ srv.name }}</span>
                </td>
                <td class="table-actions">
                  <button class="btn btn-sm" @click="editMaster(m)">Услуги</button>
                  <button class="btn btn-sm btn-danger" @click="removeMaster(m.id)">Удалить</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- ==================== ГРАФИКИ ==================== -->
      <div v-if="activeTab === 'schedules'" class="admin-grid">
        <div class="panel form">
          <h3>Добавить смену</h3>
          <label class="field">Мастер
            <select v-model="newSchedule.master_id" class="input">
              <option value="" disabled>-- Выберите мастера --</option>
              <option v-for="m in masters" :key="m.id" :value="m.id">{{ m.user?.name }}</option>
            </select>
          </label>
          <label class="field">Дата <input v-model="newSchedule.work_date" type="date" class="input" /></label>
          <div class="form-row">
            <label class="field">Начало <input v-model="newSchedule.start_time" type="time" step="1" class="input" /></label>
            <label class="field">Конец <input v-model="newSchedule.end_time" type="time" step="1" class="input" /></label>
          </div>
          <button class="btn btn-primary" :disabled="isAddingSchedule" @click="addSchedule">
            {{ isAddingSchedule ? 'Создание...' : 'Создать смену' }}
          </button>
        </div>

        <div class="panel table-wrap">
          <table class="table">
            <thead><tr><th>Мастер</th><th>Дата</th><th>Время</th><th>Действия</th></tr></thead>
            <tbody>
              <tr v-for="sch in schedules" :key="sch.id">
                <td>{{ masters.find(m => m.id === sch.master_id)?.user?.name }}</td>
                <td>{{ sch.work_date }}</td>
                <td>{{ sch.start_time.slice(0,5) }} - {{ sch.end_time.slice(0,5) }}</td>
                <td class="table-actions">
                  <button class="btn btn-sm btn-danger" @click="removeSchedule(sch.id)">Удалить</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>
  </div>
</template>
