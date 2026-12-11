import { useEffect, useMemo, useState } from 'react'
import type { Classe as ClasseModel, Niveau } from '../../models/academique'
import { classeService, niveauService, type ClasseForm } from '../../services/academiqueServices'
import { useCrud } from '../../hooks/useCrud'
import { Champ, ConfirmationSuppression, EnTeteCrud, EtatListe, MessageSucces, ModalFormulaire } from './ui'
import { classeBoutonModifier, classeBoutonSupprimer, classeChamp } from './styles'

const FORM_VIDE: ClasseForm = { code_classe: '', id_niveau: '', nbre_etudiant: '25' }

const cleClasse = (c: ClasseModel) => c.code_classe
const trierClasses = (a: ClasseModel, b: ClasseModel) => a.code_classe.localeCompare(b.code_classe, 'fr')

export default function Classe() {
  const crud = useCrud(classeService, cleClasse, trierClasses)
  const { erreurs } = crud

  const [recherche, setRecherche] = useState('')
  const [niveaux, setNiveaux] = useState<Niveau[]>([]) // liste déroulante du formulaire
  const [formOuvert, setFormOuvert] = useState(false)
  const [enEdition, setEnEdition] = useState<ClasseModel | null>(null)
  const [form, setForm] = useState<ClasseForm>(FORM_VIDE)
  const [aSupprimer, setASupprimer] = useState<ClasseModel | null>(null)

  useEffect(() => {
    const controleur = new AbortController()
    niveauService
      .lister(controleur.signal)
      .then((data) => setNiveaux(data))
      .catch(() => {})
    return () => controleur.abort()
  }, [])

  const resultats = useMemo(() => {
    const q = recherche.trim().toLowerCase()
    if (!q) return crud.elements
    return crud.elements.filter(
      (c) => c.code_classe.toLowerCase().includes(q) || c.niveau?.libelle_niveau.toLowerCase().includes(q),
    )
  }, [crud.elements, recherche])

  const effectifTotal = resultats.reduce((total, c) => total + c.nbre_etudiant, 0)

  const ouvrirAjout = () => {
    setEnEdition(null)
    setForm(FORM_VIDE)
    crud.effacerErreurs()
    setFormOuvert(true)
  }

  const ouvrirModification = (c: ClasseModel) => {
    setEnEdition(c)
    setForm({ code_classe: c.code_classe, id_niveau: String(c.id_niveau), nbre_etudiant: String(c.nbre_etudiant) })
    crud.effacerErreurs()
    setFormOuvert(true)
  }

  const enregistrer = async () => {
    const ok = enEdition
      ? await crud.modifier(enEdition.code_classe, form, (c) => `Classe « ${c.code_classe} » modifiée avec succès.`)
      : await crud.creer(form, (c) => `Classe « ${c.code_classe} » ajoutée avec succès.`)
    if (ok) setFormOuvert(false)
  }

  const ouvrirSuppression = (c: ClasseModel) => {
    crud.effacerErreurs()
    setASupprimer(c)
  }

  const confirmerSuppression = async () => {
    if (!aSupprimer) return
    const ok = await crud.supprimer(aSupprimer, `Classe « ${aSupprimer.code_classe} » supprimée.`)
    if (ok) setASupprimer(null)
  }

  const fermer = (fermeture: () => void) => () => {
    if (!crud.envoiEnCours) fermeture()
  }

  return (
    <section className="mx-auto max-w-6xl p-6">
      <EnTeteCrud
        titre="Classes"
        nombre={resultats.length}
        recherche={recherche}
        onRecherche={setRecherche}
        placeholder="Rechercher par code ou niveau…"
        libelleAjout="Ajouter une classe"
        onAjouter={ouvrirAjout}
      />

      <MessageSucces message={crud.succes} />

      <EtatListe chargement={crud.chargement} erreur={crud.erreurChargement} vide={resultats.length === 0} libelle="classes">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Niveau</th>
              <th className="px-4 py-3 text-center">Effectif</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {resultats.map((c) => (
              <tr key={c.code_classe} className="hover:bg-indigo-50/40">
                <td className="px-4 py-3 font-mono font-semibold text-indigo-700">{c.code_classe}</td>
                <td className="px-4 py-3 text-slate-800">{c.niveau?.libelle_niveau ?? '—'}</td>
                <td className="px-4 py-3 text-center">{c.nbre_etudiant}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => ouvrirModification(c)} className={classeBoutonModifier}>
                      Modifier
                    </button>
                    <button type="button" onClick={() => ouvrirSuppression(c)} className={classeBoutonSupprimer}>
                      Supprimer
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-slate-50 text-sm font-medium text-slate-600">
            <tr>
              <td className="px-4 py-3" colSpan={2}>
                Total
              </td>
              <td className="px-4 py-3 text-center">{effectifTotal}</td>
              <td />
            </tr>
          </tfoot>
        </table>
      </EtatListe>

      <ModalFormulaire
        ouvert={formOuvert}
        titre={enEdition ? `Modifier la classe « ${enEdition.code_classe} »` : 'Ajouter une classe'}
        idFormulaire="form-classe"
        libelleValider={enEdition ? 'Enregistrer les modifications' : 'Ajouter'}
        envoiEnCours={crud.envoiEnCours}
        erreur={crud.erreurAction}
        onFermer={fermer(() => setFormOuvert(false))}
        onValider={enregistrer}
      >
        <Champ
          id="code_classe"
          libelle="Code"
          obligatoire
          erreurs={erreurs.code_classe}
          aide={enEdition ? 'Le code (clé primaire) ne peut pas être modifié.' : '10 caractères maximum, ex. GL-L1A'}
        >
          <input
            id="code_classe"
            value={form.code_classe}
            onChange={(e) => setForm({ ...form, code_classe: e.target.value.toUpperCase() })}
            disabled={enEdition !== null}
            maxLength={10}
            className={classeChamp(!!erreurs.code_classe)}
          />
        </Champ>

        <Champ id="id_niveau" libelle="Niveau" obligatoire erreurs={erreurs.id_niveau}>
          <select
            id="id_niveau"
            value={form.id_niveau}
            onChange={(e) => setForm({ ...form, id_niveau: e.target.value })}
            className={classeChamp(!!erreurs.id_niveau)}
          >
            <option value="">— Choisir un niveau —</option>
            {niveaux.map((n) => (
              <option key={n.id_niveau} value={n.id_niveau}>
                {n.libelle_niveau}
              </option>
            ))}
          </select>
        </Champ>

        <Champ id="nbre_etudiant" libelle="Effectif (nombre d'étudiants)" obligatoire erreurs={erreurs.nbre_etudiant}>
          <input
            id="nbre_etudiant"
            type="number"
            min={1}
            max={500}
            value={form.nbre_etudiant}
            onChange={(e) => setForm({ ...form, nbre_etudiant: e.target.value })}
            className={classeChamp(!!erreurs.nbre_etudiant)}
          />
        </Champ>
      </ModalFormulaire>

      <ConfirmationSuppression
        ouvert={aSupprimer !== null}
        description={
          <>
            la classe <strong>{aSupprimer?.code_classe}</strong>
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
