import { useParams } from "react-router-dom";
import ChangePasswordForm from "../components/ChangePasswordForm";
import logoAnac from '../assets/logo-login-anac.jpg';
import '../styles/ChangePasswordForm.css';
import '../styles/ResetPassword.css';

export default function ResetPassword() {
  const { uid, resetToken } = useParams();

  return (
  
    <div className="premiere-container">
          {/* Partie gauche */}
          <div className="left-section">
            <img src={logoAnac} alt="Logo ANAC" className="anac-logo" />
            <p>Plateforme de gestion des salles de réunion <br />et de formation de l’ANAC</p>
          </div>
          
      {/* Partie droite */}
      <div className="right-section">
        <h2 className="form-title">Changez votre mot de passe</h2>
  
    <ChangePasswordForm uid={uid} resetToken={resetToken} />

    </div>
    </div>
    )
}
