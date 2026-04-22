import logoMinistere from '../assets/logo_ministere_transparent.png';
import logoAnac from '../assets/logo-login.jpg';
import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import '../styles/Login.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';


const Login = () => {
  // État pour stocker le nom d'utilisateur et le mot de passe
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();

    axios.post('https://reserver-salle.anac.bj/api/token/', {
      username,
      password,
    })
    .then(res => {
      const accessToken = res.data.access;
      const refreshToken = res.data.refresh; 

      // Récupération du profil complet
      axios.get('https://reserver-salle.anac.bj/api/user/profile/', {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      })
      .then(profileRes => {
        const user = profileRes.data.user;
        const role = profileRes.data.role;

        const fullProfile = {
          ...user,
          role: role
        };

        // ✅ Stockage dans le localStorage
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        localStorage.setItem('userData', JSON.stringify(fullProfile));
        localStorage.setItem('role', role); // indispensable

        // Redirection spéciale si première connexion
        if (user.first_login === true) {
          navigate('/premiere-connexion');
          return;
        }

        // Redirection selon le rôle
        if (role === 'admin') {
          navigate('/admin-dashboard');
        } else if (role === 'gestionnaire') {
          navigate('/dashboard');
        } else {
          navigate('/dashboard-user');
        }
      })
      .catch(err => {
        console.error("Erreur profil :", err);
        alert("Impossible de récupérer le profil.");
      });
    })
    .catch(err => {
      console.error("Erreur connexion :", err);
      alert("Nom d’utilisateur ou mot de passe incorrect.");
    });
  };


  return (
  <div className="login-page">
    <div className="login-box">
      {/* Partie gauche : image + texte en bas */}
      <div className="login-left">
        <img
          src={require('../assets/image-gauche-login.png')}
          alt="Réservation de salle"
          className="illustration"
        />
      </div>

      {/* Partie droite : logo + formulaire */}
      <div className="login-right">
      
    <div className="logos-container" style={{ width: '300px', height: '120px' }}>
  <div className="logos-side-by-side">
    <img 
      src={logoMinistere} 
      alt="Logo Ministère" 
      className="logo-ministere" 
      style={{ height: '80px', width: 'auto' }}
    />
    <img 
      src={logoAnac} 
      alt="Logo ANAC" 
      className="logo-anac" 
      style={{ height: '80px', width: 'auto', marginTop: '5px' }}
    />
  </div>
</div>
  
        <h2>Connectez vous à votre compte</h2>
        <form onSubmit={handleSubmit}>
  <input
    type="text"
    placeholder="Nom d'utilisateur"
    value={username}
    onChange={(e) => setUsername(e.target.value)}
    className="input-field"
    required
  />

  <div className="input-wrapper">
    <input
      type={showPassword ? 'text' : 'password'}
      placeholder="Mot de passe"
      value={password}
      onChange={(e) => setPassword(e.target.value)}
      className="input-field"
      required
    />
    <FontAwesomeIcon
      icon={showPassword ? faEyeSlash : faEye}
      className="eye-icon"
      onClick={() => setShowPassword(!showPassword)}
    />
    <p style={{
  textAlign: 'left',
  margin: '4px 0px 15px 0px',
  fontSize: '10px',
  whiteSpace: 'nowrap'
}}>
  <a 
    href="/forgot-password" 
    style={{
      textDecoration: 'none',
      color: '#007bff'
    }}
    onMouseOver={e => e.currentTarget.style.textDecoration = 'underline'}
    onMouseOut={e => e.currentTarget.style.textDecoration = 'none'}
  >
    Mot de passe oublié ?
  </a>
</p>

  </div>

  <div className="button-wrapper">
    <button type="submit">Se connecter</button>

  </div>
  
</form>


      </div>
    </div>
  </div>
);
}
export default Login;
