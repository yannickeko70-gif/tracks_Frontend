import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20 text-center">
      <p className="text-6xl font-bold text-indigo-600">404</p>
      <h1 className="mt-4 text-2xl font-semibold text-slate-800">Page introuvable</h1>
      <Link to="/" className="mt-6 inline-block rounded-lg bg-indigo-600 px-5 py-2 text-white hover:bg-indigo-700">
        Retour à l'accueil
      </Link>
    </section>
  )
}
