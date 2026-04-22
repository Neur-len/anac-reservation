// AdminReservations.js complet avec :
// - Export PDF des réservations sélectionnées
// - Barre de recherche par salle, date, utilisateur, statut
// - PDF stylisé avec entête ANAC + Ministère
// Tu peux maintenant l'utiliser directement.

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import '../styles/AdminReservations.css';
import { FaTrash, FaPlus, FaChevronLeft, FaChevronRight, FaCheck, FaTimes, FaFilePdf } from 'react-icons/fa';
import logoMinistere from '../assets/logo_ministere_transparent.png';
import logoAnac from '../assets/logo-transparent-usernavbar.png';

const AdminReservations = () => {
  const [reservations, setReservations] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const reservationsPerPage = 4;
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedReservations, setSelectedReservations] = useState([]);

  const token = localStorage.getItem('accessToken');

  useEffect(() => {
    fetchReservations();
  }, []);

  const fetchReservations = () => {
    axios.get('https://reserver-salle.anac.bj/api/reservations/', {
      headers: { Authorization: `Bearer ${token}` },
    })
    .then(res => {
      setReservations(res.data);
    })
    .catch(err => console.error("Erreur de chargement:", err));
  };

  const deleteReservation = (id) => {
    if (!window.confirm("Supprimer cette réservation ?")) return;
    axios.delete(`https://reserver-salle.anac.bj/api/reservations/${id}/`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    .then(fetchReservations)
    .catch(err => console.error("Erreur suppression:", err));
  };

  const updateReservationStatus = (id, statut) => {
    axios.patch(`https://reserver-salle.anac.bj/api/reservations/${id}/`, 
      { statut },
      { headers: { Authorization: `Bearer ${token}` } })
    .then(fetchReservations)
    .catch(err => console.error("Erreur mise à jour:", err));
  };

  // === FILTRAGE & TRI ===
  const filteredReservations = reservations.filter((r) => {
    const salle = r.salle_nom || r.salle?.nom || '';
    const user = r.user?.username || r.user_email || '';
    const date = r.date || '';
    const statut = r.statut || '';
    return (
      salle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.toLowerCase().includes(searchTerm.toLowerCase()) ||
      date.includes(searchTerm) ||
      statut.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const sortedReservations = [...filteredReservations].sort((a, b) => {
    const dateA = new Date(`${a.date}T${a.plages?.[0]?.heure_debut || '00:00'}`);
    const dateB = new Date(`${b.date}T${b.plages?.[0]?.heure_debut || '00:00'}`);
    return dateB - dateA; // Les plus récentes en premier
  });

  // === PAGINATION ===
  const indexOfLast = currentPage * reservationsPerPage;
  const indexOfFirst = indexOfLast - reservationsPerPage;
  const currentReservations = sortedReservations.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(sortedReservations.length / reservationsPerPage);

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const handleSelect = (id) => {
    setSelectedReservations(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleExportAdmin = () => {
    const selected = reservations.filter(r => selectedReservations.includes(r.id));

    if (selected.length === 0) {
      alert("Aucune réservation sélectionnée.");
      return;
    }

    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'A4' });
    doc.addImage(logoMinistere, 'JPEG', 10, 10, 70, 40);
    doc.addImage(logoAnac, 'PNG', 130, 5, 70, 40);

    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Détails sur les réservations", 105, 42, { align: "center" });

    const renderPlagesText = (r) => {
      if (!r.plages || r.plages.length === 0) return '—';
      const first = r.plages[0];
      const last = r.plages[r.plages.length - 1];
      const start = first.heure_debut?.slice(0, 5) || '';
      const end = last.heure_fin?.slice(0, 5) || '';
      return `${start} - ${end}`;
    };

    autoTable(doc, {
      startY: 55,
      head: [['Salle', 'Date(s)', 'Horaires', 'Demandeur', 'Objet Réunion', 'Participants', 'Statut', 'Motif de refus']],
      body: selected.map(r => {
        const isLongue = r.date_debut && r.date_fin;
        const dateText = isLongue ? `${r.date_debut}\n${r.date_fin}` : r.date || '—';
        const horairesText = isLongue && r.heure_debut && r.heure_fin
          ? `${r.heure_debut.slice(0,5)} - ${r.heure_fin.slice(0,5)}`
          : renderPlagesText(r);
        const demandeur = r.user_username || '—';
        const statutText = r.statut === 'validee' ? 'Validée'
                          : r.statut === 'refusee' ? 'Refusée'
                          : r.statut === 'annulee' ? 'Annulée'
                          : 'En attente';
        const refusText = r.statut === 'refusee' ? (r.motif_refus || 'Non spécifié') : '—';
        return [
          r.salle_nom || '—',
          dateText,
          horairesText,
          demandeur,
          r.titre || '—',
          String(r.participants || '—'),
          statutText,
          refusText
        ];
      }),
      styles: { fontSize: 10, cellPadding: 3, overflow: 'linebreak' },
      headStyles: { fillColor: [0,51,102], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [240,240,240] }
    });

    doc.save("reservations_admin.pdf");
  };

  return (
    <div className="admin-content">
      <div className="header-zone">
        <h2 className="admin-title">Gestion des Réservations</h2>
        <div className="export-wrapper">
          <button className="btn-pdf" onClick={handleExportAdmin}>
            <FaFilePdf /> Exporter PDF
          </button>
        </div>
      </div>

      <input
        type="text"
        placeholder="Rechercher par salle, date, statut ou utilisateur..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="search-bar"
      />

      <table className="admin-table">
        <thead>
          <tr>
            <th></th>
            <th>Salle</th>
            <th>Date</th>
            <th>Horaire(s)</th>
            <th>Demandeur</th>
            <th>Objet_réservation</th>
            <th>Participants</th>
            <th>Statut</th>
            <th>Motif Refus</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {currentReservations.map((r) => {
            const estLongueDuree = r.date_debut && r.date_fin && r.date_debut !== r.date_fin;

            return (
              <tr key={r.id}>
                <td>
                  <input
                    type="checkbox"
                    checked={selectedReservations.includes(r.id)}
                    onChange={() => handleSelect(r.id)}
                  />
                </td>
                <td>{r.salle_nom}</td>
                <td>{estLongueDuree ? `${r.date_debut} au ${r.date_fin}` : r.date_debut || r.date}</td>
                <td>
                  {estLongueDuree ? (
                    <span>{r.heure_debut?.slice(0,5)} - {r.heure_fin?.slice(0,5)} (chaque jour)</span>
                  ) : (
                    r.plages && r.plages.length > 0 ? (
                      r.plages.map((plage, i) => (
                        <span key={i}>{plage.heure_debut?.slice(0,5)} - {plage.heure_fin?.slice(0,5)}<br/></span>
                      ))
                    ) : '—'
                  )}
                </td>
                <td>{r.user_username}</td>
                <td>{r.titre || '—'}</td>
                <td>{r.participants || '—'}</td>
                <td>
                  <span className={`status-badge ${
                    r.statut === 'validee' ? 'status-validee'
                    : r.statut === 'refusee' ? 'status-refusee'
                    : r.statut === 'annulee' ? 'status-annulee'
                    : 'status-attente'
                  }`}>
                    {r.statut === 'validee' ? 'Validée'
                    : r.statut === 'refusee' ? 'Refusée'
                    : r.statut === 'annulee' ? 'Annulée'
                    : 'En attente'}
                  </span>
                </td>
                <td>{r.statut === 'refusee' ? r.motif_refus || 'Non spécifié' : '—'}</td>
                <td>
                  <FaCheck onClick={() => updateReservationStatus(r.id, 'validee')} style={{cursor:'pointer', color:'green'}}/>
                  <FaTimes onClick={() => updateReservationStatus(r.id, 'refusee')} style={{cursor:'pointer', color:'red', marginLeft:8}}/>
                  <FaTrash onClick={() => deleteReservation(r.id)} style={{cursor:'pointer', color:'red', marginLeft:8}}/>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {totalPages > 1 && (
        <div className="pagination">
          <button onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1}><FaChevronLeft/></button>
          <span>{currentPage} / {totalPages}</span>
          <button onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages}><FaChevronRight/></button>
        </div>
      )}
    </div>
  );
};

export default AdminReservations;
