import { useMemo, useState } from 'react'
import type { Departement, Filiere } from '../../models/academique'
import DepartmentCard from './DepartmentCard'

interface DepartementListProps {
  departements: Departement[]
  filieres: Filiere[]
  loading?: boolean
  error?: string | null
}

export default function DepartementList({ departements, filieres, loading = false, error = null }: DepartementListProps) {
  const [recherche, setRecherche] = useState('')

  
  const resultats = useMemo(() => {
    const q = recherche.trim().toLowerCase()
    if (!q) return departements
    return departements.filter(
      (d) => d.nom_departement.toLowerCase().includes(q) || (d.sigle_departement && d.sigle_departement.toLowerCase().includes(q)),
    )
  }, [departements, recherche])

  return (
    <section className="mx-auto max-w-6xl p-6">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl font-bold text-slate-800">
          Départements <span className="text-base font-normal text-slate-400">({resultats.length})</span>
        </h2>
        <input
          type="search"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          placeholder="Rechercher par nom ou sigle…"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 sm:w-72"
        />
      </div>

      {loading && <p className="py-10 text-center text-slate-500">Chargement des départements…</p>}

      {error && <p className="rounded-lg bg-red-50 p-4 text-center text-red-700">{error}</p>}

      {!loading && !error && resultats.length === 0 && (
        <p className="py-10 text-center text-slate-500">Aucun département trouvé.</p>
      )}

      {!loading && !error && resultats.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {resultats.map((d) => (
            <DepartmentCard
              key={d.id_departement}
              departement={d}
              filieres={filieres.filter((f) => f.id_departement === d.id_departement)}
            />
          ))}
        </div>
      )}
    </section>
  )
}
