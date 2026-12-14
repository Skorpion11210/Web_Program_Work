import http from './http'
import type { Appointment, AppointmentStatus } from '@/types/api'

// Создание записи (Клиент)
export async function createAppointment(data: { 
  master_id: number; 
  service_id: number; 
  start_time: string 
}): Promise<Appointment> {
  const response = await http.post<Appointment>('/appointments', data)
  return response.data
}

// Все записи (Админ)
export async function getAllAppointments(): Promise<Appointment[]> {
  const response = await http.get<Appointment[]>('/appointments')
  return response.data
}

// Мои записи (Клиент)
export async function getMyAppointments(): Promise<Appointment[]> {
  const response = await http.get<Appointment[]>('/appointments/my')
  return response.data
}

// Расписание мастера (Мастер)
export async function getMasterAppointments(): Promise<Appointment[]> {
  const response = await http.get<Appointment[]>('/appointments/master-schedule')
  return response.data
}

// Смена статуса (Клиент, Мастер, Админ)
export async function updateAppointmentStatus(id: number, status: AppointmentStatus): Promise<Appointment> {
  const response = await http.patch<Appointment>(`/appointments/${id}/status`, { status })
  return response.data
}

// Получить занятые слоты мастера на дату
export async function getMasterBusySlots(masterId: number, date: string): Promise<{ start_time: string; end_time: string }[]> {
  const response = await http.get<{ start_time: string; end_time: string }[]>(`/appointments/master/${masterId}/busy`, {
    params: { date }
  })
  return response.data
}