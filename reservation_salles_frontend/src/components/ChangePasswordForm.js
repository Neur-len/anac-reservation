import React, { useState, useEffect } from 'react'; 
import axios from 'axios';
import '../styles/ChangePasswordForm.css';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { useParams } from 'react-router-dom';

const ChangePasswordForm = ({ token, firstLogin, onSuccess }) => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Récupère uid et token depuis l'URL si c'est un mot de passe oublié
  const { uid, resetToken } = useParams();

  const handlePasswordChange = async (e) => {
  e.preventDefault();
  setError(""); // Réinitialiser les erreurs

  if (newPassword !== confirmPassword) {
    setError("Les mots de passe ne correspondent pas.");
    return;
  }

  try {
    if (uid && resetToken) {
      // Mode "mot de passe oublié"
      await axios.post('https://reserver-salle.anac.bj/api/reset-password/', {
        uid,
        token: resetToken,
        password: newPassword
      });
      alert("Mot de passe modifié avec succès. Veuillez vous reconnecter.");
      localStorage.clear();
      window.location.href = '/login';
    } else if (firstLogin) {
      // Mode première connexion
      console.log("DEBUG: Bloc première connexion déclenché");
      await axios.post('https://reserver-salle.anac.bj/api/change-password/', {
        new_password: newPassword
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      console.log("DEBUG: API appelée avec succès");
      alert("Mot de passe modifié avec succès. Veuillez vous reconnecter.");
      
      if (onSuccess) {
        onSuccess(); // délègue la redirection au parent
      }
    }
  } catch (err) {
    console.error("Erreur handlePasswordChange", err);

    if (err.response?.data?.error) {
      setError(err.response.data.error);
    } else if (err.response?.data?.detail) {
      setError(err.response.data.detail);
    } else {
      setError("Erreur lors du changement de mot de passe.");
    }
  }
};

  return (
    <form className="password-form" onSubmit={handlePasswordChange}>
      <label>{uid && resetToken ? "Réinitialiser le mot de passe" : "Nouveau mot de passe"}</label>
      <div className="input-with-icon">
        <input
          type={showNewPassword ? "text" : "password"}
          value={newPassword}
          onChange={e => setNewPassword(e.target.value)}
          required
          pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}"
          title="Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule et un chiffre."
        />
        <span onClick={() => setShowNewPassword(!showNewPassword)} className="eye-icon-change">
          {showNewPassword ? <FaEyeSlash /> : <FaEye />}
        </span>
      </div>

      <label>Confirmer le mot de passe</label>
      <div className="input-with-icon">
        <input
          type={showConfirmPassword ? "text" : "password"}
          value={confirmPassword}
          onChange={e => setConfirmPassword(e.target.value)}
          required
        />
        <span onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="eye-icon-change">
          {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
        </span>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="button-group">
        <button type="submit" className="btn-main">
          {uid && resetToken ? "Réinitialiser" : "Changer le mot de passe"}
        </button>
      </div>
    </form>
  );
};

export default ChangePasswordForm;
