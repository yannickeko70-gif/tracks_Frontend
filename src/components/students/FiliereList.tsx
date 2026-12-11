import { useMemo, useState } from 'react'
import { formatDate, type Filiere } from '../../models/academique'

interface FiliereListProps {
  filieres: Filiere[]
  loading?: boolean
  error?: string | null
}

const libelleDuree = (n: number) => `${n} an${n > 1 ? 's' : ''}`

export default function FiliereList({ filieres, loading = false, error = null }: FiliereListProps) {
  const [recherche, setRecherche] = useState('')

  
  const resultats = useMemo(() => {
    const q = recherche.trim().toLowerCase()
    return filieres
      .filter((f) => !q || f.code_filiere.toLowerCase().includes(q) || f.nom_filiere.toLowerCase().includes(q))
      .sort((a, b) => a.nom_filiere.localeCompare(b.nom_filiere, 'fr'))
  }, [filieres, recherche])

  return (
    <section className="mx-auto max-w-6xl p-6">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl font-bold text-slate-800">
          Filières <span className="text-base font-normal text-slate-400">({resultats.length})</span>
        </h2>
        <input
          type="search"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          placeholder="Rechercher par code ou nom…"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 sm:w-72"
        />
      </div>

      {loading && <p className="py-10 text-center text-slate-500">Chargement des filières…</p>}

      {error && <p className="rounded-lg bg-red-50 p-4 text-center text-red-700">{error}</p>}

      {!loading && !error && resultats.length === 0 && (
        <p className="py-10 text-center text-slate-500">Aucune filière trouvée.</p>
      )}

      {!loading && !error && resultats.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Filière</th>
                <th className="hidden px-4 py-3 md:table-cell">Description</th>
                <th className="px-4 py-3 text-center">Durée</th>
                <th className="hidden px-4 py-3 sm:table-cell">Créée le</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {resultats.map((f) => (
                <tr key={f.code_filiere} className="hover:bg-emerald-50/50">
                  <td className="px-4 py-3 font-mono font-semibold text-emerald-700">{f.code_filiere}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{f.nom_filiere}</td>
                  <td className="hidden max-w-md px-4 py-3 text-slate-600 md:table-cell">
                    <span className="line-clamp-2">
                      {f.description_filiere || <em className="text-slate-400">—</em>}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-emerald-800">
                      {libelleDuree(f.duree_filiere)}
                    </span>
                  </td>
                  <td className="hidden px-4 py-3 whitespace-nowrap text-slate-500 sm:table-cell">
                    {f.created_at ? formatDate(f.created_at) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
