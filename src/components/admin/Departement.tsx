import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { formatDate, type Departement as DepartementModel } from '../../models/academique'
import { lireErreurApi, type ErreursValidation } from '../../services/api'
import {
  creerDepartement,
  listerDepartements,
  modifierDepartement,
  supprimerDepartement,
  type DepartementForm,
} from '../../services/departementService'

import Modal from './Modal'

const FORM_VIDE: DepartementForm = {
  nom_departement: '',
  sigle_departement: '',
  description_departement: '',
  logo: null,
}

const trierParNom = (liste: DepartementModel[]) =>
  [...liste].sort((a, b) => a.nom_departement.localeCompare(b.nom_departement, 'fr'))

// Message d'erreur affiché sous un champ du formulaire
function ErreurChamp({ messages }: { messages?: string[] }) {
  if (!messages?.length) return null
  return <p className="mt-1 text-xs text-red-600">{messages[0]}</p>
}


// Logo du département, ou son sigle si le logo est absent / introuvable
function Logo({ departement }: { departement: DepartementModel }) {
  const [ko, setKo] = useState(false)
  if (departement.logo_departement && !ko) {
    return (
      <img
        src={departement.logo_departement}
        alt={`Logo ${departement.sigle_departement ?? departement.nom_departement}`}
        onError={() => setKo(true)}
        className="h-10 w-10 rounded-md object-contain"
      />
    )
  }
  return (
    <div className="flex h-10 w-10 items-center justify-center rounded-md bg-indigo-100 text-xs font-bold text-indigo-700">
      {departement.sigle_departement?.slice(0, 4) ?? '?'}
    </div>
  )
}

