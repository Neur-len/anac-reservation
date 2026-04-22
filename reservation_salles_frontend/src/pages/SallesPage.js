import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import axios from 'axios';
import ManagerSidebar from '../components/ManagerSidebar';
import '../styles/Dashboard.css';
import { FaEdit, FaTrash, FaPlus } from 'react-icons/fa';

const SallesPage = () => {
  const token = localStorage.getItem('accessToken');
  const userData = JSON.parse(localStorage.getItem('userData') || '{}');

  const [salles, setSalles] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formSalle, setFormSalle] = useState({ nom: '', capacite: '' });
  const [editingSalle, setEditingSalle] = useState(null);

  useEffect(() => {
    if (userData.role === 'gestionnaire') {
      fetchSalles();
    }
  }, [token]);

  const fetchSalles = async () => {
    try {
      const res = await axios.get('https://reserver-salle.anac.bj/api/salles/', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSalles(res.data);
    } catch (err) {
      console.error("Erreur lors du chargement des salles :", err);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingSalle(null);
    setFormSalle({ nom: '', capacite: '' });
  };

  const handleSubmitSalle = async (e) => {
    e.preventDefault();
    const headers = { Authorization: `Bearer ${token}` };

    try {
      if (editingSalle) {
        await axios.put(`https://reserver-salle.anac.bj/api/salles/${editingSalle.id}/`, formSalle, { headers });
      } else {
        await axios.post('https://reserver-salle.anac.bj/api/salles/', formSalle, { headers });
      }
      fetchSalles();
      closeModal();
    } catch (err) {
      console.error("Erreur lors de l'enregistrement :", err);
    }
  };

  const handleEditSalle = (salle) => {
    setEditingSalle(salle);
    setFormSalle({ nom: salle.nom, capacite: salle.capacite });
    setShowModal(true);
  };

  // const handleDeleteSalle = async (id) => {
  //   if (window.confirm('Supprimer cette salle ?')) {
  //     try {
  //       await axios.delete(`http://127.0.0.1:8000/api/salles/${id}/`, {
  //         headers: { Authorization: `Bearer ${token}` }
  //       });
  //       fetchSalles();
  //     } catch (err) {
  //       console.error("Erreur lors de la suppression :", err);
  //     }
  //   }
  // };

  // Redirection si l'utilisateur n'est pas gestionnaire
  if (userData.role !== 'gestionnaire') {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="dashboard-layout">
      <ManagerSidebar />
      <div className="main-content-manager">
        <h2>Gestion des Salles</h2>

        <div className="container-btn-ajouter">
          <FaPlus
            title="Ajouter une salle"
            onClick={() => setShowModal(true)}
            style={{
              cursor: 'pointer',
              color: 'green',
              fontSize: '1.5rem',
              backgroundColor: '#f0f0f0',
              borderRadius: '50%',
              padding: '10px'
            }}
          />
        </div>

        <table>
          <thead>
            <tr>
              <th>Nom</th>
              <th>Capacité</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {salles.map((salle) => (
              <tr key={salle.id}>
                <td>{salle.nom}</td>
                <td>{salle.capacite}</td>
                <td>
                  <FaEdit
                    title="Modifier"
                    onClick={() => handleEditSalle(salle)}
                    style={{ cursor: 'pointer', color: 'orange', marginRight: '10px' }}
                  />
                  
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {showModal && (
          <div className="modal">
            <div className="modal-content">
              <h4>{editingSalle ? 'Modifier une salle' : 'Ajouter une salle'}</h4>
              <form onSubmit={handleSubmitSalle}>
                <input
                  type="text"
                  placeholder="Nom de la salle"
                  value={formSalle.nom}
                  onChange={(e) => setFormSalle({ ...formSalle, nom: e.target.value })}
                  required
                />
                <input
                  type="number"
                  placeholder="Capacité"
                  value={formSalle.capacite}
                  onChange={(e) => setFormSalle({ ...formSalle, capacite: e.target.value })}
                  required
                />
                <div className="modal-buttons">
                  <button type="submit">Enregistrer</button>
                  <button type="button" onClick={closeModal}>Annuler</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SallesPage;
