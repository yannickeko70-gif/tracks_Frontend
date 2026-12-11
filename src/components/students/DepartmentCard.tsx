import type { Departement, Filiere } from '../../models/academique'

type DepartmentCardProps = {
  departement: Departement
  filieres: Filiere[]
}

function DepartmentCard({ departement, filieres }: DepartmentCardProps) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="mb-5 flex size-11 items-center justify-center rounded-xl bg-indigo-50 text-lg font-bold text-indigo-700">
        {departement.nom_departement.charAt(0)}
      </div>
      <p className="text-sm font-medium text-slate-500">                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     
        Département {String(departement.id_departement).padStart(2, '0')}
      </p>
      <h3 className="mt-1 text-lg font-semibold text-slate-900">{departement.nom_departement}</h3>
      <p className="mt-3 text-sm text-slate-600">
        {filieres.length} {filieres.length > 1 ? 'filières associées' : 'filière associée'}
      </p>
    </article>
  )
}

export default DepartmentCard
