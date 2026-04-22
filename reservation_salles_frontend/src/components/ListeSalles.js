import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom"; // 👈 NOUVELLE IMPORTATION
import "../styles/ListeSalles.css";
import axios from "axios";

const ListeSalles = () => {
  const [salles, setSalles] = useState([]);

  useEffect(() => {
    axios.get("https://reserver-salle.anac.bj/api/salles/") // endpoint réel
      .then((response) => setSalles(response.data))
      .catch((error) => console.error("Erreur lors de la récupération des salles :", error));
  }, []);

  return (
    <div className="salles-container">
      <h2 className="section-title">Liste des Salles</h2>
      <div className="salles-grid">
        {salles.map((salle) => (
          <div key={salle.id} className="salle-card">
            <h3 className="salle-nom">{salle.nom.split('(')[0].trim()}</h3>
            <p className="salle-capacite">Capacité : {salle.capacite} personnes</p>

           <div style={{ display: 'flex', justifyContent: 'center', marginTop: '10px' }}>
  <Link 
    to={`/planning/${salle.id}`} 
    className="btn-planning-link" 
    style={{ 
      padding: '8px 12px', 
      backgroundColor: '#efdbfdff', 
      color: 'black', 
      textDecoration: 'none',
      borderRadius: '4px'
    }}
  >
    Voir les disponibilités
  </Link>
</div>


          </div>
        ))}
      </div>
    </div>
  );
};

export default ListeSalles;