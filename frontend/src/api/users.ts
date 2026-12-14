import http from './http'
import type { User, Role } from '@/types/api'

export async function getUsers(): Promise<User[]> {
  const response = await http.get<User[]>('/users')
  return response.data
}

export async function updateUserRole(id: number, role: Role): Promise<User> {
  const response = await http.patch<User>(`/users/${id}/role`, { role })
  return response.data
}