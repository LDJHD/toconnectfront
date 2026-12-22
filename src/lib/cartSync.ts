import { panierService } from './services/panier'
import type { CartItem } from '@/store/reducers/cartSlice'

export function getCartSessionId(current?: string): string {
  let sid = (current || '').trim()
  if (typeof window === 'undefined') return sid
  if (!sid) sid = (localStorage.getItem('cart_session_id') || '').trim()
  if (!sid) {
    sid = 'sess_' + Date.now() + '_' + Math.random().toString(36).substring(2, 10)
  }
  localStorage.setItem('cart_session_id', sid)
  return sid
}

/**
 * Le panier affiché (Redux) est la source de vérité. Avant de créer une commande,
 * on reconstruit le panier serveur à l'identique : sinon les quantités modifiées
 * ou les articles retirés côté navigateur n'étaient pas pris en compte (bug corrigé).
 */
export async function syncCartToBackend(sessionId: string, items: CartItem[]) {
  try {
    await panierService.clear(sessionId)
  } catch {
    /* panier inexistant : rien à vider */
  }
  for (const item of items) {
    if (item.packId) {
      await panierService.addItem({ sessionId, packId: item.packId, quantite: item.quantity })
    } else {
      await panierService.addItem({ sessionId, articleId: item.id, quantite: item.quantity })
    }
  }
}
