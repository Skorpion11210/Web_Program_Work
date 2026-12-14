import http from './http'
import type { Service } from '@/types/api'

export async function getServices(): Promise<Service[]> {
  const response = await http.get<Service[]>('/services')
  return response.data
}

export async function getService(id: number): Promise<Service> {
  const response = await http.get<Service>(`/services/${id}`)
  return response.data
}

export async function createService(data: Partial<Service>): Promise<Service> {
  const response = await http.post<Service>('/services', data)
  return response.data
}

export async function updateService(id: number, data: Partial<Service>): Promise<Service> {
  const response = await http.patch<Service>(`/services/${id}`, data)
  return response.data
}

export async function deleteService(id: number): Promise<void> {
  await http.delete(`/services/${id}`)
}