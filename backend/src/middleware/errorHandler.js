export function errorHandler(err, _req, res, _next) {
  if (err?.code === 'LIMIT_FILE_SIZE') {
    return res
      .status(400)
      .json({ ok: false, message: 'Uploaded file exceeds the 5 MB limit.' });
  }

  if (err?.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(409).json({
      ok: false,
      message: `A record with this ${field} already exists.`,
    });
  }

  if (err?.name === 'ValidationError') {
    const firstMsg = Object.values(err.errors || {})[0]?.message || 'Validation failed.';
    return res.status(400).json({ ok: false, message: firstMsg });
  }

  const status = err.statusCode || 500;
  const message = err.message || 'Internal server error.';
  if (status >= 500) {
    console.error('Unhandled API Error:', err);
  }
  return res.status(status).json({ ok: false, message });
}
