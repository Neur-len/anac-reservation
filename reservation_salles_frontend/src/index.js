import React from 'react';
import ReactDOM from 'react-dom/client'; // Changer l'importation
import './styles/index.css';
import App from './App';

// Importation du composant App qui contient les routes et la logique de l'application
// Il est le point d'entrée de l'application React
// Il utilise ReactDOM pour rendre l'application dans le DOM
// Le composant App est enveloppé dans React.StrictMode pour activer les vérifications supplémentaires
// et les avertissements de dépréciation dans le développement
// Le fichier index.css contient les styles globaux de l'application
const root = ReactDOM.createRoot(document.getElementById('root')); // Créer un root
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
  
);

