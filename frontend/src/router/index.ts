import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import HomeView from '@/views/HomeView.vue'
import type { Role } from '@/types/api'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    requiresAuth?: boolean
    guestOnly?: boolean
    roles?: Role[]
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: { title: 'Главная' },
    },
    {
      path: '/services',
      name: 'services',
      component: () => import('@/views/ServicesView.vue'),
      meta: { title: 'Услуги' },
    },
    {
      path: '/masters',
      name: 'masters',
      component: () => import('@/views/MastersView.vue'),
      meta: { title: 'Мастера' },
    },
    {
      path: '/masters/:id(\\d+)',
      name: 'master-detail',
      component: () => import('@/views/MasterDetailView.vue'),
      props: (route) => ({ id: Number(route.params.id) }),
      meta: { title: 'Мастер' },
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
      meta: { title: 'Вход', guestOnly: true },
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('@/views/RegisterView.vue'),
      meta: { title: 'Регистрация', guestOnly: true },
    },
    {
      path: '/profile',
      name: 'profile',
      component: () => import('@/views/ProfileView.vue'),
      meta: { title: 'Профиль', requiresAuth: true },
    },
    
    // === Личный кабинет клиента ===
    {
      path: '/my-appointments',
      name: 'my-appointments',
      component: () => import('@/views/MyAppointmentsView.vue'),
      meta: { title: 'Мои записи', requiresAuth: true, roles: ['client'] },
    },

    // === Кабинет мастера ===
    {
      path: '/master-schedule',
      name: 'master-schedule',
      component: () => import('@/views/MasterScheduleView.vue'),
      meta: { title: 'Мое расписание', requiresAuth: true, roles: ['master'] },
    },

    // === Админ панель ===
    {
      path: '/admin',
      name: 'admin',
      component: () => import('@/views/AdminDashboardView.vue'),
      meta: { title: 'Админ-панель', requiresAuth: true, roles: ['admin'] },
    },
    
    {
      path: '/forbidden',
      name: 'forbidden',
      component: () => import('@/views/ForbiddenView.vue'),
      meta: { title: 'Доступ запрещён' },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/NotFoundView.vue'),
      meta: { title: 'Страница не найдена' },
    },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()
  await auth.init()

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (to.meta.guestOnly && auth.isAuthenticated) {
    return { name: 'home' }
  }
  
  // Проверка ролей
  if (to.meta.roles && to.meta.roles.length > 0) {
    const hasAccess = to.meta.roles.some((role) => auth.hasRole(role))
    if (!hasAccess) {
      return { name: 'forbidden' }
    }
  }
})

router.afterEach((to) => {
  if (to.meta.title) {
    document.title = `${to.meta.title} — Салон красоты`
  }
})

export default router