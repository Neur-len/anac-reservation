// src/components/Navbar.js
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaSignOutAlt } from 'react-icons/fa';
import '../styles/UserNavbar.css';

const Navbar = () => {
  const navigate = useNavigate();
  const userData = localStorage.getItem('userData');
  const [dropdownOpen, setDropdownOpen] = useState(false);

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

  const toggleDropdown = () => {
    setDropdownOpen(!dropdownOpen);
  };

  // Récupérer le nom et prénom si disponibles
 const getFullName = () => {
  const first = user?.first_name || '';
  const last = user?.last_name || '';

  if (first || last) {
    return `${first} ${last}`.trim();
  } else if (user?.username) {
    return user.username;
  } else {
    return 'Utilisateur';
  }
};

const role = localStorage.getItem('role');
if (role === 'gestionnaire') return null;
  return (
    <div className="navbar">
      {/* <Link to="/" className="navbar-left"> */}
        <div className="logo-container">
          <img src={require('../assets/logo-transparent-usernavbar.png')} alt="Logo ANAC" className="logo-img" />
        </div>
      {/* </Link> */}
      <div className="navbar-center">
  <div className="dropdown">
    <button className="dropbtn">Réservations ▾</button>
    <div className="dropdown-content">
      <a href="/reservation">Réserver une salle</a>
      <a href="/mes-reservations">Tableau de bord</a>
      <a href="/salles-disponibles">Salles disponibles</a>
    </div>
  </div>

  <a href="/profil" className='mon-profil'>Mon profil</a>
</div>


      <div className="navbar-right">
  {user ? (
    <div className="user-session">
      <div className="user-initials">{getFullName()}</div>
      <button className="logout-button" onClick={handleLogout}>
  <FaSignOutAlt style={{ marginRight: '6px', color:'red' }} />
</button>

    </div>
  ) : (
    <button className="btn-connexion" onClick={handleLogin}>Se connecter</button>
  )}
      </div>
    </div>
  );
};

export default Navbar;
