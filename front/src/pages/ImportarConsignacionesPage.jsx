import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { consignacionesService } from '../services/consignacionesService.js';

function normalizeHeader(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function looksLikeHeader(line) {
  const normalized = normalizeHeader(line);
  return (
    normalized.includes('consignacion') ||
    normalized.includes('valor') ||
    normalized.includes('mediante') ||
    normalized.includes('referencia') ||
    normalized.includes('fecha')
  );
}

function parseImportText(text) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (!lines.length) {
    return [];
  }

  const hasHeader = looksLikeHeader(lines[0]);

  if (!hasHeader) {
    return lines.map((line, index) => {
      const columns = line.split('\t');
      return {
        rowNumber: index + 1,
        numeroExterno: columns[0]?.trim() || '',
        valor: columns[1]?.trim() || '',
        mediante: columns[2]?.trim() || '',
        fecha: columns[3]?.trim() || '',
        referencia: columns[4]?.trim() || '',
      };
    });
  }

  const headers = lines[0].split('\t').map(normalizeHeader);

  return lines.slice(1).map((line, index) => {
    const columns = line.split('\t');
    const row = {};
    headers.forEach((header, columnIndex) => {
      row[header] = columns[columnIndex]?.trim() || '';
    });

    return {
      rowNumber: index + 2,
      numeroExterno: row['no. consignacion'] || row['no consignacion'] || row.consignacion || '',
      valor: row.valor || '',
      mediante: row.mediante || '',
      fecha: row.fecha || '',
      referencia: row.referencia || '',
    };
  });
}

export function ImportarConsignacionesPage() {
  const navigate = useNavigate();
  const [rawText, setRawText] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState('');

  const previewRows = useMemo(() => parseImportText(rawText), [rawText]);

  async function handleImport() {
    setLoading(true);
    setMessage('');
    setSuccess('');

    try {
      const validRows = previewRows.map((row) => ({
        numeroExterno: row.numeroExterno,
        valor: row.valor,
        mediante: row.mediante,
        fecha: row.fecha,
        referencia: row.referencia,
      }));
      const response = await consignacionesService.importRows(validRows);
      setSuccess(response.total + ' consignaciones importadas. Ahora puedes entrar al detalle y adjuntar PDFs.');
      setRawText('');
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <p className="eyebrow">Carga masiva</p>
          <h2>Importar consignaciones</h2>
        </div>
        <button className="secondary-button" type="button" onClick={() => navigate('/consignaciones')}>
          Volver
        </button>
      </div>

      <section className="panel">
        <h3>Pega la tabla desde Excel</h3>
        <p className="helper-copy">
          Puedes pegar la tabla con encabezados o solo las filas. El orden esperado es:
          <strong> No. Consignacion</strong>, <strong>Valor</strong>, <strong>Mediante</strong>,
          <strong> Fecha</strong>, <strong>Referencia</strong>. El numero externo se usa solo
          como referencia visual; el sistema genera su propio consecutivo.
        </p>
        <textarea
          className="import-textarea"
          value={rawText}
          onChange={(event) => setRawText(event.target.value)}
          placeholder={'No. Consignacion\tValor\tMediante\tFecha\tReferencia\n123\t450000\tBancolombia\t13/03/2026\tREF-7788'}
        />

        {message ? <p className="form-message">{message}</p> : null}
        {success ? <p className="success-message">{success}</p> : null}

        <div className="button-row inline-actions">
          <button
            type="button"
            className="primary-button"
            disabled={loading || previewRows.length === 0}
            onClick={handleImport}
          >
            {loading ? 'Importando...' : 'Importar consignaciones'}
          </button>
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <h3>Vista previa</h3>
          <span>{previewRows.length} filas detectadas</span>
        </div>

        {previewRows.length ? (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Consecutivo importado</th>
                  <th>Valor</th>
                  <th>Mediante</th>
                  <th>Fecha</th>
                  <th>Referencia</th>
                </tr>
              </thead>
              <tbody>
                {previewRows.map((row) => (
                  <tr key={`${row.rowNumber}-${row.referencia}`}>
                    <td>{row.numeroExterno || row.rowNumber}</td>
                    <td>{row.valor}</td>
                    <td>{row.mediante}</td>
                    <td>{row.fecha}</td>
                    <td>{row.referencia}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <strong>Sin datos pegados</strong>
            <p>Copia varias filas desde Excel y pegalas en el cuadro superior.</p>
          </div>
        )}
      </section>
    </section>
  );
}
