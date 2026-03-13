import { useEffect, useState } from 'react';
import { AlertBanner } from '../components/AlertBanner.jsx';
import { EmptyState } from '../components/EmptyState.jsx';
import { StatCard } from '../components/StatCard.jsx';
import { dashboardService } from '../services/dashboardService.js';
import { formatDateTime } from '../utils/format.js';

export function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    dashboardService
      .summary()
      .then(setData)
      .catch((error) => setMessage(error.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="loader-card">Cargando dashboard...</div>;
  }

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <p className="eyebrow">Vista principal</p>
          <h2>Dashboard operativo</h2>
        </div>
      </div>

      {message ? <p className="form-message">{message}</p> : null}

      <div className="stats-grid">
        <StatCard label="Total de consignaciones" value={data?.totalConsignaciones || 0} />
        <StatCard
          label="Valor acumulado"
          value={data?.valorTotalAcumulado || 0}
          isCurrency
          accent="olive"
        />
      </div>

      <section className="panel">
        <div className="panel-heading">
          <h3>Alertas activas</h3>
        </div>
        {data?.alertasActivas?.length ? (
          <div className="alert-stack">
            {data.alertasActivas.map((alert) => (
              <AlertBanner key={alert.code} alert={alert} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="Todo en orden"
            description="No hay alertas activas en este momento."
          />
        )}
      </section>

      <section className="panel">
        <div className="panel-heading">
          <h3>Últimas consignaciones</h3>
        </div>

        {data?.ultimasConsignaciones?.length ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Número</th>
                  <th>Banco</th>
                  <th>Estado</th>
                  <th>Fecha</th>
                </tr>
              </thead>
              <tbody>
                {data.ultimasConsignaciones.map((item) => (
                  <tr key={item.id}>
                    <td>{item.numeroConsignacion}</td>
                    <td>{item.banco}</td>
                    <td>
                      <span className={`status-badge status-${item.estado}`}>{item.estado}</span>
                    </td>
                    <td>{formatDateTime(item.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="Aún no hay consignaciones"
            description="Cuando registres la primera, aparecerá aquí."
          />
        )}
      </section>
    </section>
  );
}
