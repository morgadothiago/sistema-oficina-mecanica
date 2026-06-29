import axios from 'axios'
import { supabase } from '../lib/supabase'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
})

api.interceptors.request.use(async (config) => {
  const { data: { session } } = await supabase.auth.getSession()
  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 402) {
      window.location.href = '/trial-expirado'
      return Promise.reject(error)
    }
    if (error.response?.status === 401) {
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export function extrairErro(e: unknown): string {
  const data = (e as any)?.response?.data
  const err = data?.error
  if (typeof err === 'string') return err
  if (err?.fieldErrors) {
    return Object.values(err.fieldErrors).flat().join('. ')
  }
  if (err?.formErrors?.length) return err.formErrors.join('. ')
  return 'Erro inesperado'
}
