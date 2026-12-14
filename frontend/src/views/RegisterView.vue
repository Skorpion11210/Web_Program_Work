<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { getErrorMessage } from '@/utils/errors'
import { getRedirectPath } from '@/utils/redirect'
import type { RegisterData } from '@/types/api'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

// Состояние формы (поля приведены в соответствие с моделью User)
const form = reactive({
  username: '',
  password: '',
  passwordRepeat: '',
  name: '',
  phone: '',
  mail: ''
})

const loading = ref(false)
const error = ref('')
const submitted = ref(false)

// Валидация на клиенте
const errors = computed<Partial<Record<keyof typeof form, string>>>(() => {
  const e: Partial<Record<keyof typeof form, string>> = {}

  if (form.username.length < 3 || form.username.length > 50) {
    e.username = 'Логин должен быть от 3 до 50 символов'
  }
  if (form.password.length < 6) {
    e.password = 'Пароль должен содержать не менее 6 символов'
  }
  if (form.password !== form.passwordRepeat) {
    e.passwordRepeat = 'Пароли не совпадают'
  }
  if (!form.name) {
    e.name = 'Укажите ваше имя или ФИО'
  } else if (form.name.length > 100) {
    e.name = 'Имя не более 100 символов'
  }

  return e
})

async function submit() {
  submitted.value = true
  error.value = ''

  if (Object.keys(errors.value).length > 0) {
    return
  }

  loading.value = true
  try {
    const data: RegisterData = {
      username: form.username,
      password: form.password,
      name: form.name.trim(),
    }
    
    // Добавляем необязательные поля, только если они заполнены
    if (form.phone.trim()) data.phone = form.phone.trim()
    if (form.mail.trim()) data.mail = form.mail.trim()

    await auth.register(data)
    router.push(getRedirectPath(route))
  } catch (e) {
    error.value = getErrorMessage(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="page container auth-page">
    <form class="panel form" @submit.prevent="submit">
      <h1>Регистрация</h1>
      
      <p v-if="error" class="alert alert-error">{{ error }}</p>

      <label class="field">
        Логин
        <input
          v-model.trim="form.username"
          class="input"
          :class="{ invalid: submitted && errors.username }"
          autocomplete="username"
        />
        <span v-if="submitted && errors.username" class="field-error">{{ errors.username }}</span>
      </label>

      <div class="form-row">
        <label class="field">
          Пароль
          <input
            v-model="form.password"
            class="input"
            :class="{ invalid: submitted && errors.password }"
            type="password"
            autocomplete="new-password"
          />
          <span v-if="submitted && errors.password" class="field-error">{{ errors.password }}</span>
        </label>

        <label class="field">
          Повтор пароля
          <input
            v-model="form.passwordRepeat"
            class="input"
            :class="{ invalid: submitted && errors.passwordRepeat }"
            type="password"
            autocomplete="new-password"
          />
          <span v-if="submitted && errors.passwordRepeat" class="field-error">{{ errors.passwordRepeat }}</span>
        </label>
      </div>

      <!-- Вместо Фамилии/Имени/Отчества теперь одно поле Имя/ФИО -->
      <label class="field">
        ФИО
        <input
          v-model.trim="form.name"
          class="input"
          :class="{ invalid: submitted && errors.name }"
          placeholder="Иванов Иван Иванович"
        />
        <span v-if="submitted && errors.name" class="field-error">{{ errors.name }}</span>
      </label>

      <div class="form-row">
        <label class="field">
          Телефон (необязательно)
          <input v-model.trim="form.phone" class="input" type="tel" placeholder="+7..." />
        </label>

        <label class="field">
          Email (необязательно)
          <input v-model.trim="form.mail" class="input" type="email" placeholder="mail@example.com" />
        </label>
      </div>

      <button class="btn btn-primary" type="submit" :disabled="loading">
        {{ loading ? 'Регистрация…' : 'Зарегистрироваться' }}
      </button>

      <p class="muted">
        Уже есть аккаунт? 
        <RouterLink :to="{ name: 'login', query: route.query }">Войдите</RouterLink>
      </p>
    </form>
  </div>
</template>