// ===== Общие типы =====
export type Role = 'admin' | 'client' | 'master'

export interface ApiError {
  statusCode: number
  message: string | string[]
  error?: string
}

// ===== Пользователи =====
export interface User {
  id: number
  username: string
  role: Role
  name: string
  phone: string | null
  mail: string | null
  avatar: string | null
}

export interface LoginResponse {
  access_token: string
}

export interface RegisterData {
  username: string
  password: string
  name: string
  phone?: string
  mail?: string
}

// ===== Услуги =====
export interface Service {
  id: number
  name: string
  duration: number // в минутах
  description: string | null
  price: number
  image: string | null
}

// ===== Мастера =====
export interface Master {
  id: number
  user_id: number
  user?: User // Подтягивается с бэкенда (имя, телефон)
  services?: Service[] // Услуги, которые делает мастер
}

// ===== График работы =====
export interface Schedule {
  id: number
  master_id: number
  work_date: string // YYYY-MM-DD
  start_time: string // HH:mm:ss
  end_time: string // HH:mm:ss
  master?: Master 
}

// ===== Записи =====
export type AppointmentStatus = 'active' | 'completed' | 'cancelled'

export interface Appointment {
  id: number
  master_id: number
  client_id: number
  service_id: number
  start_time: string // ISO 8601
  end_time: string   // ISO 8601
  status: AppointmentStatus
  
  // Вложенные объекты, которые приходят с бэкенда (include)
  master?: Master
  client?: User
  service?: Service
}