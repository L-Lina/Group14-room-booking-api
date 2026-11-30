const UTC_TIMESTAMP_PATTERN =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/;

function parseUtcTimestamp(value) {
  if (typeof value !== 'string') {
    return null;
  }

  if (!UTC_TIMESTAMP_PATTERN.test(value)) {
    return null;
  }

  const date = new Date(value);

  if (!Number.isFinite(date.getTime())) {
    return null;
  }

  const canonical = value.length === 20
    ? `${value.slice(0, -1)}.000Z`
    : value;

  if (date.toISOString() !== canonical) {
    return null;
  }

  return canonical;
}

module.exports = { parseUtcTimestamp };