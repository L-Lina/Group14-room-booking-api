function requireJsonContentType(req, res, next) {
  const contentType = req.get('Content-Type') || '';
  const mediaType = contentType.split(';')[0].trim().toLowerCase();

  if (mediaType !== 'application/json') {
    return res.status(415).json({ error: 'UNSUPPORTED_MEDIA_TYPE' });
  }

  next();
}

function notFoundHandler(req, res) {
  res.status(404).json({ error: 'NOT_FOUND' });
}

function jsonErrorHandler(err, req, res, next) {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'INVALID_JSON' });
  }

  next(err);
}

module.exports = {
  requireJsonContentType,
  notFoundHandler,
  jsonErrorHandler,
};