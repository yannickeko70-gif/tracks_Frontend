import { useEffect, useMemo, useState } from 'react'
import type { Filiere, Niveau as NiveauModel } from '../../models/academique'
import { filiereService, niveauService, type NiveauForm } from '../../services/academiqueServices'
import { useCrud } from '../../hooks/useCrud'
import { Champ, ConfirmationSuppression, EnTeteCrud, EtatListe, MessageSucces, ModalFormulaire } from './ui'
import { classeBoutonModifier, classeBoutonSupprimer, classeChamp } from './styles'

const FORM_VIDE: NiveauForm = { libelle_niveau: '', filieres: [] }

const cleNiveau = (n: NiveauModel) => n.id_niveau
const trierNiveaux = (a: NiveauModel, b: NiveauModel) => a.libelle_niveau.localeCompare(b.libelle_niveau, 'fr')

export default function Niveau() {
  const crud = useCrud(niveauService, cleNiveau, trierNiveaux)
  const { erreurs } = crud

  const [recherche, setRecherche] = useState('')
  const [filieres, setFilieres] = useState<Filiere[]>([]) // cases à cocher du formulaire
  const [formOuvert, setFormOuvert] = useState(false)
  const [enEdition, setEnEdition] = useState<NiveauModel | null>(null)
  const [form, setForm] = useState<NiveauForm>(FORM_VIDE)
  const [aSupprimer, setASupprimer] = useState<NiveauModel | null>(null)

  useEffect(() => {
    const controleur = new AbortController()
    filiereService
      .lister(controleur.signal)
      .then((data) => setFilieres(data))
      .catch(() => {})
    return () => controleur.abort()
  }, [])

  const resultats = useMemo(() => {
    const q = recherche.trim().toLowerCase()
    if (!q) return crud.elements
    return crud.elements.filter((n) => n.libelle_niveau.toLowerCase().includes(q))
  }, [crud.elements, recherche])

  // Coche / décoche une filière : on ajoute ou on retire son code du tableau
  const basculerFiliere = (code: string) => {
    setForm((f) => ({
      ...f,
      filieres: f.filieres.includes(code) ? f.filieres.filter((c) => c !== code) : [...f.filieres, code],
    }))
  }

  const ouvrirAjout = () => {
    setEnEdition(null)
    setForm(FORM_VIDE)
    crud.effacerErreurs()
    setFormOuvert(true)
  }

  const ouvrirModification = (n: NiveauModel) => {
    setEnEdition(n)
    setForm({ libelle_niveau: n.libelle_niveau, filieres: (n.filieres ?? []).map((f) => f.code_filiere) })
    crud.effacerErreurs()
    setFormOuvert(true)
  }

  const enregistrer = async () => {
    const ok = enEdition
      ? await crud.modifier(enEdition.id_niveau, form, (n) => `Niveau « ${n.libelle_niveau} » modifié avec succès.`)
      : await crud.creer(form, (n) => `Niveau « ${n.libelle_niveau} » ajouté avec succès.`)
    if (ok) setFormOuvert(false)
  }

  const ouvrirSuppression = (n: NiveauModel) => {
    crud.effacerErreurs()
    setASupprimer(n)
  }

  const confirmerSuppression = async () => {
    if (!aSupprimer) return
    const ok = await crud.supprimer(aSupprimer, `Niveau « ${aSupprimer.libelle_niveau} » supprimé.`)
    if (ok) setASupprimer(null)
  }

  const fermer = (fermeture: () => void) => () => {
    if (!crud.envoiEnCours) fermeture()
  }

  return (
    <section className="mx-auto max-w-6xl p-6">
      <EnTeteCrud
        titre="Niveaux"
        nombre={resultats.length}
        recherche={recherche}
        onRecherche={setRecherche}
        placeholder="Rechercher un niveau…"
        libelleAjout="Ajouter un niveau"
        onAjouter={ouvrirAjout}
      />

      <MessageSucces message={crud.succes} />

      <EtatListe chargement={crud.chargement} erreur={crud.erreurChargement} vide={resultats.length === 0} libelle="niveaux">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Libellé</th>
              <th className="px-4 py-3">Filières</th>
              <th className="px-4 py-3 text-center">Classes</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {resultats.map((n) => (
              <tr key={n.id_niveau} className="hover:bg-indigo-50/40">
                <td className="px-4 py-3 font-medium text-slate-800">{n.libelle_niveau}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {n.filieres?.length
                      ? n.filieres.map((f) => (
                          <span
                            key={f.code_filiere}
                            title={f.nom_filiere}
                            className="rounded-full bg-emerald-50 px-2 py-0.5 font-mono text-xs font-semibold text-emerald-700"
                          >
                            {f.code_filiere}
                          </span>
                        ))
                      : '—'}
                  </div>
                </td>
                <td className="px-4 py-3 text-center">{n.classes_count ?? '—'}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => ouvrirModification(n)} className={classeBoutonModifier}>
                      Modifier
                    </button>
                    <button type="button" onClick={() => ouvrirSuppression(n)} className={classeBoutonSupprimer}>
                      Supprimer
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </EtatListe>

      <ModalFormulaire
        ouvert={formOuvert}
        titre={enEdition ? `Modifier « ${enEdition.libelle_niveau} »` : 'Ajouter un niveau'}
        idFormulaire="form-niveau"
        libelleValider={enEdition ? 'Enregistrer les modifications' : 'Ajouter'}
        envoiEnCours={crud.envoiEnCours}
        erreur={crud.erreurAction}
        onFermer={fermer(() => setFormOuvert(false))}
        onValider={enregistrer}
      >
        <Champ id="libelle_niveau" libelle="Libellé" obligatoire erreurs={erreurs.libelle_niveau} aide="ex. Licence 1, Master 2">
          <input
            id="libelle_niveau"
            value={form.libelle_niveau}
            onChange={(e) => setForm({ ...form, libelle_niveau: e.target.value })}
            maxLength={120}
            className={classeChamp(!!erreurs.libelle_niveau)}
          />
        </Champ>

        <fieldset>
          <legend className="mb-1 text-sm font-medium text-slate-700">
            Filières concernées <span className="font-normal text-slate-400">({form.filieres.length} cochée(s))</span>
          </legend>
          <div className="grid max-h-56 gap-1 overflow-y-auto rounded-lg border border-slate-200 p-2 sm:grid-cols-2">
            {filieres.map((f) => (
              <label key={f.code_filiere} className="flex items-center gap-2 rounded px-2 py-1 text-sm hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={form.filieres.includes(f.code_filiere)}
                  onChange={() => basculerFiliere(f.code_filiere)}
                  className="h-4 w-4 accent-indigo-600"
                />
                <span className="font-mono text-xs font-semibold text-emerald-700">{f.code_filiere}</span>
                <span className="truncate text-slate-700">{f.nom_filiere}</span>
              </label>
            ))}
            {filieres.length === 0 && <p className="p-2 text-sm text-slate-400">Aucune filière disponible.</p>}
          </div>
          {erreurs.filieres && <p className="mt-1 text-xs text-red-600">{erreurs.filieres[0]}</p>}
        </fieldset>
      </ModalFormulaire>

      <ConfirmationSuppression
        ouvert={aSupprimer !== null}
        description={
          <>
            le niveau <strong>{aSupprimer?.libelle_niveau}</strong> (ses liens avec les filières seront aussi retirés)
          </>
        }
        envoiEnCours={crud.envoiEnCours}
        erreur={crud.erreurAction}
        onAnnuler={fermer(() => setASupprimer(null))}
        onConfirmer={confirmerSuppression}
      />
    </section>
  )
}
