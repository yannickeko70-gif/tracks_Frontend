import axios from 'axios'

// Instance axios unique pour tout le projet : l'URL de base vient du fichier .env
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000/api',
  headers: { Accept: 'application/json' }, // Laravel répond en JSON (y compris les erreurs 401 et 422)
})

export const CLE_JETON = 'tracks_jeton'

// AVANT chaque requête : on ajoute le jeton s'il existe
api.interceptors.request.use((config) => {
  const jeton = localStorage.getItem(CLE_JETON)
  if (jeton) config.headers.Authorization = `Bearer ${jeton}`
  return config
})

// APRÈS chaque réponse : un 401 signifie jeton absent, expiré ou révoqué → on l'oublie
api.interceptors.response.use(
  (reponse) => reponse,
  (erreur) => {
    if (axios.isAxiosError(erreur) && erreur.response?.status === 401) {
      localStorage.removeItem(CLE_JETON)
    }
    return Promise.reject(erreur)
  },
)

export type ErreursValidation = Record<string, string[]>

export interface ErreurApi {
  message: string
  erreurs: ErreursValidation // erreurs par champ renvoyées par Laravel (statut 422)
}

// Transforme n'importe quelle erreur axios en { message, erreurs } facile à afficher
export function lireErreurApi(err: unknown): ErreurApi {
  if (axios.isAxiosError(err)) {
    if (!err.response) {
      return { message: 'Serveur injoignable : vérifiez que « php artisan serve » est lancé.', erreurs: {} }
    }
    const data = err.response.data as { message?: string; errors?: ErreursValidation } | undefined
    // 401 renvoyé par le middleware auth (jeton absent / expiré) : message plus clair
    if (err.response.status === 401 && data?.message === 'Unauthenticated.') {
      return { message: 'Vous devez être connecté pour effectuer cette action.', erreurs: {} }
    }
    return { message: data?.message ?? `Erreur ${err.response.status}`, erreurs: data?.errors ?? {} }
  }
  return { message: 'Erreur inattendue.', erreurs: {} }
}

export default api
