import axios from 'axios'
import { config } from './config'
import { getToken, clearToken } from './token'

export const api = axios.create({
  baseURL: config.apiBaseUrl,
})

api.interceptors.request.use((req) => {
  const token = getToken()
  if (token) req.headers.Authorization = `Bearer ${token}`
  return req
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err?.response?.status
    if (status === 401) {
      clearToken()
      window.dispatchEvent(new CustomEvent('auth:expired'))
    }
    return Promise.reject(err)
  },
)

