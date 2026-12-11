import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Link, NavLink } from "react-router-dom";

// Les menus déroulants sont décrits ici sous forme de données :
// pour ajouter un lien, il suffit de modifier ce tableau.
// "divider" insère une ligne de séparation dans le menu.
// Types : un élément de menu est soit un lien, soit un séparateur
type MenuLink = { label: string; to: string };
type MenuItem = MenuLink | "divider";

interface Menu {
  titre: string;
  items: MenuItem[];
}

const MENUS: Menu[] = [
  {
    titre: "Administration",
    items: [
      { label: "Departement", to: "/departements/index" },
      "divider",
      { label: "Filiere", to: "/filieres/index" },
      "divider",
      { label: "Niveau", to: "/niveaux/index" },
      "divider",
      { label: "Classe", to: "/classes/index" },
    ],
  },
  {
    titre: "Utilisateurs",
    items: [
      { label: "Etudiants", to: "#" },
      "divider",
      { label: "Enseignants", to: "#" },
      "divider",
      { label: "Responsable academique", to: "#" },
      "divider",
      { label: "Parents", to: "#" },
      "divider",
      { label: "Roles et permissions", to: "#" },
    ],
  },
  {
    titre: "Annee",
    items: [
      { label: "Annee academique", to: "#" },
      "divider",
      { label: "Semestre", to: "#" },
    ],
  },
  {
    titre: "Cours",
    items: [
      { label: "UE", to: "#" },
      "divider",
      { label: "affectation", to: "#" },
      "divider",
      { label: "EC", to: "#" },
    ],
  },
  {
    titre: "Emploie de temps",
    items: [
      { label: "Tranche horaire", to: "#" },
      "divider",
      { label: "salle", to: "#" },
      "divider",
      { label: "Seance", to: "#" },
      "divider",
      { label: "EDT", to: "#" },
    ],
  },
  {
    titre: "Evenements",
    items: [
      { label: "Evenement", to: "#" },
      "divider",
      { label: "Notification", to: "#" },
      "divider",
      { label: "Seance", to: "#" },
      "divider",
      { label: "EDT", to: "#" },
    ],
  },
];

// Petite flèche du menu déroulant
function Chevron({ ouvert }: { ouvert: boolean }) {
  return (
    <svg
      className={`h-4 w-4 transition-transform ${ouvert ? "rotate-180" : ""}`}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
        clipRule="evenodd"
      />
    </svg>
  );
}

interface DropdownMenuProps {
  titre: string;
  items: MenuItem[];
  ouvert: boolean;
  onToggle: () => void;
  onNavigate: () => void;
}

// Un menu déroulant : sans Bootstrap JS, c'est React qui gère l'ouverture
function DropdownMenu({ titre, items, ouvert, onToggle, onNavigate }: DropdownMenuProps) {
  return (
    <li className="relative">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={ouvert}
        className="flex w-full items-center justify-between gap-1 rounded-md px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 lg:w-auto"
      >
        {titre}
        <Chevron ouvert={ouvert} />
      </button>

      {ouvert && (
        <ul className="z-20 mt-1 min-w-52 rounded-md border border-gray-200 bg-white py-1 shadow-lg lg:absolute lg:left-0">
          {items.map((item, index) =>
            item === "divider" ? (
              <li key={`divider-${index}`}>
                <hr className="my-1 border-gray-200" />
              </li>
            ) : (
              <li key={item.label + index}>
                <Link
                  to={item.to}
                  onClick={onNavigate}
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  {item.label}
                </Link>
              </li>
            )
          )}
        </ul>
      )}
    </li>
  );
}

interface HeaderProps {
  onSearch?: (texte: string) => void;
}

export default function Header({ onSearch }: HeaderProps) {
  const [recherche, setRecherche] = useState<string>("");
  const [menuOuvert, setMenuOuvert] = useState<string | null>(null); // titre du menu déroulant ouvert
  const [mobileOuvert, setMobileOuvert] = useState<boolean>(false); // menu burger sur mobile
  const navRef = useRef<HTMLElement>(null);

  // Ferme le menu déroulant quand on clique en dehors de la barre
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setMenuOuvert(null);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const fermerTout = (): void => {
    setMenuOuvert(null);
    setMobileOuvert(false);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault(); // évite le rechargement de la page
    if (onSearch) onSearch(recherche);
  };

  return (
    <nav ref={navRef} className="border-b border-gray-200 bg-gray-50">
      <div className="flex flex-wrap items-center justify-between px-4 lg:flex-nowrap">
          <Link to="/" onClick={fermerTout} className="py-3 text-xl font-semibold text-gray-900">
            TrackS
          </Link>

          {/* Bouton burger (mobile uniquement) */}
          <button
            type="button"
            onClick={() => setMobileOuvert(!mobileOuvert)}
            aria-expanded={mobileOuvert}
            aria-label="Toggle navigation"
            className="rounded-md border border-gray-300 p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              {mobileOuvert ? (
                <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path strokeLinecap="round" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>

        {/* Contenu : toujours visible sur grand écran, repliable sur mobile */}
        <div
          className={`${mobileOuvert ? "block" : "hidden"} w-full pb-3 lg:ml-6 lg:flex lg:flex-1 lg:items-center lg:justify-between lg:pb-0`}
        >
          <ul className="flex flex-col gap-1 lg:flex-row lg:items-center">
            <li>
              <NavLink
                to="/"
                end
                onClick={fermerTout}
                className={({ isActive }) =>
                  `block rounded-md px-3 py-2 text-sm font-medium ${
                    isActive ? "text-gray-900" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  }`
                }
              >
                Home
              </NavLink>
            </li>

            {MENUS.map((menu) => (
              <DropdownMenu
                key={menu.titre}
                titre={menu.titre}
                items={menu.items}
                ouvert={menuOuvert === menu.titre}
                onToggle={() => setMenuOuvert(menuOuvert === menu.titre ? null : menu.titre)}
                onNavigate={fermerTout}
              />
            ))}
          </ul>

          <form role="search" onSubmit={handleSubmit} className="mt-2 flex gap-2 lg:mt-0">
            <input
              type="search"
              placeholder="Search"
              aria-label="Search"
              value={recherche}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setRecherche(e.target.value)}
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-200 lg:w-48"
            />
            <button
              type="submit"
              className="rounded-md border border-green-600 px-3 py-1.5 text-sm font-medium text-green-700 hover:bg-green-600 hover:text-white"
            >
              Search
            </button>
          </form>
        </div>
      </div>
    </nav>
  );
}
