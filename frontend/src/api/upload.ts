import http from './http'

export async function uploadImage(file: File): Promise<string> {
  const formData = new FormData()
  formData.append('file', file) 
  
  const response = await http.post<{ url: string }>('/upload/image', formData)
  return response.data.url
}