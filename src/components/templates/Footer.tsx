import { Link } from "react-router-dom";

// Nom de l'application : équivalent de config('app.name') en Laravel
const APP_NAME: string = "TrackS";

const lienClasse = "text-gray-200 hover:text-white hover:underline";

// Footer contenant 3 sections : informations de contact,
// liens utiles du site et copyright
export default function Footer() {
  const annee: number = new Date().getFullYear(); // équivalent de date('Y')

  return (
    <footer className="mt-12 bg-slate-800 pt-4 text-white">
      <div className="mx-auto max-w-6xl px-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Section 1 : informations de contact */}
          <div>
            <h6 className="mb-2 text-sm font-bold uppercase tracking-wide">Contact</h6>
            <ul className="space-y-1 text-sm">
              <li>
                <strong>Adresse :</strong> Institut Universitaire de la Côte, Douala, Cameroun
              </li>
              <li>
                <strong>Téléphone :</strong>{" "}
                <a href="tel:+237655504397" className={lienClasse}>
                  +237 6 55 50 43 97
                </a>
              </li>
              <li>
                <strong>Email :</strong>{" "}
                <a href="mailto:contact@tracks.cm" className={lienClasse}>
                  contact@tracks.cm
                </a>
              </li>
              <li>
                <strong>Horaires :</strong> Lun – Ven, 8h00 – 17h00
              </li>
            </ul>
          </div>

          {/* Section 2 : liens utiles */}
          <div>
            <h6 className="mb-2 text-sm font-bold uppercase tracking-wide">Liens utiles</h6>
            <ul className="space-y-1 text-sm">
              <li>
                <Link to="/" className={lienClasse}>Accueil</Link>
              </li>
              <li>
                <Link to="/users_r" className={lienClasse}>Utilisateurs</Link>
              </li>
              <li>
                <Link to="#" className={lienClasse}>Emplois du temps</Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Section copyright */}
      <div className="mt-3 border-t border-white/30 py-2">
        <div className="mx-auto max-w-6xl px-4 text-center text-sm">
          &copy; {annee} {APP_NAME}. Tous droits réservés.
        </div>
      </div>
    </footer>
  );
}
