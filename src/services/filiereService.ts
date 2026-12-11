import api from './api'
import type { Filiere } from '../models/academique'

// Valeurs saisies dans le formulaire du modal
export interface FiliereForm {
  nom_filiere: string
  sigle_filiere: string
  description_filiere: string
  logo: File | null
}

// Laravel enveloppe chaque Resource dans une clé "data"
interface Enveloppe<T> {
  data: T
}

// Le logo est un fichier : on envoie du multipart/form-data et non du JSON
function versFormData(form: FiliereForm): FormData {
  const fd = new FormData()
  fd.append('nom_filiere', form.nom_filiere)
  fd.append('sigle_filiere', form.sigle_filiere)
  fd.append('description_filiere', form.description_filiere)
  return fd
}

export async function listerFilieres(signal?: AbortSignal): Promise<Filiere[]> {
  const res = await api.get<Enveloppe<Filiere[]>>('/filieres', { signal })
  return res.data.data
}

export async function creerFiliere(form: FiliereForm): Promise<Filiere> {
  const res = await api.post<Enveloppe<Filiere>>('/filieres', versFormData(form))
  return res.data.data
}

export async function modifierFiliere(id: number, form: FiliereForm): Promise<Filiere> {
  // PHP ne lit pas les fichiers envoyés en PUT : on envoie un POST et Laravel
  // le traite comme un PUT grâce au champ caché _method (method spoofing)
  const fd = versFormData(form)
  fd.append('_method', 'PUT')
  const res = await api.post<Enveloppe<Filiere>>(`/filieres/${id}`, fd)
  return res.data.data
}

export async function supprimerFiliere(id: number): Promise<void> {
  await api.delete(`/filieres/${id}`)
}
