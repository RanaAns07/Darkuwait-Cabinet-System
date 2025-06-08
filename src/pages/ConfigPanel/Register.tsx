// src/pages/Register.tsx
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    userName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    verificationCode: '',
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmitDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validierung
    if (formData.password !== formData.confirmPassword) {
      setError('Passwörter stimmen nicht überein');
      return;
    }
    
    setError('');
    
    try {
      // Code-Anfrage an Backend senden (für Testzwecke, da der Endpunkt noch nicht existiert)
      console.log('Anfrage zum Senden eines Verifizierungscodes', formData.phone);
      
      // Im echten Szenario würdest du hier einen API-Call machen:
      // const response = await fetch('http://51.20.103.181/auth/send-verification', {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //   },
      //   body: JSON.stringify({
      //     phone: formData.phone,
      //   }),
      // });
      // const data = await response.json();
      
      // Simuliere erfolgreiche Anfrage für Testzwecke
      // Zum nächsten Schritt (Verifizierungscode) wechseln
      setStep(2);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    try {
      // Registrierung mit Verifizierungscode an Backend senden
      console.log('Registrierung mit Verifizierungscode', formData);
      
      // Im echten Szenario würdest du hier einen API-Call machen:
      // const response = await fetch('http://51.20.103.181/auth/register', {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //   },
      //   body: JSON.stringify({
      //     userName: formData.userName,
      //     email: formData.email,
      //     phone: formData.phone,
      //     password: formData.password,
      //     verificationCode: formData.verificationCode,
      //   }),
      // });
      // const data = await response.json();
      
      // Zum Login navigieren
      navigate('/login', { state: { message: 'Registrierung erfolgreich! Bitte melde dich an.' } });
    } catch (err: any) {
      setError(err.message);
    }
  };
  
  return (
    <div className="container-fluid vh-100 d-flex align-items-center justify-content-center bg-light">
      <div className="card shadow-sm" style={{ maxWidth: '400px', width: '100%' }}>
        <div className="card-body p-4">
          <h2 className="text-center mb-4">Konto erstellen</h2>
          <p className="text-center text-muted mb-4">
            {step === 1
              ? 'Bitte gib deine Daten ein'
              : 'Bitte gib den Verifizierungscode ein, den wir an deine Telefonnummer gesendet haben'}
          </p>
          
          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}
          
          {step === 1 ? (
            <form onSubmit={handleSubmitDetails}>
              <div className="mb-3">
                <label htmlFor="userName" className="form-label">Name</label>
                <input
                  type="text"
                  className="form-control"
                  id="userName"
                  name="userName"
                  value={formData.userName}
                  onChange={handleChange}
                  required
                />
              </div>
              
              <div className="mb-3">
                <label htmlFor="email" className="form-label">E-Mail</label>
                <input
                  type="email"
                  className="form-control"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
              
              <div className="mb-3">
                <label htmlFor="phone" className="form-label">Telefonnummer</label>
                <input
                  type="tel"
                  className="form-control"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
              </div>
              
              <div className="mb-3">
                <label htmlFor="password" className="form-label">Passwort</label>
                <input
                  type="password"
                  className="form-control"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>
              
              <div className="mb-3">
                <label htmlFor="confirmPassword" className="form-label">Passwort bestätigen</label>
                <input
                  type="password"
                  className="form-control"
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                />
              </div>
              
              <div className="d-grid gap-2">
                <button type="submit" className="btn btn-primary">
                  Weiter
                </button>
              </div>
              
              <div className="text-center mt-3">
                <Link to="/login" className="text-decoration-none">
                  Bereits ein Konto? Anmelden
                </Link>
              </div>
            </form>
          ) : (
            <form onSubmit={handleVerifyCode}>
              <div className="mb-3">
                <label htmlFor="verificationCode" className="form-label">Verifizierungscode</label>
                <input
                  type="text"
                  className="form-control"
                  id="verificationCode"
                  name="verificationCode"
                  value={formData.verificationCode}
                  onChange={handleChange}
                  required
                />
              </div>
              
              <div className="d-flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="btn btn-outline-secondary flex-fill"
                >
                  Zurück
                </button>
                <button
                  type="submit"
                  className="btn btn-primary flex-fill"
                >
                  Registrieren
                </button>
              </div>
              
              <div className="text-center mt-3">
                <button
                  type="button"
                  onClick={() => handleSubmitDetails}
                  className="btn btn-link text-decoration-none"
                >
                  Code nicht erhalten? Erneut senden
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Register;