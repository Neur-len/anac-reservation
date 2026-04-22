import React, { useEffect, useState } from 'react';
import axios from 'axios';
import '../styles/Dashboard.css';
import ManagerSidebar from '../components/ManagerSidebar';
import { FaCheck, FaTimes, FaEye } from 'react-icons/fa';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import html2canvas from 'html2canvas';
import logoMinistere from '../assets/logo_ministere_transparent.png';
import logoAnac from '../assets/logo-transparent-usernavbar.png';
import ChangePasswordForm from '../components/ChangePasswordForm'; 
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const [profile, setProfile] = useState(null);
  const [showChangeForm, setShowChangeForm] = useState(false);
  const token = localStorage.getItem('accessToken');
  const [reservations, setReservations] = useState([]);
  const [salles, setSalles] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formSalle, setFormSalle] = useState({ nom: '', capacite: '' });
  const [editingSalle, setEditingSalle] = useState(null);
  const [page, setPage] = useState(1);
  const [reservationForm, setReservationForm] = useState({ salle: '', date: '', plage_debut: '', plage_fin: '', employe: '' });
  const [showReservationModal, setShowReservationModal] = useState(false);
  const [horaires, setHoraires] = useState([]);
  const [selectedHoraires, setSelectedHoraires] = useState([]);
  const [selectedReservations, setSelectedReservations] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchStatut, setSearchStatut] = useState('');
  const [searchDate, setSearchDate] = useState('');
  const [searchSalle, setSearchSalle] = useState('');

  const itemsPerPage = 10;

  
  useEffect(() => {
    fetchReservations();
    fetchSalles();
    // fetchProfile();
  }, []);

  const fetchReservations = async () => {
    try {
      const res = await axios.get('https://reserver-salle.anac.bj/api/reservations/', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReservations(res.data);
    } catch (err) {
      console.error("Erreur chargement réservations :", err);
    }
  };

  const fetchSalles = async () => {
    try {
      const res = await axios.get('https://reserver-salle.anac.bj/api/salles/', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSalles(res.data);
    } catch (err) {
      console.error("Erreur chargement salles :", err);
    }
  };

//   const fetchProfile = async () => {
//   try {
//     const res = await axios.get('http://127.0.0.1:8000/api/profile/', {
//       headers: { Authorization: `Bearer ${token}` }
//     });
//     console.log("Profil reçu :", res.data); // 👈 Ajoute ceci
//     setProfile(res.data);
//     if (res.data.first_login === true) {
//       console.log("Première connexion détectée ✅");
//       setShowChangeForm(true);
//     } else {
//       console.log("Pas en première connexion ❌");
//     }
//   } catch (err) {
//     console.error("Erreur profil :", err);
//   }
// };


    const handleValider = async (id) => {
  const confirmation = window.confirm("Êtes-vous sûr de vouloir valider cette réservation ?");
  if (!confirmation) return;

  try {
    await axios.patch(`https://reserver-salle.anac.bj/api/reservations/${id}/`, {
      statut: 'validee'
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });

    alert("Réservation validée avec succès !");
    fetchReservations(); // Actualise les données
  } catch (error) {
    console.error(error);
    alert("Une erreur s'est produite lors de la validation.");
  }
};


  const handleRefuser = async (id) => {
    const motif = prompt("Entrez le motif du refus :");
    if (!motif) return;

    await axios.patch(`https://reserver-salle.anac.bj/api/reservations/${id}/`, {
      statut: 'refusee',
      motif_refus: motif
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    fetchReservations();
  };

  const toggleHoraire = (horaire) => {
    setSelectedHoraires(prev =>
      prev.includes(horaire)
        ? prev.filter(h => h !== horaire)
        : [...prev, horaire]
    );
  };

  const handleSalleChange = async (e) => {
    const salleId = e.target.value;
    setReservationForm({ ...reservationForm, salle: salleId });
    setHoraires([]); // ici tu pourras charger dynamiquement
  };

  const handleDateChange = (e) => {
    setReservationForm({ ...reservationForm, date: e.target.value });
  };
  const handleReservationSubmit = async (e) => {
    e.preventDefault();
    try {
      const plages = selectedHoraires.map(h => {
        const [heure_debut, heure_fin] = h.split(' - ');
        return { heure_debut, heure_fin };
      });

      await axios.post('https://reserver-salle.anac.bj/api/reservations/', {
        salle: reservationForm.salle,
        date: reservationForm.date,
        plages,
        user: reservationForm.employe
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setShowReservationModal(false);
      setReservationForm({ salle: '', date: '', plage_debut: '', plage_fin: '', employe: '' });
      setSelectedHoraires([]);
      fetchReservations();
    } catch (err) {
      alert("Erreur lors de l'enregistrement !");
    }
  };
const handleAnnuler = (id) => {
  if (!window.confirm("Annuler cette réservation ?")) return;
  axios.post(`https://reserver-salle.anac.bj/api/reservations/${id}/annuler_reservation/`, null, {
    headers: { Authorization: `Bearer ${token}` }
  })
  .then(() => fetchReservations())
  .catch((err) => alert("Erreur annulation"));
};

const sortedReservations = [...reservations]
  .sort((a, b) => {
    const dateTimeA = new Date(`${a.date}T${a.plages?.[0]?.heure_debut || '00:00'}`);
    const dateTimeB = new Date(`${b.date}T${b.plages?.[0]?.heure_debut || '00:00'}`);
    return dateTimeA - dateTimeB;
 })
  .reverse(); 

  // const sortedReservations = [...reservations].sort((a, b) => {
  //   const dateTimeA = new Date(`${a.date}T${a.plages?.[0]?.heure_debut || '00:00'}`);
  //   const dateTimeB = new Date(`${b.date}T${b.plages?.[0]?.heure_debut || '00:00'}`);
  //   return dateTimeA - dateTimeB;
  // });

  const filteredReservations = sortedReservations.filter((r) => {
  const matchUser = r.user_username?.toLowerCase().includes(searchTerm.toLowerCase());
  const matchStatut = searchStatut ? r.statut === searchStatut : true;
  const matchDate = searchDate ? r.date === searchDate : true;
  const matchSalle = searchSalle ? r.salle_nom?.toLowerCase().includes(searchSalle.toLowerCase()) : true;

  return matchUser && matchStatut && matchDate && matchSalle;
});

const totalPages = Math.ceil(filteredReservations.length / itemsPerPage);
const displayedReservations = filteredReservations.slice(
  (page - 1) * itemsPerPage,
  page * itemsPerPage
);


const toggleSelectReservation = (id) => {
  setSelectedReservations(prev =>
    prev.includes(id) ? prev.filter(rid => rid !== id) : [...prev, id]
  );
};
const handleExportManager = () => {
  if (reservations.length === 0) {
    alert("Aucune réservation à exporter.");
    return;
  }

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'A4'
  });

  // Logos
  doc.addImage(logoMinistere, 'JPEG', 10, 10, 70, 40);
  doc.addImage(logoAnac, 'PNG', 130, 5, 70, 40);

  // Titre
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("Détails sur les réservations", 105, 42, { align: "center" });

  // Fonction horaires pour les réservations courtes
  const renderPlagesText = (r) => {
    if (!r.plages || r.plages.length === 0) return '—';
    const first = r.plages[0];
    const last = r.plages[r.plages.length - 1];
    const start = first.heure_debut?.slice(0, 5) || '';
    const end = last.heure_fin?.slice(0, 5) || '';
    return `${start} - ${end}`;
  };
const selected = reservations.filter(r => selectedReservations.includes(r.id));

if (selected.length === 0) {
  alert("Aucune réservation sélectionnée.");
  return;
}

  // Tableau
  autoTable(doc, {
    startY: 55,
    head: [['Salle', 'Date(s)', 'Horaires', 'Demandeur', 'Objet Réunion', 'Participants', 'Statut', 'Motif de refus']],
   body: selected.map(r => {
      // Vérification type
      const isLongue = r.date_debut && r.date_fin;

      // Date
      const dateText = isLongue
  ? `${r.date_debut}\n${r.date_fin}`
  : r.date || '—';


      // Horaires
      const horairesText = isLongue && r.heure_debut && r.heure_fin
  ? `${r.heure_debut.slice(0, 5)} - ${r.heure_fin.slice(0, 5)}`
  : renderPlagesText(r);


      // Demandeur
      const demandeur = r.user_username || '—';

      // Statut
      const statutText = r.statut === 'validee'
        ? 'Validée'
        : r.statut === 'refusee'
        ? 'Refusée'
        : r.statut === 'annulee'
        ? 'Annulée'
        : 'En attente';

      // Motif de refus
      const refusText = r.statut === 'refusee'
        ? (r.motif_refus || 'Non spécifié')
        : '—';

      // DEBUG SI BESOIN
      console.log("Type =", r.type, "| Date affichée =", dateText);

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
    alternateRowStyles: {
      fillColor: [240, 240, 240]
    }
  });

  doc.save("reservations_gestionnaire.pdf");
};


  const navigate = useNavigate();                // ici tu définis navigate
  const role = localStorage.getItem('role');  
  console.log("ROLE ACTUEL :", role);


    return (
    <div className="dashboard-layout">
      <ManagerSidebar />
      <div className="main-content-manager">
        <h2>Tableau de bord du gestionnaire</h2>
        {/* {showChangeForm && (
  <ChangePasswordForm token={token} onSuccess={() => setShowChangeForm(false)} />
)} */}

        <br/>

        <div className="summary-cards">
          <div className="card card-attente">
            <i className="icon">🕒</i>
            <div className="card-content">
              <h4>{reservations.filter(r => r.statut === 'en_attente').length}</h4>
              <p>En attente</p>
            </div>
          </div>
          <div className="card card-validee">
            <i className="icon">✅</i>
            <div className="card-content">
              <h4>{reservations.filter(r => r.statut === 'validee').length}</h4>
              <p>Validées</p>
            </div>
          </div>
          <div className="card card-refusee">
            <i className="icon">❌</i>
            <div className="card-content">
              <h4>{reservations.filter(r => r.statut === 'refusee').length}</h4>
              <p>Refusées</p>
            </div>
          </div>
        </div>



{/* )} */}

       
        <h3>Gestion des réservations</h3>
        <div className="search-filters">
  <input
    type="text"
    placeholder="Rechercher par demandeur"
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
  />
  <input
    type="text"
    placeholder="Rechercher par salle"
    value={searchSalle}
    onChange={(e) => setSearchSalle(e.target.value)}
  />
  {/* <input
    type="text"
    placeholder="Rechercher par date"
    value={searchDate}
    onChange={(e) => setSearchDate(e.target.value)}
  /> */}
  <select className= "statut-champ"
    value={searchStatut}
    onChange={(e) => setSearchStatut(e.target.value)}
  >
    <option value="">Tous les statuts</option>
    <option value="en_attente">En attente</option>
    <option value="validee">Validée</option>
    <option value="refusee">Refusée</option>
    <option value="annulee">Annulée</option>
  </select>
</div>

        <div style={{ marginBottom: '15px', display: 'flex', justifyContent: 'flex-end' }}>
  <button className="btn-export" onClick={handleExportManager}>
    Exporter en PDF
  </button>
</div>
<div className='table-container'>

        <table className="reservation-table">
  <thead>
    <tr>
      <th></th> {/* Colonne pour la case à cocher */}
      <th>Libellé_salle</th>
      <th>Date_reservée</th>
      <th>Horaire_réservée</th>
      <th>Demandeur</th>
      <th>Objet_réservation</th>
      <th>Participants</th>
      <th>Statut</th>
      <th>Motif_Refus</th>
      <th className="col-actions">Actions</th>
    </tr>
  </thead>
  <tbody>
  {displayedReservations.map((r) => {
    const estLongueDuree = r.date_debut && r.date_fin && r.date_debut !== r.date_fin;

    return (
      <tr key={r.id}>
        <td>
          <input
            type="checkbox"
            checked={selectedReservations.includes(r.id)}
            onChange={() => toggleSelectReservation(r.id)}
          />
        </td>

        {/* Libellé salle */}
        <td>{r.salle_nom}</td>

        {/* Dates réservées */}
        <td>
          {estLongueDuree
            ? `${r.date_debut} au ${r.date_fin}`
            : r.date_debut || r.date}
        </td>

        {/* Horaires réservés */}
        <td>
          {estLongueDuree ? (
            <span>{r.heure_debut?.slice(0, 5)} - {r.heure_fin?.slice(0, 5)} (chaque jour)</span>
          ) : (
            r.plages && r.plages.length > 0 ? (
              r.plages.map((plage, i) => (
                <span key={i}>
                  {plage.heure_debut?.slice(0, 5)} - {plage.heure_fin?.slice(0, 5)}
                  <br />
                </span>
              ))
            ) : '—'
          )}
        </td>

        {/* Demandeur */}
        <td>{r.user_username}</td>

        {/* Objet réservation */}
        <td>{r.titre || '—'}</td>

        {/* Participants */}
        <td>{r.participants || '—'}</td>

        {/* Statut */}
        <td>
          {r.statut === 'en_attente' && <span className="badge badge-attente">En attente</span>}
          {r.statut === 'validee' && <span className="badge badge-validee">Validée</span>}
          {r.statut === 'refusee' && <span className="badge badge-refusee">Refusée</span>}
          {r.statut === 'annulee' && <span className="badge badge-annulee">Annulée</span>}
        </td>

        {/* Motif refus */}
        <td>{r.statut === 'refusee' ? r.motif_refus || 'Non spécifié' : '—'}</td>

        {/* Actions */}
        <td className="col-actions">
          {r.statut === 'en_attente' && (
            <div className="btn-group">
              <button className="btn-action btn-valider" onClick={() => handleValider(r.id)}>Valider</button>
              <button className="btn-action btn-refuser" onClick={() => handleRefuser(r.id)}>Refuser</button>
            </div>
          )}
          <div className="btn-annuler">
            {r.statut === 'validee' && (
              <button onClick={() => handleAnnuler(r.id)} className="annuler-btn">Annuler</button>
            )}
          </div>
        </td>
      </tr>
    );
  })}
</tbody>

</table>
</div>


        {reservations.length > itemsPerPage && (
          <div className="pagination">
            <button onClick={() => setPage((prev) => Math.max(prev - 1, 1))} disabled={page === 1}>
              <ChevronLeft />
            </button>
            <span>{page} / {totalPages}</span>
            <button onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))} disabled={page === totalPages}>
              <ChevronRight />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};


export default Dashboard;




