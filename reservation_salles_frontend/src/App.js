import React from 'react';
import './styles/App.css';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Home from './pages/Home';
import Reservation from './pages/Reservation';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import UserDashboard from './pages/UserDashboard';
import PrivateRoute from './pages/PrivateRoute'; // Importation correcte
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';
import AdminSalles from './pages/AdminSalles';
import AdminReservations from './pages/AdminReservations';
import SallesPage from './pages/SallesPage';
import PremiereConnexion from './pages/PremiereConnexion';
import MonProfil from './pages/MonProfil';
import PageSallesDisponibles from './pages/PageSallesDisponibles'; 
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import PlanningSalle from './pages/PlanningSalle';

import { useParams } from 'react-router-dom';

function PlanningSalleWrapper() {
  const { salleId } = useParams();
  return <PlanningSalle salleId={salleId} />;
}

function App() {
  // Composant principal de l'application
  // Il utilise React Router pour gérer la navigation entre les différentes pages
  // Il définit les routes publiques et privées de l'application
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/premiere-connexion" element={<PremiereConnexion />} />
        <Route path="/profil" element={<MonProfil />} />


        {/* Routes protégées */}
        <Route
          path="/reservation"
          // Route pour la page de réservation
          // Elle est protégée par la route privée et accessible uniquement aux utilisateurs connectés
          // Elle affiche le composant Reservation qui permet de réserver une salle
          // Il utilise le composant DatePicker pour sélectionner la date et les horaires
          // Il utilise le token d'accès pour authentifier les requêtes à l'API
          element={
            <PrivateRoute roles={['personnel', 'gestionnaire', 'admin']}>
                  <Reservation />
            </PrivateRoute>
          }
        />
        <Route
          path="/dashboard"
          // Route pour le tableau de bord du gestionnaire
          // Elle est protégée par la route privée et accessible uniquement aux gestionnaires
          // Elle affiche le composant Dashboard qui contient les salles disponibles et les réservations
          // Il utilise le token d'accès pour authentifier les requêtes à l'API
          // Il permet de visualiser les réservations et de gérer les salles
          element={
            <PrivateRoute roles={['gestionnaire']}>
              <Dashboard />
            </PrivateRoute>
          }
        />
        <Route
          
          path="/dashboard-user"
          // Route pour le tableau de bord utilisateur
          // Elle est protégée par la route privée et accessible uniquement aux utilisateurs connectés
          // Elle affiche le composant UserDashboard qui contient les informations de l'utilisateur
          // Il affiche les réservations de l'utilisateur et permet de gérer son profil
          element={
            <PrivateRoute roles={['personnel', 'gestionnaire', 'admin']}>
              <UserDashboard />
            </PrivateRoute>
          }
        />
        <Route path="/reset-password/:uid/:resetToken" element={<ResetPassword />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        <Route
          
          path="/mes-reservations"
          // Route pour la page de réservation des salles
          // Elle est protégée par la route privée et accessible uniquement aux utilisateurs connectés
          // Elle affiche le composant Reservation qui permet de réserver une salle
          // Il utilise le composant DatePicker pour sélectionner la date et les horaires
            element={
              <PrivateRoute roles={['personnel']}>
                <UserDashboard />
              </PrivateRoute>
          }
/>
        {/* <Route
          path="/profil"
          // Route pour la page de profil de l'utilisateur
        // Elle est protégée par la route privée et accessible uniquement aux utilisateurs connectés
          element={
            <PrivateRoute roles={['personnel', 'gestionnaire']}>
              <MonProfil />
            </PrivateRoute>
          }
        /> */}
            <Route
          path="/admin-dashboard"
          // Route pour le tableau de bord administrateur
  // Elle est protégée par la route privée et accessible uniquement aux administrateurs
  // Elle affiche le composant AdminDashboard qui contient les onglets pour gérer les utilisateurs,
          element={
          <PrivateRoute roles={['admin']}>
            <AdminDashboard />
          </PrivateRoute>
  }
/>
<Route path="/admin/users" element={
  // Route pour la gestion des utilisateurs
  // Elle est protégée par la route privée et accessible uniquement aux administrateurs
  // Elle affiche le composant AdminUsers qui permet de gérer les utilisateurs
  // Il permet de visualiser, ajouter, modifier et supprimer des utilisateurs
  <PrivateRoute roles={['admin']}>
    <AdminUsers />
  </PrivateRoute>
} />

<Route path="/admin/salles" element={
  // Route pour la gestion des salles
  // Elle est protégée par la route privée et accessible uniquement aux administrateurs
  // Elle affiche le composant AdminSalles qui permet de gérer les salles
  // Il permet de visualiser, ajouter, modifier et supprimer des salles
  <PrivateRoute roles={['admin']}>
    <AdminSalles />
  </PrivateRoute>
} />

<Route path="/admin/reservations" element={
  // Route pour la gestion des réservations
  // Elle est protégée par la route privée et accessible uniquement aux administrateurs
  // Elle affiche le composant AdminReservations qui permet de gérer les réservations
  // Il permet de visualiser, ajouter, modifier et supprimer des réservations
  // Il utilise la pagination pour afficher les réservations par page
  // Il utilise le token d'accès pour authentifier les requêtes à l'API
  <PrivateRoute roles={['admin']}>
    <AdminReservations />
  </PrivateRoute>
} />
<Route
  path="/salles"
  // Route pour la page des salles
  // Elle est protégée par la route privée et accessible uniquement aux gestionnaires
  // Elle affiche le composant SallesPage qui permet de visualiser les salles disponibles
  // Il utilise le token d'accès pour authentifier les requêtes à l'API
  // Il permet de filtrer les salles par type et de visualiser les détails des salles
  element={
    <PrivateRoute roles={['gestionnaire']}>
      <SallesPage />
    </PrivateRoute>
  }
/>
<Route
  path="/salles-disponibles"
  element={
    <PrivateRoute roles={['personnel', 'gestionnaire', 'admin']}>
      <PageSallesDisponibles />
    </PrivateRoute>
  }
/>
<Route path="/planning/:salleId" element={<PlanningSalleWrapper />} />


      </Routes>
    </Router>
  );
}

export default App;