export default function Departement() {
  // --- Liste ---
  const [departements, setDepartements] = useState<DepartementModel[]>([])
  const [chargement, setChargement] = useState(true)
  const [erreurChargement, setErreurChargement] = useState<string | null>(null)
  const [recherche, setRecherche] = useState('')
  const [succes, setSucces] = useState<string | null>(null)

  // --- Modal ajout / modification (un seul modal pour les deux) ---
  const [formOuvert, setFormOuvert] = useState(false)
  const [enEdition, setEnEdition] = useState<DepartementModel | null>(null) // null = ajout
  const [form, setForm] = useState<DepartementForm>(FORM_VIDE)
  const [erreurs, setErreurs] = useState<ErreursValidation>({})
  const [erreurForm, setErreurForm] = useState<string | null>(null)
  const [envoiEnCours, setEnvoiEnCours] = useState(false)
  // --- Modal de confirmation de suppression ---
  const [aSupprimer, setASupprimer] = useState<DepartementModel | null>(null) // null = modal fermé
  const [erreurSuppression, setErreurSuppression] = useState<string | null>(null)


  // 1. Chargement initial de la liste (GET /api/departements)
  useEffect(() => {
    const controleur = new AbortController()

    listerDepartements(controleur.signal)
      .then((data) => setDepartements(data))
      .catch((err) => {
        if (!controleur.signal.aborted) setErreurChargement(lireErreurApi(err).message)
      })
      .finally(() => {
        if (!controleur.signal.aborted) setChargement(false)
      })

    return () => controleur.abort()
  }, [])

  const resultats = useMemo(() => {
    const q = recherche.trim().toLowerCase()
    if (!q) return departements
    return departements.filter(
      (d) => d.nom_departement.toLowerCase().includes(q) || d.sigle_departement?.toLowerCase().includes(q),
    )
  }, [departements, recherche])
  
  // Le message de succès disparaît après 4 secondes
  useEffect(() => {
    if (!succes) return
    const minuteur = setTimeout(() => setSucces(null), 4000)
    return () => clearTimeout(minuteur)
  }, [succes])

  // Aperçu de l'image choisie dans le formulaire (URL temporaire du navigateur)
  const apercuLogo = useMemo(() => (form.logo ? URL.createObjectURL(form.logo) : null), [form.logo])
  useEffect(() => {
    return () => {
      if (apercuLogo) URL.revokeObjectURL(apercuLogo)
    }
  }, [apercuLogo])

  const ouvrirAjout = () => {
    setEnEdition(null)
    setForm(FORM_VIDE)
    setErreurs({})
    setErreurForm(null)
    setFormOuvert(true)
  }

  const ouvrirModification = (d: DepartementModel) => {
    setEnEdition(d)
    // Le formulaire est pré-rempli avec les valeurs actuelles (null → chaîne vide)
    setForm({
      nom_departement: d.nom_departement,
      sigle_departement: d.sigle_departement ?? '',
      description_departement: d.description_departement ?? '',
      logo: null,
    })
    setErreurs({})
    setErreurForm(null)
    setFormOuvert(true)
  }


  const fermerForm = () => {
    if (!envoiEnCours) setFormOuvert(false)
  }

  // 2. Ajout (POST) ou modification (POST + _method=PUT)
  const enregistrer = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault() // pas de rechargement de la page
    setEnvoiEnCours(true)
    setErreurs({})
    setErreurForm(null)
    try {
        if (enEdition) {
            const maj = await modifierDepartement(enEdition.id_departement, form)
            // On remplace l'ancien département par la version renvoyée par Laravel
            setDepartements((liste) => trierParNom(liste.map((d) => (d.id_departement === maj.id_departement ? maj : d))))
            setSucces(`Département « ${maj.nom_departement} » modifié avec succès.`)
        } else {
            const cree = await creerDepartement(form)
            setDepartements((liste) => trierParNom([...liste, cree]))
            setSucces(`Département « ${cree.nom_departement} » ajouté avec succès.`)
        }
        setFormOuvert(false)
    } catch (err) {
      const { message, erreurs } = lireErreurApi(err)
      setErreurs(erreurs) // erreurs 422 affichées sous chaque champ
      // Bandeau rouge seulement pour les erreurs qui ne concernent pas un champ (serveur injoignable, 500…)
      setErreurForm(Object.keys(erreurs).length > 0 ? null : message)
    } finally {
      setEnvoiEnCours(false)
    }
  }

  const ouvrirSuppression = (d: DepartementModel) => {
    setErreurSuppression(null)
    setASupprimer(d)
  }

  const fermerSuppression = () => {
    if (!envoiEnCours) setASupprimer(null)
  }

  // 3. Suppression (DELETE /api/departements/{id}) après confirmation
  const confirmerSuppression = async () => {
    if (!aSupprimer) return
    setEnvoiEnCours(true)
    setErreurSuppression(null)
    try {
      await supprimerDepartement(aSupprimer.id_departement)
      setDepartements((liste) => liste.filter((d) => d.id_departement !== aSupprimer.id_departement))
      setSucces(`Département « ${aSupprimer.nom_departement} » supprimé.`)
      setASupprimer(null)
    } catch (err) {
      setErreurSuppression(lireErreurApi(err).message) // ex. 409 : filières rattachées
    } finally {
      setEnvoiEnCours(false)
    }
  }

  const classeChamp = (champ: string) =>
    `w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 ${
      erreurs[champ]
        ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
        : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-200'
    }`

  return (
    <section className="mx-auto max-w-6xl p-6">
      {/* En-tête : titre, recherche, bouton d'ajout */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl font-bold text-slate-800">
          Départements <span className="text-base font-normal text-slate-400">({resultats.length})</span>
        </h2>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="search"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Rechercher par nom ou sigle…"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 sm:w-64"
          />

          {/*Bouton Ajouter*/}
          <button
            type="button"
            onClick={ouvrirAjout}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            + Ajouter un département
          </button>
        </div>
      </div>

      {/*Message de succès*/}
      {succes && (
        <p role="status" className="mb-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
          {succes}
        </p>
      )}

      {chargement && <p className="py-10 text-center text-slate-500">Chargement des départements…</p>}

      {erreurChargement && <p className="rounded-lg bg-red-50 p-4 text-center text-red-700">{erreurChargement}</p>}

      {!chargement && !erreurChargement && resultats.length === 0 && (
        <p className="py-10 text-center text-slate-500">Aucun département trouvé.</p>
      )}

      {/* Tableau des départements */}
      {!chargement && !erreurChargement && resultats.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Logo</th>
                <th className="px-4 py-3">Sigle</th>
                <th className="px-4 py-3">Nom</th>
                <th className="hidden px-4 py-3 md:table-cell">Description</th>
                <th className="hidden px-4 py-3 text-center sm:table-cell">Filières</th>
                <th className="hidden px-4 py-3 lg:table-cell">Créé le</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {resultats.map((d) => (
                <tr key={d.id_departement} className="hover:bg-indigo-50/40">
                  <td className="px-4 py-3">
                    {/* key : on recrée le logo si l'URL change après une modification */}
                    <Logo key={d.logo_departement} departement={d} />
                  </td>
                  <td className="px-4 py-3 font-semibold text-indigo-700">{d.sigle_departement ?? '—'}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{d.nom_departement}</td>
                  <td className="hidden max-w-xs px-4 py-3 text-slate-600 md:table-cell">
                    <span className="line-clamp-2">{d.description_departement || '—'}</span>
                  </td>
                  <td className="hidden px-4 py-3 text-center sm:table-cell">{d.filieres_count ?? '—'}</td>
                  <td className="hidden px-4 py-3 whitespace-nowrap text-slate-500 lg:table-cell">
                    {formatDate(d.created_at)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      {/* Boutons Modifier */}
                      <button
                        type="button"
                        onClick={() => ouvrirModification(d)}
                        className="rounded-md border border-amber-300 px-3 py-1 text-xs font-medium text-amber-700 hover:bg-amber-50"
                      >
                        Modifier
                      </button>
                      {/* Bouton Supprimer */}
                      <button
                        type="button"
                        onClick={() => ouvrirSuppression(d)}
                        className="rounded-md border border-red-300 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                      >
                        Supprimer
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal ajout / modification  */}
      {/* ===== Modal ajout / modification ===== */}
      <Modal
        ouvert={formOuvert}
        titre={enEdition ? `Modifier « ${enEdition.nom_departement} »` : 'Ajouter un département'}
        onFermer={fermerForm}
        pied={
          <>
            <button
              type="button"
              onClick={fermerForm}
              disabled={envoiEnCours}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Annuler
            </button>
            {/* form="form-departement" relie ce bouton au formulaire situé dans le corps du modal */}
            <button
              type="submit"
              form="form-departement"
              disabled={envoiEnCours}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {envoiEnCours ? 'Enregistrement…' : enEdition ? 'Enregistrer les modifications' : 'Ajouter'}
            </button>
          </>
        }
      >
        <form id="form-departement" onSubmit={enregistrer} className="flex flex-col gap-4" noValidate>
          {erreurForm && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{erreurForm}</p>}

          <div>
            <label htmlFor="nom_departement" className="mb-1 block text-sm font-medium text-slate-700">
              Nom <span className="text-red-500">*</span>
            </label>
            <input
              id="nom_departement"
              value={form.nom_departement}
              onChange={(e) => setForm({ ...form, nom_departement: e.target.value })}
              maxLength={120}
              autoFocus
              className={classeChamp('nom_departement')}
            />
            <ErreurChamp messages={erreurs.nom_departement} />
          </div>

          <div>
            <label htmlFor="sigle_departement" className="mb-1 block text-sm font-medium text-slate-700">
              Sigle
            </label>
            <input
              id="sigle_departement"
              value={form.sigle_departement}
              onChange={(e) => setForm({ ...form, sigle_departement: e.target.value })}
              maxLength={20}
              placeholder="ex. GI"
              className={classeChamp('sigle_departement')}
            />
            <ErreurChamp messages={erreurs.sigle_departement} />
          </div>

          <div>
            <label htmlFor="description_departement" className="mb-1 block text-sm font-medium text-slate-700">
              Description
            </label>
            <textarea
              id="description_departement"
              value={form.description_departement}
              onChange={(e) => setForm({ ...form, description_departement: e.target.value })}
              maxLength={255}
              rows={3}
              className={classeChamp('description_departement')}
            />
            <ErreurChamp messages={erreurs.description_departement} />
          </div>

          <div>
            <label htmlFor="logo_departement" className="mb-1 block text-sm font-medium text-slate-700">
              Logo {enEdition && <span className="font-normal text-slate-400">(laisser vide pour conserver l'actuel)</span>}
            </label>
            <div className="flex items-center gap-3">
              {(apercuLogo ?? enEdition?.logo_departement) && ( 
                <img
                  src={apercuLogo ?? enEdition?.logo_departement ?? undefined}
                  alt="Aperçu du logo"
                  className="h-14 w-14 shrink-0 rounded-md border border-slate-200 object-contain"
                />
              )}
              <input
                id="logo_departement"
                type="file"
                accept="image/png,image/jpeg,image/gif,image/webp"
                onChange={(e) => setForm({ ...form, logo: e.target.files?.[0] ?? null })}
                className="w-full text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-indigo-700 hover:file:bg-indigo-100"
              />
            </div>
            <p className="mt-1 text-xs text-slate-400">JPG, PNG, GIF ou WEBP, 2 Mo maximum. Le sigle est obligatoire avec un logo.</p>
            <ErreurChamp messages={erreurs.logo_departement} />
          </div>
        </form>
      </Modal>

      {/* ===== Modal de confirmation de suppression ===== */}
      <Modal
        ouvert={aSupprimer !== null}
        titre="Confirmer la suppression"
        onFermer={fermerSuppression}
        largeur="max-w-md"
        pied={
          <>
            <button
              type="button"
              onClick={fermerSuppression}
              disabled={envoiEnCours}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={confirmerSuppression}
              disabled={envoiEnCours}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
            >
              {envoiEnCours ? 'Suppression…' : 'Supprimer définitivement'}
            </button>
          </>
        }
      >
        <p className="text-sm text-slate-700">
          Voulez-vous vraiment supprimer le département{' '}
          <strong>
            {aSupprimer?.nom_departement}
            {aSupprimer?.sigle_departement && ` (${aSupprimer.sigle_departement})`}
          </strong>{' '}
          ? Son logo sera aussi supprimé. Cette action est irréversible.
        </p>
        {erreurSuppression && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{erreurSuppression}</p>}
      </Modal>
    </section>
  )
}
