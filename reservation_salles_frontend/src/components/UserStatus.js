// src/components/UserStatus.js
import React from 'react';
import '../styles/UserStatus.css';

const UserStatus = () => {
  const userData = localStorage.getItem('userData');
  let user = null;

  try {
    user = userData ? JSON.parse(userData) : null;
  } catch (err) {
    console.error("Erreur de parsing userData :", err);
  }

  return (
    <div className="user-status">
      {user ? (
        <>Connecté en tant que : <strong>{user.role}</strong></>
      ) : (
        <>Non connecté</>
      )}
    </div>
  );
};

export default UserStatus;
