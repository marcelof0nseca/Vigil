const AppError = require('../utils/appError');

function validateRequest(validator) {
  return (req, res, next) => {
    const errors = validator(req);

    if (errors.length > 0) {
      return next(new AppError('Falha de validacao.', 400, errors));
    }

    return next();
  };
}

module.exports = validateRequest;
