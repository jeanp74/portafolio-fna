export function notFoundHandler(req, _res, next) {
  const error = new Error(`Ruta no encontrada: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

export function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode || (err.name === 'MulterError' ? 400 : 500);

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Ocurrió un error inesperado.',
    errors: err.errors || undefined,
  });
}
