// import React from 'react';
// import { useNavigate } from 'react-router-dom';
// import '../styles/UserDropdown.css'; 

// // Composant qui affiche les initiales de l'utilisateur et un bouton de déconnexion
// const UserDropdown = () => {
//   const navigate = useNavigate();
//   const userData = JSON.parse(localStorage.getItem('userData') || '{}');

//   // const getInitials = () => {
//   //   const first = userData.first_name || '';
//   //   const last = userData.last_name || '';
//   //   if (first && last) {
//   //     return `${first[0]}${last[0]}`.toUpperCase();
//   //   } else if (userData.username) {
//   //     return userData.username[0].toUpperCase();
//   //   } else {
//   //     return '?';
//   //   }
//   // };
// const getFullName = () => {
//   const first = userData.first_name || '';
//   const last = userData.last_name || '';
  
//   if (first || last) {
//     return `${first} ${last}`.trim();
//   } else if (userData.username) {
//     return userData.username;
//   } else {
//     return 'Utilisateur';
//   }
// };

  

//   const handleLogout = () => {
//     localStorage.removeItem('accessToken');
//     localStorage.removeItem('userData');
//     navigate('/');
//   };

//   return (
//     <div className="user-dropdown-static">
//       <div className="avatar">{getFullName()}</div>
//       <button className="logout-button" onClick={handleLogout}>Se déconnecter</button>
//     </div>
//   );
// };

// export default UserDropdown;
