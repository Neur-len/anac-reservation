import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/UserDashboard.css';
import Navbar from '../components/UserNavBar';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import html2canvas from 'html2canvas';
import logoMinistere from '../assets/logo_ministere_transparent.png';
import logoAnac from '../assets/logo-transparent-usernavbar.png';
import RetourDashboard from '../components/RetourDashboard';

const UserDashboard = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [reservations, setReservations] = useState([]);
  const [stats, setStats] = useState({ attente: 0, validee: 0, refusee: 0 });
  const [selectedReservations, setSelectedReservations] = useState([]);

  const reservationsPerPage = 4;
  const token = localStorage.getItem('accessToken');
  // userData est disponible si tu veux l'utiliser plus tard
  const userData = JSON.parse(localStorage.getItem('userData') || '{}');

  useEffect(() => {
    axios
      .get('https://reserver-salle.anac.bj/api/mes-reservations/', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((response) => {
        const allReservations = response.data || [];
        setReservations(allReservations);

        // Stats rapides
        const statsUpdate = { attente: 0, validee: 0, refusee: 0 };
        allReservations.forEach((res) => {
          if (res.statut === 'en_attente') statsUpdate.attente += 1;
          else if (res.statut === 'validee') statsUpdate.validee += 1;
          else if (res.statut === 'refusee') statsUpdate.refusee += 1;
        });
        setStats(statsUpdate);
      })
      .catch((error) => {
        console.error('Erreur lors de la récupération des réservations :', error);
      });
  }, [token]);

  /* ---------- Recherche ---------- */
  const filteredReservations = reservations.filter((res) => {
    const salleNom = (res.salle_nom || res.salle?.nom || '').toLowerCase();
    const term = searchTerm.toLowerCase();
    return salleNom.includes(term) || res.date.includes(term);
  });

  /* ---------- Tri du plus récent au plus ancien ---------- */
  const sortedReservations = [...filteredReservations].sort((a, b) => {
    // Tri principal : date décroissante
    const diff = new Date(a.date) - new Date(b.date);
    if (diff !== 0) return diff;

    // (Optionnel) en cas d'égalité de date, trier par la première plage horaire (si dispo)
    const getFirstHeure = (r) => {
      if (!r.plages || r.plages.length === 0) return '00:00';
      const first = r.plages[0];
      return typeof first === 'string' ? first : first.heure || '00:00';
    };
    return getFirstHeure(b).localeCompare(getFirstHeure(a));
  });

  /* ---------- Pagination ---------- */
  const totalPages = Math.ceil(sortedReservations.length / reservationsPerPage);
  const displayedReservations = sortedReservations.slice(
    (page - 1) * reservationsPerPage,
    page * reservationsPerPage
  );

  /* ---------- Rendu d'une cellule plages horaires ---------- */
  const renderPlages = (res) => {
    if (!res.plages || res.plages.length === 0) return '—';
    return res.plages.map((plage, i) => {
      const h = typeof plage === 'string' ? plage : plage.heure || plage; // fallback
      return (
        <span key={i}>
          {h}
          <br />
        </span>
      );
    });
  };

  const toggleSelectReservation = (id) => {
  setSelectedReservations(prev =>
    prev.includes(id) ? prev.filter(rid => rid !== id) : [...prev, id]
  );
};
const renderPlagesText = (r) => {
  if (r.type === 'longue' && r.heure_debut && r.heure_fin) {
    return `${r.heure_debut} - ${r.heure_fin}`;
  }

  return r.plages && r.plages.length > 0
    ? r.plages.map(plage =>
        typeof plage === 'string'
          ? plage
          : `${plage.heure_debut?.slice(0, 5)} - ${plage.heure_fin?.slice(0, 5)}`
      ).join('\n')
    : '—';
};



  const handleExportSelected = () => {
  const selected = reservations.filter(r => selectedReservations.includes(r.id));

  if (selected.length === 0) {
    alert("Aucune réservation sélectionnée.");
    return;
  }

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'A4'
  });

  // Ajout des logos
  const imgWidth = 70;
  const imgHeight = 40;
  doc.addImage(logoMinistere, 'JPEG', 10, 10, imgWidth, imgHeight);
  doc.addImage(logoAnac, 'PNG', 130, 5, 70, 40);

  // Titre
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("Détails sur les réservations", 105, 42, { align: "center" });

  // Fonction robuste de formatage de date
  const formatDate = (d) => {
    if (!d) return '—';
    if (Array.isArray(d)) {
      return d.map(date => formatDate(date)).join(', ');
    }
    if (typeof d === 'string') {
      const clean = d.replace(/[^\d\-]/g, ''); // Supprime caractères parasites
      return clean.slice(0, 10);
    }
    if (d instanceof Date) return d.toISOString().slice(0, 10);
    return String(d).replace(/[^\d\-]/g, '').slice(0, 10);
  };

  // Ajout du tableau
  autoTable(doc, {
    startY: 55,
    head: [['Salle', 'Date(s)', 'Horaires', 'Objet Réunion', 'Participants', 'Statut', 'Motif de refus']],
   body: selected.map(r => {
  // console.log("DEBUG réservation :", r);
      const dateText =
        r.type === 'longue' && r.date_debut && r.date_fin
          ? `${formatDate(r.date_debut)} - ${formatDate(r.date_fin)}`
          : formatDate(r.date);

      return [
        r.salle_nom || '—',
        dateText,
        renderPlagesText(r),
        r.titre || '—',
        String(r.participants || '—'),
        r.statut === 'validee'
          ? 'Validée'
          : r.statut === 'refusee'
          ? 'Refusée'
          : r.statut === 'annulee'
          ? 'Annulée'
          : 'En attente',
        r.statut === 'refusee' ? (r.motif_refus || 'Non spécifié') : '—'
      ];
    }),
    styles: {
      fontSize: 10,
      cellPadding: 3,
      overflow: 'linebreak'
    },
    headStyles: {
      fillColor: [0, 51, 102],
      textColor: 255,
      fontStyle: 'bold'
    },
    bodyStyles: {
      valign: 'middle'
    },
    alternateRowStyles: {
      fillColor: [240, 240, 240]
    }
  });

  doc.save("reservations_selectionnees.pdf");
};

