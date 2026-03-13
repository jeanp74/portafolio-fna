import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState.jsx';
import { consignacionesService } from '../services/consignacionesService.js';
import { formatCurrency, formatDateTime } from '../utils/format.js';

export function ConsignacionDetallePage() {
  const { id } = useParams();
  const [consignacion, setConsignacion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    consignacionesService
      .detail(id)
      .then((response) => setConsignacion(response.consignacion))
      .catch((error) => setMessage(error.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="loader-card">Cargando detalle...</div>;
  }

  if (!consignacion) {
    return (
      <EmptyState
        title="Detalle no disponible"
        description={message || 'No encontramos la consignación solicitada.'}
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
          <h3>Información general</h3>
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
            <strong>{consignacion.pdfs.saliente.nombre}</strong>
            <div className="button-row">
              <button
                type="button"
                className="secondary-button"
                onClick={() => consignacionesService.openPdf(consignacion.id, 'saliente')}
              >
                Ver PDF saliente
              </button>
              <button
                type="button"
                className="ghost-button"
                onClick={() =>
                  consignacionesService.downloadPdf(
                    consignacion.id,
                    'saliente',
                    consignacion.pdfs.saliente.nombre,
                  )
                }
              >
                Descargar
              </button>
            </div>
          </div>

          <div className="pdf-card">
            <strong>{consignacion.pdfs.receptor.nombre}</strong>
            <div className="button-row">
              <button
                type="button"
                className="secondary-button"
                onClick={() => consignacionesService.openPdf(consignacion.id, 'receptor')}
              >
                Ver PDF receptor
              </button>
              <button
                type="button"
                className="ghost-button"
                onClick={() =>
                  consignacionesService.downloadPdf(
                    consignacion.id,
                    'receptor',
                    consignacion.pdfs.receptor.nombre,
                  )
                }
              >
                Descargar
              </button>
            </div>
          </div>
        </article>
      </section>
    </section>
  );
}
