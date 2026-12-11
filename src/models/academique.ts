//
export interface Departement {
  id_departement: number
  nom_departement: string
  description_departement: string | null
  sigle_departement: string | null
  logo_departement: string | null
  filieres_count?: number // renvoyé par l'API (withCount)
  created_at: string
}

export interface Filiere {
  code_filiere: string
  id_departement?: number // renvoyé par l'API
  departement?: Departement // présent si l'API a chargé la relation
  nom_filiere: string
  description_filiere: string | null
  duree_filiere: number
  created_at: string | null
}

export interface Niveau {
  id_niveau: number
  libelle_niveau: string
  filieres?: Filiere[] // filières où ce niveau existe (table filiere_niveau)
  classes_count?: number
  created_at: string | null
}

export interface Classe {
  code_classe: string
  id_niveau: number
  nbre_etudiant: number
  niveau?: Niveau // présent si l'API a chargé la relation
  created_at: string | null
}

export function formatDate(iso : string) : string{
    const d = new Date(iso)
    return Number.isNaN(d.getTime())
        ? iso
        : d.toLocaleDateString('fr-FR', {day : 'numeric', month : 'short', year : 'numeric' })
}
export interface anneeAcademique{
    id_annee : number
    libelle_annee_academique : string
    date_debut_annee_academique : string | null
    date_fin_annee_academique : string | null
    statut : string
    created_at : string | null
}
export interface classe{
    code_classe : number
    nb_etudiants : number
    id_niveau : number
    created_at : string | null
}
export interface ec{
    code_ec : string
    libelle_ec : string
    nbre_credit : number
    nbre_number : number
    description_ec : string | null
    heure_tp : number
    heure_td : number
    heure_tcm : number
    code_ue : string
    code_filiere : string
    created_at : string | null
}
export interface etd{
    id_edt : number
    date_debut : string | null
    date_fin : string | null
    statut : string
    code_classe : number
    created_at : string | null
}
export interface enseigner{
    id_user : number
    code_ec : string
    type_cours : string
    vol_attribue : number
    created_at : string | null
}
export interface evenement{
    id_eve : number
    libelle_eve : string
    date_debut : string | null
    date_fin : string | null
    code_filiere : string
    id_niveau : number
    created_at : string | null
}
export interface filiere_niveau{
    code_filiere : number
    id_niveau : number
    created_at : string | null
}
export interface inscription{
    id_inscription : number
    date_inscription : string | null
    statut_inscription : string
    id_user : number
    code_classe : number
    id_annee : number
    created_at : string | null
}
export interface niveau{
    id_niveau : number
    libelle_niveau : string
    created_at : string | null
}
export interface Notification {
    id_notif: number
    description: string
    motif: string | null
    date: string                  
    heure: string                 
    id_eve: number
    created_at: string | null
}
export interface NotificationUser {
    id_notif: number
    id_user: number
    created_at: string | null
}
export interface Permission {
    id_permission: number
    libelle_permission: string
    created_at: string | null
}
export interface Role {
    id_role: number
    libelle: string
    created_at: string | null
}
export interface RolePermission {
    id_role: number
    id_permission: number
    created_at: string | null
}
export interface Salle {
    id_salle: number
    libelle_salle: string
    nbre_place: number
    batiment: string | null
    created_at: string | null
}
export interface Seance {
    id_seance: number
    date: string                 
    libelle_seance: string
    statut: string                
    id_etd: number
    id_tranche: number
    id_salle: number
    id_user: number
    code_ec: string
    created_at: string | null
}
export interface Semestre {
    id_sem: number
    nbre_sem: number
    id_annee: number
    created_at: string | null
}
export interface Tranche {
    id_tranche: number
    heure_debut: string          
    heure_fin: string             
    libele_tranche: string        
    duree_tranche: number         
    created_at: string | null
}
export interface Ue {
    code_ue: string
    libelle_ue: string
    nbre_credit: number
    type_ue: string               
    code_filiere: string
    created_at: string | null
}
export interface Users {
    id_user: number
    name_user: string
    last_name_user: string
    email: string
    matricule: string
    phone_number: string | null
    date_of_birth: string | null  
    sexe: 'M' | 'F' | string      
    email_verified_at: string | null
    password: string
    remember_token: string | null
    id_departement: number
    created_at: string | null
}
export interface UserRole {
    id_role: number
    id_user: number
    created_at: string | null
}