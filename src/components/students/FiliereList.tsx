import type { Departement, Filiere } from '../../models/academique'
import FiliereCard from './FiliereCard'

type FiliereListProps = {
  filieres: Filiere[]
  departements: Departement[]
  loading: boolean
  error: string | null
}

function FiliereList({ filieres, departements, loading, error }: FiliereListProps) {
  if (loading || error) return null

  return (
    <section className="mx-auto max-w-6xl p-6">
      <h2 className="mb-6 text-2xl font-bold text-slate-900">Filières</h2>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filieres.map((filiere) => (
          <FiliereCard
            key={filiere.code_filiere}
            filiere={filiere}
            departement={departements.find((d) => d.id_departement === filiere.id_departement)}
          />
        ))}
      </div>
    </section>
  )
}

export default FiliereList