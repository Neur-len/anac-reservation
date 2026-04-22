import React, { useState } from 'react';
import AdminUsers from './AdminUsers';
import AdminSalles from './AdminSalles';
import AdminReservations from './AdminReservations';
import '../styles/AdminDashboard.css'; 
import TopBar from '../components/TopBar'; 
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';


// Composant pour le tableau de bord administrateur
// Il permet de gérer les utilisateurs, les salles et les réservations



const AdminDashboard = () => {
  // État pour gérer l'onglet actif
  // Il permet de basculer entre les différentes sections du tableau de bord
  const [activeTab, setActiveTab] = useState('utilisateurs');
const navigate = useNavigate();
const role = localStorage.getItem('role');

useEffect(() => {
  const role = localStorage.getItem('role');
  console.log('Rôle actuel :', role);
}, []);

  return (
    // Composant principal du tableau de bord administrateur
    // Il contient la barre supérieure, le titre et les onglets pour naviguer entre les
    <div className="admin-dashboard">
       <TopBar/>
      <h1 className="dashboard-title">Tableau de bord administrateur</h1>

      <div className="admin-tabs">
        <button
          className={`tab-button ${activeTab === 'utilisateurs' ? 'active' : ''}`}
          onClick={() => setActiveTab('utilisateurs')}
        >
          Utilisateurs
        </button>
        <button
          className={`tab-button ${activeTab === 'salles' ? 'active' : ''}`}
          onClick={() => setActiveTab('salles')}
        >
          Salles
        </button>
        <button
          className={`tab-button ${activeTab === 'reservations' ? 'active' : ''}`}
          onClick={() => setActiveTab('reservations')}
        >
          Réservations
        </button>
        <button
  className="tab-button"
  onClick={() => navigate('/salles-disponibles')}
>
  Salles disponibles
</button>
{role === 'admin' && (
  <>
    <button
      className="tab-button"
      onClick={() => navigate('/reservation')}
    >
      Réserver une salle
    </button>
    <button
      className="tab-button"
      onClick={() => navigate('/dashboard-user')}
    >
      Mes réservations
    </button>
  </>
)}

      </div>

      <div className="tab-content">
        {/* Affichage du contenu en fonction de l'onglet actif */}
        {activeTab === 'utilisateurs' && <AdminUsers />}
        {activeTab === 'salles' && <AdminSalles />}
        {activeTab === 'reservations' && <AdminReservations />}
      </div>
    </div>
  );
};

export default AdminDashboard;
