import { useEffect, useState } from 'react';
import { FieldError } from '../components/FieldError.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { userService } from '../services/userService.js';

export function PerfilPage() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    nombre: '',
    email: '',
    frecuenciaConsignacion: 'mensual',
    valorMinimoPeriodo: 0,
    currentPassword: '',
    newPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        nombre: user.nombre,
        email: user.email,
        frecuenciaConsignacion: user.frecuenciaConsignacion,
        valorMinimoPeriodo: user.valorMinimoPeriodo,
      }));
    }
  }, [user]);

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setErrors({});
    setMessage('');
    setSuccess('');

    try {
      const response = await userService.update(form);
      setUser(response.user);
      setSuccess('Perfil actualizado correctamente.');
      setForm((prev) => ({ ...prev, currentPassword: '', newPassword: '' }));
    } catch (error) {
      setMessage(error.message);
      setErrors(error.errors || {});
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <p className="eyebrow">Configuración</p>
          <h2>Perfil de usuario</h2>
        </div>
      </div>

      <form className="panel form-panel" onSubmit={handleSubmit}>
        <div className="form-grid">
          <label className="field">
            <span>Nombre</span>
            <input
              value={form.nombre}
              onChange={(event) => setForm((prev) => ({ ...prev, nombre: event.target.value }))}
            />
            <FieldError message={errors.nombre} />
          </label>

          <label className="field">
            <span>Email</span>
            <input
              type="email"
              value={form.email}
              onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
            />
            <FieldError message={errors.email} />
          </label>

          <label className="field">
            <span>Frecuencia de consignación</span>
            <select
              value={form.frecuenciaConsignacion}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  frecuenciaConsignacion: event.target.value,
                }))
              }
            >
              <option value="semanal">Semanal</option>
              <option value="quincenal">Quincenal</option>
              <option value="mensual">Mensual</option>
            </select>
            <FieldError message={errors.frecuenciaConsignacion} />
          </label>

          <label className="field">
            <span>Valor mínimo requerido</span>
            <input
              type="number"
              min="0"
              value={form.valorMinimoPeriodo}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, valorMinimoPeriodo: event.target.value }))
              }
            />
            <FieldError message={errors.valorMinimoPeriodo} />
          </label>

          <label className="field">
            <span>Contraseña actual</span>
            <input
              type="password"
              value={form.currentPassword}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, currentPassword: event.target.value }))
              }
            />
          </label>

          <label className="field">
            <span>Nueva contraseña</span>
            <input
              type="password"
              value={form.newPassword}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, newPassword: event.target.value }))
              }
            />
            <FieldError
              message={errors.password || errors.currentPassword || errors.newPassword}
            />
          </label>
        </div>

        {message ? <p className="form-message">{message}</p> : null}
        {success ? <p className="success-message">{success}</p> : null}

        <button type="submit" className="primary-button" disabled={loading}>
          {loading ? 'Guardando cambios...' : 'Actualizar perfil'}
        </button>
      </form>
    </section>
  );
}
