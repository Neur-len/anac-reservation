import React from 'react';
import '../styles/Home.css';
import TopBar from '../components/TopBar'; 
// Composant pour la page d'accueil
// Il affiche un message de bienvenue et un bouton pour commencer
const Home = () => {
  // Récupération des données de l'utilisateur depuis le localStorage
  // Si les données de l'utilisateur existent, elles sont parsées en objet JSON
  // Sinon, user sera null
  const userData = localStorage.getItem('userData');
  let user = null;

  try {
    user = userData ? JSON.parse(userData) : null;
  } catch (err) {
    console.error("Erreur parsing userData :", err);
  }

  const handleStart = () => {
    // Fonction pour gérer le clic sur le bouton "Commencer"
    // Elle redirige l'utilisateur vers la page appropriée en fonction de son rôle
    // Si l'utilisateur n'est pas connecté, il est redirigé vers la page de connexion
    // Si l'utilisateur est connecté, il est redirigé vers son espace
    // Si l'utilisateur est un admin, il est redirigé vers la page d'administration
    // Si l'utilisateur est un gestionnaire, il est redirigé vers le tableau de bord
    // Sinon, il est redirigé vers la page de réservation
    
    if (!user) {
      window.location.href = '/login';
    } else if (user.role === 'admin') {
      window.location.href = '/admin';
    } else if (user.role === 'gestionnaire') {
      window.location.href = '/dashboard';
    } else {
      window.location.href = '/reservation';
    }
  };

  return (
    // Composant principal de la page d'accueil
    // Il contient un TopBar, une section de texte et un bouton pour commencer
    // Il affiche également une vague en bas de la page pour un effet visuel
    // Le footer affiche le nom de l'application et l'année en cours
    // La classe "home-container" est utilisée pour le style de la page
    // La classe "main-content" est utilisée pour le style du contenu principal
    // La classe "text-section" est utilisée pour le style de la section de texte
    // La classe "highlight" est utilisée pour mettre en évidence certaines parties du texte
    // La classe "sub-highlight" est utilisée pour mettre en évidence une sous-partie du texte
    // La classe "get-started" est utilisée pour le style du bouton "Commencer"
    // La classe "wave-bottom" est utilisée pour le style de la vague en bas
    // La classe "footer" est utilisée pour le style du pied de page
    
    <div className="home-container">
      <TopBar/>


      <main className="main-content">
        <div className="text-section">
          <h2>
            Organisez vos <span className="highlight">réunions</span><br />
            <span className="sub-highlight">plus sereinement</span>
          </h2>
          <p>
            Réservez en ligne en quelques clics, sans perte de temps
          </p>
          <button className="get-started" onClick={handleStart}>
            {user ? 'Accéder à mon espace' : 'Commencer'}
          </button>
        </div>
      </main>

      <div className="wave-bottom">
        <svg viewBox="0 0 1440 320" preserveAspectRatio="none">
          <path
            fill="#083866"
            fillOpacity="1"
            d="M0,192L60,176C120,160,240,128,360,128C480,128,600,160,720,181.3C840,203,960,213,1080,202.7C1200,192,1320,160,1380,144L1440,128L1440,320L1380,320C1320,320,1200,320,1080,320C960,320,840,320,720,320C600,320,480,320,360,320C240,320,120,320,60,320L0,320Z"
          />
        </svg>
      </div>

      <footer className="footer">
        Réservation de salles – ANAC - 2025
      </footer>
    </div>
  );
};

export default Home;
