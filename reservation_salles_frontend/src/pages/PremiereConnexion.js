import React, { useEffect, useState } from 'react';
import axios from 'axios';
import ChangePasswordForm from '../components/ChangePasswordForm';
import { useNavigate } from 'react-router-dom';
import logoAnac from '../assets/logo-login-anac.jpg'; // ajuste l’extension si besoin
import  '../styles/PremiereConnexion.css';

const PremiereConnexion = () => {
  const token = localStorage.getItem('accessToken');
  const [profile, setProfile] = useState(null);
  const [redirecting, setRedirecting] = useState(false); // <-- nouvelle variable
  const navigate = useNavigate();

  useEffect(() => {
    if (!redirecting) { // ne pas exécuter si on redirige déjà
      axios.get('https://reserver-salle.anac.bj/api/profile/', {
        headers: { Authorization: `Bearer ${token}` }
      }).then(res => {
        if (res.data.first_login) {
          setProfile(res.data);
        } else {
          navigate('/dashboard');
        }
      }).catch(err => {
        console.error("Erreur chargement profil :", err);
        navigate('/login');
      });
    }
  }, [navigate, token, redirecting]);

  const handleFinish = () => {
    setRedirecting(true); // on empêche le useEffect de rediriger
    localStorage.clear();
    window.location.href = '/login';
  };

  return (
    
    <div className="premiere-container">
      {/* Partie gauche */}
      
      <div className="left-section">
        <img src={logoAnac} alt="Logo ANAC" className="anac-logo" />
        <h2>Bienvenue</h2>
        <p>Plateforme de gestion des salles de réunion <br />et de formation de l’ANAC</p>
      </div>

      {/* Partie droite */}
      <div className="right-section">
        <h2 className="form-title">Première Connexion</h2>
        <p className="subtitle">Vous devez définir un nouveau mot de passe pour continuer</p>
        {profile && (
      <ChangePasswordForm
        token={token}
        firstLogin={true}
        onSuccess={handleFinish} // ← ici on passe la fonction
      />
    )}
      </div>
    </div>
  );
};

export default PremiereConnexion;
