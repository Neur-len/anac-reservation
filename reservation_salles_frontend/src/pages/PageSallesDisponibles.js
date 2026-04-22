import React from 'react';
import ListeSalles from '../components/ListeSalles';
import DisponibilitesSalles from '../components/Disponibilites';
import '../styles/PageSallesDisponibles.css';
import UserNavBar from '../components/UserNavBar';
// import ManagerSidebar from '../components/ManagerSidebar';
import TopBar from '../components/TopBar';

const PageSallesDisponibles = () => {
    const role = localStorage.getItem('role');

  return (
     <>
    {role === 'personnel' && <UserNavBar />}
    {role === 'admin' && <TopBar />}

    <div className="page-salles-container">
        <button
  className="dashboard-button"
  onClick={() => {
    const role = localStorage.getItem('role');
    if (role === 'admin') window.location.href = '/admin-dashboard';
    else if (role === 'gestionnaire') window.location.href = '/dashboard';
    else if (role === 'personnel') window.location.href = '/mes-reservations';
    else alert('Rôle inconnu. Veuillez vous reconnecter.');
  }}
>
  Accéder à votre espace
</button>

      {/* <h1 className="page-title">Salles disponibles à la réservation</h1>
      <p className="page-subtitle">
        Consultez les salles disponibles et leurs créneaux horaires. Réservez en un clic.
      </p> */}

      <section className="section">
        <ListeSalles />
      </section>

      <section className="section">
        <DisponibilitesSalles />
      </section>
    </div>
    </>
  );
};

export default PageSallesDisponibles;
