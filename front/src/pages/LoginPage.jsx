import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { FieldError } from '../components/FieldError.jsx';
import { useAuth } from '../hooks/useAuth.js';

export function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setErrors({});
    setMessage('');

    try {
      await login(form);
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
    } catch (error) {
      setMessage(error.message);
      setErrors(error.errors || {});
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-layout">
      <section className="auth-copy">
        <p className="eyebrow">Gestión bancaria interna</p>
        <h1>Trazabilidad elegante para cada consignación.</h1>
        <p>
          Ingresa al panel para revisar alertas, registrar soportes PDF y mantener el
          histórico operativo centralizado.
        </p>
      </section>

      <form className="auth-card" onSubmit={handleSubmit}>
        <div>
          <p className="eyebrow">Inicio de sesión</p>
          <h2>Accede a tu cuenta</h2>
        </div>

        <label className="field">
          <span>Email</span>
          <input
            type="email"
            value={form.email}
            onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
            placeholder="admin@empresa.com"
          />
          <FieldError message={errors.email} />
        </label>

        <label className="field">
          <span>Contraseña</span>
          <input
            type="password"
            value={form.password}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, password: event.target.value }))
            }
            placeholder="Ingresa tu contraseña"
          />
          <FieldError message={errors.password} />
        </label>

        {message ? <p className="form-message">{message}</p> : null}

        <button type="submit" className="primary-button" disabled={loading}>
          {loading ? 'Ingresando...' : 'Entrar al sistema'}
        </button>
      </form>
    </div>
  );
}
