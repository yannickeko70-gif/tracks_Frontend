import { Route, Routes } from 'react-router-dom'
import Header from './components/templates/Header'
import Footer from './components/templates/Footer'
import Accueil from './pages/Accueil'
import NotFound from './pages/NotFound'
import Departement from './components/admin/Departement'
import Filiere from './components/admin/Filiere'
import Niveau from './components/admin/Niveau'
import Classe from './components/admin/Classe'
import Connexion from './pages/Connexion' 

function App() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      {/* Header et Footer restent affichés : seul le contenu de <main> change selon l'URL */}
      <Header onSearch={(recherche) => console.log(recherche)} />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Accueil />} />
          {/* Même chemin que le lien « Administration › Departement » du Header */}
          <Route path="/departements/index" element={<Departement />} />
          <Route path="/filieres/index" element={<Filiere />} />
          <Route path="/niveaux/index" element={<Niveau />} />
          <Route path="/classes/index" element={<Classe />} />
          <Route path="/connexion" element={<Connexion />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default App
