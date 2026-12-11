import type { Departement, Filiere } from '../../models/academique'
import DepartmentCard from './DepartmentCard'

type DepartmentListProps = {
  departements: Departement[]
  filieres: Filiere[]
  loading: boolean
  error: string | null
}

function DepartmentList({ departements, filieres, loading, error }: DepartmentListProps) {
  if (loading) {
    return <p className="text-center text-slate-500">Chargement...</p>
  }

  if (error) {
    return <p role="alert" className="text-center text-red-600">{error}</p>
  }

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4">
      <section>
        <h2 className="mb-6 text-2xl font-bold text-slate-900">Départements</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {departements.map((departement) => (
            <DepartmentCard
              key={departement.id_departement}
              departement={departement}
              filieres={filieres.filter((f) => f.id_departement === departement.id_departement)}
            />
          ))}
        </div>
      </section>
    </div>
  )
}

export default DepartmentList