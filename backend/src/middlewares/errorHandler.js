function errorHandler(error, req, res, next) {
  const statusCode = error.statusCode || 500;

  if (statusCode >= 500) {
    console.error('Erro interno:', error);
  }

  res.status(statusCode).json({
    success: false,
    message: error.message || 'Erro interno do servidor.',
    details: error.details || null,
  });
}

module.exports = errorHandler;
