import { AppError } from './errors.js';

export function validatePdfFile(file, maxBytes, fieldName) {
  if (!file) {
    return;
  }

  if (file.mimetype !== 'application/pdf') {
    throw new AppError('Solo se permiten archivos PDF.', 400, {
      [fieldName]: 'El archivo debe estar en formato PDF.',
    });
  }

  if (file.size > maxBytes) {
    throw new AppError('El PDF supera el tamaño permitido.', 400, {
      [fieldName]: 'El archivo supera el límite de 5 MB.',
    });
  }
}

export function validateRequiredPdfFile(file, maxBytes, fieldName) {
  if (!file) {
    throw new AppError('Adjunta un archivo PDF.', 400, {
      [fieldName]: 'Adjunta un archivo PDF.',
    });
  }

  validatePdfFile(file, maxBytes, fieldName);
}

export function fileToBase64Payload(file) {
  return {
    fileName: file.originalname,
    mimeType: file.mimetype,
    base64: file.buffer.toString('base64'),
  };
}
