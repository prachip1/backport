const { verifyToken } = require('@clerk/backend');

// Only the portfolio owner may change content. Override with ADMIN_CLERK_USER_ID if the account ever changes.
const ADMIN_CLERK_USER_ID = process.env.ADMIN_CLERK_USER_ID || 'user_2oNIfM8XikHZEw5kzEQzYShGue3';

async function verifyClerkRequest(req) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) return null;
  try {
    const payload = await verifyToken(token, { secretKey: process.env.CLERK_SECRET_KEY });
    return payload.sub;
  } catch {
    return null;
  }
}

// Any signed-in Clerk user.
async function requireSignedIn(req, res, next) {
  const userId = await verifyClerkRequest(req);
  if (!userId) return res.status(401).json({ error: 'Sign in required' });
  req.clerkUserId = userId;
  next();
}

// Only the portfolio owner.
async function requireAdmin(req, res, next) {
  const userId = await verifyClerkRequest(req);
  if (!userId) return res.status(401).json({ error: 'Sign in required' });
  if (userId !== ADMIN_CLERK_USER_ID) return res.status(403).json({ error: 'Not allowed' });
  req.clerkUserId = userId;
  next();
}

module.exports = { requireAdmin, requireSignedIn };
