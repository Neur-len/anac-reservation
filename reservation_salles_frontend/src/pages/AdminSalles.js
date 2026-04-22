// src/pages/AdminSalles.js
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { FaEdit, FaTrash, FaPlus } from 'react-icons/fa';
import '../styles/Admin.css';

const AdminSalles = () => {
  const [salles, setSalles] = useState([]);
  const [nom, setNom] = useState('');
  const [capacite, setCapacite] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editNom, setEditNom] = useState('');
  const [editCapacite, setEditCapacite] = useState('');

  const token = localStorage.getItem('accessToken');

  const fetchSalles = () => {
    axios.get('https://reserver-salle.anac.bj/api/salles/', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => setSalles(res.data))
      .catch(err => console.error("Erreur lors du chargement des salles :", err));
  };

  useEffect(() => {
    fetchSalles();
  }, []);

  const handleAddSalle = () => {
    if (!nom || !capacite) return alert("Tous les champs sont obligatoires");
    axios.post('https://reserver-salle.anac.bj/api/salles/', { nom, capacite }, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(() => {
        fetchSalles();
        setNom('');
        setCapacite('');
      })
      .catch(err => console.error("Erreur lors de l'ajout :", err));
  };

  const handleDeleteSalle = (id) => {
    if (!window.confirm("Supprimer cette salle ?")) return;
    axios.delete(`https://reserver-salle.anac.bj/api/salles/${id}/`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(fetchSalles)
      .catch(err => console.error("Erreur lors de la suppression :", err));
  };

  const startEditing = (salle) => {
    setEditingId(salle.id);
    setEditNom(salle.nom);
    setEditCapacite(salle.capacite);
  };

  const handleUpdateSalle = () => {
    axios.put(`https://reserver-salle.anac.bj/api/salles/${editingId}/`, {
      nom: editNom,
      capacite: editCapacite
    }, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(() => {
        fetchSalles();
        setEditingId(null);
        setEditNom('');
        setEditCapacite('');
      })
      .catch(err => console.error("Erreur lors de la mise à jour :", err));
  };

  return (
    <div className="admin-container">
      <h2 className="admin-title">Gestion des Salles</h2>

      <table className="salle-table">
        <thead>
          <tr>
            <th>Nom</th>
            <th>Capacité</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {salles.map(salle => (
            <tr key={salle.id}>
              <td>{editingId === salle.id ? (
                <input value={editNom} onChange={(e) => setEditNom(e.target.value)} />
              ) : salle.nom}</td>
              <td>{editingId === salle.id ? (
                <input type="number" value={editCapacite} onChange={(e) => setEditCapacite(e.target.value)} />
              ) : salle.capacite}</td>
              <td>
                {editingId === salle.id ? (
                  <button className="btn-update" onClick={handleUpdateSalle}>Enregistrer</button>
                ) : (
                  <>
                    <FaEdit className="icon edit-icon" onClick={() => startEditing(salle)} />
                    <FaTrash className="icon delete-icon" onClick={() => handleDeleteSalle(salle.id)} />
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <button className="add-button" onClick={handleAddSalle}>
        <FaPlus /> Ajouter une salle
      </button>

      <div className="form-inline">
        <input
          type="text"
          placeholder="Nom de la salle"
          value={nom}
          onChange={(e) => setNom(e.target.value)}
        />
        <input
          type="number"
          placeholder="Capacité"
          value={capacite}
          onChange={(e) => setCapacite(e.target.value)}
        />
      </div>
    </div>
  );
};

export default AdminSalles;