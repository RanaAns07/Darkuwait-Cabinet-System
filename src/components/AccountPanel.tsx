import React, { useState } from "react";

interface AccountPanelProps {
  user: any;
  onClose: () => void;
  onLogout: () => void;
}

const AccountPanel: React.FC<AccountPanelProps> = ({ user, onClose, onLogout }) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleDeleteAccount = async () => {
    try {
      // JWT Token aus Cookies holen
      const token = document.cookie
        .split("; ")
        .find(row => row.startsWith("jwt="))
        ?.split("=")[1];

      if (!token) {
        alert("Authentication error. Please login again.");
        return;
      }

      // API-Call zum Löschen
      const response = await fetch(`https://darkw.ai/api/users/${user.userId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        alert("Account successfully deleted!");
        setShowDeleteConfirm(false);
        onLogout(); // Logout nach erfolgreicher Löschung
      } else {
        const errorData = await response.json().catch(() => ({}));
        alert(`Failed to delete account: ${errorData.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error("Error deleting account:", error);
      alert("Network error. Please try again.");
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        padding: '30px',
        maxWidth: '90%',
        width: '400px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        position: 'relative'
      }}>
        {/* X-Button zum Schließen */}
        <button 
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '10px',
            right: '15px',
            background: 'none',
            border: 'none',
            fontSize: '24px',
            cursor: 'pointer',
            color: '#666'
          }}
        >
          ×
        </button>

        {!showDeleteConfirm ? (
          // Haupt-Account Panel
          <>
            <h2 style={{ 
              color: '#286d7c', 
              marginBottom: '20px',
              textAlign: 'center'
            }}>
              Welcome!
            </h2>
            
            <p style={{ 
              marginBottom: '30px', 
              textAlign: 'center',
              color: '#666'
            }}>
              Hello {user?.name || user?.userId || 'User'}
            </p>

            <div style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              gap: '15px' 
            }}>
              {/* Logout Button */}
              <button 
                onClick={onLogout}
                style={{
                  padding: '12px 20px',
                  backgroundColor: '#286d7c',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '16px'
                }}
              >
                Logout
              </button>

              {/* Delete Account Button */}
              <button 
                onClick={() => setShowDeleteConfirm(true)}
                style={{
                  padding: '12px 20px',
                  backgroundColor: '#dc3545',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '16px'
                }}
              >
                Delete Account
              </button>
            </div>
          </>
        ) : (
          // Bestätigungs-Dialog
          <>
            <h2 style={{ 
              color: '#dc3545', 
              marginBottom: '20px',
              textAlign: 'center'
            }}>
              Delete Account?
            </h2>
            
            <p style={{ 
              marginBottom: '30px', 
              textAlign: 'center',
              color: '#666',
              lineHeight: '1.5'
            }}>
              <strong>Warning:</strong> This action cannot be undone.<br/>
              All your data will be permanently deleted.
            </p>

            <div style={{ 
              display: 'flex', 
              gap: '15px',
              justifyContent: 'center'
            }}>
              {/* Abbrechen */}
              <button 
                onClick={() => setShowDeleteConfirm(false)}
                style={{
                  padding: '12px 20px',
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '16px'
                }}
              >
                Cancel
              </button>

              {/* Bestätigen */}
              <button 
                onClick={handleDeleteAccount}
                style={{
                  padding: '12px 20px',
                  backgroundColor: '#dc3545',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '16px'
                }}
              >
                Yes, Delete
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AccountPanel;