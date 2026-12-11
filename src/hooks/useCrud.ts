import { useEffect, useState } from 'react'
import { lireErreurApi, type ErreursValidation } from '../services/api'
import type { Cle, ServiceCrud } from '../services/crud'

/**
 * Regroupe toute la logique répétée dans chaque écran CRUD :
 * chargement de la liste, message de succès, erreurs de validation (422),
 * erreurs serveur (409, 500…) et mise à jour de la liste sans la recharger.
 */
export function useCrud<T, F>(service: ServiceCrud<T, F>, cleDe: (e: T) => Cle, trier: (a: T, b: T) => number) {
  const [elements, setElements] = useState<T[]>([])
  const [chargement, setChargement] = useState(true)
  const [erreurChargement, setErreurChargement] = useState<string | null>(null)
  const [succes, setSucces] = useState<string | null>(null)
  const [erreurs, setErreurs] = useState<ErreursValidation>({}) // erreurs 422 par champ
  const [erreurAction, setErreurAction] = useState<string | null>(null) // autre erreur (409, 500…)
  const [envoiEnCours, setEnvoiEnCours] = useState(false)

  // Chargement initial (GET)
  useEffect(() => {
    const controleur = new AbortController()
    service
      .lister(controleur.signal)
      .then((data) => setElements([...data].sort(trier)))
      .catch((err) => {
        if (!controleur.signal.aborted) setErreurChargement(lireErreurApi(err).message)
      })
      .finally(() => {
        if (!controleur.signal.aborted) setChargement(false)
      })
    return () => controleur.abort()
  }, [service, trier])

  // Le message de succès disparaît après 4 secondes
  useEffect(() => {
    if (!succes) return
    const minuteur = setTimeout(() => setSucces(null), 4000)
    return () => clearTimeout(minuteur)
  }, [succes])

  const effacerErreurs = () => {
    setErreurs({})
    setErreurAction(null)
  }

  // Exécute un appel à l'API et gère les erreurs ; renvoie true si tout s'est bien passé
  const executer = async (action: () => Promise<string>): Promise<boolean> => {
    setEnvoiEnCours(true)
    effacerErreurs()
    try {
      setSucces(await action())
      return true
    } catch (err) {
      const { message, erreurs } = lireErreurApi(err)
      setErreurs(erreurs)
      setErreurAction(Object.keys(erreurs).length > 0 ? null : message)
      return false
    } finally {
      setEnvoiEnCours(false)
    }
  }

  const creer = (donnees: F, messageSucces: (e: T) => string) =>
    executer(async () => {
      const cree = await service.creer(donnees)
      setElements((liste) => [...liste, cree].sort(trier))
      return messageSucces(cree)
    })

  const modifier = (cle: Cle, donnees: F, messageSucces: (e: T) => string) =>
    executer(async () => {
      const maj = await service.modifier(cle, donnees)
      setElements((liste) => liste.map((e) => (cleDe(e) === cle ? maj : e)).sort(trier))
      return messageSucces(maj)
    })

  const supprimer = (element: T, messageSucces: string) =>
    executer(async () => {
      await service.supprimer(cleDe(element))
      setElements((liste) => liste.filter((e) => cleDe(e) !== cleDe(element)))
      return messageSucces
    })

  return {
    elements,
    chargement,
    erreurChargement,
    succes,
    erreurs,
    erreurAction,
    envoiEnCours,
    effacerErreurs,
    creer,
    modifier,
    supprimer,
  }
}
