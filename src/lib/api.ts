import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1'
export const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3333'

const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
})

const isAdminArea = () =>
  typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')

// Le token envoyé dépend de la zone : le dashboard admin n'utilise QUE le token admin,
// le site et l'espace client n'utilisent QUE le token client (plus de mélange).
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = isAdminArea() ? localStorage.getItem('admin_token') : localStorage.getItem('auth_token')
    if (token) config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Session expirée : on nettoie et on renvoie vers la bonne page de connexion.
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (typeof window !== 'undefined' && error?.response?.status === 401) {
      const path = window.location.pathname
      if (path.startsWith('/admin') && path !== '/admin' && path !== '/admin/') {
        localStorage.removeItem('admin_token')
        localStorage.removeItem('admin_data')
        window.location.href = '/admin'
      } else if (path.startsWith('/compte')) {
        localStorage.removeItem('login_user')
        localStorage.removeItem('auth_token')
        window.location.href = `/login?redirect=${encodeURIComponent(path)}`
      }
    }
    return Promise.reject(error)
  }
)

export default api
