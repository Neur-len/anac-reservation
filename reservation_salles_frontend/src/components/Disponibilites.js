// Disponibilites.js
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Modal from 'react-modal';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import '../styles/Disponibilites.css';

Modal.setAppElement('#root');

const Disponibilites = () => {
  const [disponibilites, setDisponibilites] = useState([]);
  const [salles, setSalles] = useState({});
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [reservationData, setReservationData] = useState({});
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedSalle, setSelectedSalle] = useState('');
  const [expandedDates, setExpandedDates] = useState([]);
const token = localStorage.getItem('accessToken'); // ou sessionStorage

  useEffect(() => {
    axios.get('https://reserver-salle.anac.bj/api/disponibilites/').then(res => setDisponibilites(res.data));
    axios.get('https://reserver-salle.anac.bj/api/salles/').then(res => {
      const sallesDict = {};
      res.data.forEach(s => {
        sallesDict[s.id] = s.nom;
      });
      setSalles(sallesDict);
    });
  }, []);

  const openModal = (dispo) => {
    setReservationData({
  salle: dispo.salle,
  date: dispo.date,
  date_debut: dispo.date,  // nouvelle clé ajoutée
  date_fin: dispo.date,    // nouvelle clé ajoutée
  heure_debut: dispo.heure_debut.slice(0, 5),
  heure_fin: dispo.heure_fin.slice(0, 5),
  titre: '',
  participants: ''
});

    setModalIsOpen(true);
  };

  const closeModal = () => setModalIsOpen(false);

  const handleChange = (e) => {
    setReservationData({
      ...reservationData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
  e.preventDefault();

  const token = localStorage.getItem('accessToken'); 

  axios.post('https://reserver-salle.anac.bj/api/reservations/', reservationData, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
  .then(() => {
    alert('Réservation effectuée avec succès');
    setModalIsOpen(false);
  })
  .catch((error) => {
    console.error('Erreur lors de la réservation :', error.response?.data || error.message);
    alert('Erreur lors de la réservation');
  });
};
     

  const today = new Date();

// Ajoute 2 jours
const minSelectableDate = new Date();
minSelectableDate.setDate(today.getDate() + 2);

// Réinitialise à 00:00:00 pour éviter les erreurs d'heure
minSelectableDate.setHours(0, 0, 0, 0);


 const filteredDisponibilites = disponibilites.filter(d => {
  const dispoDate = new Date(d.date);

  const matchDate = selectedDate ? d.date === selectedDate.toLocaleDateString('fr-CA') : true;
  const matchSalle = selectedSalle ? d.salle.toString() === selectedSalle : true;
  const isAfterMinDate = dispoDate >= minSelectableDate;

  return !d.est_reservee && matchDate && matchSalle && isAfterMinDate;
});

  const grouped = {};
  filteredDisponibilites.forEach(d => {
    // Trier les créneaux de chaque jour par heure de début
Object.keys(grouped).forEach(date => {
  grouped[date].sort((a, b) => a.heure_debut.localeCompare(b.heure_debut));
});

    if (!grouped[d.date]) grouped[d.date] = [];
    grouped[d.date].push(d);
  });



  const toggleAccordion = (date) => {
    setExpandedDates(prev =>
      prev.includes(date)
        ? prev.filter(d => d !== date)
        : [...prev, date]
    );
  };

  const chunkArray = (array, size) => {
  const chunked = [];
  for (let i = 0; i < array.length; i += size) {
    chunked.push(array.slice(i, i + size));
  }
  return chunked;
};
const [currentPage, setCurrentPage] = useState(1);
const joursParPage = 4;
const allDates = Object.entries(grouped).map(([date, plages]) => ({ date, plages }));
const totalPages = Math.ceil(allDates.length / joursParPage);
const startIndex = (currentPage - 1) * joursParPage;
const endIndex = startIndex + joursParPage;
const paginatedDates = allDates.slice(startIndex, endIndex);
const lectureSeule = true; // ou false, selon ton cas




  return (
    <div className="disponibilites-container">
      <h2>Disponibilités des salles</h2>

    <div className="filtre-barre">
  <div className="filtre-groupe">
    <label>Filtrer par date :</label>
    <DatePicker
      selected={selectedDate}
      onChange={date => setSelectedDate(date)}
      dateFormat="yyyy-MM-dd"
      placeholderText="Choisir une date"
      className="date-picker"
      minDate={minSelectableDate}
    />
  </div>

  <div className="filtre-groupe">
    <label>Filtrer par salle :</label>
    <select value={selectedSalle} onChange={e => setSelectedSalle(e.target.value)}>
      <option value="">Toutes les salles</option>
      {Object.entries(salles).map(([id, nom]) => (
        <option key={id} value={id}>{nom}</option>
      ))}
    </select>
  </div>

  {(selectedDate || selectedSalle) && (
    <button
      onClick={() => {
        setSelectedDate(null);
        setSelectedSalle('');
      }}
      className="clear-filter"
    >
      Réinitialiser
    </button>
  )}
</div>


      {/* <p className="compteur-dispo">
        {filteredDisponibilites.length} créneau{x(filteredDisponibilites.length)} disponible{y(filteredDisponibilites.length)}
      </p> */}
<div className="accordion-grid">
  {paginatedDates.map(({ date, plages }) => (
    <div key={date} className="accordion-section">
      <div className="accordion-header" onClick={() => toggleAccordion(date)}>
        <h3>{date}</h3>
        <span>{expandedDates.includes(date) ? '▲' : '▼'}</span>
      </div>

      {expandedDates.includes(date) && (
        <div className="accordion-content">
          {plages.map(p => (
            <div key={p.id} className="plage-item">
              <strong>{salles[p.salle]}</strong>{p.heure_debut.slice(0, 5)} - {p.heure_fin.slice(0, 5)}
              <button onClick={() => openModal(p)}>Réserver</button>
            </div>
          ))}
        </div>
      )}
    </div>
  ))}
</div>


{allDates.length > joursParPage && (
  <div className="pagination-controls">
    <button onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1}>
      Précédent
    </button>
    <span>Page {currentPage} / {totalPages}</span>
    <button onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages}>
      Suivant
    </button>
  </div>
)}


      <Modal
        isOpen={modalIsOpen}
        onRequestClose={closeModal}
        contentLabel="Formulaire de réservation"
        className="modal-disponibilite"
        overlayClassName="overlay-disponibilite"
      >
        <h2>Formulaire de réservation</h2>
        <form onSubmit={handleSubmit} className="modal-form">
          <div>
            <label>Date</label>
            <input type="text" name="date" value={reservationData.date} disabled className="form-control-large"/>
          </div>
          <div className="horaire-group">
  <div className='heure-group'>
    <label>Heure de début</label>
    <input type="text" name="heure_debut" value={reservationData.heure_debut} disabled={lectureSeule} />
  </div>
  <div>
    <label>Heure de fin</label>
    <input type="text" name="heure_fin" value={reservationData.heure_fin} disabled={lectureSeule} />
  </div>
</div>

          <div>
           <label htmlFor="titre">
  Objet de la réunion/formation
  <span style={{ fontSize: '0.85em', fontStyle: 'italic', marginLeft: '6px', color: '#555' }}>
    (mettez l’intitulé exact de la réservation)
  </span>
  <span className="required">*</span>
</label>

            <input type="text" name="titre" value={reservationData.titre} onChange={handleChange} required className="form-control-large"/>
          </div>
          <div>
            <label>Nombre de participants</label>
            <input type="number" name="participants" value={reservationData.participants} onChange={handleChange} required className="form-control-large"/>
          </div>
          <div className="modal-buttons">
            <button type="submit">Réserver</button>
            <button type="button" onClick={closeModal}>Annuler</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

// Utilitaire pour le "s" du mot créneaux
function x(n) {
  return n > 1 ? 'x' : '';
}
function y(m) {
  return m > 1 ? 's' : '';
}

export default Disponibilites;
