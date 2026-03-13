import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState.jsx';
import { FieldError } from '../components/FieldError.jsx';
import { consignacionesService } from '../services/consignacionesService.js';
import { formatCurrency, formatDateTime, toDateTimeLocalValue } from '../utils/format.js';

export function ConsignacionDetallePage() {
  const { id } = useParams();
  const [consignacion, setConsignacion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    valor: '',
    banco: '',
    numeroComprobante: '',
    pdfSaliente: null,
    pdfReceptor: null,
  });

  useEffect(() => {
    consignacionesService
      .detail(id)
      .then((response) => {
        setConsignacion(response.consignacion);
        setForm({
          valor: response.consignacion.valor,
          banco: response.consignacion.banco,
          numeroComprobante: response.consignacion.numeroComprobante,
          createdAt: toDateTimeLocalValue(response.consignacion.createdAt),
          pdfSaliente: null,
          pdfReceptor: null,
        });
      })
      .catch((error) => setMessage(error.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleSave(event) {
    event.preventDefault();
    setSaving(true);
    setErrors({});
    setMessage('');
    setSuccess('');

    const formData = new FormData();
    formData.append('valor', form.valor);
    formData.append('banco', form.banco);
    formData.append('numeroComprobante', form.numeroComprobante);
    formData.append('createdAt', form.createdAt);
    if (form.pdfSaliente) {
      formData.append('pdfSaliente', form.pdfSaliente);
    }
    if (form.pdfReceptor) {
      formData.append('pdfReceptor', form.pdfReceptor);
    }

    try {
      const response = await consignacionesService.update(id, formData);
      setConsignacion((prev) => ({ ...prev, ...response.consignacion }));
      setForm((prev) => ({ ...prev, pdfSaliente: null, pdfReceptor: null }));
      setSuccess('Consignacion actualizada correctamente.');
    } catch (error) {
      setMessage(error.message);
      setErrors(error.errors || {});
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="loader-card">Cargando detalle...</div>;
  }

  if (!consignacion) {
    return (
      <EmptyState
        title="Detalle no disponible"
        description={message || 'No encontramos la consignacion solicitada.'}
      />
    );
  }

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <p className="eyebrow">Detalle</p>
          <h2>{consignacion.numeroConsignacion}</h2>
        </div>
        <Link className="secondary-button" to="/consignaciones">
          Volver al listado
        </Link>
      </div>

      <section className="detail-grid">
        <article className="panel">
          <h3>Informacion general</h3>
          <dl className="detail-list">
            <div>
              <dt>Banco</dt>
              <dd>{consignacion.banco}</dd>
            </div>
            <div>
              <dt>Valor</dt>
              <dd>{formatCurrency(consignacion.valor)}</dd>
            </div>
            <div>
              <dt>Comprobante</dt>
              <dd>{consignacion.numeroComprobante}</dd>
            </div>
            <div>
              <dt>Estado</dt>
              <dd>
                <span className={`status-badge status-${consignacion.estado}`}>
                  {consignacion.estado}
                </span>
              </dd>
            </div>
            <div>
              <dt>Creado</dt>
              <dd>{formatDateTime(consignacion.createdAt)}</dd>
            </div>
            <div>
              <dt>Usuario</dt>
              <dd>{consignacion.usuario?.nombre}</dd>
            </div>
          </dl>
        </article>

        <article className="panel">
          <h3>Soportes PDF</h3>
          <div className="pdf-card">
            <strong>{consignacion.pdfs.saliente.nombre || 'PDF saliente pendiente'}</strong>
            <div className="button-row">
              <button
                type="button"
                className="secondary-button"
                disabled={!consignacion.pdfs.saliente.disponible}
                onClick={() => consignacionesService.openPdf(consignacion.id, 'saliente')}
              >
                Ver PDF saliente
              </button>
              <button
                type="button"
                className="ghost-button"
                disabled={!consignacion.pdfs.saliente.disponible}
                onClick={() =>
                  consignacionesService.downloadPdf(
                    consignacion.id,
                    'saliente',
                    consignacion.pdfs.saliente.nombre || 'pdf-saliente.pdf',
                  )
                }
              >
                Descargar
              </button>
            </div>
          </div>

          <div className="pdf-card">
            <strong>{consignacion.pdfs.receptor.nombre || 'PDF receptor pendiente'}</strong>
            <div className="button-row">
              <button
                type="button"
                className="secondary-button"
                disabled={!consignacion.pdfs.receptor.disponible}
                onClick={() => consignacionesService.openPdf(consignacion.id, 'receptor')}
              >
                Ver PDF receptor
              </button>
              <button
                type="button"
                className="ghost-button"
                disabled={!consignacion.pdfs.receptor.disponible}
                onClick={() =>
                  consignacionesService.downloadPdf(
                    consignacion.id,
                    'receptor',
                    consignacion.pdfs.receptor.nombre || 'pdf-receptor.pdf',
                  )
                }
              >
                Descargar
              </button>
            </div>
          </div>
        </article>
      </section>

      <form className="panel form-panel" onSubmit={handleSave}>
        <div className="panel-heading">
          <h3>Editar consignacion</h3>
        </div>

        <div className="form-grid">
          <label className="field">
            <span>Valor consignado</span>
            <input
              type="number"
              min="0"
              value={form.valor}
              onChange={(event) => setForm((prev) => ({ ...prev, valor: event.target.value }))}
            />
            <FieldError message={errors.valor} />
          </label>

          <label className="field">
            <span>Mediante / banco</span>
            <input
              value={form.banco}
              onChange={(event) => setForm((prev) => ({ ...prev, banco: event.target.value }))}
            />
          </label>

          <label className="field field-wide">
            <span>Referencia o numero de comprobante</span>
            <input
              value={form.numeroComprobante}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, numeroComprobante: event.target.value }))
              }
            />
          </label>

          <label className="field">
            <span>Fecha y hora</span>
            <input
              type="datetime-local"
              value={form.createdAt}
              onChange={(event) => setForm((prev) => ({ ...prev, createdAt: event.target.value }))}
            />
            <FieldError message={errors.createdAt} />
          </label>

          <label className="field">
            <span>Actualizar PDF saliente</span>
            <div className="dropzone">
              <input
                type="file"
                accept="application/pdf"
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, pdfSaliente: event.target.files?.[0] || null }))
                }
              />
              <strong>{form.pdfSaliente?.name || 'Arrastra o selecciona el PDF saliente'}</strong>
              <small>Si ya existe uno, este archivo lo reemplazara.</small>
            </div>
            <FieldError message={errors.pdfSaliente} />
          </label>

          <label className="field">
            <span>Actualizar PDF receptor</span>
            <div className="dropzone">
              <input
                type="file"
                accept="application/pdf"
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, pdfReceptor: event.target.files?.[0] || null }))
                }
              />
              <strong>{form.pdfReceptor?.name || 'Arrastra o selecciona el PDF receptor'}</strong>
              <small>Si ya existe uno, este archivo lo reemplazara.</small>
            </div>
            <FieldError message={errors.pdfReceptor} />
          </label>
        </div>

        {message ? <p className="form-message">{message}</p> : null}
        {success ? <p className="success-message">{success}</p> : null}

        <button className="primary-button" disabled={saving} type="submit">
          {saving ? 'Guardando...' : 'Guardar cambios'}
        </button>
      </form>
    </section>
  );
}
