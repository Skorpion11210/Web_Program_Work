import http from './http'
import type { Product } from '@/types/api'

// Загрузка изображения на сервер
export async function uploadImage(file: File): Promise<string> {
  const formData = new FormData()
  formData.append('file', file)
  const response = await http.post<{ url: string }>('/upload/image', formData)
  return response.data.url
}

export async function createProduct(data: Partial<Product>): Promise<Product> {
  const response = await http.post<Product>('/products', data)
  return response.data
}

export async function updateProduct(id: number, data: Partial<Product>): Promise<Product> {
  const response = await http.patch<Product>(`/products/${id}`, data)
  return response.data
}

export async function deleteProduct(id: number): Promise<void> {
  await http.delete(`/products/${id}`)
}