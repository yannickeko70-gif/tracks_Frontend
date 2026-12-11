import type { Classe, Filiere, Niveau } from '../models/academique'
import { creerServiceCrud } from './crud'

// Valeurs saisies dans les formulaires (les nombres restent des chaînes tant qu'on tape)
export interface FiliereForm {
  code_filiere: string
  id_departement: string
  nom_filiere: string
  description_filiere: string
  duree_filiere: string
}

export interface NiveauForm {
  libelle_niveau: string
  filieres: string[] // codes des filières cochées
}

export interface ClasseForm {
  code_classe: string
  id_niveau: string
  nbre_etudiant: string
}

export const filiereService = creerServiceCrud<Filiere, FiliereForm>('filieres')
export const niveauService = creerServiceCrud<Niveau, NiveauForm>('niveaux')
export const classeService = creerServiceCrud<Classe, ClasseForm>('classes')
