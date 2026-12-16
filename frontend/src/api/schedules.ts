import http from './http'
import type { Schedule } from '@/types/api'

export async function getMasterSchedule(masterId: number): Promise<Schedule[]> {
  const response = await http.get<Schedule[]>(`/schedules/master/${masterId}`)
  return response.data
}

// Для авторизованного мастера (по токену)
export async function getMySchedule(): Promise<Schedule[]> {
  const response = await http.get<Schedule[]>('/schedules/my')
  return response.data
}

export async function getAllSchedules(): Promise<Schedule[]> {
  const response = await http.get<Schedule[]>('/schedules')
  return response.data
}

export async function createSchedule(data: Omit<Schedule, 'id'>): Promise<Schedule> {
  const response = await http.post<Schedule>('/schedules', data)
  return response.data
}

export async function deleteSchedule(id: number): Promise<void> {
  await http.delete(`/schedules/${id}`)
}