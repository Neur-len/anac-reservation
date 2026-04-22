import React, { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
// import frLocale from "@fullcalendar/core/locales/fr";
import allLocales from "@fullcalendar/core/locales-all";
import axios from "axios";
import "../styles/PlanningSalle.css";
import UserNavBar from '../components/UserNavBar';
// import ManagerSidebar from '../components/ManagerSidebar';
import TopBar from '../components/TopBar';
function PlanningSalle() {
const role = localStorage.getItem('role');
const { salleId } = useParams();
const [salle, setSalle] = useState(null);
const [events, setEvents] = useState([]);
const [loading, setLoading] = useState(true);
const calendarRef = useRef(null);
useEffect(() => {
const fetchSalle = async () => {
try {
const res = await axios.get(`https://reserver-salle.anac.bj/api/salles/${salleId}/`);
setSalle(res.data);
} catch (err) {
console.error("Erreur lors du chargement de la salle :", err);
}
};
fetchSalle();
}, [salleId]);

const fetchEvents = async () => {
setLoading(true);
try {
const res = await axios.get(`https://reserver-salle.anac.bj/api/salles/${salleId}/planning/`);

// calcule J0/J1 une seule fois (hors boucle)
const today = new Date();
const j0 = today.toISOString().split("T")[0];

const tomorrow = new Date();
tomorrow.setDate(today.getDate() + 1); // n'utilise pas today.setDate(...)
const j1 = tomorrow.toISOString().split("T")[0];

const eventsFromAPI = [];

Object.entries(res.data).forEach(([date, plages]) => {
  plages.forEach(p => {
    const isBlockedDay = (date === j0 || date === j1);
    const estLibreEffective = isBlockedDay ? false : p.est_libre;

    eventsFromAPI.push({
      title: estLibreEffective ? "Disponible" : "Occupé",
      start: `${date}T${p.heure_debut}`,
      end: `${date}T${p.heure_fin}`,
      backgroundColor: estLibreEffective ? "#4caf50" : "#e57373",
      borderColor: estLibreEffective ? "#4caf50" : "#e57373",
      textColor: "#fff"
    });
  });
});

// setEvents(eventsFromAPI)

setEvents(eventsFromAPI);
} catch (err) {
console.error("Erreur lors du chargement des événements :", err);
} finally {
setLoading(false);
}
};

useEffect(() => {
if (salleId) fetchEvents();
}, [salleId]);

if (loading && !salle) return <div>Chargement du planning...</div>;

// const today = new Date();
// const dayPlus2 = new Date(today);
// dayPlus2.setDate(today.getDate() + 2);
// const dayPlus2Str = dayPlus2.toISOString().split("T")[0]; // 'YYYY-MM-DD'

return (
 <> 
{role === 'personnel' && <UserNavBar />}
  {role === 'admin' && <TopBar />}
<div className="planning-container" style={{ padding: "20px" }}> <h2>Planning de la salle : {salle?.nom || "Salle inconnue"}</h2>
{loading && <p>Chargement des créneaux...</p>}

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

  <FullCalendar
  //   initialDate={dayPlus2Str}   // centrer le calendrier sur J+2
  // validRange={{ start: dayPlus2Str }} // empêcher de sélectionner avant J+2
    
    ref={calendarRef}
    // plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
    // initialView="timeGridWeek"
    // locale={frLocale}
    plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
    initialView="timeGridWeek"
    locales={allLocales}
    locale="fr"
    timeZone="local"
    height="auto"
    weekends={false}
    slotDuration="01:00:00"
    slotLabelInterval="01:00:00"
    allDaySlot={false}
    headerToolbar={{ left: "prev,next", center: "title", right: "today" }}
    events={events}
    slotMinTime="08:00:00"
    slotMaxTime="19:00:00"
    slotMinWidth="80px" 
    className="custom-timegrid-view"
    eventContent={(arg) => (
      <div style={{ padding: "5px 4px", borderRadius: "4px", fontSize: "0.9rem", margin: "-4px 0", textAlign: "center" }}>
        {arg.event.title}
      </div>
    )}
  />
</div>

</>
);
}

export default PlanningSalle;
