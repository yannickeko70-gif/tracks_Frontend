import api from './api'
import type { Departement } from '../models/academique'

// Valeurs saisies dans le formulaire du modal
export interface DepartementForm {
  nom_departement: string
  sigle_departement: string
  description_departement: string
  logo: File | null
}

// Laravel enveloppe chaque Resource dans une clé "data"
interface Enveloppe<T> {
  data: T
}

// Le logo est un fichier : on envoie du multipart/form-data et non du JSON
function versFormData(form: DepartementForm): FormData {
  const fd = new FormData()
  fd.append('nom_departement', form.nom_departement)
  fd.append('sigle_departement', form.sigle_departement)
  fd.append('description_departement', form.description_departement)
  if (form.logo) fd.append('logo_departement', form.logo)
  return fd
}

export async function listerDepartements(signal?: AbortSignal): Promise<Departement[]> {
  const res = await api.get<Enveloppe<Departement[]>>('/departements', { signal })
  return res.data.data
}

export async function creerDepartement(form: DepartementForm): Promise<Departement> {
  const res = await api.post<Enveloppe<Departement>>('/departements', versFormData(form))
  return res.data.data
}

export async function modifierDepartement(id: number, form: DepartementForm): Promise<Departement> {
  // PHP ne lit pas les fichiers envoyés en PUT : on envoie un POST et Laravel
  // le traite comme un PUT grâce au champ caché _method (method spoofing)
  const fd = versFormData(form)
  fd.append('_method', 'PUT')
  const res = await api.post<Enveloppe<Departement>>(`/departements/${id}`, fd)
  return res.data.data
}

export async function supprimerDepartement(id: number): Promise<void> {
  await api.delete(`/departements/${id}`)
}
