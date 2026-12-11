import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { connexion } from '../services/authService'
import { lireErreurApi } from '../services/api'

export default function Connexion() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [erreur, setErreur] = useState<string | null>(null)
  const naviguer = useNavigate()

  const valider = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setErreur(null)
    try {
      await connexion(email, password)
      naviguer('/departements/index') // une fois connecté, on va à l'administration
    } catch (err) {
      setErreur(lireErreurApi(err).message)
    }
  }

  return (
    <section className="mx-auto max-w-sm p-6">
      <h1 className="mb-4 text-2xl font-bold text-slate-800">Connexion</h1>
      <form onSubmit={valider} className="flex flex-col gap-3">
        {erreur && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{erreur}</p>}
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <input type="password" placeholder="Mot de passe" value={password} onChange={(e) => setPassword(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
          Se connecter
        </button>
      </form>
    </section>
  )
}
