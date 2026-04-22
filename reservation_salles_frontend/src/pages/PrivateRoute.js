import React from 'react';
import { Navigate } from 'react-router-dom';
// Composant pour les routes privées
// Il vérifie si l'utilisateur est connecté et a le rôle approprié pour accéder à la

const PrivateRoute = ({ children, roles }) => {
  // Récupération des données de l'utilisateur depuis le localStorage
  // Si l'utilisateur n'est pas connecté, il est redirigé vers la page
  const userData = localStorage.getItem('userData');
  // Si les données de l'utilisateur existent, elles sont parsées en objet JSON
  // Sinon, user sera null
  const user = userData ? JSON.parse(userData) : null;

  if (!user) {
    // Si l'utilisateur n'est pas connecté, il est redirigé vers la page de connexion
    // Un message d'alerte est affiché pour informer l'utilisateur
    alert("Vous devez vous connecter pour accéder à cette page.");
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    alert("Accès non autorisé.");
    return <Navigate to="/" replace />;
  }

  return children;
};

export default PrivateRoute;
