import api from './api'

export type Cle = string | number

// Les quatre opérations d'une ressource REST Laravel (apiResource)
export interface ServiceCrud<T, F> {
  lister: (signal?: AbortSignal) => Promise<T[]>
  creer: (donnees: F) => Promise<T>
  modifier: (cle: Cle, donnees: F) => Promise<T>
  supprimer: (cle: Cle) => Promise<void>
}

// Laravel enveloppe chaque Resource dans une clé "data"
interface Enveloppe<T> {
  data: T
}

// Fabrique un service pour n'importe quelle ressource : 'filieres', 'niveaux', 'classes'…
// (données envoyées en JSON : pas de fichier, donc un vrai PUT fonctionne)
export function creerServiceCrud<T, F>(ressource: string): ServiceCrud<T, F> {
  return {
    lister: async (signal) => (await api.get<Enveloppe<T[]>>(`/${ressource}`, { signal })).data.data,
    creer: async (donnees) => (await api.post<Enveloppe<T>>(`/${ressource}`, donnees)).data.data,
    modifier: async (cle, donnees) => (await api.put<Enveloppe<T>>(`/${ressource}/${cle}`, donnees)).data.data,
    supprimer: async (cle) => {
      await api.delete(`/${ressource}/${cle}`)
    },
  }
}
