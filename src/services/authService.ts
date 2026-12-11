import api, { CLE_JETON } from './api'

// Choisir le système de jetons : '/auth' pour Sanctum, '/jwt' pour JWT
const PREFIXE = '/auth'

export interface Utilisateur {
  id_user: number
  name_user: string
  last_name_user: string | null
  email: string
}

export async function connexion(email: string, password: string): Promise<void> {
  const res = await api.post<{ token: string }>(`${PREFIXE}/login`, { email, password })
  localStorage.setItem(CLE_JETON, res.data.token)
}

export async function utilisateurConnecte(): Promise<Utilisateur> {
  const res = await api.get<{ user: Utilisateur }>(`${PREFIXE}/me`)
  return res.data.user
}

export async function deconnexion(): Promise<void> {
  try {
    await api.post(`${PREFIXE}/logout`)
  } finally {
    localStorage.removeItem(CLE_JETON) // on oublie le jeton même si le serveur ne répond pas
  }
}

export function estConnecte(): boolean {
  return localStorage.getItem(CLE_JETON) !== null
}
