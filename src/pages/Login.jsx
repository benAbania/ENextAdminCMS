import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase'; // Imports our database connection
import logo from '../assets/ENextLogo.png';
import './Login.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null); 
    setSubmitting(true);

    const { error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password,
    });

    setSubmitting(false);

    if (error) {
      setError(error.message);
    } else {
      navigate('/');
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <img src={logo} alt="EmpowerNext logo" className="login-card__logo" />

        <span className="login-card__eyebrow">ADMIN ACCESS</span>
        <h2 className="login-card__title">
          EMPOWER<span className="login-card__title--accent">NEXT</span>
        </h2>
        <p className="login-card__subtitle">Psalm 78:4-6</p>

        {error && <p className="login-card__error">{error}</p>}

        <form className="login-form" onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Admin Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="login-form__input"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="login-form__input"
            required
          />
          <button type="submit" className="login-form__submit" disabled={submitting}>
            {submitting ? 'LOGGING IN…' : 'LOG IN'}
          </button>
        </form>
      </div>
    </div>
  );
}