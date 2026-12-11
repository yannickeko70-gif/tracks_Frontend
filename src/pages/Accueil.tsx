import { useEffect, useState } from 'react'
import axios from 'axios'
import DepartementList from '../components/students/DepartmentList'
import FiliereList from '../components/students/FiliereList'
import type { Departement, Filiere } from '../models/academique'

interface DonneesAcademiques {
  departements: Departement[]
  filieres: Filiere[]
}

// Ancien contenu de App.tsx : vue publique (cartes des départements + tableau des filières)
export default function Accueil() {
  const [departements, setDepartements] = useState<Departement[]>([])
  const [filieres, setFilieres] = useState<Filiere[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    axios
      .get<DonneesAcademiques>('/data/academiques.json')
      .then((res) => {
        setDepartements(res.data.departements)
        setFilieres(res.data.filieres)
      })
      .catch(() => setError('Impossible de charger les données académiques.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <>
        <DepartementList departements={departements} filieres={filieres} loading={loading} error={error} />
        <FiliereList filieres={filieres} departements={departements} loading={loading} error={error} />
    </>
  )
}
