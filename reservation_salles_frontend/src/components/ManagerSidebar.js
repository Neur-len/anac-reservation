// src/components/ManagerSidebar.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaTachometerAlt, FaDoorOpen, FaSignOutAlt, FaUser, FaClipboardList, FaCaretDown, FaCalendarAlt } from 'react-icons/fa';
import logo from '../assets/logo-login-anac.jpg';
import '../styles/ManagerSidebar.css';
import { useLocation } from 'react-router-dom';


// Composant de la barre latérale pour le gestionnaire des salles de réunion
// Il permet de naviguer entre les différentes sections de l'application
const ManagerSidebar = () => {

  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  // const role = localStorage.getItem('role');


  const userData = localStorage.getItem('userData');
  let user = null;
  const location = useLocation();
  


  try {
    // Récupération des données de l'utilisateur depuis le localStorage
    // Si les données existent, elles sont parsées en objet JSON
    user = userData ? JSON.parse(userData) : null;
  } catch (err) {
    console.error("Erreur parsing userData :", err);
  }

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('userData');
    navigate('/login');
  };

  const toggleDropdown = () => {
    setDropdownOpen(!dropdownOpen);
  };

 // Récupérer le nom et prénom si disponibles
 const getFullName = () => {
  //  console.log('user:', user); // 👈 Ajoute ceci pour vérifier dans la console
  //   return "Test Nom";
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
// Plus de null ✅

  return (
  <div className="manager-sidebar">
  {/* Bloc 1 : Logo + Menu */}
  <div className="top-section">
    <div className="sidebar-logo">
      <img src={logo} alt="Logo ANAC" />
    </div>

    <ul className="sidebar-menu">
  <li
    onClick={() => navigate('/dashboard')}
    className={location.pathname === '/dashboard' ? 'active' : ''}
  >
    <FaTachometerAlt className="icon" /> Gérer_réservations
  </li>

  <li
    onClick={() => navigate('/salles')}
    className={location.pathname === '/salles' ? 'active' : ''}
  >
    <FaDoorOpen className="icon" /> Gérer_salles
  </li>
  {role === 'gestionnaire' && (
  <li onClick={() => navigate('/reservation')}>
    <FaCalendarAlt className="icon" /> Réserver une salle
  </li>
)}
  <li
  onClick={() => navigate('/dashboard-user')}
  className={location.pathname === '/dashboard-user' ? 'active' : ''}
>
  <FaClipboardList className="icon" /> Mes réservations
</li>
<li
  onClick={() => navigate('/salles-disponibles')}
  className={location.pathname === '/salles-disponibles' ? 'active' : ''}
>
  <FaDoorOpen className="icon" /> Salles disponibles
</li>



</ul>

<br/><br/><br/><br/><br/>

    {/* Bloc 2 : User connecté proche du menu */}
    {/* {user && (
      <div className="user-info">
        <p className="user-label">Utilisateur connecté</p>
        <p className="user-name">{getFullName()}</p>
      </div>
    )} */}
  </div>
  

  {/* Bloc 3 : Déconnexion tout en bas */}
  <div className="bottom-section">
    <button className="logout-btn" onClick={handleLogout}>
      <FaSignOutAlt style={{ marginRight: '6px' }} />
      Se déconnecter
    </button>
  </div>
</div>
  );
} 
export default ManagerSidebar;