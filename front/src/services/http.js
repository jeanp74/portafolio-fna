const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4000').replace(
  /\/+$/,
  '',
);

let authToken = null;

export function setAuthToken(token) {
  authToken = token;
}

export class ApiError extends Error {
  constructor(message, status = 500, errors = undefined) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

export async function http(path, options = {}) {
  const headers = new Headers(options.headers || {});

  if (!(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  if (authToken) {
    headers.set('Authorization', `Bearer ${authToken}`);
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const contentType = response.headers.get('Content-Type') || '';
  const data = contentType.includes('application/json')
    ? await response.json()
    : await response.blob();

  if (!response.ok) {
    throw new ApiError(
      data.message || 'Ocurrió un error al comunicarse con el servidor.',
      response.status,
      data.errors,
    );
  }

  return data.data || data;
}

export async function getFile(path) {
  const headers = new Headers();

  if (authToken) {
    headers.set('Authorization', `Bearer ${authToken}`);
  }

  const response = await fetch(`${API_URL}${path}`, { headers });

  if (!response.ok) {
    throw new ApiError('No fue posible descargar el archivo.', response.status);
  }

  return {
    blob: await response.blob(),
    type: response.headers.get('Content-Type') || 'application/pdf',
  };
}
