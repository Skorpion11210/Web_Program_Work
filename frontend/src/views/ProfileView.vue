<script setup lang="ts">
import { reactive, ref, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { getErrorMessage } from '@/utils/errors'
import { uploadImage } from '@/api/upload' 

const auth = useAuthStore()
const router = useRouter()

const isEditing = ref(false)
const loading = ref(false)
const isUploading = ref(false) 
const error = ref('')
const success = ref('')

const form = reactive({
  name: auth.user?.name || '',
  phone: auth.user?.phone || '',
  mail: auth.user?.mail || '',
  avatar: auth.user?.avatar || null, 
})

// Храним сам файл в памяти, чтобы отправить его при сохранении
const selectedFile = ref<File | null>(null)

function logout() {
  auth.logout()
  router.push('/')
}

function startEdit() {
  form.name = auth.user?.name || ''
  form.phone = auth.user?.phone || ''
  form.mail = auth.user?.mail || ''
  form.avatar = auth.user?.avatar || null
  selectedFile.value = null // Сбрасываем выбранный файл
  isEditing.value = true
  error.value = ''
  success.value = ''
}

// Теперь мы НЕ загружаем файл на сервер, а делаем локальный предпросмотр
function onAvatarChange(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return

  if (form.avatar && form.avatar.startsWith('blob:')) {
    URL.revokeObjectURL(form.avatar)
  }

  selectedFile.value = file // Запоминаем файл в памяти
  form.avatar = URL.createObjectURL(file) // Создаем временную blob-ссылку для превью
}

function removeAvatar() {
  if (form.avatar && form.avatar.startsWith('blob:')) {
    URL.revokeObjectURL(form.avatar)
  }
  form.avatar = null
  selectedFile.value = null
}

async function save() {
  if (!form.name.trim()) {
    error.value = 'Имя не может быть пустым'
    return
  }

  loading.value = true
  error.value = ''
  try {
    let finalAvatarUrl = form.avatar

    // Если пользователь выбрал новый файл, загружаем его на сервер ТОЛЬКО СЕЙЧАС
    if (selectedFile.value) {
      isUploading.value = true
      finalAvatarUrl = await uploadImage(selectedFile.value)
      isUploading.value = false
    }

    await auth.updateProfile({
      name: form.name.trim(),
      phone: form.phone.trim() || undefined,
      mail: form.mail.trim() || undefined,
      avatar: finalAvatarUrl, // Передаем либо старую ссылку, либо новую, либо null
    })
    
    isEditing.value = false
    success.value = 'Профиль успешно обновлен!'
    selectedFile.value = null // Очищаем память
  } catch (e) {
    error.value = getErrorMessage(e)
  } finally {
    loading.value = false
    isUploading.value = false
  }
}

// Очистка памяти браузера при размонтировании компонента
onUnmounted(() => {
  if (form.avatar && form.avatar.startsWith('blob:')) {
    URL.revokeObjectURL(form.avatar)
  }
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
    <h1>Профиль</h1>
    
    <p v-if="error" class="alert alert-error">{{ error }}</p>
    <p v-if="success" class="alert alert-success">{{ success }}</p>

    <div v-if="auth.user" class="panel profile">
      
      <!-- РЕЖИМ ПРОСМОТРА -->
      <template v-if="!isEditing">
        <img 
          :src="auth.user.avatar || '/uploads/images/Default_Avatar.png'" 
          alt="" 
          class="avatar avatar-lg" 
          @error="onImageError"
        />
        
        <dl class="profile-data">
          <dt>Логин</dt>
          <dd>{{ auth.user.username }}</dd>
          <dt>ФИО</dt>
          <dd>{{ auth.user.name || 'Не указано' }}</dd>
          <dt>Телефон</dt>
          <dd>{{ auth.user.phone || 'Не указан' }}</dd>
          <dt>Email</dt>
          <dd>{{ auth.user.mail || 'Не указан' }}</dd>
          <dt>Роль</dt>
          <dd>{{ auth.user.role }}</dd>
        </dl>
        
        <div class="actions">
          <button class="btn btn-primary" type="button" @click="startEdit">Редактировать</button>
          <button class="btn" type="button" @click="logout">Выйти</button>
        </div>
      </template>

      <!-- РЕЖИМ РЕДАКТИРОВАНИЯ -->
      <form v-else class="form" @submit.prevent="save">
        <h3>Редактирование профиля</h3>
        
        <label class="field">
          Фото профиля
          <div class="avatar-field">
            <img 
              :src="form.avatar || '/uploads/images/Default_Avatar.png'" 
              alt="" 
              class="avatar avatar-sm" 
              @error="onImageError"
            />
            
            <div class="avatar-controls">
              <input type="file" accept="image/jpeg, image/png, image/webp" @change="onAvatarChange" :disabled="loading" />
              
              <!-- КНОПКА УДАЛЕНИЯ ФОТО -->
              <button 
                v-if="form.avatar" 
                type="button" 
                class="btn btn-sm btn-danger avatar-remove" 
                @click="removeAvatar"
                :disabled="loading"
              >
                Удалить фото
              </button>
            </div>
          </div>
        </label>

        <label class="field">
          ФИО
          <input v-model="form.name" class="input" required />
        </label>
        
        <div class="form-row">
          <label class="field">
            Телефон
            <input v-model="form.phone" class="input" type="tel" placeholder="+7..." />
          </label>
          
          <label class="field">
            Email
            <input v-model="form.mail" class="input" type="email" placeholder="mail@example.com" />
          </label>
        </div>
        
        <div class="actions mt-16">
          <button class="btn btn-primary" type="submit" :disabled="loading">
            {{ loading ? (isUploading ? 'Загрузка фото...' : 'Сохранение...') : 'Сохранить' }}
          </button>
          <button class="btn" type="button" :disabled="loading" @click="isEditing = false">
            Отмена
          </button>
        </div>
      </form>
    </div>
  </div>
</template>