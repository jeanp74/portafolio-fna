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
  sortBy: 'fecha',
  sortDirection: 'desc',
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
  const sortBy = filters.sortBy;
  const sortDirection = filters.sortDirection;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    consignacionesService
      .list({
        page,
        pageSize,
        fechaDesde,
        fechaHasta,
        estado,
        banco: deferredBanco,
        sortBy,
        sortDirection,
      })
      .then(setData)
      .catch((error) => setMessage(error.message))
      .finally(() => setLoading(false));
  }, [page, pageSize, fechaDesde, fechaHasta, estado, deferredBanco, sortBy, sortDirection]);

  function updateFilter(name, value) {
    setLoading(true);
    setMessage('');
    setFilters((prev) => ({ ...prev, [name]: value, page: 1 }));
  }

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <p className="eyebrow">Historico</p>
          <h2>Listado de consignaciones</h2>
        </div>
        <div className="button-row inline-actions">
          <Link className="secondary-button" to="/consignaciones/importar">
            Importar
          </Link>
          <Link className="primary-button" to="/consignaciones/nueva">
            Registrar nueva
          </Link>
        </div>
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

          <label className="field">
            <span>Ordenar por</span>
            <select
              value={filters.sortBy}
              onChange={(event) => updateFilter('sortBy', event.target.value)}
            >
              <option value="fecha">Fecha</option>
              <option value="consecutivo">Consecutivo</option>
              <option value="valor">Valor</option>
              <option value="banco">Banco</option>
            </select>
          </label>

          <label className="field">
            <span>Direccion</span>
            <select
              value={filters.sortDirection}
              onChange={(event) => updateFilter('sortDirection', event.target.value)}
            >
              <option value="desc">Descendente</option>
              <option value="asc">Ascendente</option>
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
                    <th>Numero</th>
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
            description="Ajusta tus filtros, importa consignaciones o registra una nueva."
          />
        )}
      </section>
    </section>
  );
}
