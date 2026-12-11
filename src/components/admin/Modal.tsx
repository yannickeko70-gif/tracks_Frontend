import { useEffect, type ReactNode } from 'react'

interface ModalProps {
  ouvert: boolean
  titre: string
  onFermer: () => void
  children: ReactNode
  pied?: ReactNode // boutons affichés en bas du modal
  largeur?: string // classe Tailwind, ex. "max-w-lg"
}

// Modal générique et réutilisable : fond sombre, fermeture par Échap, clic à l'extérieur ou ✕
export default function Modal({ ouvert, titre, onFermer, children, pied, largeur = 'max-w-lg' }: ModalProps) {
  useEffect(() => {
    if (!ouvert) return
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFermer()
    }
    document.addEventListener('keydown', surTouche)
    return () => document.removeEventListener('keydown', surTouche)
  }, [ouvert, onFermer])

  if (!ouvert) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onMouseDown={onFermer}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-titre"
        onMouseDown={(e) => e.stopPropagation()} // un clic DANS le modal ne le ferme pas
        className={`max-h-[90vh] w-full ${largeur} overflow-y-auto rounded-xl bg-white shadow-xl`}
      >
        <header className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h3 id="modal-titre" className="text-lg font-semibold text-slate-800">
            {titre}
          </h3>
          <button
            type="button"
            onClick={onFermer}
            aria-label="Fermer"
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            ✕
          </button>
        </header>
        <div className="px-5 py-4">{children}</div>
        {pied && <footer className="flex justify-end gap-2 border-t border-slate-200 px-5 py-3">{pied}</footer>}
      </div>
    </div>
  )
}
