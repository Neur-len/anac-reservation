import { useNavigate } from 'react-router-dom';

const RetourDashboard = () => {
  const navigate = useNavigate();
  const role = localStorage.getItem('role'); // "admin", "gestionnaire", etc.

  // Détermination du chemin et du label
  let dashboardPath = '/';
  let label = 'Tableau de bord';

  if (role === 'admin') {
    dashboardPath = '/admin-dashboard';
    label = 'Administrateur';
  } else if (role === 'gestionnaire') {
    dashboardPath = '/dashboard';
    label = 'du gestionnaire';
  }

  return (
    <div style={{ textAlign: 'right', marginBottom: '15px' }}>
      <button
        onClick={() => navigate(dashboardPath)}
        style={{
          backgroundColor: 'green',
          color: 'white',
          padding: '8px 16px',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer'
        }}
      >
        Retour au tableau de bord {label}
      </button>
    </div>
  );
};

export default RetourDashboard;
