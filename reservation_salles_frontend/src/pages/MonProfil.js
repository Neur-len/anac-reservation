import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/MonProfil.css'; // Le CSS personnalisé

const MonProfil = () => {
  const [profil, setProfil] = useState(null);
  const navigate = useNavigate();
  const token = localStorage.getItem('accessToken');

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    axios.get('https://reserver-salle.anac.bj/api/user/profile/', {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => {
      const data = res.data;
      const fullProfile = {
        ...data.user,
        role: data.role
      };
      setProfil(fullProfile);
    })
    .catch(err => {
      console.error(err);
    });
  }, [navigate, token]);

  return (
    <div className="profil-container">
      <h2 className="profil-title">Mon Profil</h2>

      {!profil ? (
        <p className="loading">Chargement du profil...</p>
      ) : (
        <div className="profil-card">
          <p><strong>Nom :</strong> {profil.last_name}</p>
          <p><strong>Prénom :</strong> {profil.first_name}</p>
          <p><strong>Nom d'utilisateur :</strong> {profil.username}</p>
          <p><strong>Email :</strong> {profil.email}</p>
          <p><strong>Rôle :</strong> {profil.role}</p>
        </div>
      )}
    <div className="profil-button">
      <button
        className="profil-btn"
        onClick={() => {
          const role = profil?.role;
          if (role === 'admin') navigate('/admin-dashboard');
          else if (role === 'gestionnaire') navigate('/dashboard');
          else navigate('/dashboard-user');
        }}
      >
        Retour au tableau de bord
      </button>
      <button
        className="deconnexion-btn"
        onClick={() => {
          localStorage.removeItem('acessToken');
          navigate('/login');
          
        }}
      >
      Se déconnecter
      </button>
      
        </div>
    </div>
  );
};

export default MonProfil;
