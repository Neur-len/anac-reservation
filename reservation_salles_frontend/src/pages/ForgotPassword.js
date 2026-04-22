// ForgotPassword.js
import { useState } from "react";
import axios from "axios";
import '../styles/ForgotPassword.css';

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("https://reserver-salle.anac.bj/api/password-forgot/", { email });
      setMessage(res.data.detail);
    } catch (err) {
      setMessage(err.response?.data?.detail || "Erreur serveur");
    }
  };

  return (
    <div className="forgot-password-container">
      <form className="forgot-password-form" onSubmit={handleSubmit}>
        <h2>Mot de passe oublié</h2>
        <p>Entrez votre email pour recevoir un lien de réinitialisation :</p>

        <input
          type="email"
          placeholder="Votre email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <button type="submit" className="btn-main">Envoyer le lien</button>

        {message && <p className="message">{message}</p>}
      </form>
    </div>
  );
}