const role = localStorage.getItem('role');
  return (
    <div className="user-dashboard">
      {/* Affichage conditionnel de la navbar */}
      {role === 'personnel' && <Navbar />}
      
      <div className="dashboard-container">
        {(role === 'gestionnaire' || role === 'admin') && <RetourDashboard />}
        <h2>Mes réservations</h2>

        {/* Cartes récap */}
        <div className="summary-cards">
          <div className="card card-attente">
            <p>En attente</p>
            <h3>{stats.attente}</h3>
          </div>
          <div className="card card-validee">
            <p>Validées</p>
            <h3>{stats.validee}</h3>
          </div>
          <div className="card card-refusee">
            <p>Refusées</p>
            <h3>{stats.refusee}</h3>
          </div>
        </div>

        {/* Barre top : bouton + recherche */}
        <div className="top-bar">
          <button className="add-button" onClick={() => navigate('/reservation')}>
            + Nouvelle Réservation
          </button>
          <input
            type="text"
            className="search-input"
            placeholder="Rechercher par salle ou date..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1); // reset à la page 1
            }}
          />
        </div>

        <div className="export-container">
  <button className="btn-export" onClick={handleExportSelected}>
    Exporter en PDF
  </button>
  </div>

        {/* Tableau */}
        <table className="reservation-table">
  <thead>
    <tr className="reservation-table-header">
      <th></th>
      <th>Salle</th>
      <th>Date réservée</th>
      <th>Horaire réservée</th>
      <th>Statut</th>
      <th>Objet réservation</th>
      <th>Participants</th>
      <th>Motif de refus</th>
    </tr>
  </thead>
  <tbody>
    {displayedReservations.length === 0 ? (
      <tr>
        <td colSpan="8" className="no-data">
          Aucune réservation trouvée.
        </td>
      </tr>
    ) : (
      displayedReservations.map((res, index) => (
        <tr key={res.id ?? index}>
          <td>
            <input
              type="checkbox"
              checked={selectedReservations.includes(res.id)}
              onChange={() => toggleSelectReservation(res.id)}
            />
          </td>

          <td>{res.salle_nom || res.salle?.nom || '—'}</td>

          {/* Affichage des dates */}
          <td>
            {res.type === 'longue' && res.date_debut && res.date_fin
              ? `${res.date_debut} → ${res.date_fin}`
              : res.date || '—'}
          </td>

          {/* Affichage des horaires */}
          <td>
            {res.type === 'longue' && res.heure_debut && res.heure_fin ? (
              `${res.heure_debut} → ${res.heure_fin}`
            ) : res.plages && res.plages.length > 0 ? (
              res.plages.map((plage, i) => (
                <span key={i}>
                  {plage.heure_debut} - {plage.heure_fin}
                  <br />
                </span>
              ))
            ) : (
              '—'
            )}
          </td>

          <td>
            <span
              className={`status-badge ${
                res.statut === 'validee'
                  ? 'status-validee'
                  : res.statut === 'refusee'
                  ? 'status-refusee'
                  : res.statut === 'annulee'
                  ? 'status-annulee'
                  : 'status-en-cours'
              }`}
            >
              {res.statut === 'validee'
                ? 'Validée'
                : res.statut === 'refusee'
                ? 'Refusée'
                : res.statut === 'annulee'
                ? 'Annulée'
                : 'En attente'}
            </span>
          </td>

          <td>{res.titre || '—'}</td>
          <td>{res.participants || '—'}</td>
          <td>{res.statut === 'refusee' && res.motif_refus ? res.motif_refus : '—'}</td>
        </tr>
      ))
    )}
  </tbody>
</table>


        {/* Pagination */}
        {totalPages > 1 && (
          <div className="pagination">
            <button disabled={page === 1} onClick={() => setPage(page - 1)}>
              Précédent
            </button>
            <span>
              Page {page} / {totalPages}
            </span>
            <button disabled={page === totalPages} onClick={() => setPage(page + 1)}>
              Suivant
            </button>
          </div>
        )}
      </div>

      {/* <footer className="footer">Réservation de salles – ANAC - 2025</footer> */}
    </div>
  );
};

export default UserDashboard;
