// src/pages/AdminUsers.js
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import '../styles/Admin.css';
import { FaTrash, FaEdit, FaEye } from 'react-icons/fa';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [newUser, setNewUser] = useState({
    username: '',
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    role: 'personnel'
  });
  const [viewUser, setViewUser] = useState(null);

  const token = localStorage.getItem('accessToken');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = () => {
    axios.get('https://reserver-salle.anac.bj/api/admin/utilisateurs/', {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => setUsers(res.data))
    .catch(err => console.error("Erreur chargement utilisateurs :", err));
  };

  const handleAddUser = () => {
    const { username, email, password, role } = newUser;
    if (!username || !email || !password || !role) {
      alert("Tous les champs sont obligatoires");
      return;
    }

    axios.post('https://reserver-salle.anac.bj/api/admin/utilisateurs/', newUser, {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => {
      setUsers([...users, res.data]);
      setShowModal(false);
      resetForm();
    })
    .catch(err => console.error("Erreur ajout utilisateur :", err));
  };

  const handleDelete = (id) => {
  if (!window.confirm("Supprimer cet utilisateur ?")) return;

  axios.delete(`https://reserver-salle.anac.bj/api/admin/utilisateurs/${id}/`, {
    headers: { Authorization: `Bearer ${token}` }
  })
  .then(() => {
    setUsers(users.filter(u => u.id !== id));
  })
  .catch(err => {
    console.error("Erreur suppression :", err);
    alert("Erreur lors de la suppression");
  });
};

const openViewModal = (user) => {
  setViewUser(user);
  setShowModal('view');
};


  const openEditModal = (user) => {
    // Ouvre le modal pour modifier un utilisateur
    // Pré-remplit les champs avec les données de l'utilisateur sélectionné
    setEditUser({ ...user });
    setShowModal(true);
  };

  const updateUser = () => {
  axios.put(`https://reserver-salle.anac.bj/api/admin/utilisateurs/${editUser.id}/`, editUser, {
    headers: { Authorization: `Bearer ${token}` }
  })
  .then(() => {
    fetchUsers();
    setShowModal(false);
    setEditUser(null);
  })
  .catch(err => {
    console.error("Erreur mise à jour :", err);
    alert("Erreur lors de la mise à jour");
  });
};

const [searchTerm, setSearchTerm] = useState('');

  const resetForm = () => {
    setNewUser({ username: '', email: '', password: '', first_name: '', last_name: '', role: 'personnel' });
  };

  return (
    <div className="admin-container">
      <h2>Gestion des utilisateurs</h2>
      <button className="btn-ajouter" onClick={() => { setShowModal(true); setEditUser(null); }}>+ Ajouter un utilisateur</button>
    <input
  type="text"
  placeholder="Rechercher..."
  value={searchTerm}
  onChange={(e) => setSearchTerm(e.target.value)}
  className="search-bar-user"
/>

      {(showModal && (editUser || !editUser)) && (
        <div className="modal">
          <div className="modal-content">
            <span className="close" onClick={() => setShowModal(false)}>&times;</span>
            <h3>{editUser ? "Modifier l'utilisateur" : "Ajouter un utilisateur"}</h3>
            <input type="text" placeholder="Nom d'utilisateur" value={editUser ? editUser.username : newUser.username} onChange={e => editUser ? setEditUser({ ...editUser, username: e.target.value }) : setNewUser({ ...newUser, username: e.target.value })} />
            <input type="text" placeholder="Nom" value={editUser ? editUser.first_name : newUser.first_name} onChange={e => editUser ? setEditUser({ ...editUser, first_name: e.target.value }) : setNewUser({ ...newUser, first_name: e.target.value })} />
            <input type="text" placeholder="Prénom" value={editUser ? editUser.last_name : newUser.last_name} onChange={e => editUser ? setEditUser({ ...editUser, last_name: e.target.value }) : setNewUser({ ...newUser, last_name: e.target.value })} />
            <input type="email" placeholder="Adresse email" value={editUser ? editUser.email : newUser.email} onChange={e => editUser ? setEditUser({ ...editUser, email: e.target.value }) : setNewUser({ ...newUser, email: e.target.value })} />
            {!editUser && (
              <input type="password" placeholder="Mot de passe" value={newUser.password} onChange={e => setNewUser({ ...newUser, password: e.target.value })} />
            )}
            <select value={editUser ? editUser.role : newUser.role} onChange={e => editUser ? setEditUser({ ...editUser, role: e.target.value }) : setNewUser({ ...newUser, role: e.target.value })}>
              <option value="admin">Administrateur</option>
              <option value="gestionnaire">Gestionnaire</option>
              <option value="personnel">Personnel</option>
            </select>
            <button onClick={editUser ? updateUser : handleAddUser}>{editUser ? "Enregistrer" : "Ajouter"}</button>
          </div>
        </div>
      )}

      {showModal === 'view' && viewUser && (
  <div className="modal">
    <div className="modal-content">
      <span className="close" onClick={() => setShowModal(false)}>&times;</span>
      <h3>Détails de l'utilisateur</h3>
      <p><strong>Nom d'utilisateur :</strong> {viewUser.username}</p>
      <p><strong>Nom :</strong> {viewUser.first_name || '—'}</p>
      <p><strong>Prénom :</strong> {viewUser.last_name || '—'}</p>
      <p><strong>Email :</strong> {viewUser.email}</p>
      <p><strong>Rôle :</strong> {viewUser.role || '—'}</p>
    </div>
  </div>
)}

      <table className="user-table">
        <thead>
          <tr>
            <th>Nom d'utilisateur</th>
            <th>Nom</th>
            <th>Prénom</th>
            <th>Email</th>
            <th>Rôle</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users
  .filter(user =>
    user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.role.toLowerCase().includes(searchTerm.toLowerCase())
  )
  .map(user => (
            <tr key={user.id}>
              <td>{user.username}</td>
              <td>{user.first_name || '—'}</td>
              <td>{user.last_name || '—'}</td>
              <td>{user.email}</td>
              <td>{user.role || '—'}</td>
              <td>
                <FaEye
    onClick={() => openViewModal(user)}
    style={{ cursor: 'pointer', marginRight: '10px', color: 'green' }}
    title="Visualiser"
  />
                <FaEdit onClick={() => openEditModal(user)} style={{ cursor: 'pointer', marginRight: '10px', color: 'blue' }} title="Modifier" />
                <FaTrash onClick={() => handleDelete(user.id)} style={{ cursor: 'pointer', color: 'red' }} title="Supprimer" />
                
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AdminUsers;
