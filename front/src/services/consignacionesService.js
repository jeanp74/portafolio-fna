import { getFile, http } from './http.js';

function buildQuery(params) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined) {
      searchParams.set(key, value);
    }
  });

  const query = searchParams.toString();
  return query ? `?${query}` : '';
}

export const consignacionesService = {
  list(params) {
    return http(`/api/consignaciones${buildQuery(params)}`);
  },
  detail(id) {
    return http(`/api/consignaciones/${id}`);
  },
  update(id, formData) {
    return http(`/api/consignaciones/${id}`, {
      method: 'PATCH',
      body: formData,
    });
  },
  create(formData) {
    return http('/api/consignaciones', {
      method: 'POST',
      body: formData,
    });
  },
  importRows(rows) {
    return http('/api/consignaciones/import', {
      method: 'POST',
      body: JSON.stringify({ rows }),
    });
  },
  async openPdf(id, tipo) {
    const { blob } = await getFile(`/api/consignaciones/${id}/pdf/${tipo}`);
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank', 'noopener,noreferrer');
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  },
  async downloadPdf(id, tipo, nombre) {
    const { blob } = await getFile(`/api/consignaciones/${id}/pdf/${tipo}`);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = nombre;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  },
};
