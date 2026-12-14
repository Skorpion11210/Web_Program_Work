import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import * as authApi from '@/api/auth'
import type { RegisterData, Role, User } from '@/types/api'

const TOKEN_KEY = 'token'

// Хранилище (store) Pinia: данные о пользователе, доступные из любого компонента
export const useAuthStore = defineStore('auth', () => {
  // ----- Состояние (state) -----
  const token = ref<string | null>(localStorage.getItem(TOKEN_KEY))
  const user = ref<User | null>(null)

  // ----- Вычисляемые значения (getters) -----
  const isAuthenticated = computed(() => Boolean(token.value))
  const fullName = computed(() => user.value?.name || '')

  // Есть ли у пользователя одна из ролей: hasRole('Администратор', 'Продавец')
  function hasRole(...roles: Role[]): boolean {
    return user.value !== null && roles.includes(user.value.role)
  }

  // ----- Действия (actions) -----
  function setToken(value: string | null) {
    token.value = value
    if (value) {
      localStorage.setItem(TOKEN_KEY, value)
    } else {
      localStorage.removeItem(TOKEN_KEY)
    }
  }

  async function fetchProfile() {
    user.value = await authApi.getProfile()
  }

  async function login(username: string, password: string) {
    const data = await authApi.login(username, password)
    setToken(data.access_token)
    await fetchProfile()
  }

  async function register(data: RegisterData) {
    await authApi.register(data)
    await login(data.username, data.password)
  }

  async function updateProfile(data: { name?: string; phone?: string; mail?: string; avatar?: string | null }) {
    const updatedUser = await authApi.updateProfile(data)
    user.value = updatedUser
  }

  function logout() {
    setToken(null)
    user.value = null
  }

  // Первая загрузка профиля при открытии сайта (если токен сохранён).
  // Promise запоминается, чтобы профиль запрашивался один раз
  let initPromise: Promise<void> | null = null

  function init(): Promise<void> {
    if (!initPromise) {
      initPromise = token.value ? fetchProfile().catch(logout) : Promise.resolve()
    }
    return initPromise
  }

  return {
    token,
    user,
    isAuthenticated,
    fullName,
    hasRole,
    login,
    register,
    logout,
    fetchProfile,
    init,
    updateProfile,
  }
})