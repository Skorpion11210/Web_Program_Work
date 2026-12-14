import http from './http'
import type { Master } from '@/types/api'

export async function getMasters(): Promise<Master[]> {
  const response = await http.get<Master[]>('/masters')
  return response.data
}

export async function getMaster(id: number): Promise<Master> {
  const response = await http.get<Master>(`/masters/${id}`)
  return response.data
}

export async function createMaster(data: { user_id: number; service_ids: number[] }): Promise<Master> {
  const response = await http.post<Master>('/masters', data)
  return response.data
}

export async function updateMasterServices(id: number, serviceIds: number[]): Promise<Master> {
  const response = await http.patch<Master>(`/masters/${id}/services`, { service_ids: serviceIds })
  return response.data
}

export async function deleteMaster(id: number): Promise<void> {
  await http.delete(`/masters/${id}`)
}