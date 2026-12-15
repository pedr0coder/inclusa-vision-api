function parsePagination(req) {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
  return { page, limit };
}

function parseBoolean(value) {
  if (value === undefined) return undefined;
  if (value === 'true' || value === '1') return 1;
  if (value === 'false' || value === '0') return 0;
  return undefined;
}

module.exports = { parsePagination, parseBoolean };
