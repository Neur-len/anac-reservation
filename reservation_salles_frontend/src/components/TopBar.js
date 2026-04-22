// src/components/TopBar.js
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logo from '../assets/logo-transparent-anac.png';
import '../styles/TopBar.css';

// Composant de la barre supérieure
// Il permet de naviguer entre les différentes sections de l'application
const TopBar = () => {
  const navigate = useNavigate();
  const userData = localStorage.getItem('userData');
  let user = null;

  try {
    user = userData ? JSON.parse(userData) : null;
  } catch (err) {
    console.error("Erreur parsing userData :", err);
  }

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('userData');
    navigate('/login');
  };

  const handleLogin = () => {
    navigate('/login');
  };

  return (
    <div className="topbar-container">
      <img src={logo} alt="Logo ANAC" className="logo-anac" />
      <div className="topbar-right">
        {user ? (
          <button className="btn-deconnexion" onClick={handleLogout}>
            Se déconnecter
          </button>
        ) : (
          <button className="btn-connexion" onClick={handleLogin}>
            Se connecter
          </button>
        )}
      </div>
      
    </div>
    

  );
};

export default TopBar;
