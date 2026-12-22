import api from '../api'

export const meService = {
  get() { return api.get('/me') },
  update(data: { nom?: string; telephone?: string }) { return api.put('/me', data) },
  abonnements() { return api.get('/me/abonnements') },
  commandes() { return api.get('/me/commandes') },
}
