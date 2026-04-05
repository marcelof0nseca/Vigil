const AppError = require('../utils/appError');

function notFoundHandler(req, res, next) {
  next(new AppError(`Rota nao encontrada: ${req.method} ${req.originalUrl}`, 404));
}

module.exports = notFoundHandler;
