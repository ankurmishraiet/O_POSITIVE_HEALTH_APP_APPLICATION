// Simple in-memory limiter: counts requests per key inside a time window
const buckets = new Map();

const WINDOW_MINUTES = Number(process.env.RATE_WINDOW_MINUTES) || 15;
const WINDOW_MS = WINDOW_MINUTES * 60 * 1000;

const clientIp = (req) => {
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',');
  return forwarded[forwarded.length - 1].trim() || req.ip;
};

const requestTarget = (req) =>
  String(req.body?.identifier || req.body?.email || req.body?.phone || '')
    .trim()
    .toLowerCase();

const hit = (key, max) => {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  bucket.count += 1;
  return bucket.count <= max;
};

// Limits a route per mobile/email and per IP address
const rateLimit = (name, { perTarget, perIp }) => (req, res, next) => {
  const target = requestTarget(req);
  const targetOk = !target || hit(`${name}:t:${target}`, perTarget);
  const ipOk = hit(`${name}:ip:${clientIp(req)}`, perIp);

  if (targetOk && ipOk) return next();
  res.status(429).json({
    message: `Too many attempts. Please try again after ${WINDOW_MINUTES} minutes.`,
  });
};

setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of buckets) if (bucket.resetAt <= now) buckets.delete(key);
}, WINDOW_MS).unref();

module.exports = rateLimit;
