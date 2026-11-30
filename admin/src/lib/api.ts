import axios, { AxiosError } from 'axios'
import { auth } from './firebase'

export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/$/, '')

/** Every request carries the admin's Firebase ID token; Spring Boot verifies it and checks the ADMIN role. */
export const api = axios.create({ baseURL: `${API_URL}/api`, timeout: 60000 })

api.interceptors.request.use(async (config) => {
  const user = auth.currentUser
  if (user) config.headers.Authorization = `Bearer ${await user.getIdToken()}`
  return config
})

export function errorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    const data = error.response?.data as Record<string, unknown> | undefined
    if (data?.message) return String(data.message)
    if (data && typeof data === 'object') {
      const first = Object.values(data)[0]
      if (typeof first === 'string') return first
    }
    if (error.code === 'ECONNABORTED') return 'Server is waking up, please retry in a few seconds'
    if (!error.response) return 'Cannot reach the server'
  }
  return error instanceof Error ? error.message : 'Something went wrong'
}
