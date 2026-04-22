import React, { useState, useEffect } from 'react';
import axios from 'axios';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import '../styles/ReservationForm.css';

const ManagerReservationForm = ({ onSuccess }) => {
  const [salles, setSalles] = useState([]);
  const [selectedSalle, setSelectedSalle] = useState('');
  const [selectedDate, setSelectedDate] = useState(null);
  const [datesDisponibles, setDatesDisponibles] = useState([]);
  const [horaires, setHoraires] = useState([]);
  const [selectedHoraires, setSelectedHoraires] = useState([]);
  const [confirmation, setConfirmation] = useState('');
  const [showNoSlotsModal, setShowNoSlotsModal] = useState(false);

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
    const formatted = date.toISOString().split('T')[0];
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
    const formatted = date.toISOString().split('T')[0];

    axios.get(`https://reserver-salle.anac.bj/api/disponibilites_formatees/?salle=${selectedSalle}&date=${formatted}`)
      .then(res => {
        const nonReserves = res.data.filter(c => !c.est_reservee);
        const heures = nonReserves.map(c => ({
          label: `${c.heure_debut.slice(0, 5)} - ${c.heure_fin.slice(0, 5)}`,
          debut: c.heure_debut,
          fin: c.heure_fin
        }));
        setHoraires(heures);

        if (heures.length === 0) {
          setShowNoSlotsModal(true);
        }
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
    if (!selectedSalle || !selectedDate || selectedHoraires.length === 0) {
      alert("Veuillez remplir tous les champs.");
      return;
    }

    const formattedDate = selectedDate.toISOString().split('T')[0];

    const plages = horaires
      .filter(h => selectedHoraires.includes(h.label))
      .map(h => ({
        heure_debut: h.debut + ":00",
        heure_fin: h.fin + ":00"
      }));

    const token = localStorage.getItem('accessToken');

    try {
      await axios.post('https://reserver-salle.anac.bj/api/reservations/', {
        salle: selectedSalle,
        date: formattedDate,
        plages_horaires: plages,
        statut: 'en_attente'
      }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setConfirmation(`Réservation enregistrée pour la salle ${selectedSalle} le ${formattedDate} à ${selectedHoraires.join(', ')}.`);
      if (onSuccess) onSuccess();
    } catch (err) {
      console.error("Erreur lors de la réservation :", err);
      const msg = err.response?.data?.detail || "Une erreur est survenue.";
      alert(msg);
    }
  };

  return (
    <div className="form-box">
      <h2>Nouvelle réservation</h2>
      <form onSubmit={handleSubmit}>
        <select value={selectedSalle} onChange={handleSalleChange}>
          <option value="">Choisir une salle</option>
          {salles.map((s) => (
            <option key={s.id} value={s.id}>{s.nom}</option>
          ))}
        </select>

        {selectedSalle && (
          <div className="date-picker">
            <DatePicker
              selected={selectedDate}
              onChange={handleDateChange}
              filterDate={isDateAvailable}
              minDate={new Date()}
              placeholderText="Choisir une date disponible"
              dateFormat="yyyy-MM-dd"
            />
          </div>
        )}

        {horaires.length > 0 && (
          <div className="horaire-checkboxes">
            {horaires.map((h) => (
              <label key={h.label}>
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
        )}

        <button className="réserver-button" type="submit">Enregistrer</button>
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
  );
};

export default ManagerReservationForm;