import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FieldError } from '../components/FieldError.jsx';
import { consignacionesService } from '../services/consignacionesService.js';

const maxPdfBytes = 5 * 1024 * 1024;

export function NuevaConsignacionPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    valor: '',
    banco: '',
    numeroComprobante: '',
    pdfSaliente: null,
    pdfReceptor: null,
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  function validateFile(file) {
    if (!file) {
      return 'Este archivo es requerido.';
    }

    if (file.type !== 'application/pdf') {
      return 'Solo se permiten archivos PDF.';
    }

    if (file.size > maxPdfBytes) {
      return 'El archivo supera el límite de 5 MB.';
    }

    return '';
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = {
      valor: !form.valor || Number(form.valor) <= 0 ? 'Ingresa un valor válido.' : '',
      banco: !form.banco.trim() ? 'Ingresa el banco.' : '',
      numeroComprobante: !form.numeroComprobante.trim()
        ? 'Ingresa el número de comprobante.'
        : '',
      pdfSaliente: validateFile(form.pdfSaliente),
      pdfReceptor: validateFile(form.pdfReceptor),
    };

    setErrors(nextErrors);
    setMessage('');

    if (Object.values(nextErrors).some(Boolean)) {
      return;
    }

    const formData = new FormData();
    formData.append('valor', form.valor);
    formData.append('banco', form.banco);
    formData.append('numeroComprobante', form.numeroComprobante);
    formData.append('pdfSaliente', form.pdfSaliente);
    formData.append('pdfReceptor', form.pdfReceptor);

    setLoading(true);

    try {
      const response = await consignacionesService.create(formData);
      navigate(`/consignaciones/${response.consignacion.id}`, { replace: true });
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
          <p className="eyebrow">Nuevo registro</p>
          <h2>Registrar consignación</h2>
        </div>
      </div>

      <form className="panel form-panel" onSubmit={handleSubmit}>
        <div className="form-grid">
          <label className="field">
            <span>Valor consignado</span>
            <input
              type="number"
              min="0"
              value={form.valor}
              onChange={(event) => setForm((prev) => ({ ...prev, valor: event.target.value }))}
              placeholder="450000"
            />
            <FieldError message={errors.valor} />
          </label>

          <label className="field">
            <span>Banco</span>
            <input
              value={form.banco}
              onChange={(event) => setForm((prev) => ({ ...prev, banco: event.target.value }))}
              placeholder="Banco de Bogotá"
            />
            <FieldError message={errors.banco} />
          </label>

          <label className="field field-wide">
            <span>Número de comprobante</span>
            <input
              value={form.numeroComprobante}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, numeroComprobante: event.target.value }))
              }
              placeholder="REF-2026-1888"
            />
            <FieldError message={errors.numeroComprobante} />
          </label>

          <label className="field">
            <span>PDF banco saliente</span>
            <input
              type="file"
              accept="application/pdf"
              onChange={(event) =>
                setForm((prev) => ({ ...prev, pdfSaliente: event.target.files?.[0] || null }))
              }
            />
            <FieldError message={errors.pdfSaliente} />
          </label>

          <label className="field">
            <span>PDF banco receptor</span>
            <input
              type="file"
              accept="application/pdf"
              onChange={(event) =>
                setForm((prev) => ({ ...prev, pdfReceptor: event.target.files?.[0] || null }))
              }
            />
            <FieldError message={errors.pdfReceptor} />
          </label>
        </div>

        <div className="helper-note">
          El número de consignación y la fecha de creación se generan automáticamente en el
          backend.
        </div>

        {message ? <p className="form-message">{message}</p> : null}

        <button type="submit" className="primary-button" disabled={loading}>
          {loading ? 'Guardando...' : 'Guardar consignación'}
        </button>
      </form>
    </section>
  );
}
