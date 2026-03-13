import { useDeferredValue, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState.jsx';
import { Pagination } from '../components/Pagination.jsx';
import { consignacionesService } from '../services/consignacionesService.js';
import { formatCurrency, formatDateTime } from '../utils/format.js';

const initialFilters = {
  banco: '',
  fechaDesde: '',
  fechaHasta: '',
  estado: '',
  page: 1,
  pageSize: 8,
};

export function ConsignacionesPage() {
  const [filters, setFilters] = useState(initialFilters);
  const deferredBanco = useDeferredValue(filters.banco);
  const page = filters.page;
  const pageSize = filters.pageSize;
  const fechaDesde = filters.fechaDesde;
  const fechaHasta = filters.fechaHasta;
  const estado = filters.estado;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    consignacionesService
      .list({ page, pageSize, fechaDesde, fechaHasta, estado, banco: deferredBanco })
      .then(setData)
      .catch((error) => setMessage(error.message))
      .finally(() => setLoading(false));
  }, [page, pageSize, fechaDesde, fechaHasta, estado, deferredBanco]);

  function updateFilter(name, value) {
    setLoading(true);
    setMessage('');
    setFilters((prev) => ({ ...prev, [name]: value, page: 1 }));
  }

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <p className="eyebrow">Histórico</p>
          <h2>Listado de consignaciones</h2>
        </div>
        <Link className="primary-button" to="/consignaciones/nueva">
          Registrar nueva
        </Link>
      </div>

      <section className="panel filters-panel">
        <div className="filters-grid">
          <label className="field">
            <span>Banco</span>
            <input
              value={filters.banco}
              onChange={(event) => updateFilter('banco', event.target.value)}
              placeholder="Filtrar por banco"
            />
          </label>

          <label className="field">
            <span>Fecha desde</span>
            <input
              type="date"
              value={filters.fechaDesde}
              onChange={(event) => updateFilter('fechaDesde', event.target.value)}
            />
          </label>

          <label className="field">
            <span>Fecha hasta</span>
            <input
              type="date"
              value={filters.fechaHasta}
              onChange={(event) => updateFilter('fechaHasta', event.target.value)}
            />
          </label>

          <label className="field">
            <span>Estado</span>
            <select
              value={filters.estado}
              onChange={(event) => updateFilter('estado', event.target.value)}
            >
              <option value="">Todos</option>
              <option value="completa">Completa</option>
              <option value="incompleta">Incompleta</option>
            </select>
          </label>
        </div>
      </section>

      {message ? <p className="form-message">{message}</p> : null}

      <section className="panel">
        {loading ? (
          <div className="loader-card">Cargando consignaciones...</div>
        ) : data?.items?.length ? (
          <>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Número</th>
                    <th>Banco</th>
                    <th>Valor</th>
                    <th>Estado</th>
                    <th>Fecha</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((item) => (
                    <tr key={item.id}>
                      <td>{item.numeroConsignacion}</td>
                      <td>{item.banco}</td>
                      <td>{formatCurrency(item.valor)}</td>
                      <td>
                        <span className={`status-badge status-${item.estado}`}>{item.estado}</span>
                      </td>
                      <td>{formatDateTime(item.createdAt)}</td>
                      <td>
                        <Link className="text-link" to={`/consignaciones/${item.id}`}>
                          Ver detalle
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={data.pagination.page}
              totalPages={data.pagination.totalPages}
              onChange={(nextPage) => {
                setLoading(true);
                setMessage('');
                setFilters((prev) => ({ ...prev, page: nextPage }));
              }}
            />
          </>
        ) : (
          <EmptyState
            title="Sin resultados"
            description="Ajusta tus filtros o registra una nueva consignación."
          />
        )}
      </section>
    </section>
  );
}
