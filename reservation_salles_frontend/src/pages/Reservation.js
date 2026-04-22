import React, { useState, useEffect } from 'react';
import axios from 'axios';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import '../styles/ReservationForm.css';
import UserNavBar from '../components/UserNavBar';
import RetourDashboard from '../components/RetourDashboard';

const ReservationForm = () => {
  const [salles, setSalles] = useState([]);
  const [selectedSalle, setSelectedSalle] = useState('');
  const [selectedDate, setSelectedDate] = useState(null);
  const [datesDisponibles, setDatesDisponibles] = useState([]);
  const [horaires, setHoraires] = useState([]);
  const [selectedHoraires, setSelectedHoraires] = useState([]);
  const [confirmation, setConfirmation] = useState('');
  const [showNoSlotsModal, setShowNoSlotsModal] = useState(false);
  const [titre, setTitre] = useState('');
  const [participants, setParticipants] = useState('');
  const [erreurTitre, setErreurTitre] = useState('');
  const [longueDuree, setLongueDuree] = useState(false);
  const [dateFin, setDateFin] = useState(null);
  const [heureDebut, setHeureDebut] = useState("08:00");
  const [heureFin, setHeureFin] = useState("18:00");

  useEffect(() => {
    axios.get('https://reserver-salle.anac.bj/api/salles/')
      .then(response => setSalles(response.data))
      .catch(error => console.error("Erreur lors du chargement des salles :", error));
  }, []);

  useEffect(() => {
    if (selectedSalle) {
      axios.get(`https://reserver-salle.anac.bj/api/dates_disponibles/?salle=${selectedSalle}`)
        .then(response => setDatesDisponibles(response.data))
        .catch(err => console.error("Erreur lors du chargement des dates disponibles :", err));
    }
  }, [selectedSalle]);

  const isDateAvailable = (date) => {
    const formatted = date.getFullYear() + '-' +
      String(date.getMonth() + 1).padStart(2, '0') + '-' +
      String(date.getDate()).padStart(2, '0');
    return datesDisponibles.includes(formatted);
  };

  const handleSalleChange = (e) => {
    const salleId = e.target.value;
    setSelectedSalle(salleId);
    setSelectedDate(null);
    setSelectedHoraires([]);
    setConfirmation('');
    setHoraires([]);
    setDatesDisponibles([]);
  };

  const handleDateChange = (date) => {
    setSelectedDate(date);
    setSelectedHoraires([]);
    setConfirmation('');

    if (!date || !selectedSalle || longueDuree) return;

    const formatted = date.toLocaleDateString('fr-CA');

    axios
      .get(`https://reserver-salle.anac.bj/api/disponibilites_formatees/?salle=${selectedSalle}&date=${formatted}`)
      .then(res => {
        const nonReserves = res.data.filter(c => !c.est_reservee);
        const heures = nonReserves.map(c => ({
          label: `${c.heure_debut.slice(0, 5)} - ${c.heure_fin.slice(0, 5)}`,
          debut: c.heure_debut,
          fin: c.heure_fin
        }));
        setHoraires(heures);
        if (heures.length === 0) setShowNoSlotsModal(true);
      })
      .catch(err => console.error("Erreur lors de la récupération des disponibilités :", err));
  };

  const toggleHoraire = (label) => {
    setSelectedHoraires(prev =>
      prev.includes(label)
        ? prev.filter(h => h !== label)
        : [...prev, label]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedSalle || !selectedDate || (!longueDuree && selectedHoraires.length === 0)) {
      alert("Veuillez remplir tous les champs obligatoires.");
      return;
    }

    if (!titre.trim()) {
      setErreurTitre("Le titre de la réunion est requis.");
      return;
    } else {
      setErreurTitre('');
    }

    const token = localStorage.getItem('accessToken');

    const data = {
      salle: selectedSalle,
      titre,
      participants: parseInt(participants, 10),
      statut: 'en_attente'
    };

    if (longueDuree) {
      if (!dateFin) {
        alert("Veuillez sélectionner la date de fin.");
        return;
      }
      data.date_debut = selectedDate.toLocaleDateString('fr-CA');
      data.date_fin = dateFin.toLocaleDateString('fr-CA');
      data.heure_debut = heureDebut + ":00";
      data.heure_fin = heureFin + ":00";
    } else {
      const formattedDate = selectedDate.toLocaleDateString('fr-CA');
      const plages = horaires
  .filter(h => selectedHoraires.includes(h.label))
  .map(h => ({
    date: formattedDate,           // <== ajoute la date ici
    heure_debut: h.debut + ":00",
    heure_fin: h.fin + ":00"
  }));

      if (plages.length === 0) {
        alert("Veuillez sélectionner au moins une plage horaire.");
        return;
      }
      data.date_debut = formattedDate;
      data.date_fin = formattedDate;
      data.heure_debut = plages[0].heure_debut;
      data.heure_fin = plages[plages.length - 1].heure_fin;
      data.plages_horaires = plages;
    }

    try {
      await axios.post('https://reserver-salle.anac.bj/api/reservations/', data, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const salleNom = salles.find(s => s.id === parseInt(selectedSalle))?.nom || 'inconnue';
      setConfirmation(`Votre demande pour la salle ${salleNom} est en cours de traitement.`);
    // Recharger la page après un court délai pour laisser le temps d'afficher le message
  setTimeout(() => {
    window.location.reload();
  }, 12000); // 1,5 seconde par exemple

    } catch (err) {
      console.error("Erreur lors de la réservation :", err);
      const msg = err.response?.data?.detail || "Une erreur est survenue.";
      alert(msg);
    }
  };

  const today = new Date();
  const minDate = new Date(today);
  minDate.setDate(minDate.getDate() + 2);
  const role = localStorage.getItem('role');
  
  return (
    <>
       {role === 'personnel' &&<UserNavBar />}
      <div className="form-wrapper">
        <div className="form-box">
          <label>
            <input
              type="checkbox"
              checked={longueDuree}
              onChange={() => setLongueDuree(!longueDuree)}
            />
            Réservation longue durée
          </label>

        {(role === 'gestionnaire' || role === 'admin') && <RetourDashboard />}

          <h2>Formulaire de réservation de salle</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="titre">
  Objet de la réunion/formation
  <span style={{ fontSize: '0.85em', fontStyle: 'italic', marginLeft: '6px', color: '#555' }}>
    (mettez l’intitulé exact de la réservation)
  </span>
  <span className="required">*</span>
</label>

              <input
                type="text"
                id="titre"
                value={titre}
                onChange={(e) => setTitre(e.target.value)}
                className="form-input"
                required
              />
              {erreurTitre && <p className="error-msg">{erreurTitre}</p>}
            </div>

            <div className="form-group">
              <label htmlFor="participants">Nombre de participants <span className="required">*</span></label>
              <input
                type="number"
                id="participants"
                value={participants}
                onChange={(e) => setParticipants(e.target.value)}
                required
                min="1"
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label>Choix de la salle <span className="required">*</span></label>
              <select value={selectedSalle} onChange={handleSalleChange} className="form-select">
                <option value="" disabled hidden>Choisir une salle</option>
                {salles.map((s) => (
                  <option key={s.id} value={s.id}>{s.nom}</option>
                ))}
              </select>
            </div>

            {selectedSalle && !longueDuree && (
  <div className="form-group">
    <label>Date<span className="required">*</span></label>
    <DatePicker
      selected={selectedDate}
      onChange={handleDateChange}
      filterDate={isDateAvailable}
      placeholderText="Choisir une date disponible"
      dateFormat="yyyy-MM-dd"
      className="form-input"
      minDate={minDate}
    />
  </div>
)}

            {longueDuree && (
  <>
    {/* Ligne 1 : Dates */}
    <div className="form-row">
      <div className="form-group half">
        <label>Date de début <span className="required">*</span></label>
        <DatePicker
          selected={selectedDate}
          onChange={handleDateChange}
          filterDate={isDateAvailable}
          placeholderText="Choisir une date disponible"
          dateFormat="yyyy-MM-dd"
          className="form-input"
          minDate={minDate}
        />
      </div>

      <div className="form-group half">
        <label>Date de fin <span className="required">*</span></label>
        <DatePicker
          selected={dateFin}
          onChange={(date) => setDateFin(date)}
          filterDate={isDateAvailable}
          placeholderText="Choisir la date de fin"
          dateFormat="yyyy-MM-dd"
          className="form-input"
          minDate={selectedDate || minDate}
        />
      </div>
    </div>

    {/* Ligne 2 : Heures */}
    <div className="form-row">
      <div className="form-group half">
        <label>Heure de début <span className="required">*</span></label>
        <input
          type="time"
          value={heureDebut}
          onChange={(e) => setHeureDebut(e.target.value)}
          className="form-input"
           disabled= {false}
        />
      </div>

      <div className="form-group half">
        <label>Heure de fin <span className="required">*</span></label>
        <input
          type="time"
          value={heureFin}
          onChange={(e) => setHeureFin(e.target.value)}
          className="form-input"
          disabled= {false}
        />
      </div>
      
    </div>
  </>
)}


            {!longueDuree && horaires.length > 0 && (
              <div className="form-group">
                <label>Créneaux horaires disponibles <span className="required">*</span></label>
                <div className="horaire-grid">
                  {horaires.map((h) => (
                    <label key={h.label} className="horaire-item">
                      <input
                        type="checkbox"
                        value={h.label}
                        checked={selectedHoraires.includes(h.label)}
                        onChange={() => toggleHoraire(h.label)}
                      />
                      <span>{h.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <button className="submit-button" type="submit">RÉSERVER MAINTENANT</button>
          </form>

          {confirmation && <div className="confirmation">{confirmation}</div>}

          {showNoSlotsModal && (
            <div className="modal-overlay">
              <div className="modal-content">
                <p>Aucun créneau disponible pour cette date.</p>
                <button onClick={() => setShowNoSlotsModal(false)}>Fermer</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default ReservationForm;
