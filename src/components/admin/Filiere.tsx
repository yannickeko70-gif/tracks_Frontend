import { useEffect, useMemo, useState } from 'react'
import type { Departement, Filiere as FiliereModel } from '../../models/academique'
import { listerDepartements } from '../../services/departementService'
import { filiereService, type FiliereForm } from '../../services/academiqueServices'
import { useCrud } from '../../hooks/useCrud'
import { Champ, ConfirmationSuppression, EnTeteCrud, EtatListe, MessageSucces, ModalFormulaire } from './ui'
import { classeBoutonModifier, classeBoutonSupprimer, classeChamp } from './styles'

const FORM_VIDE: FiliereForm = {
  code_filiere: '',
  id_departement: '',
  nom_filiere: '',
  description_filiere: '',
  duree_filiere: '3',
}

// Fonctions définies HORS du composant : elles ne changent jamais (dépendances stables de useCrud)
const cleFiliere = (f: FiliereModel) => f.code_filiere
const trierFilieres = (a: FiliereModel, b: FiliereModel) => a.nom_filiere.localeCompare(b.nom_filiere, 'fr')

export default function Filiere() {
  const crud = useCrud(filiereService, cleFiliere, trierFilieres)
  const { erreurs } = crud

  const [recherche, setRecherche] = useState('')
  const [departements, setDepartements] = useState<Departement[]>([]) // pour la liste déroulante
  const [formOuvert, setFormOuvert] = useState(false)
  const [enEdition, setEnEdition] = useState<FiliereModel | null>(null) // null = ajout
  const [form, setForm] = useState<FiliereForm>(FORM_VIDE)
  const [aSupprimer, setASupprimer] = useState<FiliereModel | null>(null)

  // Départements proposés dans le formulaire
  useEffect(() => {
    const controleur = new AbortController()
    listerDepartements(controleur.signal)
      .then((data) => setDepartements(data))
      .catch(() => {}) // en cas d'échec, la liste reste vide : l'erreur 422 l'indiquera
    return () => controleur.abort()
  }, [])

  const resultats = useMemo(() => {
    const q = recherche.trim().toLowerCase()
    if (!q) return crud.elements
    return crud.elements.filter(
      (f) =>
        f.code_filiere.toLowerCase().includes(q) ||
        f.nom_filiere.toLowerCase().includes(q) ||
        f.departement?.sigle_departement?.toLowerCase().includes(q),
    )
  }, [crud.elements, recherche])

  const ouvrirAjout = () => {
    setEnEdition(null)
    setForm(FORM_VIDE)
    crud.effacerErreurs()
    setFormOuvert(true)
  }

  const ouvrirModification = (f: FiliereModel) => {
    setEnEdition(f)
    setForm({
      code_filiere: f.code_filiere,
      id_departement: String(f.id_departement ?? ''),
      nom_filiere: f.nom_filiere,
      description_filiere: f.description_filiere ?? '',
      duree_filiere: f.duree_filiere != null ? String(f.duree_filiere) : '',
    })
    crud.effacerErreurs()
    setFormOuvert(true)
  }

  const enregistrer = async () => {
    const ok = enEdition
      ? await crud.modifier(enEdition.code_filiere, form, (f) => `Filière « ${f.nom_filiere} » modifiée avec succès.`)
      : await crud.creer(form, (f) => `Filière « ${f.nom_filiere} » ajoutée avec succès.`)
    if (ok) setFormOuvert(false)
  }

  const ouvrirSuppression = (f: FiliereModel) => {
    crud.effacerErreurs()
    setASupprimer(f)
  }

  const confirmerSuppression = async () => {
    if (!aSupprimer) return
    const ok = await crud.supprimer(aSupprimer, `Filière « ${aSupprimer.nom_filiere} » supprimée.`)
    if (ok) setASupprimer(null)
  }

  const fermer = (fermeture: () => void) => () => {
    if (!crud.envoiEnCours) fermeture()
  }

  return (
    <section className="mx-auto max-w-6xl p-6">
      <EnTeteCrud
        titre="Filières"
        nombre={resultats.length}
        recherche={recherche}
        onRecherche={setRecherche}
        placeholder="Rechercher par code, nom ou département…"
        libelleAjout="Ajouter une filière"
        onAjouter={ouvrirAjout}
      />

      <MessageSucces message={crud.succes} />

      <EtatListe chargement={crud.chargement} erreur={crud.erreurChargement} vide={resultats.length === 0} libelle="filières">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Filière</th>
              <th className="px-4 py-3">Département</th>
              <th className="hidden px-4 py-3 md:table-cell">Description</th>
              <th className="px-4 py-3 text-center">Durée</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {resultats.map((f) => (
              <tr key={f.code_filiere} className="hover:bg-indigo-50/40">
                <td className="px-4 py-3 font-mono font-semibold text-emerald-700">{f.code_filiere}</td>
                <td className="px-4 py-3 font-medium text-slate-800">{f.nom_filiere}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                    {f.departement?.sigle_departement ?? f.departement?.nom_departement ?? '—'}
                  </span>
                </td>
                <td className="hidden max-w-xs px-4 py-3 text-slate-600 md:table-cell">
                  <span className="line-clamp-2">{f.description_filiere || '—'}</span>
                </td>
                <td className="px-4 py-3 text-center whitespace-nowrap">
                  {f.duree_filiere ? `${f.duree_filiere} an${f.duree_filiere > 1 ? 's' : ''}` : '—'}
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => ouvrirModification(f)} className={classeBoutonModifier}>
                      Modifier
                    </button>
                    <button type="button" onClick={() => ouvrirSuppression(f)} className={classeBoutonSupprimer}>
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
        titre={enEdition ? `Modifier « ${enEdition.nom_filiere} »` : 'Ajouter une filière'}
        idFormulaire="form-filiere"
        libelleValider={enEdition ? 'Enregistrer les modifications' : 'Ajouter'}
        envoiEnCours={crud.envoiEnCours}
        erreur={crud.erreurAction}
        onFermer={fermer(() => setFormOuvert(false))}
        onValider={enregistrer}
      >
        <Champ
          id="code_filiere"
          libelle="Code"
          obligatoire
          erreurs={erreurs.code_filiere}
          aide={enEdition ? 'Le code (clé primaire) ne peut pas être modifié.' : '10 caractères maximum, ex. GL'}
        >
          <input
            id="code_filiere"
            value={form.code_filiere}
            onChange={(e) => setForm({ ...form, code_filiere: e.target.value.toUpperCase() })}
            disabled={enEdition !== null}
            maxLength={10}
            className={classeChamp(!!erreurs.code_filiere)}
          />
        </Champ>

        <Champ id="id_departement" libelle="Département" obligatoire erreurs={erreurs.id_departement}>
          <select
            id="id_departement"
            value={form.id_departement}
            onChange={(e) => setForm({ ...form, id_departement: e.target.value })}
            className={classeChamp(!!erreurs.id_departement)}
          >
            <option value="">— Choisir un département —</option>
            {departements.map((d) => (
              <option key={d.id_departement} value={d.id_departement}>
                {d.sigle_departement ? `${d.sigle_departement} — ` : ''}
                {d.nom_departement}
              </option>
            ))}
          </select>
        </Champ>

        <Champ id="nom_filiere" libelle="Nom" obligatoire erreurs={erreurs.nom_filiere}>
          <input
            id="nom_filiere"
            value={form.nom_filiere}
            onChange={(e) => setForm({ ...form, nom_filiere: e.target.value })}
            maxLength={120}
            className={classeChamp(!!erreurs.nom_filiere)}
          />
        </Champ>

        <Champ id="duree_filiere" libelle="Durée (années)" erreurs={erreurs.duree_filiere}>
          <input
            id="duree_filiere"
            type="number"
            min={1}
            max={10}
            value={form.duree_filiere}
            onChange={(e) => setForm({ ...form, duree_filiere: e.target.value })}
            className={classeChamp(!!erreurs.duree_filiere)}
          />
        </Champ>

        <Champ id="description_filiere" libelle="Description" erreurs={erreurs.description_filiere}>
          <textarea
            id="description_filiere"
            rows={3}
            maxLength={255}
            value={form.description_filiere}
            onChange={(e) => setForm({ ...form, description_filiere: e.target.value })}
            className={classeChamp(!!erreurs.description_filiere)}
          />
        </Champ>
      </ModalFormulaire>

      <ConfirmationSuppression
        ouvert={aSupprimer !== null}
        description={
          <>
            la filière <strong>{aSupprimer?.nom_filiere} ({aSupprimer?.code_filiere})</strong>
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
