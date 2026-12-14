<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
</script>

<template>
  <div class="page container">
    <template v-if="!auth.isAuthenticated || auth.hasRole('client')">
      <section class="hero panel">
        <h1>Добро пожаловать в Салон Красоты</h1>
        <p class="muted">Профессиональный уход, удобная запись онлайн и лучшие мастера города.</p>
        <div class="actions actions-wide">
          <RouterLink to="/services" class="btn btn-primary">Наши услуги</RouterLink>
          <RouterLink to="/masters" class="btn">Выбрать мастера</RouterLink>
        </div>
      </section>

      <h2>Почему выбирают нас?</h2>
      <div class="grid">
        <div class="panel">
          <h3>Удобная запись</h3>
          <p class="muted">Выбирайте мастера и время, которое вам подходит. Мы следим, чтобы записи не пересекались.</p>
        </div>
        <div class="panel">
          <h3>Опытные мастера</h3>
          <p class="muted">В нашей команде только профессионалы с многолетним опытом работы.</p>
        </div>
        <div class="panel">
          <h3>Честные цены</h3>
          <p class="muted">Никаких скрытых доплат. Вы всегда знаете точную стоимость услуги заранее.</p>
        </div>
      </div>
    </template>

    <template v-else-if="auth.hasRole('master')">
      <section class="hero panel">
        <h1>Здравствуйте, {{ auth.user?.name }}!</h1>
        <p class="muted">Это ваш рабочий кабинет. Здесь вы можете просмотреть свое расписание на ближайшие дни, а также отметить приход клиентов.</p>
        <RouterLink to="/master-schedule" class="btn btn-primary">Перейти к расписанию</RouterLink>
      </section>
    </template>

    <template v-else-if="auth.hasRole('admin')">
      <section class="hero panel">
        <h1>Панель управления</h1>
        <p class="muted">Добро пожаловать в систему управления салоном. У вас есть полный доступ к услугам, мастерам и записям клиентов.</p>
        <RouterLink to="/admin" class="btn btn-primary">Перейти в админ-панель</RouterLink>
      </section>
    </template>
  </div>
</template>