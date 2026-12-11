import type { ReactNode } from 'react'
import Modal from './Modal'

// ---------- En-tête d'un écran CRUD : titre, compteur, recherche, bouton d'ajout ----------
interface EnTeteCrudProps {
  titre: string
  nombre: number
  recherche: string
  onRecherche: (valeur: string) => void
  placeholder: string
  libelleAjout: string
  onAjouter: () => void
}

export function EnTeteCrud({ titre, nombre, recherche, onRecherche, placeholder, libelleAjout, onAjouter }: EnTeteCrudProps) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <h2 className="text-2xl font-bold text-slate-800">
        {titre} <span className="text-base font-normal text-slate-400">({nombre})</span>
      </h2>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="search"
          value={recherche}
          onChange={(e) => onRecherche(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 sm:w-64"
        />
        <button
          type="button"
          onClick={onAjouter}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          + {libelleAjout}
        </button>
      </div>
    </div>
  )
}

// ---------- Messages et états de la liste ----------
export function MessageSucces({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <p role="status" className="mb-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
      {message}
    </p>
  )
}

interface EtatListeProps {
  chargement: boolean
  erreur: string | null
  vide: boolean
  libelle: string // ex. "filières"
  children: ReactNode // le tableau, affiché seulement s'il y a des données
}

export function EtatListe({ chargement, erreur, vide, libelle, children }: EtatListeProps) {
  if (chargement) return <p className="py-10 text-center text-slate-500">Chargement des {libelle}…</p>
  if (erreur) return <p className="rounded-lg bg-red-50 p-4 text-center text-red-700">{erreur}</p>
  if (vide) return <p className="py-10 text-center text-slate-500">Aucun élément trouvé.</p>
  return <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">{children}</div>
}

// ---------- Champ de formulaire : libellé + contrôle + erreur Laravel ----------
interface ChampProps {
  id: string
  libelle: string
  obligatoire?: boolean
  erreurs?: string[]
  aide?: string
  children: ReactNode
}

export function Champ({ id, libelle, obligatoire = false, erreurs, aide, children }: ChampProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-700">
        {libelle} {obligatoire && <span className="text-red-500">*</span>}
      </label>
      {children}
      {aide && <p className="mt-1 text-xs text-slate-400">{aide}</p>}
      {erreurs?.length ? <p className="mt-1 text-xs text-red-600">{erreurs[0]}</p> : null}
    </div>
  )
}

// ---------- Modal contenant un formulaire (ajout / modification) ----------
interface ModalFormulaireProps {
  ouvert: boolean
  titre: string
  idFormulaire: string
  libelleValider: string
  envoiEnCours: boolean
  erreur: string | null
  onFermer: () => void
  onValider: () => void
  children: ReactNode
}

export function ModalFormulaire({
  ouvert,
  titre,
  idFormulaire,
  libelleValider,
  envoiEnCours,
  erreur,
  onFermer,
  onValider,
  children,
}: ModalFormulaireProps) {
  return (
    <Modal
      ouvert={ouvert}
      titre={titre}
      onFermer={onFermer}
      pied={
        <>
          <button
            type="button"
            onClick={onFermer}
            disabled={envoiEnCours}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Annuler
          </button>
          <button
            type="submit"
            form={idFormulaire}
            disabled={envoiEnCours}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {envoiEnCours ? 'Enregistrement…' : libelleValider}
          </button>
        </>
      }
    >
      <form
        id={idFormulaire}
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault()
          onValider()
        }}
      >
        {erreur && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{erreur}</p>}
        {children}
      </form>
    </Modal>
  )
}

// ---------- Modal de confirmation de suppression ----------
interface ConfirmationSuppressionProps {
  ouvert: boolean
  description: ReactNode // ex. <>la filière <strong>GL</strong></>
  envoiEnCours: boolean
  erreur: string | null
  onAnnuler: () => void
  onConfirmer: () => void
}

export function ConfirmationSuppression({
  ouvert,
  description,
  envoiEnCours,
  erreur,
  onAnnuler,
  onConfirmer,
}: ConfirmationSuppressionProps) {
  return (
    <Modal
      ouvert={ouvert}
      titre="Confirmer la suppression"
      onFermer={onAnnuler}
      largeur="max-w-md"
      pied={
        <>
          <button
            type="button"
            onClick={onAnnuler}
            disabled={envoiEnCours}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={onConfirmer}
            disabled={envoiEnCours}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
          >
            {envoiEnCours ? 'Suppression…' : 'Supprimer définitivement'}
          </button>
        </>
      }
    >
      <p className="text-sm text-slate-700">
        Voulez-vous vraiment supprimer {description} ? Cette action est irréversible.
      </p>
      {erreur && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{erreur}</p>}
    </Modal>
  )
}
