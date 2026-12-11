import type { Departement, Filiere } from '../../models/academique'

type FiliereCardProps = {
  filiere: Filiere
  departement: Departement | undefined
}

function FiliereCard({ filiere, departement }: FiliereCardProps) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <span className="inline-flex rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold tracking-wide text-slate-600">
        {filiere.code_filiere}
      </span>
      <h3 className="mt-4 text-lg font-semibold text-slate-900">{filiere.nom_filiere}</h3>
      <p className="mt-2 text-sm text-slate-600">
        {departement?.nom_departement ?? 'Département non renseigné'}
      </p>
    </article>
  )
}

export default FiliereCard
