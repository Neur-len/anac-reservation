import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logo from '../assets/logo-transparent-anac.png';
import '../styles/ManagerNavbar.css';
import UserDropdown from './UserDropdown';

// Composant de la barre de navigation pour le manager
// Il permet de naviguer entre les différentes sections de l'application
const ManagerNavbar = () => {
  // Utilisation du hook useNavigate pour la navigation
  // Il permet de changer de route programmatique dans l'application React
  const navigate = useNavigate();
  const userData = localStorage.getItem('userData');
  let user = null;

  try {
    // Récupération des données de l'utilisateur depuis le localStorage
    // Si les données existent, elles sont parsées en objet JSON
    user = userData ? JSON.parse(userData) : null;
  } catch (err) {
    // Gestion des erreurs de parsing
    // Si une erreur se produit lors du parsing, elle est loguée dans la console
    console.error("Erreur parsing userData :", err);
  }

  const handleLogout = () => {
    // Fonction pour gérer la déconnexion de l'utilisateur
    // Elle supprime le token d'accès et les données de l'utilisateur du localStorage
    localStorage.removeItem('accessToken');
    localStorage.removeItem('userData');
    // Redirection vers la page de connexion après la déconnexion
    navigate('/login');
  };

  const handleLogin = () => {
    // Fonction pour gérer la redirection vers la page de connexion
    // Elle est appelée lorsque l'utilisateur n'est pas connecté
    navigate('/login');
  };

  return (
    // Composant de la barre de navigation
    // Il contient le logo, le slogan et les liens vers les différentes sections
    
    <div className="manager-navbar">
      <div className="manager-navbar-left" onClick={() => navigate('/')}>
        <img src={logo} alt="Logo ANAC" />
        <span className="slogan">Réservations de Salles</span>
      </div>

      <div className="manager-navbar-center">
        <Link to="/dashboard">Tableau de bord</Link>
        <Link to="/gestion-salles">Gérer les salles</Link>
        <Link to="/gestion-reservations">Gérer les réservations</Link>
      </div>
       
      
    </div>
  );
};

export default ManagerNavbar;
