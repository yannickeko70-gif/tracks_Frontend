import { useEffect, useState } from 'react'
import DepartmentList from '../components/students/DepartmentList'
import FiliereList from '../components/students/FiliereList'
import type { Departement, Filiere } from '../models/academique'
import { listerDepartements } from '../services/departementService'
import { filiereService } from '../services/academiqueServices'
import { lireErreurApi } from '../services/api'

// Ancien contenu de App.tsx : vue publique (cartes des départements + tableau des filières)
export default function Accueil() {
  const [departements, setDepartements] = useState<Departement[]>([])
  const [filieres, setFilieres] = useState<Filiere[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [loadingFilieres, setLoadingFilieres] = useState(true)
  const [errorFilieres, setErrorFilieres] = useState<string | null>(null)

   useEffect(() => {
      const controleur = new AbortController()
      listerDepartements(controleur.signal)
        .then((data) => setDepartements(data))
        .catch((err) => {
          if (!controleur.signal.aborted) setError(lireErreurApi(err).message)
        })
        .finally(() => {
          if (!controleur.signal.aborted) setLoading(false)
        })
  
      return () => controleur.abort()
    }, [])


  useEffect(() => {
    const controleur = new AbortController()
    filiereService
      .lister(controleur.signal)
      .then((data) => setFilieres(data))
      .catch((err) => {
        if (!controleur.signal.aborted) setErrorFilieres(lireErreurApi(err).message)
      })
      .finally(() => {
        if (!controleur.signal.aborted) setLoadingFilieres(false)
      })

    return () => controleur.abort()
  }, [])

  return (
    <>
      <DepartmentList departements={departements} filieres={filieres} loading={loading} error={error} />
      <FiliereList filieres={filieres} loading={loadingFilieres} error={errorFilieres} />
    </>
  )
}

